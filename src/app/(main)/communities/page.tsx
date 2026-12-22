"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Users } from "lucide-react";

export default function CommunitiesPage() {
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
    <div>
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-3">
        <h1 className="font-bold text-xl">Communities</h1>
      </div>

      <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Discover Communities</h2>
        <p className="text-muted max-w-xs mb-6">
          Communities are dedicated spaces for people to connect around shared interests.
        </p>
        <button className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-2.5 rounded-full transition-colors">
          Create a Community
        </button>
      </div>
    </div>
  );
}
