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
    /// Wilson plays on the primary monitor only; every other monitor gets a plain black window.
    /// Any of them asking to exit closes all.
    /// Meanwhile a newer release is downloaded in the background (at most once a day), and it is
    /// installed once the windows have closed, so the next run is the new version.
    /// </summary>
    private static void RunFullScreen(Settings settings)
    {
        Updater.CleanupOldFiles();
        _ = Task.Run(() => Updater.CheckAndDownloadInBackgroundAsync(settings));

        var primary = Screen.PrimaryScreen ?? Screen.AllScreens[0];
        var wilson = new ScreensaverForm(settings, primary);
        wilson.ExitRequested += (_, _) => Application.Exit();

        var forms = new List<Form> { wilson };
        foreach (var screen in Screen.AllScreens.Where(s => !s.Equals(primary)))
        {
            var blank = new BlankScreenForm(screen);
            blank.ExitRequested += (_, _) => Application.Exit();
            forms.Add(blank);
        }

        // Black screens first, so Wilson's window ends up in front and keeps the keyboard focus.
        foreach (var form in forms.Skip(1))
        {
            form.Show();
        }
        wilson.Show();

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
