"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, ImagePlus, X } from "lucide-react";
import { fileToDataUrl } from "@/lib/image";
import VerifiedBadge from "@/components/VerifiedBadge";

const BADGE_COLORS = [
  "#e8a317",
  "#1d9bf0",
  "#00ba7c",
  "#f91880",
  "#7856ff",
  "#ff7a00",
  "#ffffff",
  "#ef4444",
];

export default function EditProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [verifiedColor, setVerifiedColor] = useState("#e8a317");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [imageUpload, setImageUpload] = useState<string | null>(null);
  const [bannerUpload, setBannerUpload] = useState<string | null | undefined>(
    undefined
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState<"avatar" | "banner" | null>(null);

  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  const username = (session?.user as any)?.username || "user";
  const isPremium = !!(session?.user as any)?.premium;
  const isVerified = !!(session?.user as any)?.verified;

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user && username) {
      setName(session.user.name || "");
      setImagePreview(`/api/avatar/${username}?t=${Date.now()}`);
      fetch(`/api/users/${username}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.user) {
            setName(d.user.name || "");
            setBio(d.user.bio || "");
            setAffiliation(d.user.affiliation || "");
            if (d.user.verifiedColor) setVerifiedColor(d.user.verifiedColor);
            if (d.user.image) {
              setImagePreview(`/api/avatar/${username}?t=${Date.now()}`);
            }
            if (d.user.banner) {
              setBannerPreview(`/api/banner/${username}?t=${Date.now()}`);
            }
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
      const dataUrl = await fileToDataUrl(file, 320, 320, 0.8);
      setImageUpload(dataUrl);
      setImagePreview(dataUrl);
    } catch (err: any) {
      setMsg(err?.message || "Bild konnte nicht geladen werden");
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
      const dataUrl = await fileToDataUrl(file, 1200, 400, 0.75);
      setBannerUpload(dataUrl);
      setBannerPreview(dataUrl);
    } catch (err: any) {
      setMsg(err?.message || "Banner konnte nicht geladen werden");
    } finally {
      setUploading(null);
    }
  };

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const payload: Record<string, unknown> = {
        name,
        bio,
        affiliation: affiliation.trim() || null,
      };
      if (isPremium || isVerified) payload.verifiedColor = verifiedColor;
      if (imageUpload) payload.image = imageUpload;
      if (bannerUpload !== undefined) payload.banner = bannerUpload;

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        await update?.();
        setMsg("Gespeichert!");
        setImageUpload(null);
        setBannerUpload(undefined);
        setImagePreview(`/api/avatar/${username}?t=${Date.now()}`);
        if (d.user?.banner) {
          setBannerPreview(`/api/banner/${username}?t=${Date.now()}`);
        }
        setTimeout(() => {
          router.push(`/profile/${username}`);
          router.refresh();
        }, 600);
      } else {
        setMsg(d.error || "Speichern fehlgeschlagen");
      }
    } catch {
      setMsg("Netzwerkfehler – bitte nochmal versuchen");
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
    imagePreview ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

  return (
    <div>
      <div className="sticky top-0 z-10 glass-header px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2 rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-bold text-xl">Profil bearbeiten</h1>
        </div>
        <button
          onClick={save}
          disabled={saving || !!uploading}
          className="bg-primary text-black font-bold text-sm px-4 py-1.5 rounded-full hover:bg-primary-hover disabled:opacity-50"
        >
          {saving ? "Speichern…" : "Speichern"}
        </button>
      </div>

      <div className="relative h-36 sm:h-48 bg-gradient-to-r from-primary/30 to-indigo-700/30">
        {bannerPreview && (
          <img
            src={bannerPreview}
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
          >
            {uploading === "banner" ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <ImagePlus className="w-5 h-5 text-white" />
            )}
          </button>
          {bannerPreview && (
            <button
              type="button"
              onClick={() => {
                setBannerPreview(null);
                setBannerUpload(null);
              }}
              className="p-3 rounded-full bg-black/50 hover:bg-black/70"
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
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/55"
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

      <div className="px-4 pt-16 space-y-4 pb-28">
        {msg && (
          <p
            className={`text-sm font-medium ${
              msg.includes("Gespeichert") ? "text-green-500" : "text-red-500"
            }`}
          >
            {msg}
          </p>
        )}

        <div>
          <label className="text-muted text-sm">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 glass-input rounded-xl px-3 py-3 outline-none"
            maxLength={50}
          />
        </div>

        <div>
          <label className="text-muted text-sm">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value.slice(0, 160))}
            rows={3}
            className="w-full mt-1 glass-input rounded-xl px-3 py-3 outline-none resize-none"
          />
          <p className="text-muted text-xs text-right">{bio.length}/160</p>
        </div>

        <div>
          <label className="text-muted text-sm">
            Zugehörigkeit (wie bei X)
          </label>
          <p className="text-muted text-xs mb-1">
            Wird als „Teil von @username“ neben dem Namen angezeigt
          </p>
          <div className="flex items-center gap-2">
            <span className="text-muted">@</span>
            <input
              value={affiliation}
              onChange={(e) =>
                setAffiliation(
                  e.target.value.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 30)
                )
              }
              placeholder="saturn"
              className="flex-1 glass-input rounded-xl px-3 py-3 outline-none"
            />
          </div>
        </div>

        {(isPremium || isVerified) && (
          <div>
            <label className="text-muted text-sm flex items-center gap-2">
              Verifiziert-Icon Farbe
              <VerifiedBadge verified color={verifiedColor} size={18} />
            </label>
            <p className="text-muted text-xs mb-2">Nur mit Premium / Verifiziert</p>
            <div className="flex flex-wrap gap-2">
              {BADGE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setVerifiedColor(c)}
                  className={`w-9 h-9 rounded-full border-2 transition-transform ${
                    verifiedColor === c
                      ? "border-white scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <input
              type="color"
              value={verifiedColor}
              onChange={(e) => setVerifiedColor(e.target.value)}
              className="mt-2 h-8 w-16 cursor-pointer bg-transparent"
            />
          </div>
        )}

        <p className="text-muted text-sm">
          Benutzername: <span className="text-foreground">@{username}</span>
        </p>
      </div>
    </div>
  );
}
