import { demos, type Demo } from '../data/demos';

export type { Demo };

export const sortedDemos: Demo[] = [...demos].sort((a, b) => b.date.localeCompare(a.date));

export function findDemo(slug: string | null): Demo | undefined {
  return slug ? sortedDemos.find((d) => d.slug === slug) : undefined;
}

export function demoEntryUrl(demo: Demo): string {
  return `demos/${demo.slug}/index.html`;
}

export function detailUrl(demo: Demo): string {
  return `demo.html?id=${encodeURIComponent(demo.slug)}`;
}

export function allTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const demo of sortedDemos) {
    for (const tag of demo.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count);
}
