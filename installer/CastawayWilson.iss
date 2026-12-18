; Inno Setup script for the Castaway Wilson screensaver (Inno Setup 6.3 or later).
;
; Normally built by build.ps1:   ./build.ps1 -Version 1.3.0 -Installer
; By hand, after ./build.ps1:    ISCC.exe /DAppVersion=1.3.0 installer\CastawayWilson.iss
;
; It installs per user into %LOCALAPPDATA%\Programs\CastawayWilson, without admin rights, so the
; built-in auto-updater (Updater.cs) can keep writing new versions into the same folder.
;
; Prerequisites: when the .NET 10 Desktop Runtime (x64) is missing, setup downloads Microsoft's
; installer and runs it. That one installs for the whole machine, so Windows asks for admin rights
; (a UAC prompt) for that step only; Wilson himself still installs per user. A missing WebView2
; Runtime is installed the same way, without a prompt (Microsoft's bootstrapper installs it per
; user). If either cannot be installed (no internet, the UAC prompt declined), setup says so,
; offers the download page and carries on.

#ifndef SourceDir
  #define SourceDir AddBackslash(SourcePath) + "..\dist"
#endif
#ifndef OutputDir
  #define OutputDir SourceDir
#endif
#ifndef AppVersion
  #define AppVersion GetVersionNumbersString(AddBackslash(SourceDir) + "CastawayWilson.exe")
#endif

#define AppName "Castaway Wilson"
#define AppExe "CastawayWilson.exe"
#define AppScr "CastawayWilson.scr"
#define AppUrl "https://github.com/ITMarco/castaway-wilson"

