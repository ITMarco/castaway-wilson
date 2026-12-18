using Microsoft.Win32;

namespace CastawayWilson;

/// <summary>Which .NET Desktop Runtime (Microsoft.WindowsDesktop.App, x64) versions this PC has.</summary>
internal static class DesktopRuntime
{
    private const string SharedFxKey = @"SOFTWARE\dotnet\Setup\InstalledVersions\x64\sharedfx\Microsoft.WindowsDesktop.App";

    /// <summary>True when a runtime with this major version, or a newer one, is installed.</summary>
    /// <remarks>The host uses RollForward=Major, so a newer major runtime is good enough.</remarks>
    public static bool HasMajorAtLeast(int major) => InstalledMajors().Any(m => m >= major);

    public static IEnumerable<int> InstalledMajors()
    {
        var versions = new List<string>();
        try
        {
            using var hklm = RegistryKey.OpenBaseKey(RegistryHive.LocalMachine, RegistryView.Registry64);
            using var key = hklm.OpenSubKey(SharedFxKey);
            if (key is not null)
            {
                versions.AddRange(key.GetValueNames());
            }
        }
        catch (Exception ex) when (ex is System.Security.SecurityException or UnauthorizedAccessException or IOException)
        {
        }

        var shared = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
            "dotnet", "shared", "Microsoft.WindowsDesktop.App");
        if (Directory.Exists(shared))
        {
            versions.AddRange(Directory.EnumerateDirectories(shared).Select(Path.GetFileName).OfType<string>());
        }

        foreach (var v in versions)
        {
            var dot = v.IndexOf('.');
            if (int.TryParse(dot < 0 ? v : v[..dot], out var m))
            {
                yield return m;
            }
        }
    }
}
