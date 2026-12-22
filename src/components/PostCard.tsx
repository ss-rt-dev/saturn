"use client";

import { Heart, MessageCircle, Repeat2, Share, BarChart2, BadgeCheck } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";
import Link from "next/link";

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
  };
  likes?: any[];
}

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className="border-b border-border px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer">
      <div className="flex gap-3">
        <Link href={`/profile/${post.author.username}`}>
          <img
            src={
              post.author.image ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`
            }
            alt={post.author.name || post.author.username}
            className="w-10 h-10 rounded-full bg-gray-800 flex-shrink-0"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 text-[15px]">
            <Link
              href={`/profile/${post.author.username}`}
              className="font-bold hover:underline truncate"
            >
              {post.author.name}
            </Link>
            {post.author.verified && (
              <BadgeCheck className="w-[18px] h-[18px] text-primary flex-shrink-0 fill-primary stroke-black" strokeWidth={1.5} />
            )}
            <span className="text-muted truncate">
              @{post.author.username}
            </span>
            <span className="text-muted">·</span>
            <span className="text-muted flex-shrink-0">
              {formatTimeAgo(post.createdAt)}
            </span>
          </div>
          <p className="mt-0.5 text-[15px] whitespace-pre-wrap break-words leading-5">
            {post.content}
          </p>
          <div className="flex items-center justify-between mt-3 max-w-md text-muted">
            <button className="group flex items-center gap-1 hover:text-primary transition-colors">
              <div className="p-2 rounded-full group-hover:bg-primary/10">
                <MessageCircle className="w-[18px] h-[18px]" />
              </div>
            </button>
            <button className="group flex items-center gap-1 hover:text-green-500 transition-colors">
              <div className="p-2 rounded-full group-hover:bg-green-500/10">
                <Repeat2 className="w-[18px] h-[18px]" />
              </div>
            </button>
            <button className="group flex items-center gap-1 hover:text-pink-600 transition-colors">
              <div className="p-2 rounded-full group-hover:bg-pink-600/10">
                <Heart className="w-[18px] h-[18px]" />
              </div>
              {(post._count?.likes ?? 0) > 0 && (
                <span className="text-sm">{post._count?.likes}</span>
              )}
            </button>
            <button className="group flex items-center gap-1 hover:text-primary transition-colors">
              <div className="p-2 rounded-full group-hover:bg-primary/10">
                <BarChart2 className="w-[18px] h-[18px]" />
              </div>
            </button>
            <button className="group flex items-center gap-1 hover:text-primary transition-colors">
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
