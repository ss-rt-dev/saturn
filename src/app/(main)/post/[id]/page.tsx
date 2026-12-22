"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, BadgeCheck, Heart, MessageCircle } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";
import { RichText } from "@/lib/text";
import Link from "next/link";

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  const load = async () => {
    try {
      const res = await fetch(`/api/posts/${id}`);
      if (res.ok) {
        const data = await res.json();
        setPost(data);
        setLiked(!!data.likedByMe);
        setLikeCount(data._count?.likes ?? 0);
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
    if (id) load();
  }, [id]);

  const handleLike = async () => {
    if (!session) return;
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => c + (next ? 1 : -1));
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: id }),
      });
      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
        setLikeCount(data.count);
      }
    } catch {}
  };

  const submitComment = async () => {
    if (!comment.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: id, content: comment }),
      });
      if (res.ok) {
        setComment("");
        await load();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="p-8 text-center text-muted">
        <p>Post nicht gefunden.</p>
        <button onClick={() => router.push("/")} className="text-primary mt-4">
          Zur Startseite
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-6">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-xl">Post</h1>
      </div>

      <div className="px-4 py-3 border-b border-border">
        <div className="flex gap-3">
          <Link href={`/profile/${post.author.username}`}>
            <img
              src={
                post.author.image ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`
              }
              alt=""
              className="w-10 h-10 rounded-full bg-gray-800"
            />
          </Link>
          <div>
            <div className="flex items-center gap-1">
              <Link
                href={`/profile/${post.author.username}`}
                className="font-bold hover:underline"
              >
                {post.author.name}
              </Link>
              {post.author.verified && (
                <BadgeCheck
                  className="w-4 h-4 text-primary fill-primary stroke-black"
                  strokeWidth={1.5}
                />
              )}
            </div>
            <p className="text-muted text-sm">@{post.author.username}</p>
          </div>
        </div>
        <p className="mt-3 text-xl">
          <RichText text={post.content} />
        </p>
        <p className="text-muted text-sm mt-3">{formatTimeAgo(post.createdAt)}</p>

        <div className="flex gap-6 mt-3 py-3 border-y border-border text-sm">
          <span>
            <strong>{likeCount}</strong>{" "}
            <span className="text-muted">Likes</span>
          </span>
          <span>
            <strong>{post._count?.comments ?? post.comments?.length ?? 0}</strong>{" "}
            <span className="text-muted">Kommentare</span>
          </span>
        </div>

        <div className="flex items-center gap-8 py-2 text-muted">
          <button className="p-2 rounded-full hover:bg-primary/10 hover:text-primary">
            <MessageCircle className="w-5 h-5" />
          </button>
          <button
            onClick={handleLike}
            className={`p-2 rounded-full hover:bg-pink-600/10 ${
              liked ? "text-pink-600" : "hover:text-pink-600"
            }`}
          >
            <Heart className="w-5 h-5" fill={liked ? "currentColor" : "none"} />
          </button>
        </div>
      </div>

      {session && (
        <div className="px-4 py-3 border-b border-border flex gap-3">
          <img
            src={
              session.user?.image ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user?.name}`
            }
            alt=""
            className="w-10 h-10 rounded-full bg-gray-800"
          />
          <div className="flex-1">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Schreib eine Antwort"
              className="w-full bg-transparent outline-none resize-none min-h-[60px] text-[15px]"
              maxLength={280}
            />
            <div className="flex justify-end">
              <button
                onClick={submitComment}
                disabled={!comment.trim() || submitting}
                className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-black font-bold px-4 py-1.5 rounded-full text-sm"
              >
                {submitting ? "Senden…" : "Antworten"}
              </button>
            </div>
          </div>
        </div>
      )}

      {(post.comments || []).map((c: any) => (
        <div key={c.id} className="px-4 py-3 border-b border-border flex gap-3">
          <Link href={`/profile/${c.author.username}`}>
            <img
              src={
                c.author.image ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.author.username}`
              }
              alt=""
              className="w-10 h-10 rounded-full bg-gray-800"
            />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 text-[15px]">
              <Link
                href={`/profile/${c.author.username}`}
                className="font-bold hover:underline"
              >
                {c.author.name}
              </Link>
              {c.author.verified && (
                <BadgeCheck
                  className="w-4 h-4 text-primary fill-primary stroke-black"
                  strokeWidth={1.5}
                />
              )}
              <span className="text-muted">@{c.author.username}</span>
              <span className="text-muted">·</span>
              <span className="text-muted">{formatTimeAgo(c.createdAt)}</span>
            </div>
            <p className="mt-0.5 text-[15px]">
              <RichText text={c.content} />
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
