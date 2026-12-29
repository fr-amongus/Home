---
name: Release notes process
description: Project-specific expectations when the user supplies a version update note.
---

When the user provides a release/update note, treat it as the requested scope and prioritize explicitly named work before secondary features. At the end of a delivery, state which parts of the note still need another review, what prerequisites are missing, and whether any credit estimate is actually available. Never invent an estimate for Replit credits.

**Why:** The user asked for a clear accounting of the update scope, remaining work and missing prerequisites whenever they provide a version note.

**How to apply:** Re-read the relevant sections of the supplied note before implementing each deferred area, and report remaining work plainly when handing back a partial release. Begin every response about that release with a concise dashboard using consistent ✅, ⏳, and ❌ states. If work may be interrupted or resources are tight, finish one small vertical slice, avoid starting migrations or other multi-step data changes unless essential, make coupled writes transactional, run the relevant checks, and state the next safe action before pausing.

**Why:** The user explicitly warned that an interruption in the middle of work could leave the project or data in a corrupt state.
