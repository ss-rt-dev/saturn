"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { ImageIcon, Smile, Calendar, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ComposePost({ onPost }: { onPost?: () => void }) {
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (!session) return null;

  const handleSubmit = async () => {
    if (!content.trim() || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        setContent("");
        onPost?.();
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="compose" className="border-b border-border px-4 py-3">
      <div className="flex gap-3">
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
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What is happening?!"
            className="w-full bg-transparent text-xl placeholder:text-muted outline-none resize-none min-h-[60px]"
            maxLength={280}
            rows={2}
          />
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1 text-primary">
              <button type="button" className="p-2 rounded-full hover:bg-primary/10 transition-colors">
                <ImageIcon className="w-5 h-5" />
              </button>
              <button type="button" className="p-2 rounded-full hover:bg-primary/10 transition-colors">
                <Smile className="w-5 h-5" />
              </button>
              <button type="button" className="p-2 rounded-full hover:bg-primary/10 transition-colors">
                <Calendar className="w-5 h-5" />
              </button>
              <button type="button" className="p-2 rounded-full hover:bg-primary/10 transition-colors">
                <MapPin className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              {content.length > 0 && (
                <span
                  className={`text-xs ${
                    content.length > 260 ? "text-red-500" : "text-muted"
                  }`}
                >
                  {280 - content.length}
                </span>
              )}
              <button
                onClick={handleSubmit}
                disabled={!content.trim() || loading || content.length > 280}
                className="bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold px-4 py-1.5 rounded-full text-sm transition-colors"
              >
                {loading ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
