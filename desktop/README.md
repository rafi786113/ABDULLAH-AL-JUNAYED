# Noor Windows Desktop (Electron)

This separate Electron wrapper packages the live **Noor** web application as a native Windows desktop app (`Noor-Setup-<version>.exe` & `Noor-Portable-<version>.exe`) without modifying or affecting the website or Android APK.

## How Cross-Platform Sync Works

- **Same Live Server & APIs**: Connects to `https://nurapp03.ai.studio` (with automatic failover to the live Cloud Run endpoint).
- **Same Firebase Backend, Auth & Firestore Database**: Uses your exact Firebase project (`friendly-century-t01dl`) and Firestore database (`ai-studio-nurapp03-31af7997-100b-4fad-9d64-c603b281ead1`), so Google Sign-In, bookmarks, analysis history, study notes, and user profiles stay in live real-time sync across Web, Android APK, and Windows.
- **Automatic Live Content + Binary Updates**:
  - Live server/UI/Quran/Hadith updates appear automatically on launch or refresh.
  - Native Windows desktop shell updates are delivered automatically via `electron-updater` when a new version tag (e.g. `v1.0.1`) is pushed to GitHub Releases.

## Local Usage (Windows / Dev)

```bash
cd desktop
npm install
npm start
```

To test against the local Express dev server (`http://127.0.0.1:3000`):

```bash
cd desktop
npm run dev
```

To build the Windows `.exe` installer locally on Windows:

```bash
cd desktop
npm run dist:win
```

Output installers are written to `desktop/dist/`.

## Automatic GitHub Actions Builds & Auto-Updates

- Pushing changes in `desktop/` or manually running **Actions → Build Windows Desktop Installer (.exe) → Run workflow** builds and uploads `Noor-Setup-*.exe` as a downloadable workflow artifact.
- Pushing a release tag (after bumping `"version"` in `desktop/package.json`), e.g.:
  ```bash
  git tag v1.0.1
  git push origin v1.0.1
  ```
  builds `Noor-Setup-1.0.1.exe`, `Noor-Setup-1.0.1.exe.blockmap`, and `latest.yml` and publishes them to GitHub Releases so installed Windows users update automatically.
