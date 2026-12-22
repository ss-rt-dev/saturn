"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, BadgeCheck, CalendarDays } from "lucide-react";
import PostCard from "@/components/PostCard";
import Link from "next/link";

function avatarUrl(username: string, hasImage: boolean, bust?: number) {
  if (!hasImage) {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
  }
  return `/api/avatar/${username}?t=${bust || Date.now()}`;
}

function formatCount(n: number) {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return m % 1 === 0 ? `${m} Mio.` : `${m.toFixed(1).replace(".", ",")} Mio.`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1).replace(".", ",")} Tsd.`;
  }
  return String(n);
}

export default function UserProfilePage() {
  const { username } = useParams<{ username: string }>();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [bust, setBust] = useState(Date.now());

  const load = async () => {
    try {
      const res = await fetch(`/api/users/${username}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setPosts(data.posts);
        setFollowing(!!data.user.isFollowing);
        setBust(Date.now());
      } else {
        setUser(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (username) load();
  }, [username]);

  const toggleFollow = async () => {
    if (!session || followBusy || user?.isMe) return;
    setFollowBusy(true);
    const next = !following;
    setFollowing(next);
    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user.username }),
      });
      if (res.ok) {
        const data = await res.json();
        setFollowing(data.following);
        setUser((u: any) =>
          u
            ? {
                ...u,
                _count: {
                  ...u._count,
                  followers:
                    u.username === "saturn"
                      ? u._count.followers
                      : u._count.followers + (data.following ? 1 : -1),
                },
              }
            : u
        );
      } else {
        setFollowing(!next);
      }
    } catch {
      setFollowing(!next);
    } finally {
      setFollowBusy(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8 text-center">
        <p className="text-xl font-bold">Dieser Account existiert nicht</p>
        <button onClick={() => router.push("/")} className="text-primary mt-4">
          Zur Startseite
        </button>
      </div>
    );
  }

  const hasImage = !!user.image;
  const hasBanner = !!user.banner;

  return (
    <div>
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-2 flex items-center gap-6">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-bold text-lg leading-tight">{user.name}</h1>
          <p className="text-muted text-xs">{user._count.posts} Posts</p>
        </div>
      </div>

      <div className="h-32 sm:h-48 bg-gradient-to-r from-primary/30 to-amber-700/40 relative overflow-hidden">
        {hasBanner && (
          <img
            src={`/api/banner/${user.username}?t=${bust}`}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute -bottom-12 left-4 z-10">
          <img
            src={avatarUrl(user.username, hasImage, bust)}
            alt=""
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-background bg-gray-800 object-cover"
          />
        </div>
      </div>

      <div className="px-4 pt-14 pb-4">
        <div className="flex justify-end mb-2 gap-2">
          {user.isMe ? (
            <Link
              href="/settings/profile"
              className="border border-border rounded-full px-4 py-1.5 font-bold text-sm hover:bg-white/10 transition-colors"
            >
              Profil bearbeiten
            </Link>
          ) : (
            <button
              onClick={toggleFollow}
              disabled={followBusy}
              className={`rounded-full px-4 py-1.5 font-bold text-sm transition-colors ${
                following
                  ? "border border-border hover:border-red-500 hover:text-red-500"
                  : "bg-white text-black hover:bg-gray-200"
              }`}
            >
              {following ? "Folge ich" : "Folgen"}
            </button>
          )}
        </div>

        <h1 className="text-xl font-bold flex items-center gap-1">
          {user.name}
          {user.verified && (
            <BadgeCheck
              className="w-5 h-5 text-primary fill-primary stroke-black"
              strokeWidth={1.5}
            />
          )}
        </h1>
        <p className="text-muted">@{user.username}</p>
        {user.bio && <p className="mt-3 text-[15px]">{user.bio}</p>}

        <div className="flex items-center gap-1 text-muted text-sm mt-3">
          <CalendarDays className="w-4 h-4" />
          <span>
            Beigetreten{" "}
            {new Date(user.createdAt).toLocaleDateString("de-DE", {
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        <div className="flex gap-4 mt-3 text-sm">
          <Link
            href={`/profile/${user.username}/following`}
            className="hover:underline"
          >
            <strong>{formatCount(user._count.following)}</strong>{" "}
            <span className="text-muted">Folge ich</span>
          </Link>
          <Link
            href={`/profile/${user.username}/followers`}
            className="hover:underline"
          >
            <strong>{formatCount(user._count.followers)}</strong>{" "}
            <span className="text-muted">Follower</span>
          </Link>
        </div>
      </div>

      <div className="border-b border-border flex">
        <button className="flex-1 py-3 font-bold relative hover:bg-white/5">
          Posts
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-full" />
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-16 text-muted px-4">
          <p className="text-xl font-bold mb-2 text-foreground">Noch keine Posts</p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard key={post.id} post={post} onUpdate={load} />
        ))
      )}
    </div>
  );
}
