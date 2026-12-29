import { getTableName, isTable, type Table } from "drizzle-orm";
import * as schema from "../shared/schema";
import type { Pool } from "pg";

let pool: Pool | undefined;

try {
  ({ pool } = await import("../db/index"));
  const tables = Object.values(schema).filter(isTable) as Table[];
  const expected = tables.map((table) => getTableName(table)).sort();
  const result = await pool.query<{ table_name: string }>(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'",
  );
  const existing = new Set(result.rows.map((row) => row.table_name));
  const missing = expected.filter((name) => !existing.has(name));
  console.log(`Tables Home présentes : ${expected.length - missing.length}/${expected.length}`);
  if (missing.length) {
    console.log(`Tables absentes : ${missing.join(", ")}`);
    process.exitCode = 1;
  } else {
    console.log("Toutes les tables attendues sont présentes.");
  }
} catch {
  console.error("Impossible de vérifier les tables PostgreSQL. Vérifie que la connexion à la base choisie est disponible.");
  process.exitCode = 1;
} finally {
  await pool?.end();
}
