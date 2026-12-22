"use client";

import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  BadgeCheck,
} from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface Post {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    name: string | null;
    username: string;
    image: string | null;
    verified?: boolean;
  };
  _count?: {
    likes: number;
    comments?: number;
  };
  likes?: any[];
  likedByMe?: boolean;
}

function authorAvatar(author: Post["author"]) {
  if (author.image) {
    // already /api/avatar/... or data: or https:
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
  const [liking, setLiking] = useState(false);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) {
      router.push("/login");
      return;
    }
    if (liking) return;
    setLiking(true);

    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeCount((c) => c + (nextLiked ? 1 : -1));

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
        setLiked(!nextLiked);
        setLikeCount((c) => c + (nextLiked ? -1 : 1));
      }
    } catch {
      setLiked(!nextLiked);
      setLikeCount((c) => c + (nextLiked ? -1 : 1));
    } finally {
      setLiking(false);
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
            <span className="text-muted truncate">@{post.author.username}</span>
            <span className="text-muted">·</span>
            <span className="text-muted flex-shrink-0">
              {formatTimeAgo(post.createdAt)}
            </span>
          </div>
          <p className="mt-0.5 text-[15px] whitespace-pre-wrap break-words leading-5">
            {post.content}
          </p>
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
              onClick={(e) => e.stopPropagation()}
              className="group flex items-center gap-1 hover:text-green-500 transition-colors"
            >
              <div className="p-2 rounded-full group-hover:bg-green-500/10">
                <Repeat2 className="w-[18px] h-[18px]" />
              </div>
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
