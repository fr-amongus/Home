---
name: Database environment boundary
description: The user-approved separation between the Home development preview and the shared live database.
---

Production Home and the Windows client share Supabase. Replit Preview stays on the Replit development database; do not point it at live data by default.

**Why:** The user chose production-only Supabase so development tests cannot modify real user data, while the published site and Windows client share state.

**How to apply:** Keep database selection environment-aware. Explain that preview data is intentionally separate from published data.
