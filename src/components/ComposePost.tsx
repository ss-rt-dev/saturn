"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import {
  ImageIcon,
  Smile,
  Calendar,
  MapPin,
  X,
  Hash,
  AtSign,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { fileToDataUrl } from "@/lib/image";

const EMOJIS = [
  "😀","😂","🥹","😍","🤔","😎","🔥","✨","💯","🚀",
  "🪐","❤️","💜","🙌","👏","🎉","🤣","😭","👍","👀",
  "🎮","⚽","🎵","🍕","☕","🌙","⭐","💪","🫶","🥳",
];

type Suggest =
  | { type: "user"; username: string; name: string | null; image?: string | null }
  | { type: "tag"; tag: string; count?: number };

export default function ComposePost({ onPost }: { onPost?: () => void }) {
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");
  const [location, setLocation] = useState("");
  const [locBusy, setLocBusy] = useState(false);
  const [error, setError] = useState("");
  const [suggest, setSuggest] = useState<Suggest[]>([]);
  const [suggestMode, setSuggestMode] = useState<"user" | "tag" | null>(null);
  const [triggerStart, setTriggerStart] = useState(-1);
  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();

  if (!session) return null;

  const detectTrigger = (value: string, caret: number) => {
    const before = value.slice(0, caret);
    const at = before.lastIndexOf("@");
    const hash = before.lastIndexOf("#");
    const spaceAt = before.lastIndexOf(" ");
    const nlAt = before.lastIndexOf("\n");
    const boundary = Math.max(spaceAt, nlAt);

    if (at > boundary && at >= hash) {
      const q = before.slice(at + 1);
      if (!/\s/.test(q) && q.length <= 24) {
        return { mode: "user" as const, start: at, q };
      }
    }
    if (hash > boundary) {
      const q = before.slice(hash + 1);
      if (!/\s/.test(q) && q.length <= 40) {
        return { mode: "tag" as const, start: hash, q };
      }
    }
    return null;
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const caret = el.selectionStart ?? content.length;
    const hit = detectTrigger(content, caret);
    if (!hit) {
      setSuggest([]);
      setSuggestMode(null);
      setTriggerStart(-1);
      return;
    }
    setSuggestMode(hit.mode);
    setTriggerStart(hit.start);
    const t = setTimeout(async () => {
      try {
        if (hit.mode === "user") {
          const res = await fetch(
            `/api/search?q=${encodeURIComponent(hit.q || "a")}`
          );
          const data = await res.json();
          setSuggest(
            (data.users || []).slice(0, 6).map((u: any) => ({
              type: "user" as const,
              username: u.username,
              name: u.name,
              image: u.image,
            }))
          );
        } else {
          const res = await fetch("/api/hashtags/trending");
          const data = await res.json();
          const q = hit.q.toLowerCase();
          setSuggest(
            (data.tags || [])
              .filter((t: any) => !q || t.tag.toLowerCase().includes(q))
              .slice(0, 6)
              .map((t: any) => ({
                type: "tag" as const,
                tag: t.tag,
                count: t.count,
              }))
          );
        }
      } catch {
        setSuggest([]);
      }
    }, 120);
    return () => clearTimeout(t);
  }, [content]);

  const applySuggest = (item: Suggest) => {
    const el = textareaRef.current;
    if (!el || triggerStart < 0) return;
    const caret = el.selectionStart ?? content.length;
    const insert =
      item.type === "user" ? `@${item.username} ` : `#${item.tag} `;
    const next = content.slice(0, triggerStart) + insert + content.slice(caret);
    setContent(next);
    setSuggest([]);
    setSuggestMode(null);
    requestAnimationFrame(() => {
      el.focus();
      const pos = triggerStart + insert.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const insertEmoji = (emoji: string) => {
    const el = textareaRef.current;
    if (!el) {
      setContent((c) => c + emoji);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const next = content.slice(0, start) + emoji + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + emoji.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const onImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      const dataUrl = await fileToDataUrl(file, 1200, 1200, 0.8);
      setImage(dataUrl);
    } catch (err: any) {
      setError(err?.message || "Bild konnte nicht geladen werden");
    }
  };

  const addLocation = () => {
    if (location) {
      setLocation("");
      return;
    }
    if (!navigator.geolocation) {
      setLocation("Irgendwo auf Saturn 🪐");
      return;
    }
    setLocBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation(`${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`);
        setLocBusy(false);
      },
      () => {
        setLocation("Irgendwo auf Saturn 🪐");
        setLocBusy(false);
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async () => {
    if ((!content.trim() && !image) || loading) return;
    setLoading(true);
    setError("");
    try {
      let finalContent = content.trim();
      if (location)
        finalContent =
          finalContent + (finalContent ? "\n" : "") + `📍 ${location}`;
      if (scheduleAt) {
        finalContent =
          finalContent +
          (finalContent ? "\n" : "") +
          `📅 Geplant: ${new Date(scheduleAt).toLocaleString("de-DE")}`;
      }

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: finalContent || " ",
          image: image || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setContent("");
        setImage(null);
        setLocation("");
        setScheduleAt("");
        setShowEmoji(false);
        setShowSchedule(false);
        setSuggest([]);
        onPost?.();
        router.refresh();
      } else {
        setError(data.error || "Posten fehlgeschlagen");
      }
    } catch {
      setError("Netzwerkfehler");
    } finally {
      setLoading(false);
    }
  };

  const canPost =
    (content.trim().length > 0 || !!image) &&
    content.length <= 280 &&
    !loading;

  return (
    <div id="compose" className="border-b border-border px-4 py-3">
      <div className="flex gap-3">
        <div className="avatar-ring w-10 h-10">
          <img
            src={
              session.user?.image ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${(session.user as any)?.username || session.user?.name}`
            }
            alt=""
          />
        </div>
        <div className="flex-1 min-w-0 relative">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Was passiert gerade?"
            className="w-full bg-transparent text-lg placeholder:text-muted outline-none resize-none min-h-[60px]"
            maxLength={280}
            rows={2}
          />

          {suggest.length > 0 && suggestMode && (
            <div className="absolute left-0 right-0 z-20 mt-1 glass-panel shadow-xl max-h-56 overflow-y-auto">
              <p className="px-3 py-1.5 text-[11px] text-muted border-b border-border flex items-center gap-1">
                {suggestMode === "user" ? (
                  <>
                    <AtSign className="w-3 h-3" /> Nutzer erwähnen
                  </>
                ) : (
                  <>
                    <Hash className="w-3 h-3" /> Hashtag
                  </>
                )}
              </p>
              {suggest.map((item) =>
                item.type === "user" ? (
                  <button
                    key={item.username}
                    type="button"
                    onClick={() => applySuggest(item)}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/5 text-left"
                  >
                    <div className="avatar-ring w-8 h-8">
                      <img
                        src={
                          item.image ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${item.username}`
                        }
                        alt=""
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {item.name || item.username}
                      </p>
                      <p className="text-muted text-xs">@{item.username}</p>
                    </div>
                  </button>
                ) : (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => applySuggest(item)}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/5 text-left"
                  >
                    <Hash className="w-4 h-4 text-primary" />
                    <div>
                      <p className="font-semibold text-sm">#{item.tag}</p>
                      {item.count != null && (
                        <p className="text-muted text-xs">{item.count} Posts</p>
                      )}
                    </div>
                  </button>
                )
              )}
            </div>
          )}

          {image && (
            <div className="relative mt-2 rounded-2xl overflow-hidden border border-border max-h-80">
              <img src={image} alt="" className="w-full object-cover max-h-80" />
              <button
                type="button"
                onClick={() => setImage(null)}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {location && (
            <p className="text-primary text-sm mt-2 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {location}
              <button
                type="button"
                onClick={() => setLocation("")}
                className="ml-1 text-muted hover:text-foreground"
              >
                ×
              </button>
            </p>
          )}

          {scheduleAt && (
            <p className="text-primary text-sm mt-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(scheduleAt).toLocaleString("de-DE")}
              <button
                type="button"
                onClick={() => setScheduleAt("")}
                className="ml-1 text-muted hover:text-foreground"
              >
                ×
              </button>
            </p>
          )}

          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

          {showEmoji && (
            <div className="mt-2 p-2 rounded-xl border border-border bg-card grid grid-cols-8 gap-1">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => insertEmoji(e)}
                  className="text-xl p-1 rounded hover:bg-white/10"
                >
                  {e}
                </button>
              ))}
            </div>
          )}

          {showSchedule && (
            <div className="mt-2 p-3 rounded-xl border border-border bg-card">
              <label className="text-sm text-muted block mb-1">
                Post planen (Hinweis im Text)
              </label>
              <input
                type="datetime-local"
                value={scheduleAt}
                onChange={(e) => setScheduleAt(e.target.value)}
                className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>
          )}

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-0.5 text-primary">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="p-2 rounded-full hover:bg-primary/10"
                title="Bild"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onImage}
              />
              <button
                type="button"
                onClick={() => {
                  setShowEmoji((v) => !v);
                  setShowSchedule(false);
                }}
                className={`p-2 rounded-full hover:bg-primary/10 ${showEmoji ? "bg-primary/10" : ""}`}
                title="Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSchedule((v) => !v);
                  setShowEmoji(false);
                }}
                className={`p-2 rounded-full hover:bg-primary/10 ${showSchedule ? "bg-primary/10" : ""}`}
                title="Planen"
              >
                <Calendar className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={addLocation}
                disabled={locBusy}
                className={`p-2 rounded-full hover:bg-primary/10 ${location ? "bg-primary/10" : ""}`}
                title="Standort"
              >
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
                disabled={!canPost}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed px-4 py-1.5 text-sm"
              >
                {loading ? "Posting…" : "Post"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
