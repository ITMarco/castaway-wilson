using Microsoft.Win32;

namespace CastawayWilson;

/// <summary>User settings, stored per user in HKCU\Software\CastawayWilson.</summary>
internal sealed class Settings
{
    private const string RegistryPath = @"Software\CastawayWilson";

    /// <summary>"pixel" or "fresh".</summary>
    public string Skin { get; set; } = "pixel";

    /// <summary>Pixel-skin buffer height: 360 (640x360, default) or 180 (320x180).</summary>
    public int PixelRows { get; set; } = 360;

    /// <summary>"auto" (follows the clock: night from 19:00 to 7:00), "day" or "night".</summary>
    public string TimeOfDay { get; set; } = "auto";

    /// <summary>Wilson's look: "classic", "goofy" or "mix" (picked per episode).</summary>
    public string Look { get; set; } = "classic";

    public static readonly string[] TimeOfDayOptions = ["auto", "day", "night"];
    public static readonly string[] LookOptions = ["classic", "goofy", "mix"];

    /// <summary>
    /// WebView2 needs a writable data folder. A .scr can run from System32, where the default
    /// location next to the executable is not writable, so it is always set explicitly.
    /// </summary>
    public static string WebView2DataFolder => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "CastawayWilson",
        "WebView2");

    public static Settings Load()
    {
        var settings = new Settings();
        using var key = Registry.CurrentUser.OpenSubKey(RegistryPath);
        if (key is null)
        {
            return settings;
        }

        settings.Skin = key.GetValue(nameof(Skin)) as string == "fresh" ? "fresh" : "pixel";
        settings.PixelRows = key.GetValue(nameof(PixelRows)) is int rows && rows is 180 or 360 ? rows : 360;
        settings.TimeOfDay = key.GetValue(nameof(TimeOfDay)) is string time && TimeOfDayOptions.Contains(time) ? time : "auto";
        settings.Look = key.GetValue(nameof(Look)) is string look && LookOptions.Contains(look) ? look : "classic";
        return settings;
    }

    public void Save()
    {
        using var key = Registry.CurrentUser.CreateSubKey(RegistryPath);
        key.SetValue(nameof(Skin), Skin, RegistryValueKind.String);
        key.SetValue(nameof(PixelRows), PixelRows, RegistryValueKind.DWord);
        key.SetValue(nameof(TimeOfDay), TimeOfDay, RegistryValueKind.String);
        key.SetValue(nameof(Look), Look, RegistryValueKind.String);
    }
}
