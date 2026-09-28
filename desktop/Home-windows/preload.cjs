const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("homeWindows", {
  version: "1.1.0.0",
  remoteUrl: "https://riiverse-network--Riiverse10346.replit.app",
  setNotificationsEnabled: (enabled) => ipcRenderer.send("home-windows-notifications", Boolean(enabled)),
});