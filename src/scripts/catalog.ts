import { AREAS, areaName, isArea, type AreaSlug, type Lang } from '../lib/areas.ts';
import { card, esc } from '../lib/card.ts';
import { isNew, readState, search, writeState, type State } from '../lib/search.ts';
import type { Item } from '../lib/types.ts';

const el = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

const PAGE = 24;
const SHELF = 9;

const items = JSON.parse(el('data').textContent ?? '[]') as Item[];
const q = el<HTMLInputElement>('q');
const open = el<HTMLInputElement>('open');
const fresh = el<HTMLInputElement>('fresh');

let state = readState(location.search);
let max = PAGE;

const TEXT = {
  no: { explore: 'Utforsk fagene', all: 'Alle', hits: 'Treff på', link: 'lenke', links: 'lenker', seeAll: 'Se alle', more: 'til i', try: 'Hva med denne?' },
  en: { explore: 'Explore the subjects', all: 'All', hits: 'Results for', link: 'link', links: 'links', seeAll: 'See all', more: 'more in', try: 'How about this one?' },
} as const;

const lang = (): Lang => (document.documentElement.dataset['lang'] === 'en' ? 'en' : 'no');

const allowed = (): Item[] =>
  items.filter((i) => (!state.open || !i.login) && (!state.fresh || isNew(i)));

function shelf(area: AreaSlug, found: Item[], l: Lang): string {
  const t = TEXT[l];
  const name = areaName(area, l);
  const rest = found.length - SHELF;
  return `<section class="shelf"><header><h3>${name}</h3><button class="pill" type="button" data-area="${area}" aria-label="${t.seeAll} ${found.length}, ${name}">${t.seeAll} ${found.length}</button></header>` +
    `<div class="rail">${found.slice(0, SHELF).map((i) => card(i, { lang: l, heading: 'h4' })).join('')}` +
    `${rest > 0 ? `<button class="more a-${area}" type="button" data-area="${area}">${rest} ${t.more} ${name}</button>` : ''}</div></section>`;
}

function draw(): void {
  const l = lang();
  const t = TEXT[l];
  const query = state.q.trim();
  const base = search(allowed(), query);
  const found = state.area ? base.filter((i) => i.area === state.area) : base;
  const shelves = !state.area && !query && !state.fresh;

  el('spotlight').hidden = !!query;
  el('title').textContent = query ? `${t.hits} «${query}»` : state.area ? areaName(state.area, l) : t.explore;
  document.title = query || state.area ? `${el('title').textContent} – Faglenker` : 'Faglenker';

  const areas = el('areas');
  const scroll = areas.scrollLeft;
  const chip = (slug: AreaSlug | '', name: string, n: number): string =>
    `<button class="pill${slug ? ` a-${slug}` : ''}" type="button" data-area="${slug}" aria-pressed="${slug === (state.area ?? '')}">${slug ? '<i></i>' : ''}${name} <span>${n}</span></button>`;
  areas.innerHTML = chip('', t.all, base.length) +
    AREAS.map((a) => chip(a.slug, a[l], base.filter((i) => i.area === a.slug).length)).join('');
  areas.scrollLeft = scroll;

  el('count').textContent = `${found.length} ${found.length === 1 ? t.link : t.links}`;
  el('empty').hidden = found.length > 0;
  el('more').hidden = shelves || found.length <= max;
  el('shelves').hidden = !shelves;
  el('list').hidden = shelves;
  if (shelves) {
    el('shelves').innerHTML = AREAS.map((a) => ({ a, f: found.filter((i) => i.area === a.slug) }))
      .filter((x) => x.f.length)
      .map((x) => shelf(x.a.slug, x.f, l))
      .join('');
  } else {
    el('list').innerHTML = found.slice(0, max).map((i) => card(i, { lang: l, heading: 'h3', badge: !state.fresh })).join('');
  }
}

/** Changes the view. `push` adds a step for the back button. */
function set(change: Partial<State>, push: boolean): void {
  state = { ...state, ...change };
  max = PAGE;
  const url = location.pathname + writeState(state);
  if (url !== location.pathname + location.search) {
    if (push) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }
  el('pick').hidden = true;
  draw();
}

function fillControls(): void {
  if (q.value.trim() !== state.q) q.value = state.q;
  open.checked = state.open;
  fresh.checked = state.fresh;
}

const areaOf = (e: Event): AreaSlug | null | undefined => {
  const b = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-area]') : null;
  if (!b) return undefined;
  const a = b.dataset['area'] ?? '';
  return isArea(a) ? a : null;
};

el('areas').addEventListener('click', (e) => {
  const area = areaOf(e);
  if (area === undefined) return;
  set({ area }, true);
  el('areas').querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
});
el('shelves').addEventListener('click', (e) => {
  const area = areaOf(e);
  if (!area) return;
  set({ area }, true);
  el('title').focus({ preventScroll: true });
  el('katalog').scrollIntoView();
});
// A card reached with the keyboard is moved fully into view.
el('shelves').addEventListener('focusin', (e) => {
  const c = (e.target as Element).closest('.card');
  if (c?.matches(':focus-visible')) c.scrollIntoView({ block: 'nearest', inline: 'center' });
});

// A search always covers the whole catalogue. The first letter adds a step
// for the back button, the rest replace it.
q.addEventListener('input', () => set({ q: q.value, area: null }, !state.q.trim()));
q.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') el('katalog').scrollIntoView();
});
open.addEventListener('change', () => set({ open: open.checked }, false));
fresh.addEventListener('change', () => set({ fresh: fresh.checked }, false));
el('more').addEventListener('click', () => {
  const at = max;
  max += PAGE * 2;
  draw();
  (el('list').children[at] as HTMLElement | undefined)?.focus();
});
el('reset').addEventListener('click', () => {
  set({ q: '', area: null, open: false, fresh: false }, true);
  fillControls();
  q.focus();
});

el('surprise').addEventListener('click', () => {
  const pool = search(allowed(), state.q).filter((i) => !state.area || i.area === state.area);
  const item = pool[Math.floor(Math.random() * pool.length)];
  if (!item) return;
  const l = lang();
  el('pick').innerHTML = `<h3>${esc(TEXT[l].try)}</h3>${card(item, { lang: l, heading: 'h4' })}`;
  el('pick').hidden = false;
});

addEventListener('popstate', () => {
  state = readState(location.search);
  max = PAGE;
  fillControls();
  draw();
});
document.addEventListener('langchange', () => {
  el('pick').hidden = true;
  draw();
});

// A stored screenshot that fails to load leaves the subject colour behind.
document.addEventListener('error', (e) => {
  if (e.target instanceof HTMLImageElement) e.target.remove();
}, true);

el('ui').hidden = false;
fillControls();
draw();
if (state.area || state.q) el('katalog').scrollIntoView();
