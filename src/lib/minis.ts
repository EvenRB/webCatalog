/**
 * Small moving or playable drawings for the spotlight, by site id. A find
 * without one is shown with its screenshot. Colours are tokens.
 */

const svg = (body: string, hidden = true): string =>
  `<svg viewBox="0 0 300 210"${hidden ? ' aria-hidden="true"' : ''}>${body}</svg>`;

const gear = (x: number, y: number, r: number, c: string, n: number, t: number, back = ''): string =>
  `<g transform="translate(${x} ${y})"><g class="spin ${back}" style="--t:${t}s;transform-origin:0 0" fill="${c}">` +
  Array.from({ length: n }, (_, i) => `<rect x="-7" y="${-r - 11}" width="14" height="22" rx="3" transform="rotate(${(i * 360) / n})"/>`).join('') +
  `<circle r="${r}"/><circle r="${r * 0.62}" fill="var(--c)"/><circle r="${r * 0.2}"/><circle cy="${-r * 0.42}" r="4"/></g></g>`;

const orbit = (r: number, s: number, c: string, t: number): string =>
  `<circle cx="150" cy="105" r="${r}" fill="none" stroke="var(--p-lilac)" stroke-width="1.5"/>` +
  `<g class="spin" style="--t:${t}s;transform-origin:150px 105px"><circle cx="${150 + r}" cy="105" r="${s}" fill="${c}"/></g>`;

/** A small random town with a river. */
export function town(): string {
  const R = Math.random;
  const k = 90 + R() * 50;
  const bank = (x: number): number => k + Math.sin(x / 48) * 22;
  let houses = '';
  for (let i = 0; i < 34; i++) {
    const x = 10 + R() * 260;
    const y = 8 + R() * 180;
    if (Math.abs(y + 9 - bank(x)) < 30) continue;
    const w = 16 + R() * 14;
    houses += `<g transform="translate(${x} ${y}) rotate(${R() * 50 - 25})"><rect width="${w}" height="16" fill="var(--p-brick)"/><rect width="${w}" height="8" fill="var(--p-hot)"/></g>`;
  }
  let river = '';
  for (let x = -10; x <= 310; x += 20) river += `${river ? 'L' : 'M'}${x} ${bank(x)}`;
  return `<clipPath id="town-clip"><rect width="300" height="210" rx="16"/></clipPath><g clip-path="url(#town-clip)"><rect width="300" height="210" fill="var(--p-field)"/>` +
    `<path d="${river}" fill="none" stroke="var(--p-sky)" stroke-width="28" stroke-linejoin="round"/><path d="M150 0V210" stroke="var(--p-white)" stroke-width="9"/>${houses}</g>`;
}

const NOTES = [523, 440, 392, 330, 262];
const TUNE = [2, 1, 0, 7, 5, 5, 4];

const pads = NOTES.flatMap((f, row) =>
  Array.from({ length: 8 }, (_, col) => {
    const on = TUNE[row] === col || (row * 3 + col * 5) % 7 === 0;
    return `<rect class="hit" role="button" tabindex="${row + col ? -1 : 0}" aria-pressed="${on}" aria-label="${row + 1}, ${col + 1}" data-f="${f}" x="${20 + col * 33}" y="${8 + row * 40}" width="28" height="34" rx="7"/>`;
  }),
).join('');

const layer = (y: number, c: string, dy: number): string =>
  `<g class="layer" style="--dy:${dy}px"><path d="M150 ${y - 34}l96 36-96 36-96-36z" fill="${c}"/>` +
  `<path d="M54 ${y + 2}l96 36v10l-96-36z" fill="${c}"/><path d="M54 ${y + 2}l96 36v10l-96-36z" fill="var(--p-shade)"/>` +
  `<path d="M246 ${y + 2}l-96 36v10l96-36z" fill="${c}"/><path d="M246 ${y + 2}l-96 36v10l96-36z" fill="var(--p-shade)"/>` +
  `<path d="M246 ${y + 2}l-96 36v10l96-36z" fill="var(--p-shade)"/><path d="M150 ${y - 14}l40 15-40 15-40-15z" fill="var(--p-white)" opacity=".35"/></g>`;

