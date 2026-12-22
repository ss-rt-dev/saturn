"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  BadgeCheck,
  Bookmark,
  LogOut,
  Settings,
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
  if (!open || !session?.user) return null;

  const user = session.user as any;

  const items = [
    { href: `/profile/${user.username}`, icon: User, label: "Profil" },
    { href: "/premium", icon: BadgeCheck, label: "Premium" },
    { href: "/communities", icon: Users, label: "Communities" },
    { href: "/bookmarks", icon: Bookmark, label: "Lesezeichen" },
    { href: "/settings/profile", icon: Settings, label: "Einstellungen" },
  ];

  return (
    <div className="fixed inset-0 z-[60] md:hidden">
      <button
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-label="Schließen"
      />
      <aside className="absolute left-0 top-0 bottom-0 w-[80%] max-w-xs bg-background border-r border-border overflow-y-auto animate-in slide-in-from-left">
        <div className="p-4 flex items-start justify-between">
          <div>
            <img
              src={
                user.image ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
              }
              alt=""
              className="w-12 h-12 rounded-full object-cover bg-gray-800"
            />
            <p className="font-bold mt-3 flex items-center gap-1">
              {user.name}
              {user.verified && (
                <BadgeCheck
                  className="w-4 h-4 text-primary fill-primary stroke-black"
                  strokeWidth={1.5}
                />
              )}
            </p>
            <p className="text-muted text-sm">@{user.username}</p>
            <div className="flex gap-4 mt-2 text-sm">
              <span>
                <strong>0</strong>{" "}
                <span className="text-muted">Folge ich</span>
              </span>
              <span>
                <strong>0</strong>{" "}
                <span className="text-muted">Follower</span>
              </span>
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
