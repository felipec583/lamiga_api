import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

import { env } from "../config/env.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const allowedTargets = {
  schema: "schema.sql",
  seed: "seed.sql",
};

const targetKey = process.argv[2];

if (!targetKey || !allowedTargets[targetKey]) {
  console.error("Usage: node scripts/apply-sql-file.js <schema|seed>");
  process.exit(1);
}

const sqlFileName = allowedTargets[targetKey];
const sqlFilePath = path.join(__dirname, "..", "sql", sqlFileName);
const sql = readFileSync(sqlFilePath, "utf8");

const client = new pg.Client({ connectionString: env.databaseUrl });

try {
  await client.connect();
  await client.query(sql);
  console.log(`Applied ${sqlFileName} successfully.`);
} catch (error) {
  console.error(`Failed to apply ${sqlFileName}:`, error.message);
  process.exit(1);
} finally {
  await client.end();
}