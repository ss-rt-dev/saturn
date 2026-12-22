"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const AVATARS = ["avataaars", "bottts", "fun-emoji", "lorelei", "notionists", "personas"];

export default function EditProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarStyle, setAvatarStyle] = useState("avataaars");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const username = (session?.user as any)?.username || "user";

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      // load full profile
      fetch(`/api/users/${username}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.user) {
            setName(d.user.name || "");
            setBio(d.user.bio || "");
          }
        })
        .catch(() => {});
    }
  }, [session, username]);

  const image = `https://api.dicebear.com/7.x/${avatarStyle}/svg?seed=${username}`;

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, image }),
      });
      if (res.ok) {
        await update?.();
        setMsg("Saved!");
        setTimeout(() => router.push("/profile"), 600);
      } else {
        const d = await res.json();
        setMsg(d.error || "Failed to save");
      }
    } catch {
      setMsg("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (status !== "authenticated") {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2 rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-bold text-xl">Edit profile</h1>
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="bg-white text-black font-bold text-sm px-4 py-1.5 rounded-full hover:bg-gray-200 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>

      <div className="h-32 bg-gradient-to-r from-primary/30 to-amber-700/40 relative mb-16">
        <div className="absolute -bottom-12 left-4">
          <img
            src={image}
            alt=""
            className="w-24 h-24 rounded-full border-4 border-background bg-gray-800"
          />
        </div>
      </div>

      <div className="px-4 space-y-4 pb-20">
        {msg && (
          <p className={`text-sm ${msg === "Saved!" ? "text-green-500" : "text-red-500"}`}>
            {msg}
          </p>
        )}

        <div>
          <label className="text-muted text-sm">Avatar style</label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-2">
            {AVATARS.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setAvatarStyle(style)}
                className={`rounded-full p-0.5 border-2 ${
                  avatarStyle === style ? "border-primary" : "border-transparent"
                }`}
              >
                <img
                  src={`https://api.dicebear.com/7.x/${style}/svg?seed=${username}`}
                  alt={style}
                  className="w-full aspect-square rounded-full bg-gray-800"
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-muted text-sm">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary"
            maxLength={50}
          />
        </div>

        <div>
          <label className="text-muted text-sm">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value.slice(0, 160))}
            rows={3}
            className="w-full mt-1 bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary resize-none"
          />
          <p className="text-muted text-xs text-right">{bio.length}/160</p>
        </div>

        <p className="text-muted text-sm">
          Username: <span className="text-foreground">@{username}</span>
        </p>
      </div>
    </div>
  );
}
