"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Search } from "lucide-react";

const trends = [
  { category: "Trending in Germany", title: "Xbox Servers", posts: "42.1K posts" },
  { category: "Technology · Trending", title: "Saturn", posts: "12.8K posts" },
  { category: "Gaming · Trending", title: "Next.js", posts: "8,432 posts" },
  { category: "Trending", title: "AI", posts: "156K posts" },
  { category: "Sports · Trending", title: "Champions League", posts: "89.2K posts" },
  { category: "Music · Trending", title: "Hardtekk", posts: "3.2K posts" },
];

export default function ExplorePage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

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
            placeholder="Search"
            className="w-full bg-card rounded-full py-2.5 pl-11 pr-4 text-[15px] outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="px-4 py-3">
        <h2 className="font-bold text-xl mb-2">Trends for you</h2>
      </div>

      {trends.map((t, i) => (
        <div
          key={i}
          className="px-4 py-3 hover:bg-white/5 cursor-pointer transition-colors border-b border-border/50"
        >
          <p className="text-muted text-xs">{t.category}</p>
          <p className="font-bold text-[15px]">{t.title}</p>
          <p className="text-muted text-xs">{t.posts}</p>
        </div>
      ))}
    </div>
  );
}
