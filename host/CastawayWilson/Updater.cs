using System.IO.Compression;
using System.Net;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text.Json;

namespace CastawayWilson;

/// <summary>The latest release on GitHub, and whether it is newer than this build.</summary>
internal sealed record ReleaseInfo(Version Version, string Tag, string PageUrl, string? AssetUrl, string? AssetName, string? Sha256)
{
    public bool IsNewer => Version > Updater.CurrentVersion;

    public bool HasPackage => AssetUrl is not null;
}

internal sealed class UpdateException(string message, Exception? inner = null) : Exception(message, inner);

/// <summary>
/// Self-update from GitHub Releases. A release carries a zip asset named
/// <c>CastawayWilson-&lt;version&gt;-win-x64.zip</c> with the .scr, the .exe and the web folder
/// (built by .github/workflows/release.yml).
/// <list type="number">
/// <item><see cref="CheckAsync"/> reads the latest release from the GitHub REST API.</item>
/// <item><see cref="DownloadAsync"/> fetches the zip, checks its SHA-256 against the digest GitHub
/// publishes, and unpacks it into %LOCALAPPDATA%\CastawayWilson\Updates\&lt;version&gt;.</item>
/// <item><see cref="TryApplyStaged"/> copies the unpacked files over the install folder. A running
/// executable cannot be overwritten but can be renamed, so every replaced file is first renamed to
/// <c>*.old</c>; <see cref="CleanupOldFiles"/> deletes those on a later start.</item>
/// </list>
/// </summary>
internal static class Updater
{
    public const string Repository = "ITMarco/castaway-wilson";
    public const string ReleasesPage = $"https://github.com/{Repository}/releases";

    private const string AssetSuffix = "-win-x64.zip";
    private const string ReadyMarker = ".ready";
    private const string OldSuffix = ".old";

    /// <summary>
    /// Written into the package by build.ps1: the major version of the .NET Desktop Runtime the new
    /// build needs (such as "10"), or "self-contained". A package without it predates the check.
    /// </summary>
    public const string RuntimeMarker = "runtime.txt";

    /// <summary>Automatic checks happen at most this often (unauthenticated API calls are limited to 60 an hour).</summary>
    public static readonly TimeSpan CheckInterval = TimeSpan.FromHours(24);

    public static Version CurrentVersion { get; } = Normalize(typeof(Updater).Assembly.GetName().Version ?? new Version(0, 0, 0));

    public static string InstallFolder => AppContext.BaseDirectory;

