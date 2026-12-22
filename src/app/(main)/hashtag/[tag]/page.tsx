"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft } from "lucide-react";
import PostCard from "@/components/PostCard";

function formatCount(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")} Mio.`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(".", ",")} Tsd.`;
  return String(n);
}

export default function HashtagPage() {
  const { tag: raw } = useParams<{ tag: string }>();
  const tag = decodeURIComponent(raw || "").toLowerCase();
  const router = useRouter();
  const { status } = useSession();
  const [posts, setPosts] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const load = async () => {
    try {
      const res = await fetch(`/api/hashtags/${encodeURIComponent(tag)}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
        setCount(data.count ?? 0);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tag) load();
  }, [tag]);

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
          <h1 className="font-bold text-xl">#{tag}</h1>
          <p className="text-muted text-xs">{formatCount(count)} Posts</p>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-16 text-muted px-4">
          <p className="text-xl font-bold mb-2 text-foreground">Keine Posts</p>
          <p>Noch niemand hat #{tag} verwendet.</p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard key={post.id} post={post} onUpdate={load} />
        ))
      )}
    </div>
  );
}
