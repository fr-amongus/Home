const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("homeWindows", {
  getAppInfo: () => ipcRenderer.invoke("home-windows-app-info"),
  setNotificationsEnabled: (enabled) => ipcRenderer.send("home-windows-notifications", Boolean(enabled)),
  retryHome: () => ipcRenderer.send("home-windows-retry"),
  onUpdateStatus: (callback) => {
    const listener = (_event, update) => callback(update);
    ipcRenderer.on("home-windows-update-status", listener);
    return () => ipcRenderer.removeListener("home-windows-update-status", listener);
  },
});