const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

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
  const image =
    "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=e8a317";

  let user = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });

  if (user) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        verified: true,
        premium: true,
        isAdmin: true,
        name,
        username,
        email,
        password: await bcrypt.hash(password, 12),
        image,
        bio: "Official Saturn account. Admin · Premium.",
      },
    });
    console.log("Updated official @saturn (admin + premium + verified)");
  } else {
    user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        password: await bcrypt.hash(password, 12),
        verified: true,
        premium: true,
        isAdmin: true,
        bio: "Official Saturn account. Admin · Premium.",
        image,
      },
    });
    console.log("Created official @saturn (admin + premium + verified)");
  }

  const existingPost = await prisma.post.findFirst({
    where: { authorId: user.id },
  });

  if (!existingPost) {
    await prisma.post.create({
      data: {
        content:
          "Welcome to Saturn 🪐 The rings are open. Post something, follow people, and explore.",
        authorId: user.id,
      },
    });
    console.log("Created welcome post");
  }
}

main()
  .catch((e) => {
    console.error("Seed error:", e.message);
    process.exit(0);
  })
  .finally(() => prisma.$disconnect());
