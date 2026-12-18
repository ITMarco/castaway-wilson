namespace CastawayWilson;

/// <summary>The island-with-Wilson icon, loaded once from the embedded castaway.ico (all sizes).</summary>
internal static class AppIcon
{
    private static Icon? _icon;

    public static Icon? Get()
    {
        if (_icon is not null)
        {
            return _icon;
        }

        using var stream = typeof(AppIcon).Assembly.GetManifestResourceStream("castaway.ico");
        _icon = stream is null ? null : new Icon(stream);
        return _icon;
    }
}
