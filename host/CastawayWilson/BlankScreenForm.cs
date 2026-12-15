namespace CastawayWilson;

/// <summary>
/// A plain black, full-screen window for every monitor except the primary one. Only the primary
/// monitor gets Wilson: one story at a time is less distracting, and the other screens use no
/// WebView2, no animation and next to no power. Input is watched by the primary window, whose
/// watchdog sees system-wide mouse and keyboard input, so a click or key here still ends the run.
/// </summary>
internal sealed class BlankScreenForm : Form
{
    public event EventHandler? ExitRequested;

    public BlankScreenForm(Screen screen)
    {
        Text = "Castaway Wilson";
        BackColor = Color.Black;
        FormBorderStyle = FormBorderStyle.None;
        ShowInTaskbar = false;
        StartPosition = FormStartPosition.Manual;
        Bounds = screen.Bounds;
        TopMost = true;
    }

    // Belt and braces, should the primary window's watchdog not be running.
    protected override void OnKeyDown(KeyEventArgs e)
    {
        base.OnKeyDown(e);
        ExitRequested?.Invoke(this, EventArgs.Empty);
    }

    protected override void OnMouseDown(MouseEventArgs e)
    {
        base.OnMouseDown(e);
        ExitRequested?.Invoke(this, EventArgs.Empty);
    }
}
