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
