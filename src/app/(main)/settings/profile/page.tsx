"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, ImagePlus, X } from "lucide-react";
import { fileToDataUrl } from "@/lib/image";

export default function EditProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState<"avatar" | "banner" | null>(null);

  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  const username = (session?.user as any)?.username || "user";

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      setImage(session.user.image || null);
      fetch(`/api/users/${username}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.user) {
            setName(d.user.name || "");
            setBio(d.user.bio || "");
            setImage(d.user.image || null);
            setBanner(d.user.banner || null);
          }
        })
        .catch(() => {});
    }
  }, [session, username]);

  const onAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading("avatar");
    setMsg("");
    try {
      const dataUrl = await fileToDataUrl(file, 400, 400, 0.85);
      setImage(dataUrl);
    } catch (err: any) {
      setMsg(err?.message || "Could not load image");
    } finally {
      setUploading(null);
    }
  };

  const onBannerFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading("banner");
    setMsg("");
    try {
      const dataUrl = await fileToDataUrl(file, 1500, 500, 0.8);
      setBanner(dataUrl);
    } catch (err: any) {
      setMsg(err?.message || "Could not load image");
    } finally {
      setUploading(null);
    }
  };

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bio,
          image: image || undefined,
          banner: banner,
        }),
      });
      if (res.ok) {
        await update?.({
          name,
          image: image || undefined,
        });
        setMsg("Saved!");
        setTimeout(() => router.push(`/profile/${username}`), 500);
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

  const avatarSrc =
    image ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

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
          disabled={saving || !!uploading}
          className="bg-primary text-black font-bold text-sm px-4 py-1.5 rounded-full hover:bg-primary-hover disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>

      {/* Banner */}
      <div className="relative h-36 sm:h-48 bg-gradient-to-r from-primary/30 to-amber-700/40 group">
        {banner && (
          <img
            src={banner}
            alt="Banner"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => bannerInput.current?.click()}
            disabled={!!uploading}
            className="p-3 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
            title="Upload banner"
          >
            {uploading === "banner" ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <ImagePlus className="w-5 h-5 text-white" />
            )}
          </button>
          {banner && (
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="p-3 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
              title="Remove banner"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          )}
        </div>
        <input
          ref={bannerInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onBannerFile}
        />

        {/* Avatar */}
        <div className="absolute -bottom-12 left-4">
          <div className="relative">
            <img
              src={avatarSrc}
              alt=""
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-background bg-gray-800 object-cover"
            />
            <button
              type="button"
              onClick={() => avatarInput.current?.click()}
              disabled={!!uploading}
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/55 transition-colors"
              title="Upload photo"
            >
              {uploading === "avatar" ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Camera className="w-6 h-6 text-white" />
              )}
            </button>
            <input
              ref={avatarInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onAvatarFile}
            />
          </div>
        </div>
      </div>

      <div className="px-4 pt-16 space-y-4 pb-24">
        {msg && (
          <p
            className={`text-sm ${
              msg === "Saved!" ? "text-green-500" : "text-red-500"
            }`}
          >
            {msg}
          </p>
        )}

        <p className="text-muted text-xs">
          Tip: JPG or PNG, max 5MB. Photos are resized automatically.
        </p>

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
