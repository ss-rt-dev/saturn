"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Shield } from "lucide-react";

interface AdminUser {
  id: string;
  name: string | null;
  username: string;
  email: string;
  verified: boolean;
  premium: boolean;
  isAdmin: boolean;
  createdAt: string;
  _count: { posts: number; followers: number };
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");

  const isAdmin = !!(session?.user as any)?.isAdmin;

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
    data: { premium?: boolean; verified?: boolean; isAdmin?: boolean }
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

  return (
    <div>
      <div className="sticky top-0 z-10 bg-background/90 backdrop-blur-md border-b border-border px-4 py-3">
        <h1 className="font-bold text-xl flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Admin · Nutzer verwalten
        </h1>
        <p className="text-muted text-sm mt-1">
          Premium, Verifizierung und Admin-Rechte vergeben
        </p>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Nutzer suchen…"
          className="mt-3 w-full bg-card rounded-full px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
        />
        {msg && <p className="text-sm text-primary mt-2">{msg}</p>}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      ) : (
        <div className="divide-y divide-border">
          {filtered.map((u) => (
            <div key={u.id} className="px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold flex items-center gap-1 truncate">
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
                  <p className="text-muted text-xs mt-1">
                    {u._count.posts} Posts · {u._count.followers} Follower
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <button
                  onClick={() => patch(u.username, { premium: !u.premium })}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full border ${
                    u.premium
                      ? "border-amber-500 text-amber-400"
                      : "border-border text-muted hover:border-amber-500 hover:text-amber-400"
                  }`}
                >
                  {u.premium ? "Premium entfernen" : "Premium geben"}
                </button>
                <button
                  onClick={() => patch(u.username, { verified: !u.verified })}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full border ${
                    u.verified
                      ? "border-primary text-primary"
                      : "border-border text-muted hover:border-primary hover:text-primary"
                  }`}
                >
                  {u.verified ? "Verifiziert entfernen" : "Verifizieren"}
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-muted py-12">Keine Nutzer gefunden</p>
          )}
        </div>
      )}
    </div>
  );
}
