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
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import VerifiedBadge from "@/components/VerifiedBadge";
import { useI18n } from "@/lib/i18n";

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { t } = useI18n();

  const navItems = [
    { href: "/", icon: Home, label: t("home") },
    { href: "/explore", icon: Search, label: t("explore") },
    { href: "/notifications", icon: Bell, label: t("notifications") },
    { href: "/messages", icon: Mail, label: t("messages") },
    { href: "/bookmarks", icon: Bookmark, label: t("bookmarks") },
    { href: "/communities", icon: Users, label: t("communities") },
    { href: "/profile", icon: User, label: t("profile") },
    { href: "/settings", icon: Settings, label: t("settings") },
  ];

  return (
    <header className="hidden md:flex flex-col h-screen sticky top-0 w-[68px] xl:w-[275px] px-1 xl:px-2 py-1 shrink-0 bg-black">
      <div className="flex flex-col h-full justify-between">
        <div>
          <Link
            href="/"
            className="flex items-center justify-center w-[50px] h-[50px] rounded-full hover:bg-white/10 transition-colors mb-1"
          >
            <img src="/assets/logo.svg" alt="Saturn" className="w-8 h-8" />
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
                  <Icon className="w-7 h-7 shrink-0" strokeWidth={isActive ? 2.5 : 1.8} />
                  <span className="hidden xl:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/#compose"
            className="mt-4 w-full btn-primary py-3 px-3 xl:px-4 text-lg flex items-center justify-center gap-2"
          >
            <PenSquare className="w-5 h-5 xl:hidden" />
            <span className="hidden xl:inline">{t("post")}</span>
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
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${(session.user as any).username || session.user.name}`
              }
              alt=""
              className="w-10 h-10 rounded-full bg-neutral-800 shrink-0 object-cover"
            />
            <div className="hidden xl:block flex-1 min-w-0">
              <p className="font-bold text-sm truncate flex items-center gap-1">
                {session.user.name}
                <VerifiedBadge
                  verified={(session.user as any).verified}
                  premium={(session.user as any).premium}
                  size={14}
                />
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
