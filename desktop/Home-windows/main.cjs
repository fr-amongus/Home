const {
  app,
  BrowserWindow,
  dialog,
  Notification,
  ipcMain,
} = require("electron");
const fs = require("fs");
const path = require("path");

const PRODUCTION_REMOTE_URL = "https://riiverse-network--Riiverse10346.replit.app";
const REMOTE_URL = !app.isPackaged && process.env.HOME_REMOTE_URL
  ? process.env.HOME_REMOTE_URL
  : PRODUCTION_REMOTE_URL;
const SETTINGS_PATH = path.join(app.getPath("userData"), "settings.json");
const SPLASH_PATH = path.join(__dirname, "splash.html");
const APP_VERSION = app.getVersion();

let mainWindow;
let isOpeningHome = false;

ipcMain.on("home-windows-notifications", (_event, enabled) => {
  const settings = readSettings();
  settings.notificationsEnabled = Boolean(enabled);
  writeSettings(settings);
  if (settings.notificationsEnabled && Notification.isSupported()) {
    new Notification({ title: "Home Windows", body: "Les notifications sont activées." }).show();
  }
});

ipcMain.handle("home-windows-app-info", () => ({ version: APP_VERSION }));
ipcMain.on("home-windows-retry", () => {
  void openHome();
});

function reportUpdateStatus(status, detail, progress) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send("home-windows-update-status", { status, detail, progress });
}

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

let updaterErrorListenerAttached = false;

async function checkForWindowsUpdate() {
  if (!app.isPackaged) {
    reportUpdateStatus("up-to-date", `Version ${APP_VERSION} (développement)`);
    return "continue";
  }
  let autoUpdater;
  try {
    ({ autoUpdater } = require("electron-updater"));
  } catch {
    reportUpdateStatus("error", "Mise à jour indisponible. Home reste utilisable.");
    return "continue";
  }
  if (!updaterErrorListenerAttached) {
    autoUpdater.on("error", (error) => console.warn("Home update:", error.message));
    updaterErrorListenerAttached = true;
  }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = false;
  const { runUpdateFlow } = require("./update-flow.cjs");
  return runUpdateFlow(autoUpdater, {
    report: reportUpdateStatus,
    install: () => autoUpdater.quitAndInstall(true, true),
  });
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

async function openHome() {
  if (!mainWindow || mainWindow.isDestroyed() || isOpeningHome) return;

  isOpeningHome = true;
  reportUpdateStatus("opening", "Connexion au site Home publié…");
  try {
    // The Windows app always uses the production site. The local splash stays
    // available if the site cannot be reached, with a manual retry action.
    await mainWindow.loadURL(remotePath("/"));
  } catch (error) {
    console.warn("Home Windows could not open the Home website:", error.message);
    if (!mainWindow || mainWindow.isDestroyed()) return;
    try {
      await mainWindow.loadFile(SPLASH_PATH);
      reportUpdateStatus(
        "error",
        "Le site Home est inaccessible. Vérifiez votre connexion puis réessayez.",
      );
    } catch (splashError) {
      console.error("Home Windows could not restore its local splash screen:", splashError);
    }
  } finally {
    isOpeningHome = false;
  }
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    show: false,
    backgroundColor: "#0b1220",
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

  // Start with a bundled page so update status is visible even when offline.
  await mainWindow.loadFile(SPLASH_PATH);
  if (mainWindow.isDestroyed()) return;
  mainWindow.show();
  reportUpdateStatus("checking", "Recherche des mises à jour publiées…");
  const updateResult = await checkForWindowsUpdate();
  if (updateResult === "installing") return;
  if (mainWindow.isDestroyed()) return;
  await askForNotificationsIfNeeded();
  if (!mainWindow.isDestroyed()) await openHome();
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

module.exports = { APP_VERSION, REMOTE_URL };
