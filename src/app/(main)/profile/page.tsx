"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeCheck, CalendarDays } from "lucide-react";
import PostCard from "@/components/PostCard";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    const load = async () => {
      try {
        const res = await fetch("/api/posts");
        if (res.ok) {
          const data = await res.json();
          const mine = data.filter(
            (p: any) => p.author?.id === (session?.user as any)?.id
          );
          setPosts(mine);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [status, session]);

  if (status !== "authenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const user = session.user as any;

  return (
    <div>
      {/* Cover */}
      <div className="h-32 sm:h-48 bg-gradient-to-r from-primary/40 to-purple-600/40 relative">
        <div className="absolute -bottom-12 left-4">
          <img
            src={
              user.image ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
            }
            alt=""
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-background bg-gray-800"
          />
        </div>
      </div>

      <div className="px-4 pt-14 pb-4">
        <div className="flex justify-end mb-2">
          <button className="border border-border rounded-full px-4 py-1.5 font-bold text-sm hover:bg-white/10 transition-colors">
            Edit profile
          </button>
        </div>

        <h1 className="text-xl font-bold flex items-center gap-1">
          {user.name}
          {user.verified && (
            <BadgeCheck
              className="w-5 h-5 text-primary fill-primary stroke-black"
              strokeWidth={1.5}
            />
          )}
        </h1>
        <p className="text-muted">@{user.username}</p>

        <div className="flex items-center gap-1 text-muted text-sm mt-3">
          <CalendarDays className="w-4 h-4" />
          <span>Joined Saturn</span>
        </div>

        <div className="flex gap-4 mt-3 text-sm">
          <span>
            <strong>0</strong>{" "}
            <span className="text-muted">Following</span>
          </span>
          <span>
            <strong>0</strong>{" "}
            <span className="text-muted">Followers</span>
          </span>
        </div>
      </div>

      <div className="border-b border-border flex">
        <button className="flex-1 py-3 font-bold relative hover:bg-white/5">
          Posts
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-full" />
        </button>
        <button className="flex-1 py-3 text-muted hover:bg-white/5">Replies</button>
        <button className="flex-1 py-3 text-muted hover:bg-white/5">Media</button>
        <button className="flex-1 py-3 text-muted hover:bg-white/5">Likes</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 text-muted px-4">
          <p className="text-xl font-bold mb-2 text-foreground">
            @{user.username} hasn't posted yet
          </p>
          <p>When they do, their posts will show up here.</p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      )}
    </div>
  );
}
