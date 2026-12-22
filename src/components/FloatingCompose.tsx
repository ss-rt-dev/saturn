"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { PenSquare } from "lucide-react";

export default function FloatingCompose() {
  const { data: session } = useSession();
  const pathname = usePathname();

  if (!session) return null;
  // hide on compose-heavy routes if needed
  if (pathname?.startsWith("/settings")) return null;

  return (
    <Link
      href="/#compose"
      className="md:hidden fixed bottom-[4.5rem] right-4 z-40 w-14 h-14 rounded-full bg-primary text-black shadow-lg shadow-black/40 flex items-center justify-center active:scale-95 transition-transform"
      aria-label="Posten"
    >
      <PenSquare className="w-6 h-6" strokeWidth={2.2} />
    </Link>
  );
}
