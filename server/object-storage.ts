import { readFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { pool } from "@db";

type Result<T> = { ok: true; value: T } | { ok: false; error: unknown };

// Store Home files in the same PostgreSQL database as the rest of the app.
export const objectStorage = {
  async uploadFromBytes(key: string, content: Buffer, _options?: unknown): Promise<Result<null>> {
    try {
      await pool.query(
        "INSERT INTO home_object_files (key, content) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET content = EXCLUDED.content",
        [key, content],
      );
      return { ok: true, value: null };
    } catch (error) {
      return { ok: false, error };
    }
  },

  async uploadFromFilename(key: string, filename: string, options?: unknown): Promise<Result<null>> {
    try {
      return await this.uploadFromBytes(key, await readFile(filename), options);
    } catch (error) {
      return { ok: false, error };
    }
  },

  async downloadAsBytes(key: string): Promise<Result<Buffer>> {
    try {
      const result = await pool.query<{ content: Buffer }>(
        "SELECT content FROM home_object_files WHERE key = $1", [key],
      );
      if (!result.rows[0]) return { ok: false, error: new Error("Fichier introuvable.") };
      return { ok: true, value: result.rows[0].content };
    } catch (error) {
      return { ok: false, error };
    }
  },

  async downloadAsStream(key: string): Promise<Readable> {
    const result = await this.downloadAsBytes(key);
    if (!result.ok) throw result.error;
    return Readable.from([result.value]);
  },

  async delete(key: string, _options?: unknown): Promise<void> {
    await pool.query("DELETE FROM home_object_files WHERE key = $1", [key]);
  },
};
