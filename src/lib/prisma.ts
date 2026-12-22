import { PrismaClient } from "@prisma/client";

/**
 * Pick the best available Postgres URL and force a low connection limit.
 * Serverless (Vercel) must not open many connections per instance.
 */
function resolveDatabaseUrl(): string | undefined {
  const raw =
    process.env.DATABASE_URL ||
    process.env.SATURN_POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.SATURN_POSTGRES_URL ||
    process.env.POSTGRES_URL ||
    process.env.SATURN_POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.NEON_DATABASE_URL;

  if (!raw) return undefined;

  try {
    const u = new URL(raw);
    // Prefer pooled / pgBouncer style when possible
    // Neon pooler hosts often contain "-pooler"
    // Cap connections hard for serverless
    u.searchParams.set("connection_limit", "1");
    u.searchParams.set("pool_timeout", "10");
    // If using Prisma Data Proxy / accelerate, leave as-is; for pgBouncer:
    if (!u.searchParams.has("pgbouncer") && u.hostname.includes("pooler")) {
      u.searchParams.set("pgbouncer", "true");
    }
    return u.toString();
  } catch {
    // Not a parseable URL – append manually
    const sep = raw.includes("?") ? "&" : "?";
    return `${raw}${sep}connection_limit=1&pool_timeout=10`;
  }
}

const resolved = resolveDatabaseUrl();
if (resolved) {
  process.env.DATABASE_URL = resolved;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    datasources: resolved
      ? { db: { url: resolved } }
      : undefined,
  });
}

// Reuse one client per warm serverless instance
export const prisma = globalForPrisma.prisma ?? createClient();

globalForPrisma.prisma = prisma;
