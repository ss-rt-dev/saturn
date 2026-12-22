import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { buildHumanBots, OFFICIAL_ACCOUNTS } from "@/lib/bots";

const ADMIN_USER = "saturn";
const ADMIN_EMAIL = "admin@saturn-social.de";
const ADMIN_PASS = "Jopo23%?06";
const BOT_PASS = "BotSaturn2026!";

let running: Promise<{
  ok: boolean;
  users?: number;
  created?: number;
  saturn?: boolean;
  error?: string;
}> | null = null;

export function ensureSeedAccounts() {
  if (!running) {
    running = doEnsure().finally(() => {
      setTimeout(() => {
        running = null;
      }, 180_000);
    });
  }
  return running;
}

async function doEnsure() {
  try {
    const adminHash = await bcrypt.hash(ADMIN_PASS, 8);
    const botHash = await bcrypt.hash(BOT_PASS, 6);

    const accounts = [...OFFICIAL_ACCOUNTS, ...buildHumanBots()];
    const usernames = accounts.map((a) => a.username);

    // Single query for existing
    const existing = await prisma.user.findMany({
      where: { username: { in: usernames } },
      select: { id: true, username: true },
    });
    const existingSet = new Set(existing.map((u) => u.username));
    const idByUsername = new Map(existing.map((u) => [u.username, u.id]));

    let created = 0;

    // Always ensure saturn password works
    if (existingSet.has(ADMIN_USER)) {
      await prisma.user.update({
        where: { username: ADMIN_USER },
        data: {
          password: adminHash,
          verified: true,
          premium: true,
          isAdmin: true,
          email: ADMIN_EMAIL,
          name: "Saturn",
          verifiedColor: "#e8a317",
        },
      });
    }

    for (const a of accounts) {
      if (existingSet.has(a.username)) continue;

      const password = a.username === ADMIN_USER ? adminHash : botHash;
      try {
        const u = await prisma.user.create({
          data: {
            username: a.username,
            name: a.name,
            email: a.email,
            password,
            bio: a.bio,
            verified: a.verified,
            premium: a.premium,
            isAdmin: !!a.isAdmin,
            image: a.image,
            affiliation: a.affiliation ?? null,
            verifiedColor: a.verifiedColor ?? null,
          },
        });
        idByUsername.set(a.username, u.id);
        created++;

        await prisma.post.create({
          data: { content: a.post, authorId: u.id },
        });
      } catch (e: any) {
        // unique conflict / missing column – continue
        console.error("seed create", a.username, e?.code || e?.message);
      }
    }

    // Some humans follow @saturn (not all – looks more natural)
    const saturnId = idByUsername.get(ADMIN_USER);
    if (saturnId) {
      const humans = buildHumanBots();
      for (let i = 0; i < humans.length; i++) {
        if (i % 2 !== 0) continue; // ~half follow
        const botId = idByUsername.get(humans[i].username);
        if (!botId) continue;
        try {
          await prisma.follow.upsert({
            where: {
              followerId_followingId: {
                followerId: botId,
                followingId: saturnId,
              },
            },
            create: { followerId: botId, followingId: saturnId },
            update: {},
          });
        } catch {
          // skip
        }
      }
    }

    const users = await prisma.user.count();
    return { ok: true, users, created, saturn: true };
  } catch (e: any) {
    console.error("ensureSeedAccounts failed:", e);
    return {
      ok: false,
      error: e?.message || String(e),
      saturn: false,
    };
  }
}
