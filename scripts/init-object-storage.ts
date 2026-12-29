import { readFile } from "node:fs/promises";
import { pool } from "../db/index";

try {
  const sql = await readFile(new URL("../db/home-object-files.sql", import.meta.url), "utf8");
  await pool.query(sql);
  console.log("Stockage des fichiers Home prêt.");
} finally {
  await pool.end();
}
