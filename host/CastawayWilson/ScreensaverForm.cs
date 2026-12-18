using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace CastawayWilson;

/// <summary>
/// Hosts the HTML5 engine in WebView2: full screen on one monitor (/s), as a child of the
/// Control Panel preview window (/p), or in a normal window with the story picker open (/menu, or the .exe).
/// </summary>
internal sealed class ScreensaverForm : Form
{
    private const string VirtualHost = "castaway.local";
    private const int MouseExitDistance = 8;
    private static readonly TimeSpan InputGracePeriod = TimeSpan.FromSeconds(1);

    // One WebView2 environment shared by every window in this process.
    private static Task<CoreWebView2Environment>? s_environment;

    private readonly Settings _settings;
    private readonly IntPtr _previewParent;
    private readonly bool _windowed;
    private readonly WebView2 _web = new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.Black };
    private readonly System.Windows.Forms.Timer _watchdog = new() { Interval = 100 };
    private readonly DateTime _startedAt = DateTime.UtcNow;
    private Point _startCursor;
    private uint _startInputTick;
    private bool _exiting;

    public event EventHandler? ExitRequested;

    private bool IsPreview => _previewParent != IntPtr.Zero;

    /// <summary>Full-screen window on one monitor.</summary>
    public ScreensaverForm(Settings settings, Screen screen) : this(settings, IntPtr.Zero)
    {
        StartPosition = FormStartPosition.Manual;
        Bounds = screen.Bounds;
        TopMost = true;
    }

    /// <summary>Preview window inside the Control Panel dialog.</summary>
    public ScreensaverForm(Settings settings, IntPtr previewParent) : this(settings, previewParent, windowed: false)
    {
    }

    /// <summary>
    /// A normal, resizable window that opens on the story picker: pick any story and a speed (1x to 8x).
    /// Input does not close it, and nothing it plays is saved to the island's memory.
    /// </summary>
    public static ScreensaverForm CreateStoryPicker(Settings settings)
    {
        var form = new ScreensaverForm(settings, IntPtr.Zero, windowed: true)
        {
            Text = "Castaway Wilson - story picker",
            FormBorderStyle = FormBorderStyle.Sizable,
            ShowInTaskbar = true,
            StartPosition = FormStartPosition.CenterScreen,
            Size = new Size(1280, 760),
            MinimumSize = new Size(640, 400)
        };
        form.WindowState = FormWindowState.Maximized;
        return form;
    }

    private ScreensaverForm(Settings settings, IntPtr previewParent, bool windowed)
    {
        _settings = settings;
        _previewParent = previewParent;
        _windowed = windowed;

        Text = "Castaway Wilson";
        Icon = AppIcon.Get();
        BackColor = Color.Black;
        FormBorderStyle = FormBorderStyle.None;
        ShowInTaskbar = false;
        Controls.Add(_web);

        _watchdog.Tick += OnWatchdogTick;
    }

    protected override async void OnLoad(EventArgs e)
    {
        base.OnLoad(e);

        if (IsPreview)
        {
            AttachToPreviewParent();
        }
        else if (!_windowed)
        {
            Cursor.Hide();
            _startCursor = Cursor.Position;
            _startInputTick = NativeMethods.LastInputTick();
        }

        if (!_windowed)
        {
            _watchdog.Start();
        }

        // OnLoad is async void: anything thrown after an await lands in Application.ThreadException,
        // which used to be the .NET "unhandled exception" dialog. WebView2 start-up fails in more ways
        // than a missing runtime: on the secure (lock screen) desktop, when its browser process is
        // refused, or when the window closed while it was starting.
        try
        {
            await StartWebViewAsync();
        }
        catch (WebView2RuntimeNotFoundException)
        {
            ShowError("The Microsoft Edge WebView2 Runtime is not installed.");
        }
        catch (Exception ex)
        {
            CrashLog.Write("Starting WebView2", ex);
            if (!IsDisposed)
            {
                ShowError("Wilson could not be started. Details are in " + CrashLog.LogPath);
            }
        }
    }

    private async Task StartWebViewAsync()
    {
        CoreWebView2Environment environment;
        try
        {
            s_environment ??= CoreWebView2Environment.CreateAsync(null, Settings.WebView2DataFolder);
            environment = await s_environment;
        }
        catch
        {
            // Do not keep a failed environment around: the next window (or attempt) tries afresh.
            s_environment = null;
            throw;
        }

        if (IsDisposed)
        {
            return;   // closed while WebView2 was starting
        }

        await _web.EnsureCoreWebView2Async(environment);
        if (IsDisposed || _web.CoreWebView2 is null)
        {
            return;
        }

        var core = _web.CoreWebView2;
        core.Settings.AreDevToolsEnabled = false;
        core.Settings.AreDefaultContextMenusEnabled = false;
        core.Settings.AreBrowserAcceleratorKeysEnabled = false;
        core.Settings.IsStatusBarEnabled = false;
        core.Settings.IsZoomControlEnabled = false;

        var webFolder = Path.Combine(AppContext.BaseDirectory, "web");
        if (!File.Exists(Path.Combine(webFolder, "index.html")))
        {
            ShowError($"Cannot find {Path.Combine(webFolder, "index.html")}.");
            return;
        }

        // A virtual host gives the page a real https origin, so localStorage works (file:// does not).
        core.SetVirtualHostNameToFolderMapping(VirtualHost, webFolder, CoreWebView2HostResourceAccessKind.DenyCors);
        core.ProcessFailed += OnProcessFailed;
        core.WebMessageReceived += (_, args) =>
        {
            if (args.TryGetWebMessageAsString() == "exit")
            {
                RequestExit();
            }
        };

        var query = (_windowed ? "menu=1" : "scr=1") + $"&skin={_settings.Skin}&res={_settings.PixelRows}&time={_settings.TimeOfDay}" + (IsPreview ? "&preview=1" : string.Empty);
        _web.Source = new Uri($"https://{VirtualHost}/index.html?{query}");
        if (!IsPreview)
        {
            _web.Focus();
        }
    }

    /// <summary>
    /// A screensaver runs for hours, through display sleep and lock screens, so WebView2's helper
    /// processes do die now and then. A dead page is reloaded; a dead browser ends the full-screen run
    /// (Windows starts the screensaver again at the next idle timeout) instead of leaving a frozen window.
    /// </summary>
    private void OnProcessFailed(object? sender, CoreWebView2ProcessFailedEventArgs args)
    {
        CrashLog.Write($"WebView2 process failed: kind={args.ProcessFailedKind} reason={args.Reason} exit={args.ExitCode} {args.ProcessDescription}");
        try
        {
            switch (args.ProcessFailedKind)
            {
                case CoreWebView2ProcessFailedKind.RenderProcessExited:
                case CoreWebView2ProcessFailedKind.RenderProcessUnresponsive:
                case CoreWebView2ProcessFailedKind.FrameRenderProcessExited:
                    _web.CoreWebView2?.Reload();
                    break;

                case CoreWebView2ProcessFailedKind.BrowserProcessExited:
                    if (IsPreview)
                    {
                        ShowError("Wilson stopped.");
                    }
                    else
                    {
                        RequestExit();
                    }
                    break;

                // GPU and utility processes are restarted by WebView2 itself.
            }
        }
        catch (Exception ex)
        {
            CrashLog.Write("Recovering from a WebView2 process failure", ex);
        }
    }

    private void AttachToPreviewParent()
    {
        NativeMethods.SetParent(Handle, _previewParent);
        var style = NativeMethods.GetWindowLongPtr(Handle, NativeMethods.GWL_STYLE).ToInt64();
        NativeMethods.SetWindowLongPtr(Handle, NativeMethods.GWL_STYLE, new IntPtr(style | NativeMethods.WS_CHILD));

        if (NativeMethods.GetClientRect(_previewParent, out var rect))
        {
            Location = Point.Empty;
            Size = new Size(rect.Right - rect.Left, rect.Bottom - rect.Top);
        }
    }

    /// <summary>
    /// Backup exit detection that does not depend on WebView2 focus: keyboard input moves the
    /// system's last-input tick without moving the cursor; mouse input must travel a few pixels.
    /// </summary>
    private void OnWatchdogTick(object? sender, EventArgs e)
    {
        if (IsPreview)
        {
            if (!NativeMethods.IsWindow(_previewParent))
            {
                Application.Exit();
            }
            return;
        }

        // While the lock screen has the input the cursor cannot be read (Cursor.Position then says 0,0,
        // which looked like a big mouse move). Skip those ticks; Windows handles the lock itself.
        if (!NativeMethods.GetCursorPos(out var cursor))
        {
            return;
        }

        if (DateTime.UtcNow - _startedAt < InputGracePeriod)
        {
            _startCursor = cursor;
            _startInputTick = NativeMethods.LastInputTick();
            return;
        }

        var moved = Math.Abs(cursor.X - _startCursor.X) > MouseExitDistance || Math.Abs(cursor.Y - _startCursor.Y) > MouseExitDistance;
        var inputSeen = NativeMethods.LastInputTick() != _startInputTick;

        if (moved || (inputSeen && cursor == _startCursor))
        {
            RequestExit();
        }
    }

    private void RequestExit()
    {
        if (_exiting || IsPreview || _windowed)
        {
            return;
        }

        _exiting = true;
        _watchdog.Stop();
        Cursor.Show();
        ExitRequested?.Invoke(this, EventArgs.Empty);
    }

    private void ShowError(string message)
    {
        _web.Visible = false;
        Controls.Add(new Label
        {
            Dock = DockStyle.Fill,
            ForeColor = Color.White,
            TextAlign = ContentAlignment.MiddleCenter,
            Text = message
        });
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing)
        {
            _watchdog.Dispose();
            _web.Dispose();
        }

        base.Dispose(disposing);
    }
}
