/**
 * Build-time: set DATABASE_URL from SATURN_DB* / SATURN_* / postgres envs.
 */
const env = process.env;
const candidates = [];

for (const [key, value] of Object.entries(env)) {
  if (!value || typeof value !== "string") continue;
  if (!value.startsWith("postgres")) continue;

  const k = key.toUpperCase().replace(/-/g, "_");
  let rank = 0;

  if (k.startsWith("SATURN_DB") || k.startsWith("SATURN_DATABASE")) rank += 100;
  else if (k.startsWith("SATURN_POSTGRES")) rank += 90;
  else if (k.startsWith("SATURN_")) rank += 70;
  else if (k === "DATABASE_URL" || k.startsWith("POSTGRES")) rank += 20;
  else continue;

  if (k.includes("PRISMA") || k.includes("POOLED") || k.includes("POOLER")) rank += 30;
  if (k.includes("UNPOOLED") || k.includes("NON_POOLING") || k.includes("DIRECT"))
    rank -= 40;
  if (value.toLowerCase().includes("-pooler") || value.toLowerCase().includes("pgbouncer"))
    rank += 50;
  if (value.toLowerCase().includes("prisma_migration")) rank -= 100;

  candidates.push({ key, url: value, rank });
}

if (candidates.length === 0) {
  console.warn("[set-db-url] No postgres URL found in env");
  process.exit(0);
}

candidates.sort((a, b) => b.rank - a.rank);
let url = candidates[0].url;

try {
  const u = new URL(url);
  u.searchParams.set("connection_limit", "1");
  u.searchParams.delete("channel_binding");
  if (u.hostname.includes("pooler") && !u.searchParams.has("pgbouncer")) {
    u.searchParams.set("pgbouncer", "true");
  }
  if (!u.searchParams.has("sslmode")) u.searchParams.set("sslmode", "require");
  url = u.toString();
} catch {
  // keep
}

process.env.DATABASE_URL = url;

let host = "?";
try {
  host = new URL(url).hostname;
} catch {}
console.log(`[set-db-url] using ${candidates[0].key} → host ${host}`);
