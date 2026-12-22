"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";

export default function RightSidebar() {
  const { data: session } = useSession();
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // load a few users to follow
    fetch("/api/search?q=a")
      .then((r) => r.json())
      .then((d) => {
        const me = (session?.user as any)?.username;
        const list = (d.users || [])
          .filter((u: any) => u.username !== me)
          .slice(0, 3);
        setSuggestions(list);
      })
      .catch(() => {});
  }, [session]);

  const trends = [
    { category: "Trending in Germany", title: "Xbox Servers", posts: "42.1K posts" },
    { category: "Technology · Trending", title: "Saturn", posts: "12.8K posts" },
    { category: "Gaming · Trending", title: "Next.js", posts: "8,432 posts" },
    { category: "Trending", title: "AI", posts: "156K posts" },
  ];

  const toggleFollow = async (username: string) => {
    const next = !followingMap[username];
    setFollowingMap((m) => ({ ...m, [username]: next }));
    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      if (res.ok) {
        const data = await res.json();
        setFollowingMap((m) => ({ ...m, [username]: data.following }));
      }
    } catch {
      setFollowingMap((m) => ({ ...m, [username]: !next }));
    }
  };

  return (
    <aside className="hidden lg:block w-[350px] pl-6 py-2 space-y-4 shrink-0">
      <div className="sticky top-0 bg-background pt-1 pb-2 z-10">
        <Link href="/explore" className="block relative">
          <input
            type="text"
            placeholder="Search"
            readOnly
            className="w-full bg-card rounded-full py-3 pl-12 pr-4 text-[15px] outline-none border border-transparent cursor-pointer"
          />
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </Link>
      </div>

      <div className="bg-card rounded-2xl overflow-hidden">
        <h2 className="font-bold text-xl px-4 py-3">Trends for you</h2>
        {trends.map((t, i) => (
          <Link
            key={i}
            href={`/explore`}
            className="block px-4 py-3 hover:bg-white/5 cursor-pointer transition-colors"
          >
            <p className="text-muted text-xs">{t.category}</p>
            <p className="font-bold text-[15px]">{t.title}</p>
            <p className="text-muted text-xs">{t.posts}</p>
          </Link>
        ))}
        <Link
          href="/explore"
          className="block w-full text-left px-4 py-3 text-primary hover:bg-white/5 text-[15px]"
        >
          Show more
        </Link>
      </div>

      <div className="bg-card rounded-2xl overflow-hidden">
        <h2 className="font-bold text-xl px-4 py-3">Who to follow</h2>
        {suggestions.length === 0 && (
          <p className="px-4 py-3 text-muted text-sm">No suggestions yet</p>
        )}
        {suggestions.map((s) => {
          const isFollowing = followingMap[s.username];
          return (
            <div
              key={s.username}
              className="px-4 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors"
            >
              <Link href={`/profile/${s.username}`}>
                <img
                  src={
                    s.image ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.username}`
                  }
                  alt=""
                  className="w-10 h-10 rounded-full bg-gray-700"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/profile/${s.username}`}
                  className="font-bold text-[15px] truncate flex items-center gap-1 hover:underline"
                >
                  {s.name}
                  {s.verified && (
                    <BadgeCheck
                      className="w-4 h-4 text-primary fill-primary stroke-black"
                      strokeWidth={1.5}
                    />
                  )}
                </Link>
                <p className="text-muted text-[13px] truncate">@{s.username}</p>
              </div>
              <button
                onClick={() => toggleFollow(s.username)}
                className={`font-bold text-sm px-4 py-1.5 rounded-full transition-colors shrink-0 ${
                  isFollowing
                    ? "border border-border hover:border-red-500 hover:text-red-500"
                    : "bg-white text-black hover:bg-gray-200"
                }`}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="px-4 text-muted text-xs space-x-2 leading-5">
        <span>© 2026 Saturn Corp.</span>
      </div>
    </aside>
  );
}
