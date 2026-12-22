"use client";

import Link from "next/link";

/**
 * X-style affiliation under / next to the name:
 * "Dieser Account ist Teil von @saturn"
 */
export default function AffiliationLabel({
  affiliation,
  className = "",
}: {
  affiliation?: string | null;
  className?: string;
}) {
  if (!affiliation?.trim()) return null;

  const raw = affiliation.trim().replace(/^@/, "");
  const handle = raw.toLowerCase();

  return (
    <p className={`text-muted text-xs flex items-center gap-1 ${className}`}>
      <span className="opacity-80">Teil von</span>
      <Link
        href={`/profile/${handle}`}
        onClick={(e) => e.stopPropagation()}
        className="text-primary hover:underline font-medium"
      >
        @{handle}
      </Link>
    </p>
  );
}
