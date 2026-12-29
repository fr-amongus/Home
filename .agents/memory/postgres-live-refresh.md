---
name: PostgreSQL live refresh
description: Secure live data invalidation for Home clients backed by Supabase PostgreSQL.
---

Use server-side PostgreSQL notifications relayed through authenticated same-origin SSE. Send table/operation metadata only; never expose a database URI or privileged key to the browser. Exclude session and login-attempt tables from change triggers.

**Why:** Home authenticates with its own session cookies, while a browser-side Supabase connection would need a separate public client configuration and carefully designed row-level security.

**How to apply:** When persistent tables change, notify clients to refetch through Home’s existing API; keep the listener and triggers production-only when the preview database is intentionally isolated.
