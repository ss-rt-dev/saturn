"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Home,
  Search,
  Bell,
  Mail,
  Bookmark,
  Users,
  User,
  LogOut,
  PenSquare,
  BadgeCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/explore", icon: Search, label: "Explore" },
  { href: "/notifications", icon: Bell, label: "Notifications" },
  { href: "/messages", icon: Mail, label: "Messages" },
  { href: "/bookmarks", icon: Bookmark, label: "Bookmarks" },
  { href: "/communities", icon: Users, label: "Communities" },
  { href: "/profile", icon: User, label: "Profile" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <header className="hidden md:flex flex-col h-screen sticky top-0 w-[68px] xl:w-[275px] px-1 xl:px-2 py-1 border-r border-border shrink-0">
      <div className="flex flex-col h-full justify-between">
        <div>
          <Link
            href="/"
            className="flex items-center justify-center w-[50px] h-[50px] rounded-full hover:bg-white/10 transition-colors mb-1"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-8 h-8 text-white"
              fill="currentColor"
            >
              <circle cx="12" cy="12" r="5" />
              <ellipse
                cx="12"
                cy="12"
                rx="10"
                ry="3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                transform="rotate(-20 12 12)"
              />
            </svg>
          </Link>

          <nav className="mt-1 space-y-0.5">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-5 px-3 xl:px-4 py-3 rounded-full text-xl transition-colors hover:bg-white/10",
                    isActive && "font-bold"
                  )}
                >
                  <Icon
                    className={cn("w-7 h-7 shrink-0", isActive && "stroke-[2.5]")}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />
                  <span className="hidden xl:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/#compose"
            className="mt-4 w-full bg-primary hover:bg-primary-hover text-black font-bold py-3 px-3 xl:px-4 rounded-full text-lg transition-colors flex items-center justify-center gap-2"
          >
            <PenSquare className="w-5 h-5 xl:hidden" />
            <span className="hidden xl:inline">Post</span>
          </Link>
        </div>

        {session?.user && (
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 p-2 xl:p-3 rounded-full hover:bg-white/10 transition-colors mb-3 w-full text-left"
          >
            <img
              src={
                session.user.image ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.name}`
              }
              alt=""
              className="w-10 h-10 rounded-full bg-gray-700 shrink-0"
            />
            <div className="hidden xl:block flex-1 min-w-0">
              <p className="font-bold text-sm truncate flex items-center gap-1">
                {session.user.name}
                {(session.user as any).verified && (
                  <BadgeCheck
                    className="w-4 h-4 text-primary fill-primary stroke-black shrink-0"
                    strokeWidth={1.5}
                  />
                )}
              </p>
              <p className="text-muted text-sm truncate">
                @{(session.user as any).username}
              </p>
            </div>
            <LogOut className="w-5 h-5 text-muted hidden xl:block shrink-0" />
          </button>
        )}
      </div>
    </header>
  );
}
