import type { Lang } from './areas.ts';
import { drawing } from './art.ts';
import { isNew } from './search.ts';
import type { Item } from './types.ts';

export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const TEXT = {
  no: { fresh: 'Ny', login: 'krever innlogging', freemium: 'delvis gratis', paid: 'koster penger' },
  en: { fresh: 'New', login: 'needs an account', freemium: 'partly free', paid: 'costs money' },
} as const;

export interface CardOptions {
  lang: Lang;
  heading: 'h3' | 'h4';
  /** Off in a list where everything is new. */
  badge?: boolean;
}

export function card(item: Item, { lang, heading, badge = true }: CardOptions): string {
  const t = TEXT[lang];
  const notes = [item.domain, item.login ? t.login : '', item.price ? t[item.price] : ''].filter(Boolean);
  const picture = item.shot
    ? `<img src="/shots/${encodeURIComponent(item.id)}.webp" alt="" width="560" height="350" loading="lazy" decoding="async" draggable="false">`
    : drawing(item);
  return `<a class="card a-${item.area}" href="${esc(item.url)}" target="_blank" rel="noopener">` +
    `<span class="art">${picture}${badge && isNew(item) ? `<span class="fresh">${t.fresh}</span>` : ''}</span>` +
    `<${heading}>${esc(item.name)}</${heading}><p>${esc(item[lang])}</p><small>${esc(notes.join(' · '))}</small></a>`;
}
