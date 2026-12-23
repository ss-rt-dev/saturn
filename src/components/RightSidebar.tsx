"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import VerifiedBadge from "@/components/VerifiedBadge";
import { useI18n } from "@/lib/i18n";
import { Hash } from "lucide-react";

export default function RightSidebar() {
  const { data: session } = useSession();
  const { t } = useI18n();
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [trends, setTrends] = useState<{ tag: string; count: number }[]>([]);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/hashtags/trending")
      .then((r) => r.json())
      .then((d) => setTrends(d.tags || []))
      .catch(() => {});

    fetch("/api/search?q=a")
      .then((r) => r.json())
      .then((d) => {
        const me = (session?.user as any)?.username;
        const list = (d.users || [])
          .filter((u: any) => u.username !== me)
          .slice(0, 4);
        setSuggestions(list);
      })
      .catch(() => {});
  }, [session]);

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

  const formatCount = (n: number) => {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return String(n);
  };

  return (
    <aside className="hidden lg:block w-[320px] pl-5 py-3 space-y-4 shrink-0">
      <div className="sticky top-0 bg-[var(--background)] pt-1 pb-2 z-10">
        <Link href="/explore" className="block relative">
          <input
            type="text"
            placeholder={t("searchSaturn")}
            readOnly
            className="w-full bg-card rounded-xl py-2.5 pl-11 pr-4 text-sm outline-none border border-border cursor-pointer hover:border-primary/40 transition-colors"
          />
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none"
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

      <div className="glass-panel overflow-hidden">
        <h2 className="font-bold text-base px-4 py-3 flex items-center gap-2">
          <Hash className="w-4 h-4 text-primary" />
          Trends
        </h2>
        {trends.length === 0 && (
          <p className="px-4 pb-4 text-muted text-sm">
            Noch keine Hashtags – poste mit #thema
          </p>
        )}
        {trends.slice(0, 8).map((tr, i) => (
          <Link
            key={tr.tag}
            href={`/hashtag/${encodeURIComponent(tr.tag)}`}
            className="block px-4 py-2.5 hover:bg-white/[0.03] transition-colors"
          >
            <p className="text-muted text-[11px]">#{i + 1} · Hashtag</p>
            <p className="font-semibold text-sm text-primary">#{tr.tag}</p>
            <p className="text-muted text-xs">{formatCount(tr.count)} Posts</p>
          </Link>
        ))}
        <Link
          href="/explore"
          className="block w-full text-left px-4 py-3 text-primary/80 hover:bg-white/[0.03] text-sm"
        >
          {t("showMore")}
        </Link>
      </div>

      <div className="glass-panel overflow-hidden">
        <h2 className="font-bold text-base px-4 py-3">{t("whoToFollow")}</h2>
        {suggestions.length === 0 && (
          <p className="px-4 py-3 text-muted text-sm">{t("noSuggestions")}</p>
        )}
        {suggestions.map((s) => {
          const isFollowing = followingMap[s.username];
          return (
            <div
              key={s.username}
              className="px-4 py-3 flex items-center gap-3 hover:bg-white/[0.03]"
            >
              <Link href={`/profile/${s.username}`} className="avatar-ring w-10 h-10">
                <img
                  src={
                    s.image ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.username}`
                  }
                  alt=""
                />
              </Link>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/profile/${s.username}`}
                  className="font-semibold text-sm truncate flex items-center gap-1 hover:underline"
                >
                  {s.name}
                  <VerifiedBadge verified={s.verified} size={14} />
                </Link>
                <p className="text-muted text-xs truncate">@{s.username}</p>
              </div>
              <button
                onClick={() => toggleFollow(s.username)}
                className={`font-semibold text-xs px-3 py-1.5 rounded-lg shrink-0 ${
                  isFollowing
                    ? "border border-border hover:border-red-500 hover:text-red-500"
                    : "btn-primary"
                }`}
              >
                {isFollowing ? t("following") : t("follow")}
              </button>
            </div>
          );
        })}
      </div>

      <div className="px-2 text-muted text-[11px]">© 2026 Saturn</div>
    </aside>
  );
}
