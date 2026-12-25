"use client";

import { useEffect, useState } from "react";

export default function AdminStatsPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => setUsers(d.users || []))
      .finally(() => setLoading(false));
  }, []);

  const totalPosts = users.reduce((s, u) => s + (u._count?.posts || 0), 0);
  const totalFollowers = users.reduce(
    (s, u) => s + (u._count?.followers || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Statistiken</h1>
        <p className="text-muted text-sm mt-1">Überblick über die Plattform</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="sa-card p-5">
          <p className="text-xs text-muted uppercase tracking-wide">Accounts</p>
          <p className="text-3xl font-bold mt-2">{users.length}</p>
        </div>
        <div className="sa-card p-5">
          <p className="text-xs text-muted uppercase tracking-wide">Posts</p>
          <p className="text-3xl font-bold mt-2">{totalPosts}</p>
        </div>
        <div className="sa-card p-5">
          <p className="text-xs text-muted uppercase tracking-wide">Follower Σ</p>
          <p className="text-3xl font-bold mt-2">{totalFollowers}</p>
        </div>
        <div className="sa-card p-5">
          <p className="text-xs text-muted uppercase tracking-wide">Premium</p>
          <p className="text-3xl font-bold mt-2">
            {users.filter((u) => u.premium).length}
          </p>
        </div>
      </div>
    </div>
  );
}
