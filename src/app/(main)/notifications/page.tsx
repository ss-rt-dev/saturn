"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import MobileDrawer from "@/components/MobileDrawer";

const TABS = ["Alle", "Erwähnungen", "Verifiziert"] as const;

export default function NotificationsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Alle");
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
          <h1 className="font-bold text-xl flex-1 md:px-2">Mitteilungen</h1>
          <button className="p-2 rounded-full hover:bg-white/10">
            <Settings className="w-5 h-5" />
          </button>
        </div>
        <div className="flex">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-3 text-center relative text-[15px]"
            >
              <span className={tab === t ? "font-bold" : "text-muted"}>{t}</span>
              {tab === t && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
        <p className="text-2xl font-bold mb-2">Noch nichts Neues</p>
        <p className="text-muted max-w-xs">
          Wenn jemand deinen Post liked oder dich erwähnt, siehst du es hier.
        </p>
      </div>
    </div>
  );
}
