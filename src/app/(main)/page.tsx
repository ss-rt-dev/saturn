"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import ComposePost from "@/components/ComposePost";
import PostCard from "@/components/PostCard";
import MobileDrawer from "@/components/MobileDrawer";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [tab, setTab] = useState<"foryou" | "following">("foryou");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/posts");
      if (res.ok) setPosts(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") fetchPosts();
  }, [status]);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const user = session?.user as any;

  return (
    <div>
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />

      {/* Mobile top: avatar + logo */}
      <div className="sticky top-0 z-10 bg-background/85 backdrop-blur-md border-b border-border">
        <div className="md:hidden flex items-center justify-between px-3 h-12">
          <button onClick={() => setDrawer(true)} className="rounded-full">
            <img
              src={
                user?.image ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`
              }
              alt="Menü"
              className="w-8 h-8 rounded-full object-cover bg-gray-800"
            />
          </button>
          <img src="/assets/logo-white.svg" alt="Saturn" className="w-7 h-7" />
          <div className="w-8" />
        </div>

        <div className="hidden md:block px-4 py-3">
          <h1 className="font-bold text-xl">Home</h1>
        </div>

        <div className="flex">
          <button
            onClick={() => setTab("foryou")}
            className="flex-1 py-3 text-center relative hover:bg-white/5 transition-colors text-[15px]"
          >
            <span className={tab === "foryou" ? "font-bold" : "text-muted"}>
              Für dich
            </span>
            {tab === "foryou" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
          <button
            onClick={() => setTab("following")}
            className="flex-1 py-3 text-center relative hover:bg-white/5 transition-colors text-[15px]"
          >
            <span className={tab === "following" ? "font-bold" : "text-muted"}>
              Folge ich
            </span>
            {tab === "following" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-primary rounded-full" />
            )}
          </button>
        </div>
      </div>

      <div className="hidden md:block">
        <ComposePost onPost={fetchPosts} />
      </div>
      <div className="md:hidden">
        <div id="compose">
          <ComposePost onPost={fetchPosts} />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 px-6">
          <p className="text-2xl font-bold mb-2">Willkommen bei Saturn</p>
          <p className="text-muted">Sei der Erste, der etwas postet!</p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
        ))
      )}
    </div>
  );
}
