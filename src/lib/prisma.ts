import { PrismaClient } from "@prisma/client";

/**
 * Pick a pooled app URL – NEVER prefer migration/direct URLs.
 * Neon/Vercel: use host with "-pooler" and the normal user, not prisma_migration.
 */
function resolveDatabaseUrl(): string | undefined {
  const all = [
    process.env.DATABASE_URL,
    process.env.SATURN_POSTGRES_PRISMA_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.SATURN_POSTGRES_URL,
    process.env.POSTGRES_URL,
    process.env.NEON_DATABASE_URL,
    // non-pooling last – only if nothing else exists
    process.env.SATURN_POSTGRES_URL_NON_POOLING,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DATABASE_URL_UNPOOLED,
  ].filter(Boolean) as string[];

  if (all.length === 0) return undefined;

  // Prefer pooler hosts and URLs that are NOT the migration role
  const scored = all
    .map((url) => {
      let score = 0;
      const lower = url.toLowerCase();
      if (lower.includes("-pooler") || lower.includes("pgbouncer")) score += 10;
      if (lower.includes("prisma_migration")) score -= 20;
      if (lower.includes("sslmode")) score += 1;
      return { url, score };
    })
    .sort((a, b) => b.score - a.score);

  let raw = scored[0].url;

  try {
    const u = new URL(raw);
    // Hard limit for serverless
    u.searchParams.set("connection_limit", "1");
    u.searchParams.set("pool_timeout", "20");
    u.searchParams.set("connect_timeout", "20");
    if (
      (u.hostname.includes("pooler") || u.searchParams.get("pgbouncer")) &&
      !u.searchParams.has("pgbouncer")
    ) {
      u.searchParams.set("pgbouncer", "true");
    }
    // Drop channel_binding issues on some hosts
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
