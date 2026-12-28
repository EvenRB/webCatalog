import { areaName, isArea, type AreaSlug } from './areas.ts';
import type { Item } from './types.ts';

export interface State {
  q: string;
  area: AreaSlug | null;
  /** Only sites without login. */
  open: boolean;
  /** Only new finds. */
  fresh: boolean;
}

const NEW_DAYS = 60;

/** Whole phrases that mean the same as a word used in the catalogue. */
const SYNONYMS: Record<string, string> = {
  'kunstig intelligens': 'ki',
  'artificial intelligence': 'ki',
  ai: 'ki',
  maskinlæring: 'ki',
  matte: 'matematikk',
  maths: 'matematikk',
  math: 'matematikk',
  programmering: 'koding',
  coding: 'koding',
  rommet: 'verdensrommet',
  space: 'verdensrommet',
};

/** Norwegian word stem to the English one, since some tags are in English. */
const TRANSLATED: Record<string, string> = {
  kart: 'map',
  interaktiv: 'interact',
  spill: 'game',
  fysikk: 'physics',
  kjemi: 'chemistry',
  biologi: 'biology',
  musikk: 'music',
  språk: 'language',
  historie: 'history',
  tegn: 'draw',
  simulering: 'simulation',
  verktøy: 'tool',
  matematikk: 'math',
  kropp: 'body',
};

const words = (s: string): string[] =>
  s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

const stem = (w: string): string =>
  w.length > 5 ? w.replace(/(ene|er|en|et|e|t)$/, '') : w;

export function isNew(item: Item, now = Date.now()): boolean {
  if (!item.added) return false;
  const age = now - Date.parse(item.added);
  return age < NEW_DAYS * 86_400_000;
}

function score(item: Item, terms: string[]): number {
  const fields: [string[], number][] = [
    [words(item.name), 5],
    [words(`${item.tags.join(' ')} ${areaName(item.area, 'no')} ${areaName(item.area, 'en')}`), 3],
    [words(`${item.no} ${item.en} ${item.domain}`), 1],
  ];
  let sum = 0;
  for (const term of terms) {
    const s = stem(term);
    const variants = [s, TRANSLATED[s] ?? TRANSLATED[term]].filter((v): v is string => !!v);
    let best = 0;
    for (const [list, weight] of fields) {
      const hit = list.some((w) =>
        term.length < 3 ? w === term : variants.some((v) => w.startsWith(v)),
      );
      if (hit) best = Math.max(best, weight);
    }
    if (!best) return 0;
    sum += best;
  }
  return sum;
}

/** Best match first. An empty query returns new finds first, then by name. */
export function search(items: Item[], query: string): Item[] {
  const q = query.toLowerCase().trim().replace(/\s+/g, ' ');
  const terms = words(SYNONYMS[q] ?? q);
  const byName = (a: Item, b: Item): number =>
    Number(isNew(b)) - Number(isNew(a)) || a.name.localeCompare(b.name, 'nb');
  if (!terms.length) return q ? [] : [...items].sort(byName);
  return items
    .map((item) => ({ item, s: score(item, terms) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || byName(a.item, b.item))
    .map((x) => x.item);
}

export function readState(params: string): State {
  const p = new URLSearchParams(params);
  const area = p.get('fag');
  return {
    q: (p.get('q') ?? '').slice(0, 100),
    area: isArea(area) ? area : null,
    open: p.get('fri') === '1',
    fresh: p.get('nye') === '1',
  };
}

export function writeState(s: State): string {
  const p = new URLSearchParams();
  if (s.q.trim()) p.set('q', s.q.trim());
  if (s.area) p.set('fag', s.area);
  if (s.open) p.set('fri', '1');
  if (s.fresh) p.set('nye', '1');
  const out = p.toString();
  return out ? `?${out}` : '';
}
