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
    private readonly CheckBox _autoUpdate = new() { Text = "Check for updates daily and install them automatically", AutoSize = true };
    private readonly Button _checkNow = new() { Text = "Check now", AutoSize = true };
    private readonly Button _install = new() { AutoSize = true, Visible = false };
    private readonly LinkLabel _updateStatus = new() { AutoSize = true, MaximumSize = new Size(360, 0), Margin = new Padding(3, 6, 3, 3) };
    private ReleaseInfo? _release;

    public SettingsForm(Settings settings)
    {
        _settings = settings;

        Text = "Castaway Wilson settings";
        Icon = AppIcon.Get();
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
        _timeOfDay.Items.AddRange(["Island time (fast, starts at random)", "Follow the clock (night 19:00 to 7:00)", "Always day", "Always night"]);
        _timeOfDay.SelectedIndex = Math.Max(0, Array.IndexOf(Settings.TimeOfDayOptions, settings.TimeOfDay));
        _pixel.CheckedChanged += (_, _) => _resolution.Enabled = _pixel.Checked;
        _resolution.Enabled = _pixel.Checked;
        _autoUpdate.Checked = settings.AutoUpdate;
        _checkNow.Click += async (_, _) => await CheckForUpdateAsync();
        _install.Click += async (_, _) => await InstallUpdateAsync();
        _updateStatus.LinkClicked += (_, _) => OpenInBrowser(_release?.PageUrl ?? Updater.ReleasesPage);
        SetStatus($"Version {Updater.CurrentVersion}.", link: false);

        var preview = new Button { Text = "Preview", AutoSize = true };
        var stories = new Button { Text = "Story picker", AutoSize = true };
        stories.Click += (_, _) => { ApplyChoices(); _settings.Save(); StartSelf("/menu"); };
        var ok = new Button { Text = "OK", AutoSize = true, DialogResult = DialogResult.OK };
        var cancel = new Button { Text = "Cancel", AutoSize = true, DialogResult = DialogResult.Cancel };
        preview.Click += (_, _) => { ApplyChoices(); _settings.Save(); StartSelf("/s"); };
        ok.Click += (_, _) => { ApplyChoices(); _settings.Save(); Close(); };
        AcceptButton = ok;
        CancelButton = cancel;

        var buttons = new FlowLayoutPanel { FlowDirection = FlowDirection.RightToLeft, AutoSize = true, Dock = DockStyle.Fill };
        buttons.Controls.AddRange([cancel, ok, preview, stories]);

        var layout = new TableLayoutPanel { ColumnCount = 1, AutoSize = true, Dock = DockStyle.Fill };
        layout.Controls.Add(new Label { Text = "Look", AutoSize = true, Font = new Font(Font, FontStyle.Bold) });
        layout.Controls.Add(_pixel);
        layout.Controls.Add(_fresh);
        layout.Controls.Add(new Label { Text = "Pixel resolution", AutoSize = true, Font = new Font(Font, FontStyle.Bold), Margin = new Padding(3, 12, 3, 3) });
        layout.Controls.Add(_resolution);
        layout.Controls.Add(new Label { Text = "Time of day", AutoSize = true, Font = new Font(Font, FontStyle.Bold), Margin = new Padding(3, 12, 3, 3) });
        layout.Controls.Add(_timeOfDay);
        layout.Controls.Add(new Label { Text = "Updates", AutoSize = true, Font = new Font(Font, FontStyle.Bold), Margin = new Padding(3, 12, 3, 3) });
        layout.Controls.Add(_autoUpdate);
        var updateButtons = new FlowLayoutPanel { FlowDirection = FlowDirection.LeftToRight, AutoSize = true, Margin = Padding.Empty };
        updateButtons.Controls.AddRange([_checkNow, _install]);
        layout.Controls.Add(updateButtons);
        layout.Controls.Add(_updateStatus);
        layout.Controls.Add(buttons);
        Controls.Add(layout);
    }

    private void ApplyChoices()
    {
        _settings.Skin = _fresh.Checked ? "fresh" : "pixel";
        _settings.PixelRows = _resolution.SelectedIndex == 1 ? 180 : 360;
        _settings.TimeOfDay = Settings.TimeOfDayOptions[Math.Max(0, _timeOfDay.SelectedIndex)];
        _settings.AutoUpdate = _autoUpdate.Checked;
    }

    private async Task CheckForUpdateAsync()
    {
        _checkNow.Enabled = false;
        _install.Visible = false;
        SetStatus("Checking GitHub...", link: false);
        try
        {
            _release = await Updater.CheckAsync();
            if (!_release.IsNewer)
            {
                SetStatus($"Version {Updater.CurrentVersion} is the latest. Wilson remains stranded, but up to date.", link: false);
            }
            else if (!_release.HasPackage)
            {
                SetStatus($"Version {_release.Version} is out, but has no installer package yet. Release page", link: true);
            }
            else
            {
                _install.Text = $"Install {_release.Version}";
                _install.Visible = true;
                SetStatus($"Version {_release.Version} is available (you have {Updater.CurrentVersion}). What's new", link: true);
            }
        }
        catch (UpdateException ex)
        {
            SetStatus(ex.Message + " Release page", link: true);
        }
        catch (Exception ex)
        {
            // A timeout (TaskCanceledException) or a malformed answer must not take the dialog down.
            CrashLog.Write("Update check", ex);
            SetStatus("The update check failed (" + ex.GetType().Name + "). Release page", link: true);
        }
        finally
        {
            _checkNow.Enabled = true;
        }
    }

    private async Task InstallUpdateAsync()
    {
        if (_release is null)
        {
            return;
        }

        _install.Enabled = false;
        _checkNow.Enabled = false;
        SetStatus($"Downloading {_release.Version}...", link: false);
        try
        {
            await Updater.DownloadAsync(_release);
            var installed = await Task.Run(() => Updater.TryApplyStaged());
            _install.Visible = false;
            SetStatus(installed is null
                ? "Nothing to install."
                : $"Installed {installed}. Close this window; the screensaver uses the new version from its next start.", link: false);
        }
        catch (UpdateException ex)
        {
            _install.Enabled = true;
            SetStatus(ex.Message + " Release page", link: true);
        }
        catch (Exception ex)
        {
            // Timeouts, a locked file or a full disk while downloading or unpacking.
            CrashLog.Write("Update install", ex);
            _install.Enabled = true;
            SetStatus("The update failed (" + ex.GetType().Name + "). Release page", link: true);
        }
        finally
        {
            _checkNow.Enabled = true;
        }
    }

    /// <summary>Shows a status line; with <paramref name="link"/>, its last two words open the release page.</summary>
    private void SetStatus(string text, bool link)
    {
        _updateStatus.Text = text;
        _updateStatus.Links.Clear();
        if (link)
        {
            var words = text.Split(' ');
            var linkText = string.Join(' ', words[^2..]);
            _updateStatus.Links.Add(text.Length - linkText.Length, linkText.Length);
        }
    }

    private static void OpenInBrowser(string url)
    {
        if (!url.StartsWith("https://github.com/", StringComparison.OrdinalIgnoreCase))
        {
            url = Updater.ReleasesPage;
        }

        Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
    }

    private static void StartSelf(string arguments)
    {
        var self = Environment.ProcessPath;
        if (self is not null)
        {
            Process.Start(new ProcessStartInfo(self, arguments) { UseShellExecute = false });
        }
    }
}
