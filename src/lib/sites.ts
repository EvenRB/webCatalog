import { getCollection } from 'astro:content';

export async function getAllSites() {
  const entries = await getCollection('sites');
  return entries.sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export type SiteEntry = Awaited<ReturnType<typeof getAllSites>>[number];
export type SiteData = SiteEntry['data'];

export function getCategories(entries: SiteEntry[]): string[] {
  return [...new Set(entries.map(e => e.data.category))].sort();
}
