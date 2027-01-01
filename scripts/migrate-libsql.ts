import "dotenv/config";
import { createClient } from "@libsql/client";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// `prisma migrate deploy` only accepts "file:" URLs for the sqlite provider,
// it doesn't understand "libsql://" even though @prisma/adapter-libsql (used
// by the app and prisma/seed.ts at runtime) does. This applies the same
// migration.sql files directly over the libsql client instead, tracking
// which ones have already run so it's safe to call on every build.

async function main() {
  const url = process.env.DATABASE_URL ?? "file:./dev.db";
  const authToken = process.env.DATABASE_AUTH_TOKEN;
  const client = createClient({ url, authToken });

  await client.execute(
    "CREATE TABLE IF NOT EXISTS _libsql_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)",
  );

  const migrationsDir = join(process.cwd(), "prisma/migrations");
  const dirs = readdirSync(migrationsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const appliedResult = await client.execute("SELECT name FROM _libsql_migrations");
  const applied = new Set(appliedResult.rows.map((row) => row.name as string));

  for (const dir of dirs) {
    if (applied.has(dir)) {
      console.log(`Skipping already-applied migration: ${dir}`);
      continue;
    }

    const sql = readFileSync(join(migrationsDir, dir, "migration.sql"), "utf-8");
    const statements = sql
      .replace(/^\s*--.*$/gm, "")
      .split(/;\s*(?:\n|$)/)
      .map((statement) => statement.trim())
      .filter(Boolean);

    console.log(`Applying migration: ${dir} (${statements.length} statements)`);
    // One transaction, so an interrupted build can't leave a migration half applied.
    await client.migrate([
      ...statements,
      {
        sql: "INSERT INTO _libsql_migrations (name, applied_at) VALUES (?, ?)",
        args: [dir, new Date().toISOString()],
      },
    ]);
  }

  console.log("Migrations up to date.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
