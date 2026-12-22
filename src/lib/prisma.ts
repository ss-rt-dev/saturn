import { PrismaClient } from "@prisma/client";

/**
 * SATURN_* vars are the source of truth for this project.
 * Prefer pooled URLs; demote prisma_migration / non-pooler when possible.
 */
function resolveDatabaseUrl(): string | undefined {
  // Priority: SATURN first (user confirmed these are correct)
  const all = [
    process.env.SATURN_POSTGRES_PRISMA_URL,
    process.env.SATURN_POSTGRES_URL,
    process.env.SATURN_DATABASE_URL,
    process.env.DATABASE_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL,
    process.env.NEON_DATABASE_URL,
    process.env.SATURN_POSTGRES_URL_NON_POOLING,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DATABASE_URL_UNPOOLED,
  ].filter(Boolean) as string[];

  if (all.length === 0) return undefined;

  const scored = all
    .map((url, index) => {
      let score = 100 - index; // keep list order as base priority
      const lower = url.toLowerCase();
      if (lower.includes("-pooler") || lower.includes("pgbouncer=true")) score += 50;
      if (lower.includes("prisma_migration")) score -= 100;
      return { url, score };
    })
    .sort((a, b) => b.score - a.score);

  const raw = scored[0].url;

  try {
    const u = new URL(raw);
    u.searchParams.set("connection_limit", "1");
    u.searchParams.set("pool_timeout", "20");
    u.searchParams.set("connect_timeout", "20");
    // channel_binding often breaks Prisma + pooler
    u.searchParams.delete("channel_binding");
    if (
      (u.hostname.includes("pooler") || u.searchParams.has("pgbouncer")) &&
      !u.searchParams.has("pgbouncer")
    ) {
      u.searchParams.set("pgbouncer", "true");
    }
    if (!u.searchParams.has("sslmode")) {
      u.searchParams.set("sslmode", "require");
    }
    return u.toString();
  } catch {
    const sep = raw.includes("?") ? "&" : "?";
    return `${raw}${sep}connection_limit=1&pool_timeout=20&connect_timeout=20`;
  }
}

const resolved = resolveDatabaseUrl();
if (resolved) process.env.DATABASE_URL = resolved;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error"],
    datasources: resolved ? { db: { url: resolved } } : undefined,
  });

globalForPrisma.prisma = prisma;
