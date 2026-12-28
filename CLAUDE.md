# webCatalog

Curated URL portal for school and personal use. Fully static Astro output — no CMS, no login, no admin panel.

## Stack
- **Astro 6** (static output)
- **TypeScript** (strict)
- **Tailwind CSS v4** via `@tailwindcss/vite` — imported with `@import "tailwindcss"` in global.css
- **Deploy:** Vercel + GitHub

## Dev Commands
```
npm run dev      # start dev server (localhost:4321)
npm run build    # production build
npm run preview  # preview production build
npm run check    # TypeScript + Astro type check
npm test         # content and search tests
npm run test:browser  # after a build, needs Playwright (not a dependency)
```

## Project Structure
```
src/
  content.config.ts     # Astro 6 content schema (NOT src/content/config.ts)
  content/sites/*.md    # one .md file per site entry (frontmatter only)
  lib/areas.ts          # the 13 subjects, in Norwegian and English
  lib/search.ts         # search, synonyms and the shareable address
  lib/card.ts           # one card as HTML
  lib/art.ts            # drawing per subject, when there is no screenshot
  lib/minis.ts          # moving drawings for the spotlight
  components/           # Layout, Spotlight, Catalog
  scripts/              # browser code for Spotlight and Catalog
  styles/global.css     # all tokens, colour modes and styles
  pages/index.astro     # main page
public/shots/<id>.webp  # stored screenshot, 560 x 350, <id> is the .md file name
tests/                  # content, search and browser checks
```

## Content Schema (src/content.config.ts)
Each site entry is a `.md` file with only frontmatter. Quote all text values with double quotes.
```yaml
name: "Site Name"
url: "https://example.com"
domain: "example.com"
description: "Én setning på norsk."
descriptionEn: "One sentence in English."
credit: "Creator"
area: naturfag                # a slug from src/lib/areas.ts
tags: ["tag1", "tag2"]        # min 2, max 6, lowercase
education: true
private: false
loginRequired: false
pricing: freemium             # optional: free | freemium | paid. Leave out if not checked
added: 2026-12-28             # optional: shows "Ny" for 60 days
spotlight: 1                  # optional: place in the spotlight, count from 1
```

## Adding a find
1. Open the site and check that it works in the browser, without payment, and does something the other links do not.
2. Create the `.md` file with `added` set to today.
3. Save a screenshot as `public/shots/<id>.webp`. Without one, the card gets a drawing.
4. For the spotlight, set `spotlight` and renumber the others. A moving drawing in `lib/minis.ts` is optional.
5. Run `npm test` and `npm run build`.

## Publishing
faglenker.vercel.app is always the final version. A merge to `master` does not publish by itself.

## Astro 6 Notes
- Content config lives at `src/content.config.ts` — not `src/content/config.ts`
- Uses glob loader: `import { glob } from 'astro/loaders'`

## Design Rules
- No `box-shadow`
- No hardcoded hex in components or scripts — use the tokens in `global.css`
- Color modes via `data-mode`, language via `data-lang`, both on `<html>`
- No requests to other hosts while browsing: fonts and screenshots are stored in the repository
- Text at least 14 px, contrast at least 4.5, touch targets at least 44 px
- Motion stops for people who have asked for less motion
