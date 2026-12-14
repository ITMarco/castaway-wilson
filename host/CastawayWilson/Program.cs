namespace CastawayWilson;

internal static class Program
{
    [STAThread]
    private static void Main(string[] args)
    {
        CrashLog.Install();
        ApplicationConfiguration.Initialize();
        var command = ScreensaverArgs.Parse(args);
        var settings = Settings.Load();

        switch (command.Mode)
        {
            case ScreensaverMode.Run:
                RunFullScreen(settings);
                break;

            case ScreensaverMode.Preview:
                if (command.ParentHandle != IntPtr.Zero)
                {
                    Application.Run(new ScreensaverForm(settings, command.ParentHandle));
                }
                break;

            default:
                Updater.CleanupOldFiles();
                Application.Run(new SettingsForm(settings));
                break;
        }
    }

    /// <summary>
    /// One borderless window per monitor; any of them asking to exit closes all.
    /// Meanwhile a newer release is downloaded in the background (at most once a day), and it is
    /// installed once the windows have closed, so the next run is the new version.
    /// </summary>
    private static void RunFullScreen(Settings settings)
    {
        // Started by hand (/s from a prompt), the screensaver is not known to Windows as running, so at
        // the idle timeout Windows starts a second copy on top of it. One full-screen copy is enough.
        using var single = new Mutex(initiallyOwned: true, @"Local\CastawayWilson.FullScreen", out var first);
        if (!first)
        {
            CrashLog.Write("Full-screen copy already running; this one exits.");
            return;
        }

        Updater.CleanupOldFiles();
        _ = Task.Run(() => Updater.CheckAndDownloadInBackgroundAsync(settings));

        var forms = Screen.AllScreens.Select(screen => new ScreensaverForm(settings, screen)).ToList();
        foreach (var form in forms)
        {
            form.ExitRequested += (_, _) => Application.Exit();
            form.Show();
        }

        Application.Run();

        foreach (var form in forms)
        {
            form.Dispose();
        }

        if (settings.AutoUpdate)
        {
            try
            {
                Updater.TryApplyStaged();
            }
            catch (UpdateException)
            {
                // Folder not writable: the settings dialog explains it when the user checks for updates.
            }
            catch (Exception ex)
            {
                CrashLog.Write("Applying staged update", ex);
            }
        }
    }
}
