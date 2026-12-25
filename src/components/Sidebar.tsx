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
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import VerifiedBadge from "@/components/VerifiedBadge";
import { useI18n } from "@/lib/i18n";

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { t } = useI18n();
  const user = session?.user as any;
  const isAdmin = !!user?.isAdmin || user?.username === "saturn";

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
    <header className="hidden md:flex flex-col h-screen sticky top-0 w-[72px] xl:w-[240px] px-2 py-4 shrink-0 border-r border-border bg-surface">
      <div className="flex flex-col h-full justify-between">
        <div>
          <Link href="/" className="flex items-center gap-2.5 px-2 mb-5">
            <img src="/assets/logo.svg" alt="Saturn" className="w-8 h-8" />
            <span className="hidden xl:inline font-bold text-base tracking-tight">
              Saturn
            </span>
          </Link>

          <nav className="space-y-0.5">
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
                  className={cn("sa-nav", isActive && "sa-nav-active")}
                >
                  <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.4 : 1.8} />
                  <span className="hidden xl:inline">{item.label}</span>
                </Link>
              );
            })}

            {isAdmin && (
              <Link
                href="/admin"
                className={cn(
                  "sa-nav mt-2 border border-primary/20",
                  pathname.startsWith("/admin") && "sa-nav-active"
                )}
              >
                <Shield className="w-5 h-5 shrink-0 text-primary" />
                <span className="hidden xl:inline text-primary font-semibold">
                  Admin
                </span>
              </Link>
            )}
          </nav>

          <Link
            href="/#compose"
            className="mt-4 w-full sa-btn-primary py-2.5 flex items-center justify-center gap-2"
          >
            <PenSquare className="w-4 h-4 xl:hidden" />
            <span className="hidden xl:inline">{t("post")}</span>
          </Link>
        </div>

        {session?.user && (
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-hover transition-colors w-full text-left"
          >
            <div className="sa-avatar w-9 h-9">
              <img
                src={
                  session.user.image ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || session.user.name}`
                }
                alt=""
              />
            </div>
            <div className="hidden xl:block flex-1 min-w-0">
              <p className="font-semibold text-sm truncate flex items-center gap-1">
                {session.user.name}
                <VerifiedBadge
                  verified={user?.verified}
                  premium={user?.premium}
                  size={14}
                />
              </p>
              <p className="text-muted text-xs truncate">@{user?.username}</p>
            </div>
            <LogOut className="w-4 h-4 text-muted hidden xl:block shrink-0" />
          </button>
        )}
      </div>
    </header>
  );
}
