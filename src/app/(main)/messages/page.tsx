"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, MessageCircle } from "lucide-react";
import MobileDrawer from "@/components/MobileDrawer";

export default function MessagesPage() {
  const { status } = useSession();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);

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
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />

      <div className="sticky top-0 z-10 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-3 h-12">
          <button onClick={() => setDrawer(true)} className="md:hidden">
            <img src="/assets/logo-white.svg" alt="" className="w-8 h-8" />
          </button>
          <h1 className="font-bold text-xl flex-1 text-center md:text-left md:px-2">
            Chat
          </h1>
          <button className="text-sm border border-border rounded-full px-3 py-1">
            Alle
          </button>
        </div>
        <div className="px-3 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Suche"
              className="w-full bg-card rounded-full py-2.5 pl-10 pr-4 text-[15px] outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <MessageCircle className="w-12 h-12 text-muted mb-4" strokeWidth={1.2} />
        <p className="text-xl font-bold mb-1">Dein Posteingang ist leer</p>
        <p className="text-muted text-sm max-w-xs">
          Deine Konversationen werden hier angezeigt
        </p>
      </div>

      <div className="px-4 pt-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold">Vorgeschlagen</h2>
          <button className="text-muted text-sm">Aussetzen</button>
        </div>
        <div className="flex items-center gap-3 py-3">
          <div className="w-12 h-12 rounded-full bg-card flex items-center justify-center text-2xl">
            👥
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-[15px]">Finde Freunde auf Saturn</p>
            <p className="text-muted text-sm">
              Synchronisiere deine Kontakte, um zu sehen, wer auf Saturn ist
            </p>
          </div>
          <button className="shrink-0 bg-white text-black font-bold text-sm px-3 py-1.5 rounded-full">
            Synchronisieren
          </button>
        </div>
      </div>
    </div>
  );
}
