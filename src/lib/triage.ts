const PRIORITY_RANK: Record<string, number> = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

export type RuleLike = {
  keyword: string;
  label: string;
  priority: string;
  active: boolean;
};

export type TriageMatch = {
  label: string;
  priority: string;
  keyword: string | null;
};

export function matchRules(subject: string, body: string, rules: RuleLike[]): TriageMatch {
  const haystack = `${subject}\n${body}`.toLowerCase();
  const matches = rules.filter((rule) => {
    const keyword = rule.keyword.trim().toLowerCase();
    return rule.active && keyword.length > 0 && haystack.includes(keyword);
  });

  if (matches.length === 0) {
    return { label: "personal", priority: "normal", keyword: null };
  }

  matches.sort((a, b) => {
    const byRank = (PRIORITY_RANK[b.priority] ?? 0) - (PRIORITY_RANK[a.priority] ?? 0);
    if (byRank !== 0) return byRank;
    return b.keyword.length - a.keyword.length;
  });

  const best = matches[0];
  return { label: best.label, priority: best.priority, keyword: best.keyword };
}
