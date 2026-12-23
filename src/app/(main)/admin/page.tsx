"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Shield,
  Users,
  Settings,
  BarChart3,
  Hash,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface AdminUser {
  id: string;
  name: string | null;
  username: string;
  email: string;
  verified: boolean;
  premium: boolean;
  isAdmin: boolean;
  affiliation?: string | null;
  createdAt: string;
  _count: { posts: number; followers: number };
}

type AdminTab = "users" | "stats" | "settings";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<AdminTab>("users");
  const [affUser, setAffUser] = useState("");
  const [affParent, setAffParent] = useState("saturn");

  const isAdmin =
    !!(session?.user as any)?.isAdmin ||
    (session?.user as any)?.username === "saturn";

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      if (res.status === 403) {
        setMsg("Kein Admin-Zugriff");
        setUsers([]);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch {
      setMsg("Laden fehlgeschlagen");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status]);

  const patch = async (
    username: string,
    data: {
      premium?: boolean;
      verified?: boolean;
      isAdmin?: boolean;
      affiliation?: string | null;
    }
  ) => {
    setMsg("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, ...data }),
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok) {
      setMsg(`Gespeichert: @${username}`);
      load();
    } else {
      setMsg(d.error || "Fehler");
    }
  };

  if (status !== "authenticated") {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAdmin && !loading) {
    return (
      <div className="p-8 text-center">
        <Shield className="w-12 h-12 mx-auto mb-3 text-muted" />
        <p className="text-xl font-bold">Nur für Admins</p>
        <p className="text-muted mt-2">Melde dich als @saturn an.</p>
      </div>
    );
  }

  const filtered = users.filter(
    (u) =>
      !q.trim() ||
      u.username.includes(q.toLowerCase()) ||
      (u.name || "").toLowerCase().includes(q.toLowerCase()) ||
      u.email.toLowerCase().includes(q.toLowerCase())
  );

  const totalPosts = users.reduce((s, u) => s + (u._count?.posts || 0), 0);
  const totalFollowers = users.reduce(
    (s, u) => s + (u._count?.followers || 0),
    0
  );

  return (
    <div className="min-h-screen">
      {/* Admin top bar – own shell */}
      <div className="sticky top-0 z-20 glass-header px-4 py-3 border-b border-border">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-lg hover:bg-white/5 text-muted"
              title="Zurück zur App"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-lg flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Saturn Admin
              </h1>
              <p className="text-muted text-xs">Verwaltung & Einstellungen</p>
            </div>
          </div>
        </div>

        <div className="flex gap-1 mt-3 overflow-x-auto">
          {(
            [
              { id: "users" as const, icon: Users, label: "Nutzer" },
              { id: "stats" as const, icon: BarChart3, label: "Stats" },
              { id: "settings" as const, icon: Settings, label: "Einstellungen" },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  tab === item.id
                    ? "bg-primary/15 text-primary"
                    : "text-muted hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {msg && (
        <p className="mx-4 mt-3 text-sm text-primary bg-primary/10 rounded-lg px-3 py-2">
          {msg}
        </p>
      )}

      {tab === "stats" && (
        <div className="p-4 grid grid-cols-2 gap-3">
          <div className="glass-panel p-4">
            <p className="text-muted text-xs">Nutzer</p>
            <p className="text-2xl font-bold mt-1">{users.length}</p>
          </div>
          <div className="glass-panel p-4">
            <p className="text-muted text-xs">Posts (Summe)</p>
            <p className="text-2xl font-bold mt-1">{totalPosts}</p>
          </div>
          <div className="glass-panel p-4">
            <p className="text-muted text-xs">Follower (Summe)</p>
            <p className="text-2xl font-bold mt-1">{totalFollowers}</p>
          </div>
          <div className="glass-panel p-4">
            <p className="text-muted text-xs">Verifiziert</p>
            <p className="text-2xl font-bold mt-1">
              {users.filter((u) => u.verified).length}
            </p>
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="p-4 space-y-4">
          <div className="glass-panel p-4">
            <h2 className="font-bold flex items-center gap-2 mb-2">
              <Hash className="w-4 h-4 text-primary" />
              Account-Zugehörigkeit
            </h2>
            <p className="text-muted text-sm mb-3">
              Zeigt unter dem Namen: „Teil von @parent“ (wie bei X).
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={affUser}
                onChange={(e) => setAffUser(e.target.value)}
                placeholder="Username (z.B. news)"
                className="flex-1 bg-[var(--surface)] border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <input
                value={affParent}
                onChange={(e) => setAffParent(e.target.value)}
                placeholder="Gehört zu (z.B. saturn)"
                className="flex-1 bg-[var(--surface)] border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button
                onClick={() => {
                  if (!affUser.trim()) return;
                  patch(affUser.trim().toLowerCase(), {
                    affiliation: affParent.trim() || null,
                  });
                }}
                className="btn-primary px-4 py-2 text-sm"
              >
                Setzen
              </button>
            </div>
            <button
              onClick={() => {
                if (!affUser.trim()) return;
                patch(affUser.trim().toLowerCase(), { affiliation: null });
              }}
              className="mt-2 text-xs text-muted hover:text-red-400"
            >
              Zugehörigkeit entfernen
            </button>
          </div>
          <div className="glass-panel p-4 text-sm text-muted">
            <p>
              Weitere Admin-Tools folgen. Premium & Verifizierung findest du unter
              „Nutzer“.
            </p>
          </div>
        </div>
      )}

      {tab === "users" && (
        <>
          <div className="px-4 pt-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nutzer suchen…"
              className="w-full bg-card rounded-xl px-4 py-2.5 text-sm outline-none border border-border focus:border-primary"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
            </div>
          ) : (
            <div className="divide-y divide-border mt-2">
              {filtered.map((u) => (
                <div key={u.id} className="px-4 py-4">
                  <div className="min-w-0">
                    <p className="font-bold flex items-center gap-1 flex-wrap">
                      {u.name || u.username}
                      {u.verified && (
                        <BadgeCheck className="w-4 h-4 text-primary fill-primary stroke-black" />
                      )}
                      {u.premium && (
                        <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full font-bold">
                          PREMIUM
                        </span>
                      )}
                      {u.isAdmin && (
                        <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-bold">
                          ADMIN
                        </span>
                      )}
                    </p>
                    <p className="text-muted text-sm">@{u.username}</p>
                    <p className="text-muted text-xs truncate">{u.email}</p>
                    {u.affiliation && (
                      <p className="text-xs text-primary mt-0.5">
                        Teil von @{u.affiliation}
                      </p>
                    )}
                    <p className="text-muted text-xs mt-1">
                      {u._count.posts} Posts · {u._count.followers} Follower
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button
                      onClick={() => patch(u.username, { premium: !u.premium })}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${
                        u.premium
                          ? "border-amber-500 text-amber-400"
                          : "border-border text-muted hover:border-amber-500 hover:text-amber-400"
                      }`}
                    >
                      {u.premium ? "Premium entfernen" : "Premium geben"}
                    </button>
                    <button
                      onClick={() =>
                        patch(u.username, { verified: !u.verified })
                      }
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${
                        u.verified
                          ? "border-primary text-primary"
                          : "border-border text-muted hover:border-primary hover:text-primary"
                      }`}
                    >
                      {u.verified ? "Verifiziert entfernen" : "Verifizieren"}
                    </button>
                    <button
                      onClick={() =>
                        patch(u.username, {
                          affiliation: u.affiliation ? null : "saturn",
                        })
                      }
                      className="text-xs font-bold px-3 py-1.5 rounded-lg border border-border text-muted hover:border-primary hover:text-primary"
                    >
                      {u.affiliation ? "Zugehörigkeit weg" : "→ @saturn"}
                    </button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="text-center text-muted py-12">
                  Keine Nutzer gefunden
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
