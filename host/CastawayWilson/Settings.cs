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

    /// <summary>"auto" (the island's own fast clock: starts day or night at random, about 65% day),
    /// "clock" (follows the real clock: night from 19:00 to 7:00), "day" or "night".</summary>
    public string TimeOfDay { get; set; } = "auto";

    public static readonly string[] TimeOfDayOptions = ["auto", "clock", "day", "night"];

    /// <summary>Check GitHub for a newer release once a day and install it when the screensaver closes.</summary>
    public bool AutoUpdate { get; set; } = true;

    /// <summary>When the last automatic update check ran (UTC).</summary>
    public DateTime LastUpdateCheck { get; set; } = DateTime.MinValue;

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
        settings.AutoUpdate = key.GetValue(nameof(AutoUpdate)) is not int auto || auto != 0;
        settings.LastUpdateCheck = key.GetValue(nameof(LastUpdateCheck)) is long ticks && ticks > 0 && ticks <= DateTime.MaxValue.Ticks
            ? new DateTime(ticks, DateTimeKind.Utc)
            : DateTime.MinValue;
        return settings;
    }

    public void Save()
    {
        using var key = Registry.CurrentUser.CreateSubKey(RegistryPath);
        key.SetValue(nameof(Skin), Skin, RegistryValueKind.String);
        key.SetValue(nameof(PixelRows), PixelRows, RegistryValueKind.DWord);
        key.SetValue(nameof(TimeOfDay), TimeOfDay, RegistryValueKind.String);
        key.SetValue(nameof(AutoUpdate), AutoUpdate ? 1 : 0, RegistryValueKind.DWord);
    }

    /// <summary>Saves only the check time, so a background check never overwrites choices made meanwhile.</summary>
    public void SaveLastUpdateCheck()
    {
        using var key = Registry.CurrentUser.CreateSubKey(RegistryPath);
        key.SetValue(nameof(LastUpdateCheck), LastUpdateCheck.Ticks, RegistryValueKind.QWord);
    }
}
