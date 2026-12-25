// Applique supabase/migrations à la base locale et écrit .env.local s'il n'existe pas.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import { DB_URL, env } from "./local.mjs";

const db = new pg.Client(DB_URL);
await db.connect();
await db.query("create schema if not exists dev; create table if not exists dev.migrations (name text primary key)");
const done = new Set((await db.query("select name from dev.migrations")).rows.map((r) => r.name));
const dir = new URL("../supabase/migrations/", import.meta.url);
for (const name of readdirSync(dir).sort()) {
  if (done.has(name)) continue;
  await db.query("begin");
  await db.query(readFileSync(new URL(name, dir), "utf8"));
  await db.query("insert into dev.migrations values ($1)", [name]);
  await db.query("commit");
  console.log("appliquée :", name);
}
await db.query("notify pgrst, 'reload schema'");
await db.end();

const envFile = new URL("../.env.local", import.meta.url);
if (!existsSync(envFile)) {
  writeFileSync(envFile, "# Pile locale factice — généré par dev/migrate.mjs\n" +
    Object.entries(env).map(([k, v]) => `${k}=${v}`).join("\n") + "\n");
  console.log(".env.local créé (pile locale)");
}
