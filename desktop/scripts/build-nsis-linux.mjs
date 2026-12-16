import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const desktopDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(desktopDir, '..');

const pkg = JSON.parse(fs.readFileSync(path.join(desktopDir, 'package.json'), 'utf8'));
const version = pkg.version || '1.0.0';
const unpackedDir = path.join(desktopDir, 'dist', 'win-unpacked');
const iconPath = path.join(desktopDir, 'assets', 'icon.ico');
const outFileDist = path.join(desktopDir, 'dist', `Noor-Setup-${version}.exe`);
const outFileRoot = path.join(repoRoot, `Noor-Setup-${version}.exe`);

function findNsisDir() {
  const cacheRoot = path.join(os.homedir(), '.cache', 'electron-builder');
  if (!fs.existsSync(cacheRoot)) return null;
  for (const entry of fs.readdirSync(cacheRoot)) {
    if (!entry.startsWith('nsis-')) continue;
    const base = path.join(cacheRoot, entry);
    if (!fs.statSync(base).isDirectory()) continue;
    for (const sub of fs.readdirSync(base)) {
      const candidate = path.join(base, sub);
      const makensisBin = path.join(candidate, 'linux', 'makensis');
      if (fs.existsSync(makensisBin)) {
        return { nsisDir: candidate, makensisBin };
      }
    }
  }
  return null;
}

if (!fs.existsSync(path.join(unpackedDir, 'Noor.exe'))) {
  console.log('Packaging win-unpacked with electron-builder...');
  execFileSync(
    'npx',
    [
      'electron-builder',
      '--config',
      'electron-builder.config.cjs',
      '--win',
      'dir',
      '--publish',
      'never',
      '-c.win.signAndEditExecutable=false',
    ],
    { cwd: desktopDir, stdio: 'inherit' }
  );
}

const nsis = findNsisDir();
if (!nsis) {
  throw new Error(
    'Could not locate electron-builder NSIS toolchain in ~/.cache/electron-builder. Run electron-builder once or build on Windows.'
  );
}

fs.mkdirSync(path.dirname(outFileDist), { recursive: true });

const nsiScript = `
Unicode True
!include "MUI2.nsh"
!include "FileFunc.nsh"

Name "Noor"
OutFile "${outFileDist}"
InstallDir "$LOCALAPPDATA\\Programs\\Noor"
InstallDirRegKey HKCU "Software\\Noor" "InstallDir"
RequestExecutionLevel user
SetCompressor zlib

!define MUI_ICON "${iconPath}"
!define MUI_UNICON "${iconPath}"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\\Noor.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Launch Noor Desktop"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

VIProductVersion "${version}.0"
VIAddVersionKey "ProductName" "Noor"
VIAddVersionKey "CompanyName" "Noor App"
VIAddVersionKey "FileDescription" "Noor Desktop Setup"
VIAddVersionKey "FileVersion" "${version}"
VIAddVersionKey "ProductVersion" "${version}"

Section "Noor Desktop" SecMain
  SectionIn RO
  SetOutPath "$INSTDIR"
  File /r "${unpackedDir}\\*.*"
  File "/oname=$INSTDIR\\noor.ico" "${iconPath}"

  WriteRegStr HKCU "Software\\Noor" "InstallDir" "$INSTDIR"
  WriteUninstaller "$INSTDIR\\Uninstall Noor.exe"

  CreateDirectory "$SMPROGRAMS\\Noor"
  CreateShortcut "$SMPROGRAMS\\Noor\\Noor.lnk" "$INSTDIR\\Noor.exe" "" "$INSTDIR\\noor.ico" 0
  CreateShortcut "$SMPROGRAMS\\Noor\\Uninstall Noor.lnk" "$INSTDIR\\Uninstall Noor.exe" "" "$INSTDIR\\noor.ico" 0
  CreateShortcut "$DESKTOP\\Noor.lnk" "$INSTDIR\\Noor.exe" "" "$INSTDIR\\noor.ico" 0

  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor" "DisplayName" "Noor"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor" "DisplayVersion" "${version}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor" "Publisher" "Noor App"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor" "DisplayIcon" "$INSTDIR\\noor.ico"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor" "UninstallString" '"$INSTDIR\\Uninstall Noor.exe"'
  WriteRegDWORD HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor" "NoModify" 1
  WriteRegDWORD HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor" "NoRepair" 1

  \${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor" "EstimatedSize" "$0"
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\\Noor.lnk"
  Delete "$SMPROGRAMS\\Noor\\Noor.lnk"
  Delete "$SMPROGRAMS\\Noor\\Uninstall Noor.lnk"
  RMDir "$SMPROGRAMS\\Noor"

  RMDir /r "$INSTDIR"

  DeleteRegKey HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Noor"
  DeleteRegKey HKCU "Software\\Noor"
SectionEnd
`;

const nsiPath = path.join(desktopDir, 'dist', 'installer.nsi');
fs.writeFileSync(nsiPath, nsiScript, 'utf8');

console.log(`Building Windows installer with NSIS (${nsis.makensisBin})...`);
execFileSync(nsis.makensisBin, [nsiPath], {
  cwd: desktopDir,
  env: { ...process.env, NSISDIR: nsis.nsisDir },
  stdio: 'inherit',
});

fs.copyFileSync(outFileDist, outFileRoot);
fs.unlinkSync(nsiPath);

const sizeMb = (fs.statSync(outFileRoot).size / (1024 * 1024)).toFixed(1);
console.log(`Windows .exe installer created (${sizeMb} MB):`);
console.log(` - ${outFileRoot}`);
console.log(` - ${outFileDist}`);
