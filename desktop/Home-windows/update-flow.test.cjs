const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { runUpdateFlow } = require("./update-flow.cjs");
const { releaseNotes } = require("./prepare-release-notes.cjs");

function makeUpdater(events = []) {
  const updater = new EventEmitter();
  updater.on("error", () => {});
  const token = { cancelled: false, cancel() { this.cancelled = true; } };
  updater.checkForUpdates = async () => {
    setImmediate(() => {
      for (const [event, value] of events) updater.emit(event, value);
    });
    return { cancellationToken: token };
  };
  return { updater, token };
}

test("sans nouvelle version Home continue", async () => {
  const { updater } = makeUpdater([["update-not-available", { version: "1.1.6" }]]);
  const states = [];
  const result = await runUpdateFlow(updater, { report: (s) => states.push(s), install: () => assert.fail() });
  assert.equal(result, "continue");
  assert.ok(states.includes("up-to-date"));
});

test("une mise à jour affiche sa progression puis s’installe", async () => {
  const { updater } = makeUpdater([
    ["update-available", { version: "1.1.7" }],
    ["download-progress", { percent: 42 }],
    ["update-downloaded", { version: "1.1.7" }],
  ]);
  const states = [];
  let installs = 0;
  const result = await runUpdateFlow(updater, { report: (...args) => states.push(args), install: () => installs++, displayDelayMs: 1 });
  assert.equal(result, "installing");
  assert.equal(installs, 1);
  assert.ok(states.some(([state, , percent]) => state === "downloading" && percent === 42));
});

test("un délai dépassé annule et laisse Home démarrer", async () => {
  const { updater, token } = makeUpdater();
  let installs = 0;
  const result = await runUpdateFlow(updater, { report: () => {}, install: () => installs++, checkTimeoutMs: 10 });
  updater.emit("update-downloaded", { version: "1.1.7" });
  assert.equal(result, "continue");
  assert.equal(token.cancelled, true);
  assert.equal(installs, 0);
});

test("une erreur de vérification laisse Home démarrer", async () => {
  const { updater } = makeUpdater([["error", new Error("offline")]]);
  assert.equal(await runUpdateFlow(updater, { report: () => {}, install: () => assert.fail() }), "continue");
});

test("une publication exige un changelog pour sa version", () => {
  const changelog = "# Changelog\n\n## 1.1.6.0\n\n- Écran de chargement\n\n## 1.1.5.0\n\n- Ancien\n";
  assert.match(releaseNotes(changelog, "1.1.6.0"), /Écran de chargement/);
  assert.doesNotMatch(releaseNotes(changelog, "1.1.6.0"), /Ancien/);
  assert.throws(() => releaseNotes(changelog, "1.2.0.0"));
});
