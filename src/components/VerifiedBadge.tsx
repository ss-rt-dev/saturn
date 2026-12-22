"use client";

import { BadgeCheck } from "lucide-react";

const DEFAULT_COLOR = "#e8a317";

export default function VerifiedBadge({
  verified,
  premium,
  color,
  size = 18,
  className = "",
}: {
  verified?: boolean;
  premium?: boolean;
  color?: string | null;
  size?: number;
  className?: string;
}) {
  if (!verified && !premium) return null;

  const fill = verified
    ? color && /^#[0-9a-fA-F]{3,8}$/.test(color)
      ? color
      : DEFAULT_COLOR
    : "#fbbf24"; // premium-only amber

  return (
    <BadgeCheck
      className={`shrink-0 ${className}`}
      style={{ width: size, height: size, color: fill, fill }}
      strokeWidth={1.5}
      stroke="#0a0a0a"
    />
  );
}
