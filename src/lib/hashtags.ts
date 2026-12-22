import { prisma } from "@/lib/prisma";
import { extractHashtags, extractMentions } from "@/lib/text";

/** Link post to hashtags and bump counts (supports 10k+ distinct tags). */
export async function linkHashtags(postId: string, content: string) {
  const tags = extractHashtags(content);
  if (tags.length === 0) return;

  for (const tag of tags) {
    const hashtag = await prisma.hashtag.upsert({
      where: { tag },
      create: { tag, count: 1 },
      update: { count: { increment: 1 } },
    });
    await prisma.postHashtag.upsert({
      where: {
        postId_hashtagId: { postId, hashtagId: hashtag.id },
      },
      create: { postId, hashtagId: hashtag.id },
      update: {},
    });
  }
}

/** Notify mentioned users (type: mention). */
export async function notifyMentions(
  content: string,
  actorId: string,
  postId: string
) {
  const usernames = extractMentions(content);
  if (usernames.length === 0) return;

  const users = await prisma.user.findMany({
    where: { username: { in: usernames } },
    select: { id: true },
  });

  for (const u of users) {
    if (u.id === actorId) continue;
    try {
      await prisma.notification.create({
        data: {
          type: "mention",
          userId: u.id,
          actorId,
          postId,
        },
      });
    } catch {
      // ignore duplicates / errors
    }
  }
}
