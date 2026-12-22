/**
 * Build-time: set process env DATABASE_URL from SATURN_* first.
 */
const candidates = [
  process.env.SATURN_POSTGRES_PRISMA_URL,
  process.env.SATURN_POSTGRES_URL,
  process.env.SATURN_DATABASE_URL,
  process.env.DATABASE_URL,
  process.env.POSTGRES_PRISMA_URL,
  process.env.POSTGRES_URL,
  process.env.NEON_DATABASE_URL,
  process.env.SATURN_POSTGRES_URL_NON_POOLING,
  process.env.POSTGRES_URL_NON_POOLING,
];

function score(url) {
  let s = 0;
  const lower = String(url).toLowerCase();
  if (lower.includes("-pooler") || lower.includes("pgbouncer")) s += 50;
  if (lower.includes("prisma_migration")) s -= 100;
  return s;
}

const available = candidates.filter(Boolean);
if (available.length === 0) {
  console.warn("[set-db-url] No database URL found in env");
  process.exit(0);
}

available.sort((a, b) => score(b) - score(a));
let url = available[0];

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
  // keep as-is
}

process.env.DATABASE_URL = url;
console.log(
  "[set-db-url] DATABASE_URL set from env (host:",
  (() => {
    try {
      return new URL(url).hostname;
    } catch {
      return "?";
    }
  })() + ")"
);
