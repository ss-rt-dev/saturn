const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

// Map Vercel Neon vars
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    process.env.SATURN_POSTGRES_URL ||
    process.env.POSTGRES_URL ||
    process.env.SATURN_POSTGRES_URL_NON_POOLING ||
    "";
}

const prisma = new PrismaClient();

async function main() {
  const email = "admin@saturn-social.de";
  const username = "saturn";
  const password = "Jopo23%?06";
  const name = "Saturn";

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        verified: true,
        name,
        username,
        email,
        password: await bcrypt.hash(password, 12),
        image: "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=1d9bf0",
      },
    });
    console.log("Updated official @saturn account (verified)");
  } else {
    await prisma.user.create({
      data: {
        name,
        username,
        email,
        password: await bcrypt.hash(password, 12),
        verified: true,
        bio: "Official Saturn account. What's happening on Saturn.",
        image: "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=1d9bf0",
      },
    });
    console.log("Created official @saturn account (verified)");
  }
}

main()
  .catch((e) => {
    console.error("Seed error:", e.message);
    // Don't fail the build if seed fails
    process.exit(0);
  })
  .finally(() => prisma.$disconnect());
