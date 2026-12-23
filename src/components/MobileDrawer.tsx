"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  BadgeCheck,
  Bookmark,
  LogOut,
  Settings,
  Shield,
  User,
  Users,
  X,
} from "lucide-react";

export default function MobileDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { data: session } = useSession();
  const [following, setFollowing] = useState(0);
  const [followers, setFollowers] = useState(0);

  const user = session?.user as any;
  const isAdmin = !!user?.isAdmin || user?.username === "saturn";

  useEffect(() => {
    if (!open || !user?.username) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/users/${user.username}`);
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setFollowing(data.user?._count?.following ?? 0);
        setFollowers(data.user?._count?.followers ?? 0);
      } catch {
        // keep zeros
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, user?.username]);

  if (!open || !session?.user) return null;

  const items = [
    { href: `/profile/${user.username}`, icon: User, label: "Profil" },
    { href: "/premium", icon: BadgeCheck, label: "Premium" },
    { href: "/communities", icon: Users, label: "Communities" },
    { href: "/bookmarks", icon: Bookmark, label: "Lesezeichen" },
    { href: "/settings/profile", icon: Settings, label: "Einstellungen" },
  ];

  if (isAdmin) {
    items.splice(1, 0, {
      href: "/admin",
      icon: Shield,
      label: "Admin",
    });
  }

  return (
    <div className="fixed inset-0 z-[60] md:hidden">
      <button
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-label="Schließen"
      />
      <aside className="absolute left-0 top-0 bottom-0 w-[80%] max-w-xs bg-[var(--surface)] border-r border-border overflow-y-auto">
        <div className="p-4 flex items-start justify-between">
          <div>
            <div className="avatar-ring w-12 h-12">
              <img
                src={
                  user.image ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
                }
                alt=""
              />
            </div>
            <p className="font-bold mt-3 flex items-center gap-1 flex-wrap">
              {user.name}
              {user.verified && (
                <BadgeCheck
                  className="w-4 h-4 text-primary fill-primary stroke-black"
                  strokeWidth={1.5}
                />
              )}
              {user.premium && (
                <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full font-bold">
                  PREMIUM
                </span>
              )}
            </p>
            <p className="text-muted text-sm">@{user.username}</p>
            <div className="flex gap-3 mt-2 text-sm">
              <Link
                href={`/profile/${user.username}/following`}
                onClick={onClose}
                className="hover:underline"
              >
                <span className="font-bold">{following}</span>{" "}
                <span className="text-muted">Folge ich</span>
              </Link>
              <Link
                href={`/profile/${user.username}/followers`}
                onClick={onClose}
                className="hover:underline"
              >
                <span className="font-bold">{followers}</span>{" "}
                <span className="text-muted">Follower</span>
              </Link>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="mt-2 border-t border-border">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="flex items-center gap-4 px-4 py-3.5 text-lg hover:bg-white/5"
              >
                <Icon className="w-6 h-6" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => {
            onClose();
            signOut({ callbackUrl: "/login" });
          }}
          className="flex items-center gap-4 px-4 py-3.5 text-lg hover:bg-white/5 w-full text-left border-t border-border mt-2"
        >
          <LogOut className="w-6 h-6" />
          Abmelden
        </button>
      </aside>
    </div>
  );
}
