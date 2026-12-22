import { PrismaClient } from "@prisma/client";

/**
 * Resolve DB URL from Vercel/Neon integration.
 * Supports names like SATURN_DB*, SATURN-DB* (env keys usually use _),
 * plus older SATURN_POSTGRES_* names.
 */
function resolveDatabaseUrl(): string | undefined {
  const env = process.env;

  // Collect every env that looks like a Saturn/Neon postgres URL
  const candidates: { key: string; url: string; rank: number }[] = [];

  for (const [key, value] of Object.entries(env)) {
    if (!value || typeof value !== "string") continue;
    if (!value.startsWith("postgres")) continue;

    const k = key.toUpperCase().replace(/-/g, "_");
    let rank = 0;

    // Prefer SATURN_DB* / SATURN_DATABASE* / SATURN_POSTGRES*
    if (k.startsWith("SATURN_DB") || k.startsWith("SATURN_DATABASE")) rank += 100;
    else if (k.startsWith("SATURN_POSTGRES")) rank += 90;
    else if (k.startsWith("SATURN_")) rank += 70;
    else if (k === "DATABASE_URL" || k.startsWith("POSTGRES")) rank += 20;
    else continue;

    // Prefer pooled / prisma-pooled style names
    if (k.includes("PRISMA") || k.includes("POOLED") || k.includes("POOLER"))
      rank += 30;
    // Demote unpooled / direct / migration
    if (k.includes("UNPOOLED") || k.includes("NON_POOLING") || k.includes("DIRECT"))
      rank -= 40;
    if (value.toLowerCase().includes("-pooler") || value.toLowerCase().includes("pgbouncer"))
      rank += 50;
    if (value.toLowerCase().includes("prisma_migration")) rank -= 100;

    candidates.push({ key, url: value, rank });
  }

  if (candidates.length === 0) return undefined;

  candidates.sort((a, b) => b.rank - a.rank);
  const raw = candidates[0].url;

  try {
    const u = new URL(raw);
    u.searchParams.set("connection_limit", "1");
    u.searchParams.set("pool_timeout", "20");
    u.searchParams.set("connect_timeout", "20");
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
