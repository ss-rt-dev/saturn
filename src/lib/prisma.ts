import { PrismaClient } from "@prisma/client";

// Map common Vercel / Neon env names → DATABASE_URL before Prisma boots
function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const candidates = [
    process.env.SATURN_POSTGRES_URL,
    process.env.SATURN_POSTGRES_PRISMA_URL,
    process.env.SATURN_POSTGRES_URL_NON_POOLING,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DATABASE_URL_UNPOOLED,
    process.env.NEON_DATABASE_URL,
  ].filter(Boolean) as string[];
  if (candidates[0]) {
    process.env.DATABASE_URL = candidates[0];
    return candidates[0];
  }
  return undefined;
}

resolveDatabaseUrl();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
