"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import {
  ArrowLeft,
  ChevronRight,
  User,
  Languages,
  Shield,
  Monitor,
  Info,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function SettingsPage() {
  const { status } = useSession();
  const router = useRouter();
  const { t } = useI18n();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const items = [
    {
      href: "/settings/account",
      icon: User,
      title: t("yourAccount"),
      desc: t("accountInfo"),
    },
    {
      href: "/settings/language",
      icon: Languages,
      title: t("changeLanguage"),
      desc: t("changeLanguageDesc"),
    },
    {
      href: "/settings/profile",
      icon: Monitor,
      title: t("editProfile"),
      desc: t("display"),
    },
    {
      href: "#",
      icon: Shield,
      title: t("privacy"),
      desc: t("comingSoon"),
    },
    {
      href: "#",
      icon: Info,
      title: t("about"),
      desc: "Saturn · 2026",
    },
  ];

  if (status !== "authenticated") {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-10 glass-header px-4 py-3 flex items-center gap-6">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-bold text-xl">{t("settingsHome")}</h1>
          <p className="text-muted text-xs">{t("settingsDesc")}</p>
        </div>
      </div>

      <div className="divide-y divide-border">
        {items.map((item) => {
          const Icon = item.icon;
          const inner = (
            <div className="flex items-center gap-4 px-4 py-4 hover:bg-white/5 transition-colors">
              <Icon className="w-6 h-6 text-muted shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[15px]">{item.title}</p>
                <p className="text-muted text-sm">{item.desc}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted shrink-0" />
            </div>
          );
          if (item.href === "#") {
            return (
              <div key={item.title} className="opacity-60 cursor-default">
                {inner}
              </div>
            );
          }
          return (
            <Link key={item.href} href={item.href}>
              {inner}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