    private static string UpdatesFolder => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "CastawayWilson",
        "Updates");

    /// <summary>Reads the latest (non-pre-release) release.</summary>
    public static async Task<ReleaseInfo> CheckAsync(CancellationToken cancellationToken = default)
    {
        using var http = CreateClient(TimeSpan.FromSeconds(30));
        HttpResponseMessage response;
        try
        {
            response = await http.GetAsync($"https://api.github.com/repos/{Repository}/releases/latest", cancellationToken);
        }
        catch (HttpRequestException ex)
        {
            throw new UpdateException("Could not reach GitHub.", ex);
        }

        using (response)
        {
            if (response.StatusCode == HttpStatusCode.NotFound)
            {
                throw new UpdateException("No releases found on GitHub (the repository may still be private).");
            }

            if (response.StatusCode is HttpStatusCode.Forbidden or HttpStatusCode.TooManyRequests)
            {
                throw new UpdateException("GitHub refused the check (rate limit). Try again in an hour.");
            }

            if (!response.IsSuccessStatusCode)
            {
                throw new UpdateException($"GitHub answered {(int)response.StatusCode} {response.ReasonPhrase}.");
            }

            await using var stream = await response.Content.ReadAsStreamAsync(cancellationToken);
            using var json = await JsonDocument.ParseAsync(stream, cancellationToken: cancellationToken);
            return ParseRelease(json.RootElement);
        }
    }

    internal static ReleaseInfo ParseRelease(JsonElement release)
    {
        var tag = release.GetProperty("tag_name").GetString() ?? string.Empty;
        if (!TryParseVersion(tag, out var version))
        {
            throw new UpdateException($"The latest release tag '{tag}' is not a version number.");
        }

        var page = release.TryGetProperty("html_url", out var html) ? html.GetString() ?? ReleasesPage : ReleasesPage;

        if (release.TryGetProperty("assets", out var assets))
        {
            foreach (var asset in assets.EnumerateArray())
            {
                var name = asset.GetProperty("name").GetString();
                if (name is null || !name.EndsWith(AssetSuffix, StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                var url = asset.GetProperty("browser_download_url").GetString();
                string? sha256 = null;
                if (asset.TryGetProperty("digest", out var digest) && digest.GetString() is { } d &&
                    d.StartsWith("sha256:", StringComparison.OrdinalIgnoreCase))
                {
                    sha256 = d["sha256:".Length..];
                }

                return new ReleaseInfo(version, tag, page, url, name, sha256);
            }
        }

        return new ReleaseInfo(version, tag, page, null, null, null);
    }

    /// <summary>Downloads and unpacks the release, ready for <see cref="TryApplyStaged"/>.</summary>
    public static async Task DownloadAsync(ReleaseInfo release, CancellationToken cancellationToken = default)
    {
        if (release.AssetUrl is null)
        {
            throw new UpdateException($"Release {release.Tag} has no {AssetSuffix} package.");
        }

        var uri = new Uri(release.AssetUrl);
        if (uri.Scheme != Uri.UriSchemeHttps || !uri.Host.Equals("github.com", StringComparison.OrdinalIgnoreCase))
        {
            throw new UpdateException($"Refusing to download from {uri.Host}.");
        }

        Directory.CreateDirectory(UpdatesFolder);
        var target = Path.Combine(UpdatesFolder, release.Version.ToString());
        if (File.Exists(Path.Combine(target, ReadyMarker)))
        {
            return;
        }

        var zipPath = target + ".zip";
        try
        {
            using (var http = CreateClient(TimeSpan.FromMinutes(10)))
            using (var response = await http.GetAsync(uri, HttpCompletionOption.ResponseHeadersRead, cancellationToken))
            {
                response.EnsureSuccessStatusCode();
                await using var file = File.Create(zipPath);
                await response.Content.CopyToAsync(file, cancellationToken);
            }

            if (release.Sha256 is not null)
            {
                await using var file = File.OpenRead(zipPath);
                var hash = Convert.ToHexString(await SHA256.HashDataAsync(file, cancellationToken));
                if (!hash.Equals(release.Sha256, StringComparison.OrdinalIgnoreCase))
                {
                    throw new UpdateException("The downloaded package does not match GitHub's checksum.");
                }
            }

            if (Directory.Exists(target))
            {
                Directory.Delete(target, recursive: true);
            }

            // ExtractToDirectory refuses entries that would land outside the target folder.
            ZipFile.ExtractToDirectory(zipPath, target);

            if (!File.Exists(Path.Combine(target, "CastawayWilson.scr")) || !File.Exists(Path.Combine(target, "web", "index.html")))
            {
                Directory.Delete(target, recursive: true);
                throw new UpdateException("The package is missing CastawayWilson.scr or web\\index.html.");
            }

            File.WriteAllText(Path.Combine(target, ReadyMarker), release.Tag);
        }
        catch (HttpRequestException ex)
        {
            throw new UpdateException("The download failed.", ex);
        }
        finally
        {
            TryDeleteFile(zipPath);
        }
    }

    /// <summary>
    /// Refuses an update whose host needs a newer .NET Desktop Runtime than this PC has, so a runtime
    /// upgrade (such as .NET 8 to 10) never leaves a screensaver that cannot start. The update stays
    /// staged and goes in once the runtime is installed.
    /// </summary>
    private static void EnsureRuntimeFor(string source, Version version)
    {
        var marker = Path.Combine(source, RuntimeMarker);
        if (!File.Exists(marker))
        {
            return;
        }

        var needed = File.ReadAllText(marker).Trim();
        if (!int.TryParse(needed, out var major) || DesktopRuntime.HasMajorAtLeast(major))
        {
            return;
        }

        throw new UpdateException(
            $"Version {version} needs the .NET {major} Desktop Runtime (x64). Install it from " +
            $"https://dotnet.microsoft.com/download/dotnet/{major}.0 and the update goes in on the next run.");
    }

    /// <summary>The newest unpacked update that is newer than this build, if any.</summary>
    public static Version? StagedVersion()
    {
        if (!Directory.Exists(UpdatesFolder))
        {
            return null;
        }

        return Directory.EnumerateDirectories(UpdatesFolder)
            .Where(dir => File.Exists(Path.Combine(dir, ReadyMarker)))
            .Select(dir => TryParseVersion(Path.GetFileName(dir), out var v) ? v : null)
            .Where(v => v is not null && v > CurrentVersion)
            .Max();
    }

    /// <summary>
    /// Copies the newest staged update over the install folder. Returns the installed version, or
    /// null when there is nothing to install. Throws <see cref="UpdateException"/> when the folder
    /// cannot be written; every file is then put back as it was.
    /// </summary>
    public static Version? TryApplyStaged()
    {
        var version = StagedVersion();
        if (version is null)
        {
            return null;
        }

        var source = Path.Combine(UpdatesFolder, version.ToString());
        EnsureRuntimeFor(source, version);
        var install = InstallFolder;
        EnsureWritable(install);

        var newFiles = Directory.EnumerateFiles(source, "*", SearchOption.AllDirectories)
            .Select(path => Path.GetRelativePath(source, path))
            .Where(rel => rel != ReadyMarker)
            .ToList();

        // Files of the old engine that the new one no longer has are retired as well.
        var newSet = new HashSet<string>(newFiles, StringComparer.OrdinalIgnoreCase);
        var webFolder = Path.Combine(install, "web");
        var retired = Directory.Exists(webFolder)
            ? Directory.EnumerateFiles(webFolder, "*", SearchOption.AllDirectories)
                .Select(path => Path.GetRelativePath(install, path))
                .Where(rel => !rel.EndsWith(OldSuffix, StringComparison.OrdinalIgnoreCase) && !newSet.Contains(rel))
                .ToList()
            : [];

        var moved = new List<string>();
        var copied = new List<string>();
        try
        {
            foreach (var rel in newFiles.Concat(retired))
            {
                var target = Path.Combine(install, rel);
                if (File.Exists(target))
                {
                    var old = target + OldSuffix;
                    TryDeleteFile(old);
                    File.Move(target, old);
                    moved.Add(target);
                }
            }

            foreach (var rel in newFiles)
            {
                var target = Path.Combine(install, rel);
                Directory.CreateDirectory(Path.GetDirectoryName(target)!);
                File.Copy(Path.Combine(source, rel), target);
                copied.Add(target);
            }
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            foreach (var target in copied)
            {
                TryDeleteFile(target);
            }

            foreach (var target in moved)
            {
                try { File.Move(target + OldSuffix, target, overwrite: true); } catch (IOException) { } catch (UnauthorizedAccessException) { }
            }

            throw new UpdateException($"Could not update the files in {install}: {ex.Message}", ex);
        }

        // Older staged versions are no use any more.
        foreach (var dir in Directory.EnumerateDirectories(UpdatesFolder))
        {
            try { Directory.Delete(dir, recursive: true); } catch (IOException) { } catch (UnauthorizedAccessException) { }
        }

        return version;
    }

    /// <summary>Deletes the *.old files a previous update left behind (once nothing runs them).</summary>
    public static void CleanupOldFiles()
    {
        try
        {
            foreach (var old in Directory.EnumerateFiles(InstallFolder, "*" + OldSuffix, SearchOption.AllDirectories))
            {
                TryDeleteFile(old);
            }
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }

    /// <summary>
    /// The silent path used while the screensaver runs: check (at most once per <see cref="CheckInterval"/>)
    /// and download a newer release. Never throws.
    /// </summary>
    public static async Task CheckAndDownloadInBackgroundAsync(Settings settings)
    {
        try
        {
            if (!settings.AutoUpdate || DateTime.UtcNow - settings.LastUpdateCheck < CheckInterval)
            {
                return;
            }

            settings.LastUpdateCheck = DateTime.UtcNow;
            settings.SaveLastUpdateCheck();

            var release = await CheckAsync();
            if (release.IsNewer && release.HasPackage)
            {
                await DownloadAsync(release);
            }
        }
        catch (Exception)
        {
            // A screensaver has nobody to tell; the next check is tomorrow.
        }
    }

    public static bool TryParseVersion(string text, out Version version)
    {
        var trimmed = text.Trim().TrimStart('v', 'V');
        var dash = trimmed.IndexOfAny(['-', '+']);
        if (dash >= 0)
        {
            trimmed = trimmed[..dash];
        }

        if (!trimmed.Contains('.'))
        {
            trimmed += ".0";
        }

        if (Version.TryParse(trimmed, out var parsed))
        {
            version = Normalize(parsed);
            return true;
        }

        version = new Version(0, 0, 0);
        return false;
    }

    /// <summary>Major.Minor.Patch, so "1.1" equals "1.1.0" and the assembly's "1.1.0.0".</summary>
    private static Version Normalize(Version v) => new(v.Major, v.Minor, Math.Max(v.Build, 0));

    private static HttpClient CreateClient(TimeSpan timeout)
    {
        var http = new HttpClient { Timeout = timeout };
        http.DefaultRequestHeaders.UserAgent.Add(new ProductInfoHeaderValue("CastawayWilson", CurrentVersion.ToString()));
        http.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
        http.DefaultRequestHeaders.Add("X-GitHub-Api-Version", "2022-11-28");
        return http;
    }

    private static void EnsureWritable(string folder)
    {
        var probe = Path.Combine(folder, $".write-test-{Guid.NewGuid():N}");
        try
        {
            File.WriteAllText(probe, string.Empty);
            File.Delete(probe);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            throw new UpdateException(
                $"Cannot write to {folder}. Move the screensaver to a folder you own, or download the update from {ReleasesPage}.", ex);
        }
    }

    private static void TryDeleteFile(string path)
    {
        try
        {
            if (File.Exists(path))
            {
                File.Delete(path);
            }
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }
}
