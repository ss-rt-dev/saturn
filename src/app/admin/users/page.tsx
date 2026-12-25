"use client";

import { useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";

interface AdminUser {
  id: string;
  name: string | null;
  username: string;
  email: string;
  verified: boolean;
  premium: boolean;
  isAdmin: boolean;
  affiliation?: string | null;
  _count: { posts: number; followers: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const patch = async (
    username: string,
    data: Record<string, boolean | string | null>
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

  const filtered = users.filter(
    (u) =>
      !q.trim() ||
      u.username.includes(q.toLowerCase()) ||
      (u.name || "").toLowerCase().includes(q.toLowerCase()) ||
      u.email.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Nutzer</h1>
        <p className="text-muted text-sm mt-1">
          Premium, Verifizierung und Zugehörigkeit
        </p>
      </div>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Suchen…"
        className="sa-input max-w-md"
      />

      {msg && (
        <p className="text-sm text-primary bg-primary/10 rounded-xl px-3 py-2">
          {msg}
        </p>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => (
            <div key={u.id} className="sa-card p-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold flex items-center gap-1.5 flex-wrap">
                    {u.name || u.username}
                    {u.verified && (
                      <BadgeCheck className="w-4 h-4 text-primary fill-primary stroke-black" />
                    )}
                    {u.premium && (
                      <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-md font-bold">
                        PREMIUM
                      </span>
                    )}
                    {u.isAdmin && (
                      <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-md font-bold">
                        ADMIN
                      </span>
                    )}
                  </p>
                  <p className="text-muted text-sm">@{u.username}</p>
                  <p className="text-muted text-xs truncate">{u.email}</p>
                  {u.affiliation && (
                    <p className="text-xs text-primary mt-1">
                      Teil von @{u.affiliation}
                    </p>
                  )}
                  <p className="text-muted text-xs mt-1">
                    {u._count.posts} Posts · {u._count.followers} Follower
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => patch(u.username, { premium: !u.premium })}
                    className="sa-btn-ghost text-xs px-3 py-1.5"
                  >
                    {u.premium ? "Premium weg" : "Premium"}
                  </button>
                  <button
                    onClick={() => patch(u.username, { verified: !u.verified })}
                    className="sa-btn-ghost text-xs px-3 py-1.5"
                  >
                    {u.verified ? "Verify weg" : "Verifizieren"}
                  </button>
                  <button
                    onClick={() =>
                      patch(u.username, {
                        affiliation: u.affiliation ? null : "saturn",
                      })
                    }
                    className="sa-btn-ghost text-xs px-3 py-1.5"
                  >
                    {u.affiliation ? "Zugehörigkeit weg" : "→ @saturn"}
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-muted py-12">Keine Nutzer</p>
          )}
        </div>
      )}
    </div>
  );
}
