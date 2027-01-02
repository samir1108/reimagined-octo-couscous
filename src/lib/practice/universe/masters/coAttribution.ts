import type { PracticeSpec } from "../types";
import type { PracticeTaxonomyDomain } from "../taxonomy";

const MAX_CO_MASTERS = 2;
const CO_ATTRIBUTION_EVERY = 3;

export function attachCoMasters(
  specs: PracticeSpec[],
  masters: readonly PracticeTaxonomyDomain[],
): PracticeSpec[] {
  const byKeyword = new Map<string, string[]>();
  for (const master of masters) {
    for (const keyword of master.keywords) {
      const key = keyword.toLowerCase();
      const bucket = byKeyword.get(key);
      if (bucket) {
        if (!bucket.includes(master.id)) bucket.push(master.id);
      } else {
        byKeyword.set(key, [master.id]);
      }
    }
  }

  return specs.map((spec, index) => {
    const primary = spec.domainId;
    const base = spec.masterIds && spec.masterIds.length > 0 ? spec.masterIds : [primary];
    if (index % CO_ATTRIBUTION_EVERY !== 0) return spec;

    const master = masters.find((item) => item.id === primary);
    const candidates: string[] = [];
    for (const keyword of master?.keywords ?? []) {
      for (const otherId of byKeyword.get(keyword.toLowerCase()) ?? []) {
        if (otherId === primary) continue;
        if (base.includes(otherId) || candidates.includes(otherId)) continue;
        candidates.push(otherId);
        if (candidates.length >= MAX_CO_MASTERS) break;
      }
      if (candidates.length >= MAX_CO_MASTERS) break;
    }

    if (candidates.length === 0) return spec;
    return { ...spec, masterIds: [...base, ...candidates] };
  });
}
