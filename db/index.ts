import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

const { Pool } = pg;

// Home uses one database for both local and hosted instances.
const connectionString = process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Une base PostgreSQL est nécessaire pour démarrer Home.");
}

export const pool = new Pool({ connectionString });
export const db = drizzle({ client: pool, schema });
