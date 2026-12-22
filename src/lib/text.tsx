"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/** Extract unique hashtags (lowercase, no #) from text */
export function extractHashtags(text: string): string[] {
  const re = /#([\p{L}\p{N}_]{1,100})/gu;
  const set = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    set.add(m[1].toLowerCase());
  }
  return Array.from(set);
}

/** Extract unique @usernames (lowercase, no @) from text */
export function extractMentions(text: string): string[] {
  const re = /@([a-zA-Z0-9_]{1,30})/g;
  const set = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    set.add(m[1].toLowerCase());
  }
  return Array.from(set);
}

/**
 * Render post/comment text with clickable @mentions and #hashtags.
 */
export function RichText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  if (!text) return null;

  const parts: ReactNode[] = [];
  // Match @user or #tag (letters, numbers, underscore; unicode letters for hashtags)
  const re = /(@[a-zA-Z0-9_]{1,30})|(#[\p{L}\p{N}_]{1,100})/gu;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(text.slice(last, match.index));
    }
    const token = match[0];
    if (token.startsWith("@")) {
      const username = token.slice(1);
      parts.push(
        <Link
          key={key++}
          href={`/profile/${username.toLowerCase()}`}
          onClick={(e) => e.stopPropagation()}
          className="text-primary hover:underline"
        >
          {token}
        </Link>
      );
    } else {
      const tag = token.slice(1);
      parts.push(
        <Link
          key={key++}
          href={`/hashtag/${encodeURIComponent(tag.toLowerCase())}`}
          onClick={(e) => e.stopPropagation()}
          className="text-primary hover:underline"
        >
          {token}
        </Link>
      );
    }
    last = match.index + token.length;
  }

  if (last < text.length) {
    parts.push(text.slice(last));
  }

  return (
    <span className={`whitespace-pre-wrap break-words ${className}`}>
      {parts}
    </span>
  );
}
