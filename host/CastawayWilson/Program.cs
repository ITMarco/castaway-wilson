namespace CastawayWilson;

internal static class Program
{
    [STAThread]
    private static void Main(string[] args)
    {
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
                Application.Run(new SettingsForm(settings));
                break;
        }
    }

    /// <summary>One borderless window per monitor; any of them asking to exit closes all.</summary>
    private static void RunFullScreen(Settings settings)
    {
        var forms = Screen.AllScreens.Select(screen => new ScreensaverForm(settings, screen)).ToList();
        foreach (var form in forms)
        {
            form.ExitRequested += (_, _) => Application.Exit();
            form.Show();
        }

        Application.Run();
    }
}
