"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BadgeCheck } from "lucide-react";

export default function PremiumPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="px-4 py-8">
      <div className="flex items-center gap-2 mb-4">
        <BadgeCheck className="w-8 h-8 text-primary fill-primary stroke-black" />
        <h1 className="text-2xl font-bold">Saturn Premium</h1>
        <span className="bg-primary text-black text-xs font-bold px-2 py-0.5 rounded-full">
          33% Rabatt
        </span>
      </div>
      <p className="text-muted mb-6">
        Verifizierter Account, längere Posts und mehr Sichtbarkeit — bald verfügbar.
      </p>
      <button className="w-full bg-primary text-black font-bold py-3 rounded-full">
        Bald verfügbar
      </button>
    </div>
  );
}
