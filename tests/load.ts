import { existsSync, readFileSync, readdirSync } from 'node:fs';
import type { Item } from '../src/lib/types.ts';

const dir = new URL('../src/content/sites/', import.meta.url);

export type Raw = Record<string, unknown> & { id: string };

/** Every frontmatter value is valid JSON or a bare word, so no YAML parser is needed. */
export const raw: Raw[] = readdirSync(dir).map((file) => {
  const out: Raw = { id: file.replace(/\.md$/, '') };
  for (const line of readFileSync(new URL(file, dir), 'utf8').split('\n')) {
    const m = /^(\w+): (.*)$/.exec(line);
    if (!m) continue;
    try {
      out[m[1]!] = JSON.parse(m[2]!);
    } catch {
      out[m[1]!] = m[2];
    }
  }
  return out;
});

export const items: Item[] = raw.map((r) => ({
  id: r.id,
  name: r['name'] as string,
  url: r['url'] as string,
  domain: r['domain'] as string,
  no: r['description'] as string,
  en: r['descriptionEn'] as string,
  tags: r['tags'] as string[],
  area: r['area'] as Item['area'],
  login: r['loginRequired'] as boolean,
  shot: existsSync(new URL(`../public/shots/${r.id}.webp`, import.meta.url)),
  ...(r['added'] ? { added: r['added'] as string } : {}),
  nr: 0,
}));
