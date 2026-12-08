using System.Diagnostics;

namespace CastawayWilson;

/// <summary>The dialog Windows shows for /c (or when the .scr is double-clicked).</summary>
internal sealed class SettingsForm : Form
{
    private readonly Settings _settings;
    private readonly RadioButton _pixel = new() { Text = "Pixel art", AutoSize = true };
    private readonly RadioButton _fresh = new() { Text = "Fresh (smooth, lighting, parallax)", AutoSize = true };
    private readonly ComboBox _resolution = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 200 };
    private readonly ComboBox _timeOfDay = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 200 };
    private readonly ComboBox _look = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 200 };

    public SettingsForm(Settings settings)
    {
        _settings = settings;

        Text = "Castaway Wilson settings";
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        MinimizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        AutoSize = true;
        AutoSizeMode = AutoSizeMode.GrowAndShrink;
        Padding = new Padding(12);

        _resolution.Items.AddRange(["640 x 360 (default)", "320 x 180 (extra chunky)"]);
        _pixel.Checked = settings.Skin != "fresh";
        _fresh.Checked = settings.Skin == "fresh";
        _resolution.SelectedIndex = settings.PixelRows == 180 ? 1 : 0;
        _timeOfDay.Items.AddRange(["Follow the clock (night 19:00 to 7:00)", "Always day", "Always night"]);
        _timeOfDay.SelectedIndex = Math.Max(0, Array.IndexOf(Settings.TimeOfDayOptions, settings.TimeOfDay));
        _look.Items.AddRange(["Classic (glasses and tie)", "Goofy (wild hair)", "Mix them up"]);
        _look.SelectedIndex = Math.Max(0, Array.IndexOf(Settings.LookOptions, settings.Look));
        _pixel.CheckedChanged += (_, _) => _resolution.Enabled = _pixel.Checked;
        _resolution.Enabled = _pixel.Checked;

        var preview = new Button { Text = "Preview", AutoSize = true };
        var ok = new Button { Text = "OK", AutoSize = true, DialogResult = DialogResult.OK };
        var cancel = new Button { Text = "Cancel", AutoSize = true, DialogResult = DialogResult.Cancel };
        preview.Click += (_, _) => { ApplyChoices(); _settings.Save(); StartPreview(); };
        ok.Click += (_, _) => { ApplyChoices(); _settings.Save(); Close(); };
        AcceptButton = ok;
        CancelButton = cancel;

        var buttons = new FlowLayoutPanel { FlowDirection = FlowDirection.RightToLeft, AutoSize = true, Dock = DockStyle.Fill };
        buttons.Controls.AddRange([cancel, ok, preview]);

        var layout = new TableLayoutPanel { ColumnCount = 1, AutoSize = true, Dock = DockStyle.Fill };
        layout.Controls.Add(new Label { Text = "Look", AutoSize = true, Font = new Font(Font, FontStyle.Bold) });
        layout.Controls.Add(_pixel);
        layout.Controls.Add(_fresh);
        layout.Controls.Add(new Label { Text = "Pixel resolution", AutoSize = true, Font = new Font(Font, FontStyle.Bold), Margin = new Padding(3, 12, 3, 3) });
        layout.Controls.Add(_resolution);
        layout.Controls.Add(new Label { Text = "Time of day", AutoSize = true, Font = new Font(Font, FontStyle.Bold), Margin = new Padding(3, 12, 3, 3) });
        layout.Controls.Add(_timeOfDay);
        layout.Controls.Add(new Label { Text = "Wilson", AutoSize = true, Font = new Font(Font, FontStyle.Bold), Margin = new Padding(3, 12, 3, 3) });
        layout.Controls.Add(_look);
        layout.Controls.Add(buttons);
        Controls.Add(layout);
    }

    private void ApplyChoices()
    {
        _settings.Skin = _fresh.Checked ? "fresh" : "pixel";
        _settings.PixelRows = _resolution.SelectedIndex == 1 ? 180 : 360;
        _settings.TimeOfDay = Settings.TimeOfDayOptions[Math.Max(0, _timeOfDay.SelectedIndex)];
        _settings.Look = Settings.LookOptions[Math.Max(0, _look.SelectedIndex)];
    }

    private static void StartPreview()
    {
        var self = Environment.ProcessPath;
        if (self is not null)
        {
            Process.Start(new ProcessStartInfo(self, "/s") { UseShellExecute = false });
        }
    }
}
