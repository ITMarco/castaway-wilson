using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace CastawayWilson;

/// <summary>
/// Hosts the HTML5 engine in WebView2, either full screen on one monitor (/s)
/// or as a child of the Control Panel preview window (/p).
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
    public ScreensaverForm(Settings settings, IntPtr previewParent)
    {
        _settings = settings;
        _previewParent = previewParent;

        Text = "Castaway Wilson";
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
        else
        {
            Cursor.Hide();
            _startCursor = Cursor.Position;
            _startInputTick = NativeMethods.LastInputTick();
        }

        _watchdog.Start();

        try
        {
            s_environment ??= CoreWebView2Environment.CreateAsync(null, Settings.WebView2DataFolder);
            await _web.EnsureCoreWebView2Async(await s_environment);
        }
        catch (WebView2RuntimeNotFoundException)
        {
            ShowError("The Microsoft Edge WebView2 Runtime is not installed.");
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
        core.WebMessageReceived += (_, args) =>
        {
            if (args.TryGetWebMessageAsString() == "exit")
            {
                RequestExit();
            }
        };

        var query = $"scr=1&skin={_settings.Skin}&res={_settings.PixelRows}&time={_settings.TimeOfDay}&look={_settings.Look}" + (IsPreview ? "&preview=1" : string.Empty);
        _web.Source = new Uri($"https://{VirtualHost}/index.html?{query}");
        if (!IsPreview)
        {
            _web.Focus();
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

        if (DateTime.UtcNow - _startedAt < InputGracePeriod)
        {
            _startCursor = Cursor.Position;
            _startInputTick = NativeMethods.LastInputTick();
            return;
        }

        var cursor = Cursor.Position;
        var moved = Math.Abs(cursor.X - _startCursor.X) > MouseExitDistance || Math.Abs(cursor.Y - _startCursor.Y) > MouseExitDistance;
        var inputSeen = NativeMethods.LastInputTick() != _startInputTick;

        if (moved || (inputSeen && cursor == _startCursor))
        {
            RequestExit();
        }
    }

    private void RequestExit()
    {
        if (_exiting || IsPreview)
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
