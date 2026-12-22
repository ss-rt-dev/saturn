"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { BadgeCheck } from "lucide-react";

const SUGGESTED = [
  {
    name: "Saturn",
    username: "saturn",
    bio: "Official Saturn account",
    verified: true,
    seed: "saturn",
  },
  {
    name: "Elon Musk",
    username: "elonmusk",
    bio: "Mars & cars",
    verified: true,
    seed: "elon",
  },
  {
    name: "Vercel",
    username: "vercel",
    bio: "Develop. Preview. Ship.",
    verified: true,
    seed: "vercel",
  },
  {
    name: "Next.js",
    username: "nextjs",
    bio: "The React Framework",
    verified: true,
    seed: "next",
  },
  {
    name: "GitHub",
    username: "github",
    bio: "How people build software",
    verified: true,
    seed: "github",
  },
  {
    name: "OpenAI",
    username: "openai",
    bio: "AI research and deployment",
    verified: true,
    seed: "openai",
  },
];

const AVATARS = [
  "avataaars",
  "bottts",
  "fun-emoji",
  "lorelei",
  "notionists",
  "personas",
];

export default function OnboardingPage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [bio, setBio] = useState("");
  const [avatarStyle, setAvatarStyle] = useState("avataaars");
  const [following, setFollowing] = useState<string[]>(["saturn"]);
  const [saving, setSaving] = useState(false);

  const username = (session?.user as any)?.username || "user";

  const avatarUrl = `https://api.dicebear.com/7.x/${avatarStyle}/svg?seed=${username}`;

  const toggleFollow = (u: string) => {
    setFollowing((prev) =>
      prev.includes(u) ? prev.filter((x) => x !== u) : [...prev, u]
    );
  };

  const finish = async () => {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio,
          image: avatarUrl,
          followUsernames: following,
        }),
      });
      await update?.();
    } catch {
      // continue anyway
    }
    router.push("/");
    router.refresh();
  };

  const steps = [
    // Step 0: Profile picture
    <div key="avatar" className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Pick a profile picture</h1>
        <p className="text-muted">Have a favorite selfie? Upload it now.</p>
      </div>

      <div className="flex justify-center">
        <img
          src={avatarUrl}
          alt="Avatar"
          className="w-28 h-28 rounded-full bg-gray-800 border-4 border-primary"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {AVATARS.map((style) => (
          <button
            key={style}
            type="button"
            onClick={() => setAvatarStyle(style)}
            className={`rounded-full p-1 border-2 transition-colors ${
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

      <button
        onClick={() => setStep(1)}
        className="w-full bg-white text-black font-bold py-3 rounded-full hover:bg-gray-200 transition-colors"
      >
        Next
      </button>
      <button
        onClick={() => setStep(1)}
        className="w-full text-muted text-sm hover:underline"
      >
        Skip for now
      </button>
    </div>,

    // Step 1: Bio
    <div key="bio" className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Describe yourself</h1>
        <p className="text-muted">What makes you special? Don't think too hard.</p>
      </div>

      <textarea
        value={bio}
        onChange={(e) => setBio(e.target.value.slice(0, 160))}
        placeholder="Your bio"
        rows={3}
        className="w-full bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary resize-none"
      />
      <p className="text-muted text-sm text-right">{bio.length}/160</p>

      <button
        onClick={() => setStep(2)}
        className="w-full bg-white text-black font-bold py-3 rounded-full hover:bg-gray-200 transition-colors"
      >
        Next
      </button>
      <button
        onClick={() => setStep(2)}
        className="w-full text-muted text-sm hover:underline"
      >
        Skip for now
      </button>
    </div>,

    // Step 2: Follow suggestions
    <div key="follow" className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Don't miss out</h1>
        <p className="text-muted">
          When you follow someone, you'll see their posts in your timeline.
        </p>
      </div>

      <div className="space-y-1 max-h-[50vh] overflow-y-auto">
        {SUGGESTED.map((s) => {
          const isFollowing = following.includes(s.username);
          return (
            <div
              key={s.username}
              className="flex items-center gap-3 py-3 px-1"
            >
              <img
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${s.seed}`}
                alt=""
                className="w-10 h-10 rounded-full bg-gray-800 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[15px] flex items-center gap-1 truncate">
                  {s.name}
                  {s.verified && (
                    <BadgeCheck
                      className="w-4 h-4 text-primary fill-primary stroke-black shrink-0"
                      strokeWidth={1.5}
                    />
                  )}
                </p>
                <p className="text-muted text-sm truncate">@{s.username}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleFollow(s.username)}
                className={`shrink-0 font-bold text-sm px-4 py-1.5 rounded-full transition-colors ${
                  isFollowing
                    ? "border border-border hover:border-red-500 hover:text-red-500"
                    : "bg-white text-black hover:bg-gray-200"
                }`}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            </div>
          );
        })}
      </div>

      <button
        onClick={finish}
        disabled={saving}
        className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-full transition-colors disabled:opacity-50"
      >
        {saving ? "Finishing..." : "Start exploring Saturn"}
      </button>
    </div>,
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <svg viewBox="0 0 24 24" className="w-10 h-10 text-white" fill="currentColor">
            <circle cx="12" cy="12" r="5" />
            <ellipse
              cx="12"
              cy="12"
              rx="10"
              ry="3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              transform="rotate(-20 12 12)"
            />
          </svg>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-8">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all ${
                i === step ? "w-8 bg-primary" : "w-4 bg-border"
              }`}
            />
          ))}
        </div>

        {steps[step]}
      </div>
    </div>
  );
}
