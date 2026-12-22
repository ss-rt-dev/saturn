import { PrismaClient } from "@prisma/client";

// Vercel Neon/Postgres integration uses SATURN_POSTGRES_URL
if (!process.env.DATABASE_URL && process.env.SATURN_POSTGRES_URL) {
  process.env.DATABASE_URL = process.env.SATURN_POSTGRES_URL;
}
// Fallback: unpooled connection if pooled is missing
if (!process.env.DATABASE_URL && process.env.SATURN_POSTGRES_URL_NON_POOLING) {
  process.env.DATABASE_URL = process.env.SATURN_POSTGRES_URL_NON_POOLING;
}
if (!process.env.DATABASE_URL && process.env.SATURN_PGHOST_UNPOOLED) {
  // reconstruct if only parts exist - skip, prefer full URL
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
