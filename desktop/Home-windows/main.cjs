const {
  app,
  BrowserWindow,
  dialog,
  Notification,
  shell,
  ipcMain,
} = require("electron");
const fs = require("fs");
const path = require("path");

const REMOTE_URL = process.env.HOME_REMOTE_URL || "https://riiverse-network--Riiverse10346.replit.app";
const APP_VERSION = "1.1.0.0";
const MANIFEST_URL = `${REMOTE_URL.replace(/\/$/, "")}/desktop/update.json`;
const SETTINGS_PATH = path.join(app.getPath("userData"), "settings.json");

let mainWindow;

ipcMain.on("home-windows-notifications", (_event, enabled) => {
  const settings = readSettings();
  settings.notificationsEnabled = Boolean(enabled);
  writeSettings(settings);
  if (settings.notificationsEnabled && Notification.isSupported()) {
    new Notification({ title: "Home Windows", body: "Les notifications sont activées." }).show();
  }
});

function readSettings() {
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8"));
  } catch {
    return {};
  }
}

function writeSettings(settings) {
  fs.mkdirSync(path.dirname(SETTINGS_PATH), { recursive: true });
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2));
}

function remotePath(route) {
  return `${REMOTE_URL.replace(/\/$/, "")}${route}`;
}

async function checkRemoteUpdate() {
  try {
    const response = await fetch(MANIFEST_URL, { headers: { "Accept": "application/json" } });
    if (!response.ok) throw new Error(`Manifest HTTP ${response.status}`);
    const manifest = await response.json();
    if (manifest.version && manifest.version !== APP_VERSION && manifest.downloadUrl) {
      const choice = await dialog.showMessageBox(mainWindow, {
        type: "info",
        title: "Mise à jour de Home Windows",
        message: `Une nouvelle version (${manifest.version}) est disponible.`,
        detail: manifest.releaseNotes || "Une mise à jour est prête à être téléchargée.",
        buttons: ["Télécharger", "Plus tard"],
        defaultId: 0,
        cancelId: 1,
      });
      if (choice.response === 0) await shell.openExternal(manifest.downloadUrl);
    }
  } catch (error) {
    console.warn("Home update check failed:", error.message);
  }
}

async function askForNotificationsIfNeeded() {
  const settings = readSettings();
  if (typeof settings.notificationsEnabled === "boolean") return settings;
  const choice = await dialog.showMessageBox(mainWindow, {
    type: "question",
    title: "Notifications Home",
    message: "Autoriser les notifications Windows de Home ?",
    detail: "Vous pourrez modifier ce choix dans les options de Home Windows.",
    buttons: ["Autoriser", "Non merci"],
    defaultId: 0,
    cancelId: 1,
  });
  settings.notificationsEnabled = choice.response === 0;
  writeSettings(settings);
  return settings;
}

async function enableUpdaterIfConfigured() {
  if (!process.env.HOME_WINDOWS_FEED_URL) return;
  try {
    const { autoUpdater } = require("electron-updater");
    autoUpdater.setFeedURL({ provider: "generic", url: process.env.HOME_WINDOWS_FEED_URL });
    await autoUpdater.checkForUpdates();
  } catch (error) {
    console.warn("Home automatic updater unavailable:", error.message);
  }
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 620,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Home Windows always uses the production site so sessions, integrations,
  // administration and the database are identical to the browser version.
  await mainWindow.loadURL(remotePath("/updates"));
  await askForNotificationsIfNeeded();
  await checkRemoteUpdate();
  await enableUpdaterIfConfigured();
  setTimeout(() => {
    if (!mainWindow.isDestroyed()) mainWindow.loadURL(remotePath("/"));
  }, 1800);
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

module.exports = { APP_VERSION, REMOTE_URL, MANIFEST_URL };