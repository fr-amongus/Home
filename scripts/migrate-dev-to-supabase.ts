import pg from "pg";

const { Client } = pg;

const tablesInDependencyOrder = [
  "users",
  "communities",
  "installed_apps",
  "shows",
  "discord_servers",
  "site_settings",
  "admin_actions",
  "posts",
  "activities",
  "watch_progress",
  "discord_channels",
  "discord_accounts",
  "follows",
  "comments",
  "mail_messages",
  "discord_user_servers",
  "warnings",
  "discord_messages",
] as const;

function quoteIdentifier(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

function requireConnectionStrings() {
  const source = process.env.DATABASE_URL;
  const target = process.env.SUPABASE_DATABASE_URL;
  if (!source) throw new Error("DATABASE_URL is required as the development source.");
  if (!target) throw new Error("SUPABASE_DATABASE_URL is required as the target.");
  if (source === target) throw new Error("Source and target databases must be different.");
  return { source, target };
}

async function columnsFor(client: InstanceType<typeof Client>, table: string): Promise<string[]> {
  const result = await client.query(
    `SELECT column_name
       FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position`,
    [table],
  );
  return result.rows.map((row: { column_name: string }) => row.column_name);
}

async function countRows(client: InstanceType<typeof Client>, table: string): Promise<number> {
  const result = await client.query(
    `SELECT count(*)::int AS row_count FROM public.${quoteIdentifier(table)}`,
  );
  return result.rows[0].row_count as number;
}

async function copyTable(
  source: InstanceType<typeof Client>,
  target: InstanceType<typeof Client>,
  table: string,
  columns: string[],
): Promise<number> {
  const tableName = quoteIdentifier(table);
  const columnList = columns.map(quoteIdentifier).join(", ");
  const jsonColumnResult = await source.query(
    `SELECT column_name
       FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = $1
        AND data_type IN ('json', 'jsonb')`,
    [table],
  );
  const jsonColumns = new Set(
    jsonColumnResult.rows.map((row: { column_name: string }) => row.column_name),
  );
  const sourceRows = await source.query(`SELECT ${columnList} FROM public.${tableName}`);

  if (columns.length === 0 && sourceRows.rows.length > 0) {
    throw new Error(`Cannot copy rows from ${table} without columns.`);
  }

  for (const row of sourceRows.rows) {
    const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
    const values = columns.map((column) => {
      const value = row[column];
      return jsonColumns.has(column) && value !== null ? JSON.stringify(value) : value;
    });
    await target.query(
      `INSERT INTO public.${tableName} (${columnList}) VALUES (${placeholders})`,
      values,
    );
  }
  return sourceRows.rows.length;
}

async function resetSerialSequences(target: InstanceType<typeof Client>, table: string) {
  const serialColumns = await target.query(
    `SELECT column_name
       FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = $1
        AND column_default LIKE 'nextval(%'`,
    [table],
  );

  for (const { column_name: column } of serialColumns.rows as Array<{ column_name: string }>) {
    const sequence = await target.query(
      "SELECT pg_get_serial_sequence($1, $2) AS sequence_name",
      [`public.${table}`, column],
    );
    const sequenceName = sequence.rows[0]?.sequence_name;
    if (!sequenceName) continue;

    const maximum = await target.query(
      `SELECT max(${quoteIdentifier(column)}) AS max_value FROM public.${quoteIdentifier(table)}`,
    );
    const maxValue = maximum.rows[0]?.max_value;
    await target.query("SELECT setval($1::regclass, $2, $3)", [
      sequenceName,
      maxValue === null ? 1 : Number(maxValue),
      maxValue !== null,
    ]);
  }
}

async function migrate() {
  const { source: sourceUrl, target: targetUrl } = requireConnectionStrings();
  const source = new Client({ connectionString: sourceUrl, connectionTimeoutMillis: 15000 });
  const target = new Client({ connectionString: targetUrl, connectionTimeoutMillis: 15000 });
  let sourceTransactionStarted = false;
  let targetTransactionStarted = false;
  let currentStage = "connect";
  let currentTable: string | null = null;

  try {
    await source.connect();
    await target.connect();
    currentStage = "begin-transactions";
    await source.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    sourceTransactionStarted = true;
    await target.query("BEGIN");
    targetTransactionStarted = true;

    const schema = new Map<string, string[]>();
    currentStage = "validate-schemas-and-empty-target";
    for (const table of tablesInDependencyOrder) {
      currentTable = table;
      const sourceColumns = await columnsFor(source, table);
      const targetColumns = await columnsFor(target, table);
      if (!sourceColumns.length || !targetColumns.length) {
        throw new Error(`Missing expected table: ${table}`);
      }
      if (sourceColumns.join("\0") !== targetColumns.join("\0")) {
        throw new Error(`Schema mismatch for ${table}; no data has been committed.`);
      }
      schema.set(table, sourceColumns);

      const targetCount = await countRows(target, table);
      if (targetCount !== 0) {
        throw new Error(`Target table ${table} is not empty; no data has been committed.`);
      }
    }

    const copied: Record<string, number> = {};
    currentStage = "copy-data";
    for (const table of tablesInDependencyOrder) {
      currentTable = table;
      copied[table] = await copyTable(source, target, table, schema.get(table)!);
    }

    currentStage = "reset-sequences";
    for (const table of tablesInDependencyOrder) {
      currentTable = table;
      await resetSerialSequences(target, table);
    }

    currentStage = "verify-copied-row-counts";
    for (const table of tablesInDependencyOrder) {
      currentTable = table;
      const targetCount = await countRows(target, table);
      if (targetCount !== copied[table]) {
        throw new Error(`Verification failed for ${table}; no data has been committed.`);
      }
    }

    await target.query("COMMIT");
    targetTransactionStarted = false;
    await source.query("COMMIT");
    sourceTransactionStarted = false;
    console.log(JSON.stringify({ status: "migrated", copied }, null, 2));
  } catch (error) {
    if (targetTransactionStarted) {
      try { await target.query("ROLLBACK"); } catch {}
    }
    if (sourceTransactionStarted) {
      try { await source.query("ROLLBACK"); } catch {}
    }
    const diagnostic = error as NodeJS.ErrnoException & {
      table?: string;
      column?: string;
      constraint?: string;
      routine?: string;
    };
    console.error(JSON.stringify({
      status: "aborted",
      code: diagnostic.code || "migration_failed",
      stage: currentStage,
      table: currentTable,
      column: diagnostic.column || null,
      constraint: diagnostic.constraint || null,
      routine: diagnostic.routine || null,
    }));
    process.exitCode = 1;
  } finally {
    try { await source.end(); } catch {}
    try { await target.end(); } catch {}
  }
}

await migrate();
