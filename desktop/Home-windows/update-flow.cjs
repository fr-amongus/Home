// Coordinates the existing electron-updater events with the startup screen.
function runUpdateFlow(updater, {
  report,
  install,
  checkTimeoutMs = 15_000,
  stallTimeoutMs = 90_000,
  displayDelayMs = 700,
}) {
  return new Promise((resolve) => {
    let settled = false;
    let cancellation;
    let timer;
    const listeners = [];

    function listen(event, handler) {
      updater.on(event, handler);
      listeners.push([event, handler]);
    }
    function finish(result) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      for (const [event, handler] of listeners) updater.removeListener(event, handler);
      resolve(result);
    }
    function fail(message) {
      if (settled) return;
      cancellation?.cancel();
      report("error", message);
      finish("continue");
    }
    function watchdog(delay, message) {
      clearTimeout(timer);
      timer = setTimeout(() => fail(message), delay);
    }
    const stalled = "Le téléchargement ne répond plus. Home va démarrer normalement.";
    watchdog(checkTimeoutMs, "La vérification prend trop de temps. Home va démarrer normalement.");
    listen("checking-for-update", () => report("checking"));
    listen("update-available", (info) => {
      report("available", `Version ${info.version}`);
      watchdog(stallTimeoutMs, stalled);
    });
    listen("download-progress", (progress) => {
      const percent = Math.max(0, Math.min(100, Math.round(progress.percent || 0)));
      report("downloading", `${percent} %`, percent);
      watchdog(stallTimeoutMs, stalled);
    });
    listen("update-not-available", (info) => {
      report("up-to-date", `Version ${info?.version || "actuelle"}`);
      finish("continue");
    });
    listen("error", () => fail("Mise à jour indisponible. Home va démarrer normalement."));
    listen("update-downloaded", async (info) => {
      clearTimeout(timer);
      report("installing", `Installation de la version ${info.version}`, 100);
      await new Promise((done) => setTimeout(done, displayDelayMs));
      if (settled) return;
      try {
        install();
        finish("installing");
      } catch {
        fail("Installation impossible. Home va démarrer normalement.");
      }
    });

    Promise.resolve().then(() => updater.checkForUpdates()).then((result) => {
      cancellation = result?.cancellationToken;
      if (settled) { cancellation?.cancel(); return; }
      if (!result) {
        report("up-to-date", "Aucune mise à jour disponible.");
        finish("continue");
      }
    }).catch(() => fail("Vérification impossible. Home va démarrer normalement."));
  });
}

module.exports = { runUpdateFlow };
