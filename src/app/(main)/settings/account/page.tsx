"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function AccountSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useI18n();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent" />
      </div>
    );
  }

  const user = session?.user as any;

  return (
    <div>
      <div className="sticky top-0 z-10 glass-header px-4 py-3 flex items-center gap-6">
        <button
          onClick={() => router.push("/settings")}
          className="p-2 -ml-2 rounded-full hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-xl">{t("accountSettings")}</h1>
      </div>

      <div className="px-4 py-6 flex items-center gap-4 border-b border-border">
        <img
          src={
            user?.image ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`
          }
          alt=""
          className="w-16 h-16 rounded-full bg-neutral-800 object-cover"
        />
        <div>
          <p className="font-bold text-lg">{user?.name}</p>
          <p className="text-muted">@{user?.username}</p>
        </div>
      </div>

      <div className="divide-y divide-border">
        <div className="px-4 py-4">
          <p className="text-muted text-sm">{t("username")}</p>
          <p className="font-medium">@{user?.username}</p>
        </div>
        <div className="px-4 py-4">
          <p className="text-muted text-sm">{t("email")}</p>
          <p className="font-medium">{user?.email || "—"}</p>
        </div>
        <Link
          href="/settings/profile"
          className="flex items-center justify-between px-4 py-4 hover:bg-white/5"
        >
          <span>{t("editProfile")}</span>
          <ChevronRight className="w-5 h-5 text-muted" />
        </Link>
        <div className="flex items-center justify-between px-4 py-4 opacity-60">
          <span>{t("passwordChange")}</span>
          <span className="text-muted text-sm">{t("comingSoon")}</span>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full text-left px-4 py-4 hover:bg-white/5 text-white"
        >
          {t("signOut")}
        </button>
        <div className="flex items-center justify-between px-4 py-4 opacity-50">
          <span className="text-danger">{t("deleteAccount")}</span>
          <span className="text-muted text-sm">{t("comingSoon")}</span>
        </div>
      </div>
    </div>
  );
}
