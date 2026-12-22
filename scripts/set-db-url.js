// Maps Vercel Neon/Postgres integration env vars to DATABASE_URL for Prisma
// Prefer *pooled* / Prisma URLs so we don't exhaust the migration role limits.

const candidates = [
  process.env.DATABASE_URL,
  process.env.SATURN_POSTGRES_PRISMA_URL,
  process.env.POSTGRES_PRISMA_URL,
  process.env.SATURN_POSTGRES_URL,
  process.env.POSTGRES_URL,
  process.env.SATURN_POSTGRES_URL_NON_POOLING,
  process.env.POSTGRES_URL_NON_POOLING,
  process.env.DATABASE_URL_UNPOOLED,
  process.env.NEON_DATABASE_URL,
].filter(Boolean);

if (candidates.length > 0) {
  let url = candidates[0];
  try {
    const u = new URL(url);
    // During build we also keep connections low
    u.searchParams.set("connection_limit", "3");
    u.searchParams.set("pool_timeout", "20");
    url = u.toString();
  } catch {
    const sep = url.includes("?") ? "&" : "?";
    url = `${url}${sep}connection_limit=3&pool_timeout=20`;
  }
  process.env.DATABASE_URL = url;
  console.log("DATABASE_URL configured (connection_limit set)");
} else {
  console.warn("Warning: No DATABASE_URL or Postgres env var found");
}
