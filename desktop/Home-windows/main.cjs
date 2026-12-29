const {
  app,
  BrowserWindow,
  dialog,
  Notification,
  ipcMain,
  Menu,
} = require("electron");
const fs = require("fs");
const path = require("path");

const DEFAULT_HOME_URL = "https://home-web-wa3l.onrender.com";
const SETTINGS_PATH = path.join(app.getPath("userData"), "settings.json");
const SPLASH_PATH = path.join(__dirname, "splash.html");
const APP_VERSION = app.getVersion();

let mainWindow;
let isOpeningHome = false;

function getHomeUrl() {
  return readSettings().homeUrl || (!app.isPackaged && process.env.HOME_REMOTE_URL) || DEFAULT_HOME_URL;
}

function parseHomeUrl(value) {
  const url = new URL(String(value).trim());
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Adresse HTTP ou HTTPS attendue.");
  return url.href.replace(/\/$/, "");
}

ipcMain.handle("home-windows-url", () => getHomeUrl());
ipcMain.handle("home-windows-save-url", async (_event, value) => {
  try {
    const homeUrl = parseHomeUrl(value);
    writeSettings({ ...readSettings(), homeUrl });
    return { ok: true };
  } catch {
    return { ok: false, message: "Saisis une adresse HTTP ou HTTPS valide." };
  }
});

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
  return `${getHomeUrl().replace(/\/$/, "")}${route}`;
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
  reportUpdateStatus("opening", "Connexion au serveur Home…");
  let homeUrl;
  try {
    homeUrl = new URL(remotePath("/"));
    // Keep the local splash available when the configured server is offline.
    try {
      await mainWindow.loadURL(homeUrl.href);
    } catch (error) {
      const connectionFailed = ["ERR_CONNECTION_REFUSED", "ERR_NAME_NOT_RESOLVED", "ERR_CONNECTION_TIMED_OUT"]
        .includes(error.code) || [-102, -105, -118].includes(error.errno);
      if (homeUrl.hostname !== "localhost" || !connectionFailed || mainWindow.isDestroyed()) throw error;
      const ipv4Url = new URL(homeUrl.href);
      ipv4Url.hostname = "127.0.0.1";
      await mainWindow.loadURL(ipv4Url.href);
    }
  } catch (error) {
    console.warn("Home Windows could not open the Home website:", error.message);
    if (!mainWindow || mainWindow.isDestroyed()) return;
    try {
      await mainWindow.loadFile(SPLASH_PATH);
      const errorCode = typeof error.code === "string" && /^ERR_[A-Z_]+$/.test(error.code)
        ? error.code
        : Number.isInteger(error.errno) ? String(error.errno) : "inconnue";
      const explanation = !homeUrl
        ? "L’adresse Home est invalide. Configure le serveur pour continuer."
        : homeUrl.hostname === "localhost" || homeUrl.hostname === "127.0.0.1"
          ? `Impossible de joindre ${homeUrl.origin}. Démarre le serveur Web Home sur ce PC, puis réessaie.`
          : `Impossible de joindre ${homeUrl.origin}. Vérifie l’adresse du serveur Home.`;
      reportUpdateStatus(
        "error",
        `${explanation} Erreur ${errorCode}.`,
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

  const menu = Menu.buildFromTemplate([{
    label: "Home",
    submenu: [
      { label: "Configurer le serveur", accelerator: "CmdOrCtrl+,", click: async () => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        await mainWindow.loadFile(SPLASH_PATH);
        mainWindow.webContents.send("home-windows-show-settings");
      } },
      { role: "quit", label: "Quitter" },
    ],
  }]);
  Menu.setApplicationMenu(menu);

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

module.exports = { APP_VERSION, getHomeUrl };
