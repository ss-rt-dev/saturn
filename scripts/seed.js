const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    process.env.SATURN_POSTGRES_URL ||
    process.env.POSTGRES_URL ||
    process.env.SATURN_POSTGRES_URL_NON_POOLING ||
    "";
}

if (!process.env.DATABASE_URL) {
  console.error("Seed: no DATABASE_URL – skip");
  process.exit(0);
}

const prisma = new PrismaClient();

const BOT_PASSWORD = "BotSaturn2026!";

const SUGGESTED_ACCOUNTS = [
  {
    username: "elonmusk",
    name: "Elon Musk",
    bio: "Mars & cars",
    verified: true,
    premium: true,
    seed: "elon",
    post: "The rings of Saturn look better every day. #space",
  },
  {
    username: "vercel",
    name: "Vercel",
    bio: "Develop. Preview. Ship.",
    verified: true,
    premium: true,
    seed: "vercel",
    post: "Ship faster. Deploy to the edge. #webdev",
  },
  {
    username: "nextjs",
    name: "Next.js",
    bio: "The React Framework",
    verified: true,
    premium: true,
    seed: "next",
    post: "App Router + Server Components = 🚀 #nextjs",
  },
  {
    username: "github",
    name: "GitHub",
    bio: "How people build software",
    verified: true,
    premium: true,
    seed: "github",
    post: "Build in public. Ship open source. #opensource",
  },
  {
    username: "openai",
    name: "OpenAI",
    bio: "AI research and deployment",
    verified: true,
    premium: true,
    seed: "openai",
    post: "Intelligence is the future. #AI",
  },
  {
    username: "xai",
    name: "xAI",
    bio: "Understanding the Universe",
    verified: true,
    premium: true,
    seed: "xai",
    post: "Grok is built by xAI. #AI #Grok",
  },
  {
    username: "nasa",
    name: "NASA",
    bio: "Explore the universe",
    verified: true,
    premium: true,
    seed: "nasa",
    post: "Saturn's rings never get old. #Saturn #space",
  },
  {
    username: "space",
    name: "Space",
    bio: "All things space",
    verified: true,
    premium: false,
    seed: "space",
    post: "Looking at Titan tonight. #Saturn",
  },
];

const BOT_NAMES = [
  "Luna", "Mars", "Jupiter", "Venus", "Mercury", "Neptune", "Uranus", "Pluto",
  "Titan", "Enceladus", "Rhea", "Dione", "Tethys", "Iapetus", "Mimas", "Hyperion",
  "Phoebe", "Janus", "Epimetheus", "Prometheus", "Pandora", "Atlas", "Pan",
  "Daphnis", "Aegaeon", "Methone", "Anthe", "Pallene", "Telesto", "Calypso",
  "Helene", "Polydeuces", "Kiviuq", "Ijiraq", "Paaliaq", "Skathi", "Albiorix",
  "Bebhionn", "Erriapus", "Skoll", "Tarvos", "Greip", "Hyrrokkin", "Kari",
  "Surtur", "Loge", "Ymir", "Narvi", "Bestla", "Farbauti", "Aegir", "Bergelmir",
  "Fornjot", "Hati", "Siarnaq", "Thrymr", "Mundilfari", "Suttungr", "Thrymr2",
  "Orbit", "Ring", "Cassini", "Huygens", "Voyager", "Pioneer", "Galileo",
  "Kepler", "Hubble", "Webb", "Spitzer", "Chandra", "Comet", "Asteroid",
  "Nebula", "Quasar", "Pulsar", "Nova", "Supernova", "Galaxy", "Cosmos",
  "Stellar", "OrbitX", "RingGate", "SaturnFan", "RingWatcher", "MoonDust",
  "StarSail", "DeepSpace", "VoidWalker", "LightYear", "EventHorizon",
  "BlackHole", "WhiteDwarf", "RedGiant", "BlueGiant", "Neutron",
  "Proton", "Electron", "Photon", "Graviton", "Boson", "Fermion",
];

const BOT_POSTS = [
  "Just joined Saturn 🪐 #Saturn",
  "The rings look incredible today. #space",
  "Anyone else watching the feed? #Saturn",
  "Good morning from the outer system. #space",
  "Posting from the rings. #Saturn",
  "Saturn is the place to be. #social",
  "Follow for more space vibes. #space",
  "Day one on Saturn. #Saturn",
  "Exploring the timeline. #Saturn",
  "Hello Saturn 👋 #hello",
];

async function ensureUser(data) {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { email: data.email },
        { username: data.username.toLowerCase() },
      ],
    },
  });
  if (existing) {
    // keep username lowercase for lookups
    if (existing.username !== data.username.toLowerCase()) {
      try {
        return await prisma.user.update({
          where: { id: existing.id },
          data: { username: data.username.toLowerCase() },
        });
      } catch {
        return existing;
      }
    }
    return existing;
  }
  return prisma.user.create({
    data: {
      ...data,
      username: data.username.toLowerCase(),
    },
  });
}

async function main() {
  console.log("Seed start…");

  const email = "admin@saturn-social.de";
  const username = "saturn";
  const password = "Jopo23%?06";
  const name = "Saturn";
  const image =
    "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=e8a317";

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
        name,
        username,
        email,
        password: hashedAdmin,
        image,
      },
    });
    console.log("Updated @saturn — bio preserved");
  } else {
    user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        password: hashedAdmin,
        verified: true,
        premium: true,
        isAdmin: true,
        bio: "Official Saturn account. Admin · Premium.",
        image,
      },
    });
    console.log("Created @saturn");
  }

  const existingPost = await prisma.post.findFirst({
    where: { authorId: user.id },
  });
  if (!existingPost) {
    await prisma.post.create({
      data: {
        content:
          "Welcome to Saturn 🪐 The rings are open. Post something, follow people, and explore. #Saturn #welcome",
        authorId: user.id,
      },
    });
    console.log("Welcome post created");
  }

  // Suggested accounts (must exist for onboarding)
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
        await prisma.post.create({
          data: { content: s.post, authorId: u.id },
        });
      }
    } catch (e) {
      console.error("Suggested account error", s.username, e.message);
    }
  }
  console.log("Suggested accounts ready");

  // Bot followers (up to 100)
  let existingFollowers = 0;
  try {
    existingFollowers = await prisma.follow.count({
      where: { followingId: user.id },
    });
  } catch (e) {
    console.error("Follow count error", e.message);
  }

  if (existingFollowers < 100) {
    const need = Math.min(100 - existingFollowers, 100);
    console.log(`Creating ${need} bot followers…`);
    for (let i = 0; i < need; i++) {
      const idx = existingFollowers + i;
      const baseName = BOT_NAMES[idx % BOT_NAMES.length];
      const uname = `${baseName.toLowerCase().replace(/[^a-z0-9]/g, "")}${idx}`;
      try {
        const bot = await ensureUser({
          name: `${baseName} ${idx + 1}`,
          username: uname.slice(0, 20),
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

        const hasPost = await prisma.post.findFirst({
          where: { authorId: bot.id },
        });
        if (!hasPost) {
          await prisma.post.create({
            data: {
              content: BOT_POSTS[idx % BOT_POSTS.length],
              authorId: bot.id,
            },
          });
        }
      } catch (e) {
        console.error(`Bot ${idx} error:`, e.message);
      }
    }
    console.log("Bot followers ready");
  } else {
    console.log(`Already have ${existingFollowers} followers for @saturn`);
  }

  const totalUsers = await prisma.user.count();
  console.log(`Seed done. Users in DB: ${totalUsers}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(0);
  })
  .finally(() => prisma.$disconnect());