[Setup]
; Never change AppId: Windows uses it to recognise an existing install for upgrades and uninstall.
AppId={{6B0E2F4C-8C1D-4E7A-9B3F-2D5A71C4E8B9}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher=ITMarco
AppPublisherURL={#AppUrl}
AppSupportURL={#AppUrl}/issues
AppUpdatesURL={#AppUrl}/releases
VersionInfoVersion={#AppVersion}
; Per user, no UAC prompt. {autopf} then means %LOCALAPPDATA%\Programs. No space in the folder
; name: Windows stores the screensaver path in the registry and some versions trip over spaces.
PrivilegesRequired=lowest
DefaultDirName={autopf}\CastawayWilson
DisableDirPage=auto
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
WizardStyle=modern
SetupIconFile=..\host\CastawayWilson\castaway.ico
Compression=lzma2/max
SolidCompression=yes
CloseApplications=yes
UninstallDisplayIcon={app}\{#AppExe}
UninstallDisplayName={#AppName}
OutputDir={#OutputDir}
OutputBaseFilename=CastawayWilson-{#AppVersion}-setup

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Put the story picker on the desktop"; GroupDescription: "Shortcuts:"; Flags: unchecked

[Files]
Source: "{#SourceDir}\{#AppExe}"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#SourceDir}\{#AppScr}"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#SourceDir}\web\*"; DestDir: "{app}\web"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#AppName} story picker"; Filename: "{app}\{#AppExe}"; Comment: "Pick a story and watch it in a window"
Name: "{group}\{#AppName} settings"; Filename: "{app}\{#AppScr}"; Parameters: "/c"; Comment: "Look, time of day and updates"
Name: "{group}\Uninstall {#AppName}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#AppName} story picker"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon

[Run]
; The same thing as right-click > Install on the .scr: selects it and opens Screen Saver Settings.
Filename: "{sys}\rundll32.exe"; Parameters: "desk.cpl,InstallScreenSaver {app}\{#AppScr}"; Description: "Make Castaway Wilson my screensaver (opens Screen Saver Settings)"; Flags: postinstall nowait skipifsilent
Filename: "{app}\{#AppExe}"; Description: "Open the story picker"; Flags: postinstall nowait skipifsilent unchecked

[UninstallDelete]
; The auto-updater may add engine files and leaves *.old copies behind; take those too.
Type: filesandordirs; Name: "{app}\web"
Type: files; Name: "{app}\*.old"
Type: dirifempty; Name: "{app}"

[Code]
const
  DesktopRuntimeUrl = 'https://dotnet.microsoft.com/download/dotnet/10.0';
  WebView2Url = 'https://developer.microsoft.com/microsoft-edge/webview2/';
  { Microsoft's evergreen links: the latest .NET 10 Desktop Runtime installer (the same aka.ms form
    the official dotnet-install script uses) and the WebView2 Evergreen bootstrapper. }
  DesktopRuntimeExeUrl = 'https://aka.ms/dotnet/10.0/windowsdesktop-runtime-win-x64.exe';
  DesktopRuntimeExe = 'windowsdesktop-runtime-win-x64.exe';
  WebView2ExeUrl = 'https://go.microsoft.com/fwlink/p/?LinkId=2124703';
  WebView2Exe = 'MicrosoftEdgeWebview2Setup.exe';
  WebView2ClientKey = 'Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
  DesktopKey = 'Control Panel\Desktop';

{ The host is framework-dependent: it needs the .NET 10 Desktop Runtime (x64), or a newer major one
  (the host rolls forward to it). }
const
  NeededDesktopMajor = 10;

function MajorOf(const Version: String): Integer;
var
  Dot: Integer;
begin
  Dot := Pos('.', Version);
  if Dot > 0 then
    Result := StrToIntDef(Copy(Version, 1, Dot - 1), 0)
  else
    Result := StrToIntDef(Version, 0);
end;

function HasDesktopRuntime: Boolean;
var
  Names: TArrayOfString;
  I: Integer;
  FindRec: TFindRec;
begin
  Result := False;
  if RegGetValueNames(HKLM64, 'SOFTWARE\dotnet\Setup\InstalledVersions\x64\sharedfx\Microsoft.WindowsDesktop.App', Names) then
    for I := 0 to GetArrayLength(Names) - 1 do
      if MajorOf(Names[I]) >= NeededDesktopMajor then
      begin
        Result := True;
        Exit;
      end;
  if FindFirst(ExpandConstant('{commonpf64}\dotnet\shared\Microsoft.WindowsDesktop.App\*'), FindRec) then
  try
    repeat
      if MajorOf(FindRec.Name) >= NeededDesktopMajor then
      begin
        Result := True;
        Exit;
      end;
    until not FindNext(FindRec);
  finally
    FindClose(FindRec);
  end;
end;

{ WebView2 ships with Windows 10 and 11, but can be missing on stripped-down installs. }
function HasWebView2: Boolean;
var
  Version: String;
begin
  Result :=
    (RegQueryStringValue(HKLM64, 'SOFTWARE\WOW6432Node\' + WebView2ClientKey, 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0')) or
    (RegQueryStringValue(HKCU, 'Software\' + WebView2ClientKey, 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0'));
end;

procedure OfferDownload(const What, Url: String);
var
  ErrorCode: Integer;
begin
  if WizardSilent then
  begin
    Log(What + ' was not found. Get it from ' + Url);
    Exit;
  end;
  if MsgBox(What + ' is missing on this PC, and Wilson cannot leave the island without it.' + #13#10#13#10 +
            'Open the download page now? Setup carries on either way; install it before the screensaver first runs.',
            mbConfirmation, MB_YESNO) = IDYES then
    ShellExec('open', Url, '', '', SW_SHOWNORMAL, ewNoWait, ErrorCode);
end;

{ ------------------------------------------------------------ prerequisites }
var
  DownloadPage: TDownloadWizardPage;
  NeedRuntime, NeedWebView2: Boolean;

function OnDownloadProgress(const Url, FileName: String; const Progress, ProgressMax: Int64): Boolean;
begin
  Result := True;
end;

function InitializeSetup: Boolean;
begin
  Result := True;
  NeedRuntime := not HasDesktopRuntime;
  NeedWebView2 := not HasWebView2;
end;

procedure InitializeWizard;
begin
  DownloadPage := CreateDownloadPage('Getting what Wilson needs',
    'Downloading Microsoft components the screensaver runs on.', @OnDownloadProgress);
end;

{ The Ready page says what else will happen. }
function UpdateReadyMemo(Space, NewLine, MemoUserInfoInfo, MemoDirInfo, MemoTypeInfo,
  MemoComponentsInfo, MemoGroupInfo, MemoTasksInfo: String): String;
begin
  Result := MemoDirInfo + NewLine;
  if MemoTasksInfo <> '' then Result := Result + NewLine + MemoTasksInfo + NewLine;
  if NeedRuntime or NeedWebView2 then
  begin
    Result := Result + NewLine + 'Also downloaded and installed from Microsoft:' + NewLine;
    if NeedRuntime then
      Result := Result + Space + '.NET 10 Desktop Runtime (x64) - Windows will ask for admin rights for this' + NewLine;
    if NeedWebView2 then
      Result := Result + Space + 'Microsoft Edge WebView2 Runtime' + NewLine;
  end;
end;

{ Download one installer to the temp folder: through the download page (with progress) when the wizard
  shows, straight away in a silent install. False if it failed. }
function FetchPrerequisite(const Url, FileName: String; UsePage: Boolean): Boolean;
begin
  Result := True;
  try
    if not UsePage then
      DownloadTemporaryFile(Url, FileName, '', nil)
    else
    begin
      DownloadPage.Clear;
      DownloadPage.Add(Url, FileName, '');
      DownloadPage.Show;
      try
        DownloadPage.Download;
      finally
        DownloadPage.Hide;
      end;
    end;
  except
    Log('Download of ' + Url + ' failed: ' + GetExceptionMessage);
    Result := False;
  end;
end;

var
  GotRuntime, GotWebView2, Fetched: Boolean;

{ Download on Next at the Ready page, where the download page can show its progress. }
function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = wpReady then
  begin
    if NeedRuntime then GotRuntime := FetchPrerequisite(DesktopRuntimeExeUrl, DesktopRuntimeExe, True);
    if NeedWebView2 then GotWebView2 := FetchPrerequisite(WebView2ExeUrl, WebView2Exe, True);
    Fetched := True;
  end;
end;

{ Run a downloaded installer and wait for it. Elevated: through the UAC prompt (verb runas), since
  setup itself runs without admin rights. The .NET installer returns 0 (done) or 3010 (done, a
  restart is pending); 1223 / 1602 mean the prompt or the install was cancelled. }
function RunPrerequisite(const FileName, Params: String; Elevated: Boolean; var Code: Integer): Boolean;
var
  Verb: String;
begin
  if Elevated then Verb := 'runas' else Verb := 'open';
  Result := ShellExec(Verb, ExpandConstant('{tmp}\') + FileName, Params, '', SW_SHOWNORMAL, ewWaitUntilTerminated, Code);
  Log(FileName + ' ' + Params + ': started=' + IntToStr(Ord(Result)) + ', code=' + IntToStr(Code));
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  Code: Integer;
begin
  Result := '';
  { a silent install never showed the Ready page: download now }
  if not Fetched then
  begin
    if NeedRuntime then GotRuntime := FetchPrerequisite(DesktopRuntimeExeUrl, DesktopRuntimeExe, False);
    if NeedWebView2 then GotWebView2 := FetchPrerequisite(WebView2ExeUrl, WebView2Exe, False);
    Fetched := True;
  end;
  if NeedRuntime then
  begin
    if GotRuntime and RunPrerequisite(DesktopRuntimeExe, '/install /quiet /norestart', True, Code) and (Code = 3010) then
      NeedsRestart := True;
    NeedRuntime := not HasDesktopRuntime;
    if NeedRuntime then
      OfferDownload('The .NET 10 Desktop Runtime (x64) could not be installed automatically, so it', DesktopRuntimeUrl);
  end;
  if NeedWebView2 then
  begin
    if GotWebView2 then RunPrerequisite(WebView2Exe, '/silent /install', False, Code);
    NeedWebView2 := not HasWebView2;
    if NeedWebView2 then
      OfferDownload('The Microsoft Edge WebView2 Runtime could not be installed automatically, so it', WebView2Url);
  end;
end;

{ On uninstall: stop Windows from pointing at a screensaver that is gone, and offer to forget settings. }
procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  Current: String;
begin
  if CurUninstallStep <> usPostUninstall then
    Exit;

  if RegQueryStringValue(HKCU, DesktopKey, 'SCRNSAVE.EXE', Current) and
     (Pos('castawaywilson.scr', Lowercase(Current)) > 0) then
    RegDeleteValue(HKCU, DesktopKey, 'SCRNSAVE.EXE');

  if not UninstallSilent then
    if MsgBox('Also remove your settings and what the island remembers (stories seen, Forest, the goldfish)?',
              mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES then
    begin
      RegDeleteKeyIncludingSubkeys(HKCU, 'Software\CastawayWilson');
      DelTree(ExpandConstant('{localappdata}\CastawayWilson'), True, True, True);
    end;
end;
