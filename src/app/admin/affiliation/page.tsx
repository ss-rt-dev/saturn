"use client";

import { useState } from "react";

export default function AdminAffiliationPage() {
  const [username, setUsername] = useState("");
  const [parent, setParent] = useState("saturn");
  const [msg, setMsg] = useState("");

  const save = async (affiliation: string | null) => {
    if (!username.trim()) {
      setMsg("Username angeben");
      return;
    }
    setMsg("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username.trim().toLowerCase(),
        affiliation,
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok) {
      setMsg(
        affiliation
          ? `@${username} → Teil von @${affiliation}`
          : `Zugehörigkeit von @${username} entfernt`
      );
    } else {
      setMsg(d.error || "Fehler");
    }
  };

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold">Zugehörigkeit</h1>
        <p className="text-muted text-sm mt-1">
          Zeigt im Profil: „Teil von @account“
        </p>
      </div>

      <div className="sa-card p-5 space-y-4">
        <div>
          <label className="text-xs text-muted block mb-1.5">Username</label>
          <input
            className="sa-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="z.B. news"
          />
        </div>
        <div>
          <label className="text-xs text-muted block mb-1.5">Gehört zu</label>
          <input
            className="sa-input"
            value={parent}
            onChange={(e) => setParent(e.target.value)}
            placeholder="saturn"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => save(parent.trim() || null)}
            className="sa-btn-primary"
          >
            Setzen
          </button>
          <button onClick={() => save(null)} className="sa-btn-ghost">
            Entfernen
          </button>
        </div>
        {msg && <p className="text-sm text-primary">{msg}</p>}
      </div>
    </div>
  );
}
