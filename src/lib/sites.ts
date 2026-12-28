import { existsSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Item } from './types.ts';

export type Site = CollectionEntry<'sites'>;

export async function getAllSites(): Promise<Site[]> {
  const entries = await getCollection('sites');
  return entries.sort((a, b) => a.data.name.localeCompare(b.data.name, 'nb'));
}

export const hasShot = (id: string): boolean =>
  existsSync(`${process.cwd()}/public/shots/${id}.webp`);

export function toItems(entries: Site[]): Item[] {
  const seen: Record<string, number> = {};
  return entries.map(({ id, data }) => {
    const nr = (seen[data.area] ??= 0);
    seen[data.area] = nr + 1;
    return {
      id,
      name: data.name,
      url: data.url,
      domain: data.domain,
      no: data.description,
      en: data.descriptionEn,
      tags: data.tags,
      area: data.area,
      login: data.loginRequired,
      shot: hasShot(id),
      ...(data.pricing && data.pricing !== 'free' ? { price: data.pricing } : {}),
      ...(data.added ? { added: data.added.toISOString().slice(0, 10) } : {}),
      nr,
    };
  });
}

export const spotlightSites = (entries: Site[]): Site[] =>
  entries
    .filter((e) => e.data.spotlight)
    .sort((a, b) => a.data.spotlight! - b.data.spotlight!);
