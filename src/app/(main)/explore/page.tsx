"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, BadgeCheck, Settings } from "lucide-react";
import Link from "next/link";
import PostCard from "@/components/PostCard";
import MobileDrawer from "@/components/MobileDrawer";

const TABS = ["Entdecken", "Trends", "Nachrichten", "Sport"] as const;

const trends = [
  { cat: "Technik · Trends", title: "Claude", posts: "212K Posts" },
  { cat: "Politik · Trends", title: "Israel", posts: "335K Posts" },
  { cat: "Politik · Trends", title: "China", posts: "234K Posts" },
  { cat: "Politik · Trends", title: "Iran", posts: "158K Posts" },
  { cat: "Trend in Luxemburg", title: "Christmas", posts: "1,91M Posts" },
  { cat: "Gaming · Trends", title: "Xbox", posts: "42,1K Posts" },
  { cat: "Technik · Trends", title: "Saturn", posts: "12,8K Posts" },
];

export default function ExplorePage() {
  const { status } = useSession();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("Entdecken");
  const [users, setUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [drawer, setDrawer] = useState(false);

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
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />

      <div className="sticky top-0 z-10 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-2 px-3 py-2">
          <button onClick={() => setDrawer(true)} className="md:hidden shrink-0">
            <img src="/assets/logo-white.svg" alt="Saturn" className="w-8 h-8" />
          </button>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Suche"
              className="w-full bg-card rounded-full py-2.5 pl-10 pr-4 text-[15px] outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button className="p-2 rounded-full hover:bg-white/10 shrink-0">
            <Settings className="w-5 h-5 text-muted" />
          </button>
        </div>

        {!searched && (
          <div className="flex overflow-x-auto border-t border-border/50">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="relative px-4 py-3 text-[15px] whitespace-nowrap shrink-0"
              >
                <span className={tab === t ? "font-bold" : "text-muted"}>{t}</span>
                {tab === t && (
                  <div className="absolute bottom-0 left-2 right-2 h-1 bg-primary rounded-full" />
                )}
              </button>
            ))}
          </div>
        )}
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
              <h2 className="font-bold text-lg px-4 py-3">Personen</h2>
              {users.map((u) => (
                <Link
                  key={u.id}
                  href={`/profile/${u.username}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-white/5"
                >
                  <img
                    src={
                      u.image ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`
                    }
                    alt=""
                    className="w-10 h-10 rounded-full object-cover bg-gray-800"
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
                  </div>
                </Link>
              ))}
            </div>
          )}
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
          {users.length === 0 && posts.length === 0 && (
            <div className="text-center py-16 text-muted px-4">
              <p className="font-bold text-lg text-foreground">
                Keine Ergebnisse für „{q}“
              </p>
            </div>
          )}
        </>
      )}

      {!searched && !searching && tab === "Trends" && (
        <>
          <div className="mx-3 mt-3 rounded-2xl overflow-hidden relative h-36 bg-gradient-to-br from-blue-900 to-black">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_#1d4ed8_0%,_transparent_70%)]" />
            <div className="relative p-4 h-full flex flex-col justify-end">
              <p className="font-bold text-xl">Globale Trends</p>
              <p className="text-sm text-white/80">Die beliebtesten Beiträge</p>
              <button className="mt-2 self-start border border-white/40 rounded-full px-4 py-1 text-sm font-bold">
                Erkunden
              </button>
            </div>
          </div>
          <h2 className="font-bold text-xl px-4 pt-4 pb-1">Trends heute</h2>
          {trends.map((t, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setQ(t.title)}
              className="w-full text-left px-4 py-3 hover:bg-white/5 border-b border-border/40"
            >
              <p className="text-muted text-xs">
                {i + 1} · {t.cat}
              </p>
              <p className="font-bold text-[15px]">{t.title}</p>
              <p className="text-muted text-xs">{t.posts}</p>
            </button>
          ))}
        </>
      )}

      {!searched && !searching && tab === "Entdecken" && (
        <>
          <h2 className="font-bold text-xl px-4 pt-4 pb-1">Trends für dich</h2>
          {trends.map((t, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setQ(t.title)}
              className="w-full text-left px-4 py-3 hover:bg-white/5 border-b border-border/40"
            >
              <p className="text-muted text-xs">{t.cat}</p>
              <p className="font-bold text-[15px]">{t.title}</p>
              <p className="text-muted text-xs">{t.posts}</p>
            </button>
          ))}
        </>
      )}

      {!searched && !searching && (tab === "Nachrichten" || tab === "Sport") && (
        <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
          <p className="text-2xl font-bold">Hier gibt es noch nichts zu sehen.</p>
        </div>
      )}
    </div>
  );
}
