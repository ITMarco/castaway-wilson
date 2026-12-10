using System.Text;

namespace CastawayWilson;

/// <summary>
/// Last line of defence: anything that escapes is written to
/// %LOCALAPPDATA%\CastawayWilson\Logs\CastawayWilson.log instead of showing the .NET
/// "unhandled exception" dialog. A screensaver has nobody to click that dialog away.
/// </summary>
internal static class CrashLog
{
    private const long MaxBytes = 512 * 1024;
    private static readonly object s_lock = new();

    public static string LogFolder => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "CastawayWilson",
        "Logs");

    public static string LogPath => Path.Combine(LogFolder, "CastawayWilson.log");

    /// <summary>Call first thing in Main, before any window exists.</summary>
    public static void Install()
    {
        // UI-thread exceptions go to ThreadException (logged, the app keeps running) instead of the dialog.
        Application.SetUnhandledExceptionMode(UnhandledExceptionMode.CatchException);
        Application.ThreadException += (_, e) => Write("UI thread", e.Exception);

        // Exceptions on other threads cannot be survived, but they are written down before the process ends.
        AppDomain.CurrentDomain.UnhandledException += (_, e) =>
            Write(e.IsTerminating ? "Background thread (terminating)" : "Background thread", e.ExceptionObject as Exception);

        // A faulted task nobody awaited.
        TaskScheduler.UnobservedTaskException += (_, e) =>
        {
            Write("Unobserved task", e.Exception);
            e.SetObserved();
        };
    }

    public static void Write(string context, Exception? exception) =>
        Write($"{context}: {exception?.ToString() ?? "(no exception object)"}");

    public static void Write(string message)
    {
        try
        {
            lock (s_lock)
            {
                Directory.CreateDirectory(LogFolder);
                var info = new FileInfo(LogPath);
                if (info.Exists && info.Length > MaxBytes)
                {
                    File.Move(LogPath, LogPath + ".1", overwrite: true);
                }

                var line = $"{DateTime.Now:yyyy-MM-dd HH:mm:ss.fff} [{Environment.ProcessId}] v{Updater.CurrentVersion} {message}{Environment.NewLine}";
                File.AppendAllText(LogPath, line, Encoding.UTF8);
            }
        }
        catch
        {
            // Logging must never be the thing that crashes the screensaver.
        }
    }
}
