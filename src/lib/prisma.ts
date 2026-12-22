import { PrismaClient } from "@prisma/client";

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
    // Hard limit for serverless – one connection per instance
    u.searchParams.set("connection_limit", "1");
    u.searchParams.set("pool_timeout", "15");
    u.searchParams.set("connect_timeout", "15");
    if (u.hostname.includes("pooler") && !u.searchParams.has("pgbouncer")) {
      u.searchParams.set("pgbouncer", "true");
    }
    return u.toString();
  } catch {
    const sep = raw.includes("?") ? "&" : "?";
    return `${raw}${sep}connection_limit=1&pool_timeout=15&connect_timeout=15`;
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
