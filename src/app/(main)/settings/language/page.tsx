"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, Check } from "lucide-react";
import { useI18n, type Locale } from "@/lib/i18n";

export default function LanguageSettingsPage() {
  const { status } = useSession();
  const router = useRouter();
  const { t, locale, setLocale } = useI18n();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const options: { id: Locale; label: string }[] = [
    { id: "de", label: t("german") },
    { id: "en", label: t("english") },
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
          onClick={() => router.push("/settings")}
          className="p-2 -ml-2 rounded-full hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-bold text-xl">{t("changeLanguage")}</h1>
          <p className="text-muted text-xs">{t("changeLanguageDesc")}</p>
        </div>
      </div>

      <div className="divide-y divide-border">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLocale(opt.id)}
            className="w-full flex items-center justify-between px-4 py-4 hover:bg-white/5 text-left"
          >
            <span className="font-medium">{opt.label}</span>
            {locale === opt.id && <Check className="w-5 h-5 text-white" />}
          </button>
        ))}
      </div>
    </div>
  );
}
