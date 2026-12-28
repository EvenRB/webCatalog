import type { AreaSlug } from './areas.ts';

/** One link as the browser sees it. */
export interface Item {
  id: string;
  name: string;
  url: string;
  domain: string;
  no: string;
  en: string;
  tags: string[];
  area: AreaSlug;
  login: boolean;
  /** Has a stored screenshot in public/shots. */
  shot: boolean;
  /** Set only when the site is known to cost something. */
  price?: 'freemium' | 'paid';
  /** ISO date, for example 2026-12-28. */
  added?: string;
  /** Order within the area. Picks the colour of a drawn card. */
  nr: number;
}
