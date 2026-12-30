import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pool } from "@db";

try {
  const sql = await readFile(resolve(process.cwd(), "db/app-publications.sql"), "utf8");
  await pool.query(sql);
  console.log("Migration des publications d’applications terminée.");
} finally {
  await pool.end();
}
