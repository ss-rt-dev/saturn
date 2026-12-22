"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import PostCard from "@/components/PostCard";

export default function BookmarksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const load = async () => {
    try {
      const res = await fetch("/api/bookmarks");
      if (res.ok) setPosts(await res.json());
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status]);

  if (status !== "authenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-3">
        <h1 className="font-bold text-xl">Lesezeichen</h1>
        <p className="text-muted text-sm">@{(session?.user as any)?.username}</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Bookmark className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Noch keine Lesezeichen</h2>
          <p className="text-muted max-w-xs">
            Tippe auf das Lesezeichen-Symbol unter einem Post, um ihn zu speichern.
          </p>
        </div>
      ) : (
        posts.map((p) => <PostCard key={p.id} post={p} onUpdate={load} />)
      )}
    </div>
  );
}
