"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function AffiliationLabel({
  affiliation,
  className = "",
}: {
  affiliation?: string | null;
  className?: string;
}) {
  const { t } = useI18n();
  if (!affiliation?.trim()) return null;

  const handle = affiliation.trim().replace(/^@/, "").toLowerCase();

  return (
    <p className={`text-muted text-xs flex items-center gap-1 ${className}`}>
      <span className="opacity-80">{t("partOf")}</span>
      <Link
        href={`/profile/${handle}`}
        onClick={(e) => e.stopPropagation()}
        className="text-white hover:underline font-medium"
      >
        @{handle}
      </Link>
    </p>
  );
}
