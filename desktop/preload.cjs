const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('NoorDesktop', {
  platform: process.platform,
  arch: process.arch,
  isWindowsDesktop: true,
  getAppInfo: () => ipcRenderer.invoke('noor:get-app-info'),
  reloadLiveServer: () => ipcRenderer.invoke('noor:reload-live-server'),
  checkForUpdates: () => ipcRenderer.invoke('noor:check-for-updates'),
  installUpdateNow: () => ipcRenderer.invoke('noor:install-update-now'),
  openOfflinePage: () => ipcRenderer.invoke('noor:open-offline-page'),
  onUpdateStatus: (listener) => {
    if (typeof listener !== 'function') {
      return () => {};
    }
    const handler = (_event, payload) => {
      try {
        listener(payload);
      } catch {
        // ignore callback errors
      }
    };
    ipcRenderer.on('noor:update-status', handler);
    return () => ipcRenderer.removeListener('noor:update-status', handler);
  },
});
