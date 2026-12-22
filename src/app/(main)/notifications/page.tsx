"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Repeat2, Settings, UserPlus, BadgeCheck } from "lucide-react";
import MobileDrawer from "@/components/MobileDrawer";
import Link from "next/link";
import { formatTimeAgo } from "@/lib/utils";

const TABS = ["Alle", "Erwähnungen", "Verifiziert"] as const;

export default function NotificationsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Alle");
  const [drawer, setDrawer] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    (async () => {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok) {
          const data = await res.json();
          setItems(data.notifications || []);
        }
        await fetch("/api/notifications", { method: "PATCH" });
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, [status]);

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
        <div className="flex items-center justify-between px-3 h-12">
          <button onClick={() => setDrawer(true)} className="md:hidden">
            <img src="/assets/logo-white.svg" alt="" className="w-8 h-8" />
          </button>
          <h1 className="font-bold text-xl flex-1 md:px-2">Mitteilungen</h1>
          <button className="p-2 rounded-full hover:bg-white/10">
            <Settings className="w-5 h-5" />
          </button>
        </div>
        <div className="flex">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-3 text-center relative text-[15px]"
            >
              <span className={tab === t ? "font-bold" : "text-muted"}>{t}</span>
              {tab === t && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <p className="text-2xl font-bold mb-2">Noch nichts Neues</p>
          <p className="text-muted max-w-xs">
            Likes, Reposts und Follower erscheinen hier.
          </p>
        </div>
      ) : (
        <div>
          {items.map((n) => {
            const icon =
              n.type === "like" ? (
                <Heart className="w-8 h-8 text-pink-600 fill-pink-600" />
              ) : n.type === "repost" ? (
                <Repeat2 className="w-8 h-8 text-green-500" />
              ) : n.type === "follow" ? (
                <UserPlus className="w-8 h-8 text-primary" />
              ) : (
                <BadgeCheck className="w-8 h-8 text-primary" />
              );

            const text =
              n.message ||
              (n.type === "like"
                ? `${n.actor?.name || n.actor?.username} hat deinen Post geliked`
                : n.type === "repost"
                  ? `${n.actor?.name || n.actor?.username} hat deinen Post repostet`
                  : n.type === "follow"
                    ? `${n.actor?.name || n.actor?.username} folgt dir jetzt`
                    : "System");

            return (
              <div
                key={n.id}
                className={`flex gap-3 px-4 py-3 border-b border-border ${!n.read ? "bg-primary/5" : ""}`}
              >
                <div className="pt-1">{icon}</div>
                <div className="flex-1 min-w-0">
                  {n.actor && (
                    <Link href={`/profile/${n.actor.username}`}>
                      <img
                        src={
                          n.actor.image ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${n.actor.username}`
                        }
                        alt=""
                        className="w-8 h-8 rounded-full object-cover mb-1"
                      />
                    </Link>
                  )}
                  <p className="text-[15px]">{text}</p>
                  {n.post?.content && (
                    <p className="text-muted text-sm mt-1 line-clamp-2">
                      {n.post.content}
                    </p>
                  )}
                  <p className="text-muted text-xs mt-1">
                    {formatTimeAgo(n.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
