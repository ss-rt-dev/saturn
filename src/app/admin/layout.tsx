"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import {
  ArrowLeft,
  BarChart3,
  Hash,
  LayoutDashboard,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", icon: LayoutDashboard, label: "Übersicht", exact: true },
  { href: "/admin/users", icon: Users, label: "Nutzer" },
  { href: "/admin/stats", icon: BarChart3, label: "Statistiken" },
  { href: "/admin/affiliation", icon: Hash, label: "Zugehörigkeit" },
  { href: "/admin/settings", icon: Settings, label: "Einstellungen" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const user = session?.user as any;
  const isAdmin = !!user?.isAdmin || user?.username === "saturn";

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-9 w-9 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (status === "authenticated" && !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="sa-card max-w-md w-full p-8 text-center">
          <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-xl font-bold">Kein Zugriff</h1>
          <p className="text-muted text-sm mt-2">
            Der Admin-Bereich ist nur für @saturn freigeschaltet.
          </p>
          <Link href="/" className="sa-btn-primary mt-6 inline-flex">
            Zurück zur App
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-surface sticky top-0 h-screen">
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">Saturn Admin</p>
              <p className="text-[11px] text-muted">Control Panel</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn("sa-nav", active && "sa-nav-active")}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <Link href="/" className="sa-nav text-muted">
            <ArrowLeft className="w-4 h-4" />
            Zurück zur App
          </Link>
          <p className="px-3 pt-2 text-[11px] text-muted truncate">
            @{user?.username}
          </p>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="md:hidden sa-header px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <span className="font-bold">Admin</span>
          </div>
          <Link href="/" className="text-sm text-primary">
            App
          </Link>
        </header>

        <div className="md:hidden border-b border-border overflow-x-auto flex gap-1 px-2 py-2">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium",
                  active
                    ? "bg-primary/15 text-primary"
                    : "text-muted hover:bg-hover"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <main className="flex-1 p-4 md:p-8 max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
