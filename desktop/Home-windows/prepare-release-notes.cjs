const fs = require("node:fs");
const path = require("node:path");

function releaseNotes(changelog, version) {
  const sections = changelog.split(/^##\s+/m).slice(1);
  const section = sections.find((part) => part.split(/\r?\n/, 1)[0].trim() === version);
  if (!section) throw new Error(`Changelog manquant pour ${version}.`);
  const notes = section.slice(section.indexOf("\n") + 1).trim();
  if (!notes) throw new Error(`Changelog vide pour ${version}.`);
  return `## Home Windows ${version}\n\n${notes}\n`;
}

if (require.main === module) {
  const version = process.argv[2];
  if (!version) throw new Error("Version attendue.");
  const changelog = fs.readFileSync(path.join(__dirname, "CHANGELOG.md"), "utf8");
  fs.writeFileSync(path.join(__dirname, "release-notes.md"), releaseNotes(changelog, version));
}

module.exports = { releaseNotes };
