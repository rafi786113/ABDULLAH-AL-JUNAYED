const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  Notification,
  dialog,
  ipcMain,
  net,
  screen,
  session,
  shell,
  nativeImage,
} = require('electron');
const { autoUpdater } = require('electron-updater');
const fs = require('fs');
const path = require('path');

const APP_USER_MODEL_ID = 'com.noor.islamic.desktop';
const SESSION_PARTITION = 'persist:noor-live';

function loadDesktopConfig() {
  const defaults = {
    primaryLiveUrl: 'https://nurapp03.ai.studio',
    secondaryLiveUrl:
      'https://nurapp-subtle-arabic-grammar-morphology-anal-obbe-571087977536.asia-southeast1.run.app',
    localDevUrl: 'http://127.0.0.1:3000',
    autoUpdateEnabled: true,
    checkUpdatesOnStart: true,
    checkUpdatesIntervalHours: 6,
    updateFeedUrl: '',
  };

  try {
    const raw = fs.readFileSync(path.join(__dirname, 'desktop-config.json'), 'utf8');
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

const config = loadDesktopConfig();

function getUserSettingsPath() {
  return path.join(app.getPath('userData'), 'noor-desktop-settings.json');
}

function readUserSettings() {
  try {
    const raw = fs.readFileSync(getUserSettingsPath(), 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeUserSettings(patch) {
  try {
    const next = { ...readUserSettings(), ...patch };
    fs.writeFileSync(getUserSettingsPath(), JSON.stringify(next, null, 2), 'utf8');
    return next;
  } catch {
    return patch;
  }
}

function getWindowStatePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadWindowState() {
  const defaultState = { width: 1240, height: 820, isMaximized: false };
  try {
    const raw = fs.readFileSync(getWindowStatePath(), 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaultState;
    const width = Number.isFinite(parsed.width) ? Math.max(420, Math.min(3840, parsed.width)) : 1240;
    const height = Number.isFinite(parsed.height) ? Math.max(540, Math.min(2160, parsed.height)) : 820;

    let x = Number.isFinite(parsed.x) ? parsed.x : undefined;
    let y = Number.isFinite(parsed.y) ? parsed.y : undefined;
    if (x !== undefined && y !== undefined) {
      const visible = screen.getAllDisplays().some((d) => {
        const b = d.workArea;
        return x >= b.x - 80 && x <= b.x + b.width - 80 && y >= b.y - 40 && y <= b.y + b.height - 80;
      });
      if (!visible) {
        x = undefined;
        y = undefined;
      }
    }

    return {
      width,
      height,
      x,
      y,
      isMaximized: Boolean(parsed.isMaximized),
    };
  } catch {
    return defaultState;
  }
}

function saveWindowState(win) {
  if (!win || win.isDestroyed()) return;
  try {
    const isMaximized = win.isMaximized();
    const bounds = isMaximized ? win.getNormalBounds() : win.getBounds();
    fs.writeFileSync(
      getWindowStatePath(),
      JSON.stringify({
        width: bounds.width,
        height: bounds.height,
        x: bounds.x,
        y: bounds.y,
        isMaximized,
      }),
      'utf8'
    );
  } catch {
    // ignore write failures
  }
}

function cleanUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) return '';
  return trimmed;
}

function getCandidateLiveUrls() {
  const list = [];
  const envUrl = cleanUrl(process.env.NOOR_SERVER_URL);
  const useLocal = process.env.NOOR_USE_LOCAL_DEV === '1';
  const savedSettings = readUserSettings();
  const customUrl = cleanUrl(savedSettings.customServerUrl);
  const lastLiveUrl = cleanUrl(savedSettings.lastGoodLiveUrl);

  const pushUnique = (u) => {
    const c = cleanUrl(u);
    if (c && !list.includes(c)) {
      list.push(c);
    }
  };

  if (useLocal) {
    pushUnique(config.localDevUrl);
  }
  if (envUrl) pushUnique(envUrl);
  if (customUrl) pushUnique(customUrl);
  if (lastLiveUrl) pushUnique(lastLiveUrl);
  pushUnique(config.primaryLiveUrl);
  pushUnique(config.secondaryLiveUrl);

  return list;
}

function isTrustedAppOrAuthUrl(rawUrl) {
  if (!rawUrl || rawUrl === 'about:blank') return true;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'file:') return false;
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();

    if (
      host === 'nurapp03.ai.studio' ||
      host.endsWith('.ai.studio') ||
      host.endsWith('.run.app') ||
      host.endsWith('.firebaseapp.com') ||
      host.endsWith('.web.app') ||
      host === 'accounts.google.com' ||
      host === 'apis.google.com' ||
      host.endsWith('.google.com') ||
      host.endsWith('.googleapis.com') ||
      host.endsWith('.gstatic.com') ||
      host.endsWith('.googleusercontent.com') ||
      host === 'localhost' ||
      host === '127.0.0.1'
    ) {
      return true;
    }

    const customUrl = cleanUrl(readUserSettings().customServerUrl);
    if (customUrl) {
      try {
        if (new URL(customUrl).hostname.toLowerCase() === host) {
          return true;
        }
      } catch {
        // ignore
      }
    }
    return false;
  } catch {
    return false;
  }
}

function isOAuthOrPopupUrl(rawUrl) {
  if (!rawUrl || rawUrl === 'about:blank') return true;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'accounts.google.com' ||
      host === 'apis.google.com' ||
      host.endsWith('.firebaseapp.com') ||
      host.endsWith('.web.app') ||
      host.endsWith('.google.com') ||
      host.endsWith('.googleusercontent.com') ||
      host.endsWith('.ai.studio') ||
      host.endsWith('.run.app') ||
      host === 'localhost' ||
      host === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

function openExternalSafe(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      void shell.openExternal(parsed.toString());
    }
  } catch {
    // ignore malformed URL
  }
}

function getDesktopChromeUserAgent() {
  const chromeVer = process.versions.chrome || '134.0.0.0';
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVer} Safari/537.36`;
}

function probeLiveServer(baseUrl, timeoutMs = 3200) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    const timer = setTimeout(() => finish(false), timeoutMs);

    try {
      const request = net.request({
        method: 'GET',
        url: `${baseUrl}/api/ping`,
        session: session.fromPartition(SESSION_PARTITION),
        redirect: 'manual',
      });
      request.setHeader('Cache-Control', 'no-cache');
      request.on('response', (response) => {
        clearTimeout(timer);
        const code = response.statusCode || 0;
        response.on('data', () => {});
        response.on('end', () => {});
        finish(code === 204 || code === 200 || (code >= 300 && code < 400));
      });
      request.on('error', () => {
        clearTimeout(timer);
        finish(false);
      });
      request.end();
    } catch {
      clearTimeout(timer);
      finish(false);
    }
  });
}

async function resolveHealthyLiveUrl() {
  const candidates = getCandidateLiveUrls();
  if (candidates.length === 0) return null;

  // Race probes in parallel, keeping candidate preference order when multiple are fast
  const checks = candidates.map((url) =>
    probeLiveServer(url, 3200).then((ok) => (ok ? url : null))
  );

  // Return immediately on first healthy response using Promise.any-like check,
  // preferring primary candidate if ready quickly
  try {
    const first = await new Promise((resolve) => {
      let remaining = checks.length;
      checks.forEach((p, idx) => {
        p.then((res) => {
          remaining -= 1;
          if (res) {
            if (idx === 0) {
              resolve(res);
            } else {
              // Give primary 250ms grace window before failing over to secondary
              setTimeout(() => resolve(res), 250);
            }
          } else if (remaining === 0) {
            resolve(null);
          }
        }).catch(() => {
          remaining -= 1;
          if (remaining === 0) resolve(null);
        });
      });
    });
    return first;
  } catch {
    return null;
  }
}

let mainWindow = null;
let tray = null;
let isQuitting = false;
let currentLiveUrl = null;
let activeCandidateIndex = 0;
let activeCandidates = [];
let updateCheckTimer = null;
let lastUpdateStatus = { state: 'idle', version: app.getVersion(), message: '' };

function getIconPath(fileName = 'icon.png') {
  return path.join(__dirname, 'assets', fileName);
}

function showDesktopNotification(title, body) {
  try {
    if (Notification.isSupported()) {
      new Notification({
        title,
        body,
        icon: getIconPath('icon.png'),
      }).show();
    }
  } catch {
    // ignore notification errors
  }
}

function broadcastUpdateStatus(payload) {
  lastUpdateStatus = {
    ...lastUpdateStatus,
    ...payload,
    currentVersion: app.getVersion(),
  };
  if (mainWindow && !mainWindow.isDestroyed()) {
    try {
      mainWindow.webContents.send('noor:update-status', lastUpdateStatus);
    } catch {
      // ignore send errors
    }
  }
  refreshTrayMenu();
}

function getKeepInTraySetting() {
  return Boolean(readUserSettings().keepInTray);
}

function setKeepInTraySetting(value) {
  writeUserSettings({ keepInTray: Boolean(value) });
  refreshTrayMenu();
}

function refreshTrayMenu() {
  if (!tray) return;
  const keepInTray = getKeepInTraySetting();
  const updateLabel =
    lastUpdateStatus.state === 'downloaded'
      ? `Restart & Install Update (v${lastUpdateStatus.availableVersion || 'New'})`
      : lastUpdateStatus.state === 'downloading'
        ? `Downloading Update (${Math.round(lastUpdateStatus.percent || 0)}%)…`
        : lastUpdateStatus.state === 'checking'
          ? 'Checking for Updates…'
          : 'Check for App Updates';

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Noor',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
        } else {
          createMainWindow();
        }
      },
    },
    {
      label: 'Reload Live Server',
      click: () => {
        void connectToLiveServer();
      },
    },
    { type: 'separator' },
    {
      label: updateLabel,
      enabled: lastUpdateStatus.state !== 'checking' && lastUpdateStatus.state !== 'downloading',
      click: () => {
        if (lastUpdateStatus.state === 'downloaded') {
          autoUpdater.quitAndInstall(false, true);
        } else {
          void triggerUpdateCheck(true);
        }
      },
    },
    {
      label: 'Keep Running in System Tray on Close',
      type: 'checkbox',
      checked: keepInTray,
      click: (item) => {
        setKeepInTraySetting(item.checked);
      },
    },
    { type: 'separator' },
    {
      label: `Noor Desktop v${app.getVersion()}`,
      enabled: false,
    },
    {
      label: 'Quit Noor',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
}

function setupTray() {
  if (tray) return;
  try {
    const iconFile = process.platform === 'win32' ? getIconPath('icon.ico') : getIconPath('tray.png');
    const trayImg = nativeImage.createFromPath(iconFile);
    tray = new Tray(trayImg.isEmpty() ? getIconPath('icon.png') : trayImg);
    tray.setToolTip('Noor - Islamic Companion & Arabic Grammar Studio');
    tray.on('click', () => {
      if (!mainWindow || mainWindow.isDestroyed()) {
        createMainWindow();
        return;
      }
      if (mainWindow.isVisible()) {
        mainWindow.focus();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    });
    refreshTrayMenu();
  } catch {
    // tray creation optional on headless environments
  }
}

function setupAppMenu() {
  const template = [
    {
      label: 'Noor',
      submenu: [
        {
          label: 'Reconnect to Live Server',
          accelerator: 'CmdOrCtrl+Shift+R',
          click: () => {
            void connectToLiveServer();
          },
        },
        {
          label: 'Reload Current Page',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.reload();
            }
          },
        },
        {
          label: 'Check for Desktop Updates…',
          click: () => {
            void triggerUpdateCheck(true);
          },
        },
        { type: 'separator' },
        {
          label: 'Open Live Website in Browser',
          click: () => {
            openExternalSafe(currentLiveUrl || config.primaryLiveUrl);
          },
        },
        { type: 'separator' },
        { role: 'quit', label: 'Exit Noor' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { role: 'toggleDevTools' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function configureSession() {
  const ses = session.fromPartition(SESSION_PARTITION);
  const desktopUa = getDesktopChromeUserAgent();
  app.userAgentFallback = desktopUa;
  ses.setUserAgent(desktopUa);

  ses.setPermissionCheckHandler((_webContents, permission, requestingOrigin) => {
    if (!isTrustedAppOrAuthUrl(requestingOrigin)) return false;
    return (
      permission === 'geolocation' ||
      permission === 'notifications' ||
      permission === 'media' ||
      permission === 'fullscreen' ||
      permission === 'clipboard-sanitized-write'
    );
  });

  ses.setPermissionRequestHandler((_webContents, permission, callback, details) => {
    const origin = details?.requestingUrl || '';
    if (!isTrustedAppOrAuthUrl(origin)) {
      callback(false);
      return;
    }
    const allowed = new Set([
      'geolocation',
      'notifications',
      'media',
      'fullscreen',
      'clipboard-read',
      'clipboard-sanitized-write',
    ]);
    callback(allowed.has(permission));
  });

  ses.on('will-download', (_event, item) => {
    const fileName = item.getFilename() || 'noor-download';
    const downloadsDir = app.getPath('downloads');
    let savePath = path.join(downloadsDir, fileName);
    if (fs.existsSync(savePath)) {
      const ext = path.extname(fileName);
      const base = path.basename(fileName, ext);
      savePath = path.join(downloadsDir, `${base}-${Date.now()}${ext}`);
    }
    item.setSavePath(savePath);
    item.once('done', (_e, state) => {
      if (state === 'completed') {
        showDesktopNotification('Download Complete', `Saved ${path.basename(savePath)} to Downloads.`);
      }
    });
  });
}

async function connectToLiveServer() {
  if (!mainWindow || mainWindow.isDestroyed()) return false;

  activeCandidates = getCandidateLiveUrls();
  activeCandidateIndex = 0;

  try {
    await mainWindow.loadFile(path.join(__dirname, 'loading.html'));
  } catch {
    // ignore loading splash race
  }

  const healthyUrl = await resolveHealthyLiveUrl();
  if (!healthyUrl) {
    if (mainWindow && !mainWindow.isDestroyed()) {
      await mainWindow.loadFile(path.join(__dirname, 'offline.html'));
    }
    return false;
  }

  activeCandidateIndex = Math.max(0, activeCandidates.indexOf(healthyUrl));
  currentLiveUrl = healthyUrl;
  writeUserSettings({ lastGoodLiveUrl: healthyUrl });

  if (mainWindow && !mainWindow.isDestroyed()) {
    await mainWindow.loadURL(healthyUrl);
    return true;
  }
  return false;
}

async function failoverNextLiveUrlOrOffline() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (!activeCandidates.length) {
    activeCandidates = getCandidateLiveUrls();
  }
  const nextIndex = activeCandidateIndex + 1;
  if (nextIndex < activeCandidates.length) {
    activeCandidateIndex = nextIndex;
    const nextUrl = activeCandidates[nextIndex];
    const ok = await probeLiveServer(nextUrl, 3000);
    if (ok && mainWindow && !mainWindow.isDestroyed()) {
      currentLiveUrl = nextUrl;
      writeUserSettings({ lastGoodLiveUrl: nextUrl });
      await mainWindow.loadURL(nextUrl);
      return;
    }
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    await mainWindow.loadFile(path.join(__dirname, 'offline.html'));
  }
}

function createMainWindow() {
  const winState = loadWindowState();

  mainWindow = new BrowserWindow({
    width: winState.width,
    height: winState.height,
    x: winState.x,
    y: winState.y,
    minWidth: 400,
    minHeight: 600,
    title: 'Noor',
    icon: process.platform === 'win32' ? getIconPath('icon.ico') : getIconPath('icon.png'),
    backgroundColor: '#FCFBF4',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      partition: SESSION_PARTITION,
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: true,
    },
  });

  if (winState.isMaximized) {
    mainWindow.maximize();
  }

  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
    }
  });

  mainWindow.on('resize', () => saveWindowState(mainWindow));
  mainWindow.on('move', () => saveWindowState(mainWindow));

  mainWindow.on('close', (event) => {
    saveWindowState(mainWindow);
    if (!isQuitting && getKeepInTraySetting()) {
      event.preventDefault();
      mainWindow.hide();
      showDesktopNotification(
        'Noor is running in the background',
        'Click the Noor tray icon anytime to reopen.'
      );
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Ensure Firebase Google Sign-In (`signInWithPopup`) opens in a shared-session popup window
  // while external non-app links open safely in the user's default browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isOAuthOrPopupUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 520,
          height: 680,
          minWidth: 420,
          minHeight: 540,
          parent: mainWindow || undefined,
          modal: false,
          autoHideMenuBar: true,
          backgroundColor: '#FCFBF4',
          title: 'Noor • Sign In',
          icon: process.platform === 'win32' ? getIconPath('icon.ico') : getIconPath('icon.png'),
          webPreferences: {
            partition: SESSION_PARTITION,
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            webSecurity: true,
          },
        },
      };
    }

    openExternalSafe(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('did-create-window', (childWindow) => {
    childWindow.setMenuBarVisibility(false);
    childWindow.webContents.setUserAgent(getDesktopChromeUserAgent());
    childWindow.webContents.on('will-navigate', (navEvent, navUrl) => {
      if (!isOAuthOrPopupUrl(navUrl)) {
        navEvent.preventDefault();
        openExternalSafe(navUrl);
      }
    });
  });

  mainWindow.webContents.on('will-navigate', (event, navUrl) => {
    if (navUrl.startsWith('file://')) return;
    if (isTrustedAppOrAuthUrl(navUrl)) return;
    event.preventDefault();
    openExternalSafe(navUrl);
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, _errorDescription, validatedUrl, isMainFrame) => {
    if (!isMainFrame) return;
    // Ignore benign abort (-3) caused by redirect or manual reload
    if (errorCode === -3) return;
    if (validatedUrl && validatedUrl.startsWith('file://')) return;
    void failoverNextLiveUrlOrOffline();
  });

  void connectToLiveServer();
}

function hasUpdateMetadataConfigured() {
  if (config.updateFeedUrl && String(config.updateFeedUrl).trim()) return true;
  const appUpdateYml = path.join(process.resourcesPath || '', 'app-update.yml');
  return fs.existsSync(appUpdateYml);
}

async function triggerUpdateCheck(userInitiated = false) {
  if (!config.autoUpdateEnabled) return null;

  if (!app.isPackaged) {
    if (userInitiated && mainWindow && !mainWindow.isDestroyed()) {
      await dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Noor Desktop Updates',
        message: 'Automatic updates run in the packaged Windows installer (.exe) build.',
        detail: `Current version: v${app.getVersion()}. Live server content still updates automatically on every launch.`,
      });
    }
    return null;
  }

  if (!hasUpdateMetadataConfigured()) {
    if (userInitiated && mainWindow && !mainWindow.isDestroyed()) {
      await dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Noor Desktop Updates',
        message: `You are running Noor v${app.getVersion()}.`,
        detail: 'Auto-update feed metadata is enabled automatically when built via GitHub Releases.',
      });
    }
    return null;
  }

  try {
    broadcastUpdateStatus({ state: 'checking', message: 'Checking for updates…' });
    const result = await autoUpdater.checkForUpdates();
    if (userInitiated && (!result || !result.updateInfo || result.updateInfo.version === app.getVersion())) {
      if (mainWindow && !mainWindow.isDestroyed()) {
        await dialog.showMessageBox(mainWindow, {
          type: 'info',
          title: 'Noor is Up to Date',
          message: `Noor Desktop v${app.getVersion()} is the latest version.`,
          detail: 'Any server-side content, Quran/Hadith updates, and live web improvements sync automatically.',
        });
      }
    }
    return result;
  } catch (err) {
    const msg = err && err.message ? err.message : 'Unable to check for updates.';
    broadcastUpdateStatus({ state: 'error', message: msg });
    if (userInitiated && mainWindow && !mainWindow.isDestroyed()) {
      await dialog.showMessageBox(mainWindow, {
        type: 'warning',
        title: 'Update Check Failed',
        message: 'Could not reach the update server right now.',
        detail: msg,
      });
    }
    return null;
  }
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowPrerelease = false;

  if (config.updateFeedUrl && String(config.updateFeedUrl).trim()) {
    try {
      autoUpdater.setFeedURL({
        provider: 'generic',
        url: String(config.updateFeedUrl).trim(),
      });
    } catch {
      // ignore invalid custom feed override
    }
  }

  autoUpdater.on('checking-for-update', () => {
    broadcastUpdateStatus({ state: 'checking', message: 'Checking for updates…' });
  });

  autoUpdater.on('update-available', (info) => {
    broadcastUpdateStatus({
      state: 'available',
      availableVersion: info?.version || '',
      message: `Downloading Noor Desktop v${info?.version || ''}…`,
    });
  });

  autoUpdater.on('update-not-available', (info) => {
    broadcastUpdateStatus({
      state: 'idle',
      availableVersion: info?.version || app.getVersion(),
      message: 'Up to date',
    });
  });

  autoUpdater.on('download-progress', (progress) => {
    broadcastUpdateStatus({
      state: 'downloading',
      percent: progress?.percent || 0,
      message: `Downloading update (${Math.round(progress?.percent || 0)}%)…`,
    });
  });

  autoUpdater.on('update-downloaded', async (info) => {
    const newVersion = info?.version || 'new';
    broadcastUpdateStatus({
      state: 'downloaded',
      availableVersion: newVersion,
      message: `Noor Desktop v${newVersion} is ready to install.`,
    });
    showDesktopNotification(
      `Noor v${newVersion} Ready`,
      'A new Windows app update was downloaded and will install automatically.'
    );

    if (mainWindow && !mainWindow.isDestroyed()) {
      const choice = await dialog.showMessageBox(mainWindow, {
        type: 'info',
        buttons: ['Restart & Update Now', 'Install on Exit'],
        defaultId: 0,
        cancelId: 1,
        title: 'Noor Update Ready',
        message: `Noor Desktop v${newVersion} has been downloaded.`,
        detail: 'Your signed-in account, bookmarks, notes, and settings remain safely preserved.',
      });
      if (choice.response === 0) {
        isQuitting = true;
        autoUpdater.quitAndInstall(false, true);
      }
    }
  });

  autoUpdater.on('error', (err) => {
    broadcastUpdateStatus({
      state: 'error',
      message: err && err.message ? err.message : 'Update check failed',
    });
  });

  if (config.autoUpdateEnabled && config.checkUpdatesOnStart && app.isPackaged && hasUpdateMetadataConfigured()) {
    setTimeout(() => {
      void triggerUpdateCheck(false);
    }, 6000);

    const hours = Math.max(1, Number(config.checkUpdatesIntervalHours) || 6);
    updateCheckTimer = setInterval(() => {
      void triggerUpdateCheck(false);
    }, hours * 3600 * 1000);
  }
}

function registerIpcHandlers() {
  ipcMain.handle('noor:get-app-info', () => ({
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    isPackaged: app.isPackaged,
    liveUrl: currentLiveUrl || config.primaryLiveUrl,
    updateStatus: lastUpdateStatus,
  }));

  ipcMain.handle('noor:reload-live-server', async () => connectToLiveServer());

  ipcMain.handle('noor:check-for-updates', async () => {
    await triggerUpdateCheck(true);
    return lastUpdateStatus;
  });

  ipcMain.handle('noor:install-update-now', () => {
    if (lastUpdateStatus.state === 'downloaded') {
      isQuitting = true;
      autoUpdater.quitAndInstall(false, true);
      return true;
    }
    return false;
  });

  ipcMain.handle('noor:open-offline-page', async () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      await mainWindow.loadFile(path.join(__dirname, 'offline.html'));
      return true;
    }
    return false;
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.setAppUserModelId(APP_USER_MODEL_ID);

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      if (!mainWindow.isVisible()) mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    configureSession();
    setupAppMenu();
    setupTray();
    registerIpcHandlers();
    setupAutoUpdater();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on('before-quit', () => {
    isQuitting = true;
    if (updateCheckTimer) {
      clearInterval(updateCheckTimer);
      updateCheckTimer = null;
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin' && !getKeepInTraySetting()) {
      app.quit();
    }
  });
}
