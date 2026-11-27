/** Fuzzy match: every query character appears in order; earlier/denser hits rank higher. */
export function fuzzyScore(text: string, query: string): number {
  const t = text.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return 1;
  if (t.includes(q)) return 100 - t.indexOf(q);
  let pos = 0;
  let score = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, pos);
    if (found < 0) return 0;
    score += found === pos ? 3 : 1;
    pos = found + 1;
  }
  return score;
}
