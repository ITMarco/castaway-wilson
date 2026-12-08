namespace CastawayWilson;

internal enum ScreensaverMode
{
    Settings,
    Run,
    Preview
}

/// <summary>
/// Parses the screensaver command line. Microsoft documents <c>/s</c>, <c>/c</c> and <c>/p &lt;HWND&gt;</c>;
/// Windows is also seen passing the colon form (<c>/c:1234</c>, <c>/p:1234</c>), so both are accepted.
/// </summary>
internal readonly record struct ScreensaverArgs(ScreensaverMode Mode, IntPtr ParentHandle)
{
    public static ScreensaverArgs Parse(string[] args)
    {
        if (args.Length == 0)
        {
            return new(ScreensaverMode.Settings, IntPtr.Zero);
        }

        var first = args[0].Trim().ToLowerInvariant().Replace('-', '/');
        string? handleText = null;

        var colon = first.IndexOf(':');
        if (colon > 0)
        {
            handleText = first[(colon + 1)..];
            first = first[..colon];
        }
        else if (args.Length > 1)
        {
            handleText = args[1];
        }

        var handle = long.TryParse(handleText, out var value) ? new IntPtr(value) : IntPtr.Zero;

        return first switch
        {
            "/s" => new(ScreensaverMode.Run, IntPtr.Zero),
            "/p" => new(ScreensaverMode.Preview, handle),
            _ => new(ScreensaverMode.Settings, handle)
        };
    }
}
