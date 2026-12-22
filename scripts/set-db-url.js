// Maps Vercel Neon/Postgres integration env vars to DATABASE_URL for Prisma
if (!process.env.DATABASE_URL) {
  const candidates = [
    process.env.SATURN_POSTGRES_URL,
    process.env.SATURN_POSTGRES_PRISMA_URL,
    process.env.SATURN_POSTGRES_URL_NON_POOLING,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.DATABASE_URL_UNPOOLED,
  ].filter(Boolean);

  if (candidates.length > 0) {
    process.env.DATABASE_URL = candidates[0];
    console.log("DATABASE_URL set from integration env var");
  } else {
    console.warn("Warning: No DATABASE_URL or SATURN_POSTGRES_URL found");
  }
}
