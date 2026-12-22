require("./set-db-url.js");

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

if (!process.env.DATABASE_URL) {
  console.error("Seed: no DATABASE_URL – skip");
  process.exit(0);
}

const prisma = new PrismaClient();

const BOT_PASSWORD = "BotSaturn2026!";

const SUGGESTED_ACCOUNTS = [
  { username: "elonmusk", name: "Elon Musk", bio: "Mars & cars", verified: true, premium: true, seed: "elon", post: "The rings of Saturn look better every day. #space" },
  { username: "vercel", name: "Vercel", bio: "Develop. Preview. Ship.", verified: true, premium: true, seed: "vercel", post: "Ship faster. Deploy to the edge. #webdev" },
  { username: "nextjs", name: "Next.js", bio: "The React Framework", verified: true, premium: true, seed: "next", post: "App Router + Server Components = 🚀 #nextjs" },
  { username: "github", name: "GitHub", bio: "How people build software", verified: true, premium: true, seed: "github", post: "Build in public. Ship open source. #opensource" },
  { username: "openai", name: "OpenAI", bio: "AI research and deployment", verified: true, premium: true, seed: "openai", post: "Intelligence is the future. #AI" },
  { username: "xai", name: "xAI", bio: "Understanding the Universe", verified: true, premium: true, seed: "xai", post: "Grok is built by xAI. #AI #Grok" },
  { username: "nasa", name: "NASA", bio: "Explore the universe", verified: true, premium: true, seed: "nasa", post: "Saturn's rings never get old. #Saturn #space" },
  { username: "space", name: "Space", bio: "All things space", verified: true, premium: false, seed: "space", post: "Looking at Titan tonight. #Saturn" },
];

async function ensureUser(data) {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username.toLowerCase() }],
    },
  });
  if (existing) return existing;
  return prisma.user.create({
    data: { ...data, username: data.username.toLowerCase() },
  });
}

async function main() {
  console.log("Seed start…");

  const email = "admin@saturn-social.de";
  const username = "saturn";
  const password = "Jopo23%?06";
  const hashedAdmin = await bcrypt.hash(password, 10);
  const hashedBot = await bcrypt.hash(BOT_PASSWORD, 8);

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
        name: "Saturn",
        username,
        email,
        password: hashedAdmin,
        image:
          "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=e8a317",
      },
    });
    console.log("Updated @saturn");
  } else {
    user = await prisma.user.create({
      data: {
        name: "Saturn",
        username,
        email,
        password: hashedAdmin,
        verified: true,
        premium: true,
        isAdmin: true,
        bio: "Official Saturn account. Admin · Premium.",
        image:
          "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=e8a317",
      },
    });
    console.log("Created @saturn");
  }

  const existingPost = await prisma.post.findFirst({ where: { authorId: user.id } });
  if (!existingPost) {
    await prisma.post.create({
      data: {
        content:
          "Welcome to Saturn 🪐 The rings are open. Post something, follow people, and explore. #Saturn #welcome",
        authorId: user.id,
      },
    });
  }

  for (const s of SUGGESTED_ACCOUNTS) {
    try {
      const u = await ensureUser({
        name: s.name,
        username: s.username,
        email: `${s.username}@saturn.bot`,
        password: hashedBot,
        verified: s.verified,
        premium: s.premium,
        bio: s.bio,
        image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.seed}`,
      });
      const hasPost = await prisma.post.findFirst({ where: { authorId: u.id } });
      if (!hasPost) {
        await prisma.post.create({ data: { content: s.post, authorId: u.id } });
      }
    } catch (e) {
      console.error("Suggested", s.username, e.message);
    }
  }
  console.log("Suggested accounts ready");

  // Only create a few bots during build to avoid connection storms
  let existingFollowers = 0;
  try {
    existingFollowers = await prisma.follow.count({
      where: { followingId: user.id },
    });
  } catch {}

  const TARGET_BOTS = 25; // keep seed light – rest via /api/setup if needed
  if (existingFollowers < TARGET_BOTS) {
    const need = TARGET_BOTS - existingFollowers;
    console.log(`Creating ${need} bot followers…`);
    for (let i = 0; i < need; i++) {
      const idx = existingFollowers + i;
      const uname = `explorer${idx}`;
      try {
        const bot = await ensureUser({
          name: `Explorer ${idx + 1}`,
          username: uname,
          email: `bot${idx}@saturn.bot`,
          password: hashedBot,
          verified: false,
          premium: false,
          bio: `Explorer on Saturn · bot ${idx + 1}`,
          image: `https://api.dicebear.com/7.x/bottts/svg?seed=${uname}`,
        });
        await prisma.follow.upsert({
          where: {
            followerId_followingId: {
              followerId: bot.id,
              followingId: user.id,
            },
          },
          create: { followerId: bot.id, followingId: user.id },
          update: {},
        });
        const hasPost = await prisma.post.findFirst({ where: { authorId: bot.id } });
        if (!hasPost) {
          await prisma.post.create({
            data: {
              content: `Hello Saturn from ${uname} 🪐 #Saturn`,
              authorId: bot.id,
            },
          });
        }
      } catch (e) {
        console.error(`Bot ${idx}:`, e.message);
      }
    }
  }

  const totalUsers = await prisma.user.count();
  console.log(`Seed done. Users: ${totalUsers}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e.message || e);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
