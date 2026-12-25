"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, FileText, BadgeCheck, Crown } from "lucide-react";

export default function AdminHomePage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => setUsers(d.users || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalPosts = users.reduce((s, u) => s + (u._count?.posts || 0), 0);
  const verified = users.filter((u) => u.verified).length;
  const premium = users.filter((u) => u.premium).length;

  const cards = [
    { label: "Nutzer", value: users.length, icon: Users, href: "/admin/users" },
    { label: "Posts", value: totalPosts, icon: FileText, href: "/admin/stats" },
    { label: "Verifiziert", value: verified, icon: BadgeCheck, href: "/admin/users" },
    { label: "Premium", value: premium, icon: Crown, href: "/admin/users" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Übersicht</h1>
        <p className="text-muted text-sm mt-1">
          Willkommen im Saturn Control Panel
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.label}
                  href={c.href}
                  className="sa-card p-5 hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-muted font-medium uppercase tracking-wide">
                      {c.label}
                    </span>
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-3xl font-bold tabular-nums">{c.value}</p>
                </Link>
              );
            })}
          </div>

          <div className="sa-card p-5">
            <h2 className="font-semibold mb-3">Schnellaktionen</h2>
            <div className="flex flex-wrap gap-2">
              <Link href="/admin/users" className="sa-btn-primary">
                Nutzer verwalten
              </Link>
              <Link href="/admin/affiliation" className="sa-btn-ghost">
                Zugehörigkeit setzen
              </Link>
              <Link href="/admin/stats" className="sa-btn-ghost">
                Statistiken
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
