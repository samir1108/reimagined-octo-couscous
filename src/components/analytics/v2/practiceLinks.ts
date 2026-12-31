import type { PracticeInsight } from "@/lib/practice/universe/analytics";

export function practiceInsightRoute(insight: PracticeInsight): string {
  const params = new URLSearchParams();
  if (insight.domainId) params.set("domain", insight.domainId);
  if (insight.practiceId) params.set("practice", insight.practiceId);
  const query = params.toString();
  return query ? `/app/practice?${query}` : "/app/practice";
}