const globe =
  '<svg class="globe" viewBox="0 0 640 420" aria-hidden="true"><defs><clipPath id="globe-clip"><circle cx="300" cy="236" r="150"/></clipPath></defs>' +
  '<g class="waves" fill="none" stroke="var(--p-hot)" stroke-width="9" stroke-linecap="round"><path d="M438 112a42 42 0 0 1 40 42"/><path d="M444 72a84 84 0 0 1 76 82"/><path d="M450 32a126 126 0 0 1 112 122"/></g>' +
  '<circle cx="300" cy="236" r="150" fill="var(--p-sky)"/><g clip-path="url(#globe-clip)"><g class="land"><path d="M150 170c40-60 90-80 130-70 10 30-30 40-22 66 10 26 44 14 40 46-6 40-60 30-72 70-8 30 20 60 0 90-50-20-90-100-76-202zM350 110c40-8 100 30 110 80-20 16-50 4-66 24-14 20 20 40 6 66-16 26-50 12-60-20-8-30 20-50 12-80-6-24-20-50-2-70zM330 340c30-12 60-4 70 14-20 26-60 36-84 30-6-16 0-36 14-44z" fill="var(--p-pink)"/></g>' +
  '<path d="M300 86a150 150 0 0 1 0 300c70-40 100-90 100-150S370 126 300 86z" fill="var(--p-shade)"/></g><path d="M424 150l-34 48" stroke="var(--p-white)" stroke-width="8" stroke-linecap="round"/><circle cx="432" cy="140" r="17" fill="var(--p-hot)"/><circle cx="388" cy="202" r="9" fill="var(--p-white)"/>' +
  '<g fill="var(--p-white)"><circle cx="70" cy="70" r="3"/><circle cx="128" cy="330" r="3"/><circle cx="560" cy="300" r="4"/><circle cx="516" cy="372" r="3"/><circle cx="190" cy="38" r="3"/><circle cx="52" cy="220" r="4"/></g></svg>';

export interface Mini {
  svg: string;
  /** Colour class in global.css. */
  tone: string;
  hint?: { no: string; en: string };
}

export const MINIS: Record<string, Mini> = {
  radioguessr: { tone: 'tone-night', svg: globe },
  'what-makes-it-tick': {
    tone: 'tone-peach',
    svg: svg(gear(105, 112, 56, 'var(--p-blue)', 12, 12) + gear(206, 72, 30, 'var(--p-brick)', 8, 8, 'back') + gear(200, 160, 32, 'var(--p-ink)', 8, 8, 'back')),
  },
  composeyogi: {
    tone: 'tone-ice',
    svg: svg(`<g id="pads">${pads}</g><path class="playhead" d="M22 6v198" stroke="var(--p-ink)" stroke-width="3"/>`, false),
    hint: { no: 'Trykk på rutene og lag en tone', en: 'Press the squares to play a note' },
  },
  'solar-wanderer': {
    tone: 'tone-ink',
    svg: svg('<circle cx="150" cy="105" r="20" fill="var(--p-yellow)"/>' + orbit(38, 5, 'var(--p-peach)', 5) + orbit(60, 8, 'var(--p-sky)', 9) + orbit(82, 6, 'var(--p-hot)', 14) + orbit(100, 4, 'var(--p-pink)', 22)),
  },
  'pc-anatomy': {
    tone: 'tone-sun',
    svg: svg(`<g id="pc" class="hit" role="button" tabindex="0" aria-label="PC">${layer(152, 'var(--p-ink)', -26)}${layer(110, 'var(--p-blue)', 0)}${layer(68, 'var(--p-brick)', 26)}</g>`, false),
    hint: { no: 'Trykk for å sette sammen og ta fra hverandre', en: 'Press to assemble and take apart' },
  },
  'magna-urbis': {
    tone: 'tone-forest',
    svg: svg(`<g id="town" class="hit" role="button" tabindex="0" aria-label="Ny by">${town()}</g>`, false),
    hint: { no: 'Trykk på kartet for en ny by', en: 'Press the map for a new town' },
  },
};

/** Tones for finds without a drawing of their own. */
export const TONES = ['tone-night', 'tone-peach', 'tone-ice', 'tone-sun', 'tone-forest'];
