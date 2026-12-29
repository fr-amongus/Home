---
name: PostgreSQL JSON migration
description: Correctly copy JSON and JSONB columns with node-postgres.
---

When copying rows with node-postgres, stringify values from JSON/JSONB columns explicitly. JavaScript arrays are otherwise encoded as PostgreSQL arrays, which is invalid JSON.

**Why:** A data transfer failed on a JSON array column until the JSON serialization was made explicit.

**How to apply:** In row-by-row migrations, inspect the source column types and stringify only non-null JSON/JSONB values before parameterized inserts.
