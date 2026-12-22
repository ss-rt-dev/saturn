"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, BadgeCheck } from "lucide-react";
import Link from "next/link";
import PostCard from "@/components/PostCard";

const trends = [
  { category: "Trending in Germany", title: "Xbox Servers", posts: "42.1K posts" },
  { category: "Technology · Trending", title: "Saturn", posts: "12.8K posts" },
  { category: "Gaming · Trending", title: "Next.js", posts: "8,432 posts" },
  { category: "Trending", title: "AI", posts: "156K posts" },
  { category: "Sports · Trending", title: "Champions League", posts: "89.2K posts" },
];

export default function ExplorePage() {
  const { status } = useSession();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (!q.trim()) {
      setUsers([]);
      setPosts([]);
      setSearched(false);
      return;
    }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setUsers(data.users || []);
          setPosts(data.posts || []);
          setSearched(true);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  if (status !== "authenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className="w-full bg-card rounded-full py-2.5 pl-11 pr-4 text-[15px] outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {searching && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
        </div>
      )}

      {!searching && searched && (
        <>
          {users.length > 0 && (
            <div className="border-b border-border">
              <h2 className="font-bold text-lg px-4 py-3">People</h2>
              {users.map((u) => (
                <Link
                  key={u.id}
                  href={`/profile/${u.username}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                >
                  <img
                    src={
                      u.image ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`
                    }
                    alt=""
                    className="w-10 h-10 rounded-full bg-gray-800"
                  />
                  <div className="min-w-0">
                    <p className="font-bold flex items-center gap-1 truncate">
                      {u.name}
                      {u.verified && (
                        <BadgeCheck
                          className="w-4 h-4 text-primary fill-primary stroke-black"
                          strokeWidth={1.5}
                        />
                      )}
                    </p>
                    <p className="text-muted text-sm">@{u.username}</p>
                    {u.bio && (
                      <p className="text-sm text-muted truncate">{u.bio}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {posts.length > 0 && (
            <div>
              <h2 className="font-bold text-lg px-4 py-3">Posts</h2>
              {posts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          )}

          {users.length === 0 && posts.length === 0 && (
            <div className="text-center py-16 text-muted">
              <p className="font-bold text-lg text-foreground">No results for "{q}"</p>
              <p className="mt-1">Try searching for people or keywords.</p>
            </div>
          )}
        </>
      )}

      {!searched && !searching && (
        <>
          <div className="px-4 py-3">
            <h2 className="font-bold text-xl">Trends for you</h2>
          </div>
          {trends.map((t, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setQ(t.title)}
              className="w-full text-left px-4 py-3 hover:bg-white/5 cursor-pointer transition-colors border-b border-border/50"
            >
              <p className="text-muted text-xs">{t.category}</p>
              <p className="font-bold text-[15px]">{t.title}</p>
              <p className="text-muted text-xs">{t.posts}</p>
            </button>
          ))}
        </>
      )}
    </div>
  );
}
