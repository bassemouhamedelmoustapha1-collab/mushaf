// Loads the generated Quran SQL (db/seed/quran.sql) into Supabase through its REST API.
// Needs SUPABASE_SERVICE_ROLE_KEY in .env.local (server-side only, never committed,
// never prefixed with NEXT_PUBLIC_). Usage: node scripts/load-quran.mjs [--dry-run]
import { readFileSync, existsSync } from "node:fs";

const dryRun = process.argv.includes("--dry-run");

// Read .env.local without extra dependencies.
function readEnvFile(path) {
  if (!existsSync(path)) return {};
  const env = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return env;
}
const env = { ...readEnvFile(".env.local"), ...process.env };
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!dryRun && (!url || !key)) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const unq = (s) => s.replace(/''/g, "'");
const lines = readFileSync("db/seed/quran.sql", "utf8").split(/\r?\n/);

const surahs = [];
const verses = [];
for (const line of lines) {
  let m = line.match(/^  \((\d+), '(.*)', '(.*)', (\d+), '(meccan|medinan)'\),?$/);
  if (m) {
    surahs.push({
      number: Number(m[1]),
      name_arabic: unq(m[2]),
      name_latin: unq(m[3]),
      verse_count: Number(m[4]),
      revelation_type: m[5],
    });
    continue;
  }
  m = line.match(/^  \((\d+), (\d+), '(.*)', (\d+), (\d+), (\d+)\),?$/);
  if (m) {
    verses.push({
      surah_number: Number(m[1]),
      number: Number(m[2]),
      text_uthmani: unq(m[3]),
      juz: Number(m[4]),
      hizb: Number(m[5]),
      page: Number(m[6]),
    });
  }
}
console.log(`Parsed: ${surahs.length} surahs, ${verses.length} verses`);
if (surahs.length !== 114 || verses.length !== 6236) {
  console.error("Unexpected counts, stopping.");
  process.exit(1);
}
if (dryRun) {
  console.log("Dry run: nothing sent.");
  process.exit(0);
}

async function upsert(table, rows, onConflict) {
  const size = 300;
  for (let i = 0; i < rows.length; i += size) {
    const res = await fetch(`${url}/rest/v1/${table}?on_conflict=${onConflict}`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(rows.slice(i, i + size)),
    });
    if (!res.ok) {
      throw new Error(`${table} batch at ${i}: HTTP ${res.status} ${await res.text()}`);
    }
  }
  console.log(`${table}: ${rows.length} rows OK`);
}

await upsert("surahs", surahs, "number");
await upsert("verses", verses, "surah_number,number");
console.log("Done.");
