"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import Link from "next/link";

export default function FollowingPage() {
  const { username } = useParams<{ username: string }>();
  const router = useRouter();
  const { status } = useSession();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (!username) return;
    (async () => {
      try {
        const res = await fetch(`/api/users/${username}/following`);
        if (res.ok) {
          const data = await res.json();
          setUsers(data.users || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [username]);

  if (status === "loading" || loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-bold text-lg">Folge ich</h1>
          <p className="text-muted text-xs">@{username}</p>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="text-center py-16 text-muted px-4">
          <p className="text-xl font-bold mb-2 text-foreground">Folgt noch niemandem</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {users.map((u) => (
            <Link
              key={u.id}
              href={`/profile/${u.username}`}
              className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors"
            >
              <img
                src={
                  u.image ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`
                }
                alt=""
                className="w-10 h-10 rounded-full bg-gray-800 object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[15px] flex items-center gap-1 truncate">
                  {u.name || u.username}
                  {u.verified && (
                    <BadgeCheck
                      className="w-4 h-4 text-primary fill-primary stroke-black shrink-0"
                      strokeWidth={1.5}
                    />
                  )}
                </p>
                <p className="text-muted text-sm truncate">@{u.username}</p>
                {u.bio && (
                  <p className="text-sm mt-0.5 line-clamp-1 text-foreground/90">
                    {u.bio}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
