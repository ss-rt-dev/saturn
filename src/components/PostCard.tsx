"use client";

import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  BadgeCheck,
  Bookmark,
} from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";
import { RichText } from "@/lib/text";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface Post {
  id: string;
  content: string;
  image?: string | null;
  createdAt: string;
  author: {
    id: string;
    name: string | null;
    username: string;
    image: string | null;
    verified?: boolean;
    premium?: boolean;
  };
  _count?: {
    likes: number;
    comments?: number;
    reposts?: number;
  };
  likedByMe?: boolean;
  repostedByMe?: boolean;
}

function authorAvatar(author: Post["author"]) {
  if (author.image) {
    if (
      author.image.startsWith("/api/") ||
      author.image.startsWith("http") ||
      author.image.startsWith("data:")
    ) {
      return author.image;
    }
  }
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${author.username}`;
}

export default function PostCard({
  post,
  onUpdate,
}: {
  post: Post;
  onUpdate?: () => void;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [liked, setLiked] = useState(!!post.likedByMe);
  const [likeCount, setLikeCount] = useState(post._count?.likes ?? 0);
  const [reposted, setReposted] = useState(!!post.repostedByMe);
  const [repostCount, setRepostCount] = useState(post._count?.reposts ?? 0);
  const [bookmarked, setBookmarked] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) {
      router.push("/login");
      return;
    }
    if (busy) return;
    setBusy(true);
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => c + (next ? 1 : -1));
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
        setLikeCount(data.count);
        onUpdate?.();
      } else {
        setLiked(!next);
        setLikeCount((c) => c + (next ? -1 : 1));
      }
    } catch {
      setLiked(!next);
      setLikeCount((c) => c + (next ? -1 : 1));
    } finally {
      setBusy(false);
    }
  };

  const handleRepost = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) {
      router.push("/login");
      return;
    }
    if (busy) return;
    setBusy(true);
    const next = !reposted;
    setReposted(next);
    setRepostCount((c) => c + (next ? 1 : -1));
    try {
      const res = await fetch("/api/reposts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setReposted(data.reposted);
        setRepostCount(data.count);
        onUpdate?.();
      } else {
        setReposted(!next);
        setRepostCount((c) => c + (next ? -1 : 1));
      }
    } catch {
      setReposted(!next);
      setRepostCount((c) => c + (next ? -1 : 1));
    } finally {
      setBusy(false);
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) {
      router.push("/login");
      return;
    }
    const next = !bookmarked;
    setBookmarked(next);
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setBookmarked(data.bookmarked);
      } else {
        setBookmarked(!next);
      }
    } catch {
      setBookmarked(!next);
    }
  };

  const goToPost = () => router.push(`/post/${post.id}`);

  return (
    <article
      onClick={goToPost}
      className="border-b border-border px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer"
    >
      <div className="flex gap-3">
        <Link
          href={`/profile/${post.author.username}`}
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={authorAvatar(post.author)}
            alt={post.author.name || post.author.username}
            className="w-10 h-10 rounded-full bg-gray-800 flex-shrink-0 object-cover"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 text-[15px] flex-wrap">
            <Link
              href={`/profile/${post.author.username}`}
              onClick={(e) => e.stopPropagation()}
              className="font-bold hover:underline truncate"
            >
              {post.author.name}
            </Link>
            {post.author.verified && (
              <BadgeCheck
                className="w-[18px] h-[18px] text-primary flex-shrink-0 fill-primary stroke-black"
                strokeWidth={1.5}
              />
            )}
            {post.author.premium && !post.author.verified && (
              <BadgeCheck
                className="w-[18px] h-[18px] text-amber-400 flex-shrink-0 fill-amber-400 stroke-black"
                strokeWidth={1.5}
              />
            )}
            <span className="text-muted truncate">@{post.author.username}</span>
            <span className="text-muted">·</span>
            <span className="text-muted flex-shrink-0">
              {formatTimeAgo(post.createdAt)}
            </span>
          </div>
          {post.content?.trim() && (
            <p className="mt-0.5 text-[15px] leading-5">
              <RichText text={post.content} />
            </p>
          )}
          {post.image && (
            <div className="mt-2 rounded-2xl overflow-hidden border border-border">
              <img
                src={post.image}
                alt=""
                className="w-full max-h-96 object-cover"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}
          <div className="flex items-center justify-between mt-3 max-w-md text-muted">
            <button
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/post/${post.id}`);
              }}
              className="group flex items-center gap-1 hover:text-primary transition-colors"
            >
              <div className="p-2 rounded-full group-hover:bg-primary/10">
                <MessageCircle className="w-[18px] h-[18px]" />
              </div>
              {(post._count?.comments ?? 0) > 0 && (
                <span className="text-sm">{post._count?.comments}</span>
              )}
            </button>
            <button
              onClick={handleRepost}
              className={`group flex items-center gap-1 transition-colors ${
                reposted ? "text-green-500" : "hover:text-green-500"
              }`}
            >
              <div className="p-2 rounded-full group-hover:bg-green-500/10">
                <Repeat2 className="w-[18px] h-[18px]" />
              </div>
              {repostCount > 0 && <span className="text-sm">{repostCount}</span>}
            </button>
            <button
              onClick={handleLike}
              className={`group flex items-center gap-1 transition-colors ${
                liked ? "text-pink-600" : "hover:text-pink-600"
              }`}
            >
              <div className="p-2 rounded-full group-hover:bg-pink-600/10">
                <Heart
                  className="w-[18px] h-[18px]"
                  fill={liked ? "currentColor" : "none"}
                />
              </div>
              {likeCount > 0 && <span className="text-sm">{likeCount}</span>}
            </button>
            <button
              onClick={handleBookmark}
              className={`group flex items-center gap-1 transition-colors ${
                bookmarked ? "text-primary" : "hover:text-primary"
              }`}
            >
              <div className="p-2 rounded-full group-hover:bg-primary/10">
                <Bookmark
                  className="w-[18px] h-[18px]"
                  fill={bookmarked ? "currentColor" : "none"}
                />
              </div>
            </button>
            <button
              onClick={async (e) => {
                e.stopPropagation();
                try {
                  await navigator.clipboard.writeText(
                    `${window.location.origin}/post/${post.id}`
                  );
                } catch {}
              }}
              className="group flex items-center gap-1 hover:text-primary transition-colors"
            >
              <div className="p-2 rounded-full group-hover:bg-primary/10">
                <Share className="w-[18px] h-[18px]" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
