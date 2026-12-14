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

            case ScreensaverMode.StoryPicker:
                Updater.CleanupOldFiles();
                Application.Run(ScreensaverForm.CreateStoryPicker(settings));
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
