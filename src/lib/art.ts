import type { AreaSlug } from './areas.ts';
import type { Item } from './types.ts';

/**
 * Drawn cards, used when a site has no stored screenshot. The same site
 * always gets the same drawing, since the numbers come from its id.
 * Colours are palette tokens from global.css.
 */

const INK = 'var(--p-ink)';
const BLUE = 'var(--p-blue)';
const HOT = 'var(--p-hot)';
const WHITE = 'var(--p-white)';
const PINK = 'var(--p-pink)';
const YELLOW = 'var(--p-yellow)';
const SKY = 'var(--p-sky)';
const LILAC = 'var(--p-lilac)';
const MINT = 'var(--p-mint)';
const SHADE = 'var(--p-shade)';

type Rnd = () => number;

function seeded(text: string): Rnd {
  let h = 7;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) | 0;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  };
}

const times = (n: number, f: (i: number) => string): string =>
  Array.from({ length: n }, (_, i) => f(i)).join('');
const pick = (r: Rnd, a: string[]): string => a[Math.floor(r() * a.length)]!;
const line = (d: string, c: string, w: number): string =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle = (x: number, y: number, r: number, c: string): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const box = (x: number, y: number, w: number, h: number, c: string, q = 4): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`;

const DRAW: Record<AreaSlug, (r: Rnd, v: number, item: Item) => string> = {
  matematikk(r) {
    const a = 22 + r() * 34;
    const f = 0.02 + r() * 0.035;
    const o = r() * 6;
    const wave = (k: number, s: number): string =>
      times(51, (i) => `${i ? 'L' : 'M'}${i * 6} ${(100 + Math.sin(i * 6 * f + o + s) * a * k).toFixed(1)} `);
    return line('M40 0V200M0 100H300', INK, 2.5) + line(wave(1, 0), BLUE, 9) + line(wave(0.7, 2), HOT, 9) + circle(40 + r() * 200, 100, 9, INK);
  },
  naturfag(r) {
    const n = 5 + Math.floor(r() * 3);
    const pts = Array.from({ length: n }, (_, i) => [50 + (i * 200) / (n - 1), 100 + (i % 2 ? -1 : 1) * (20 + r() * 36)] as const);
    return line('M' + pts.map((p) => p.join(' ')).join('L'), INK, 8) + pts.map(([x, y], i) => circle(x, y, 14 + r() * 15, [BLUE, HOT, WHITE][i % 3]!)).join('');
  },
  verdensrommet(r) {
    const x = 80 + r() * 140;
    const y = 80 + r() * 40;
    const R = 36 + r() * 24;
    const moon = r() > 0.4
      ? `<ellipse cx="${x}" cy="${y}" rx="${R * 1.75}" ry="${R * 0.36}" fill="none" stroke="${WHITE}" stroke-width="6" transform="rotate(${-30 + r() * 50} ${x} ${y})"/>`
      : circle(x + R * 1.6 > 280 ? x - R * 1.6 : x + R * 1.6, y - R * 0.7, 11, PINK);
    return times(16, () => circle(r() * 300, r() * 200, 1 + r() * 2.4, WHITE)) + circle(x, y, R, pick(r, [HOT, SKY, PINK, YELLOW])) +
      `<path d="M${x} ${y - R}a${R} ${R} 0 0 1 0 ${2 * R}a${R * 1.5} ${R * 1.5} 0 0 0 0 ${-2 * R}" fill="${SHADE}"/>` + moon;
  },
  kropp(r) {
    const x = 70 + r() * 50;
    const h = 40 + r() * 34;
    return circle(210, 72, 44 + r() * 20, WHITE) + line(`M0 116H${x}l16 ${-h}l24 ${h * 1.7}l22 ${-h * 1.3}l14 ${h * 0.6}H300`, pick(r, [HOT, BLUE]), 11);
  },
  kart(r, v) {
    const x = 90 + r() * 120;
    const y = 70 + r() * 60;
    const k = 0.7 + r() * 0.5;
    const hills = times(5, (i) =>
      `<ellipse cx="${x}" cy="${y}" rx="${(170 - i * 32) * 1.1}" ry="${(130 - i * 25) * k}" fill="var(--p-hill${v}-${i})" transform="rotate(${i * 9 + r() * 8} ${x} ${y})"/>`);
    return hills + line(`M-5 ${150 + r() * 30}C80 ${110 + r() * 60} 180 ${190 - r() * 40} 305 ${120 + r() * 50}`, v === 2 ? WHITE : SKY, 13) +
      `<path d="M${x} ${y + 4}c-28-34-22-56 0-56s28 22 0 56z" fill="${HOT}"/>` + circle(x, y - 32, 8, WHITE);
  },
  historie(r) {
    const n = 3 + Math.floor(r() * 3);
    const w = 200 / n;
    return box(36, 162, 228, 16, INK) +
      times(n, (i) => box(50 + i * w + w * 0.18, 74, w * 0.64, 88, [BLUE, HOT, WHITE][(i + n) % 3]!, 3) + box(50 + i * w + w * 0.08, 66, w * 0.84, 13, INK, 3)) +
      (r() > 0.5 ? `<path d="M36 62L150 20L264 62z" fill="${BLUE}"/>` : box(36, 46, 228, 18, HOT));
  },
  sprak(r, _v, item) {
    const letters = item.name.replace(/[^\p{L}]/gu, '') || 'Aa';
    const t = (x: number, y: number, s: number, c: string, ch: string): string =>
      `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${c}">${ch}</text>`;
    return t(95 + r() * 50, 162, 170, WHITE, letters[0]!.toUpperCase()) + t(220, 100 + r() * 70, 100, pick(r, [HOT, YELLOW, PINK, SKY]), (letters[1] ?? 'a').toLowerCase());
  },
  koding(r) {
    return times(6, (i) => {
      const x = 36 + [0, 1, 2, 2, 1, 0][i]! * 24;
      const a = 28 + r() * 52;
      return box(x, 28 + i * 26, a, 13, pick(r, [HOT, SKY, PINK, YELLOW]), 7) + box(x + a + 9, 28 + i * 26, 30 + r() * 70, 13, LILAC, 7);
    });
  },
  design(r) {
    return circle(70 + r() * 60, 70 + r() * 50, 44 + r() * 18, YELLOW) +
      `<rect x="${120 + r() * 40}" y="${50 + r() * 30}" width="92" height="92" fill="${BLUE}" transform="rotate(${r() * 50} 190 100)"/>` +
      `<path d="M${60 + r() * 60} 180l56-96 56 96z" fill="${pick(r, [PINK, WHITE])}"/>` +
      line(`M20 ${40 + r() * 30}C110 ${-10 + r() * 60} 190 ${200 - r() * 50} 284 ${130 + r() * 40}`, INK, 8);
  },
  musikk(r) {
    return times(9, (i) => {
      const h = 30 + r() * 125;
      return box(34 + i * 26.5, 100 - h / 2, 17, h, pick(r, [BLUE, HOT, INK]), 9);
    });
  },
  teknikk(r) {
    const x = 110 + r() * 50;
    const y = 62 + r() * 20;
    return times(4, (i) => line(`M${x + 14 + i * 18} ${y}V${26 - i * 4}H${i < 2 ? 10 : 290}M${x + 14 + i * 18} ${y + 76}V${y + 92 + i * 6}H${i % 2 ? 290 : 10}`, [MINT, YELLOW][i % 2]!, 5)) +
      box(x, y, 82, 76, WHITE, 10) + box(x + 18, y + 18, 46, 40, HOT, 6);
  },
  spill(r) {
    const cube = (x: number, y: number, c: string): string => {
      const top = `<path d="M${x} ${y}l34 17-34 17-34-17z" fill="${c}"/>`;
      const left = (f: string): string => `<path d="M${x - 34} ${y + 17}l34 17v34l-34-17z" fill="${f}"/>`;
      const right = (f: string): string => `<path d="M${x + 34} ${y + 17}l-34 17v34l34-17z" fill="${f}"/>`;
      return top + left(c) + left(SHADE) + right(c) + right(SHADE) + right(SHADE);
    };
    return ([[150, 62], [116, 79], [184, 79], [150, 96]] as const)
      .map(([x, y]) => times(1 + Math.floor(r() * 2.4), (i) => cube(x, y + 18 - i * 34, pick(r, [HOT, BLUE, YELLOW, PINK]))))
      .join('');
  },
  kurs(r) {
    const c = pick(r, [HOT, BLUE]);
    return box(48, 34, 204, 132, INK, 16) + box(60, 46, 180, 108, c, 8) + `<path d="M132 74l46 26-46 26z" fill="${WHITE}"/>` + box(60, 174, 204, 8, SHADE) + box(60, 174, 30 + r() * 130, 8, c);
  },
};

export function drawing(item: Item): string {
  const v = item.nr % 3;
  return `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="bg${v}">${DRAW[item.area](seeded(item.id), v, item)}</svg>`;
}
