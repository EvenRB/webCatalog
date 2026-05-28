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
```

## Project Structure
```
src/
  content.config.ts     # Astro 6 content schema (NOT src/content/config.ts)
  content/sites/*.md    # one .md file per site entry (frontmatter only)
  components/           # Astro components
  lib/sites.ts          # getCollection wrapper + helpers
  styles/global.css     # all tokens, color modes, pills, moods
  pages/index.astro     # main page
```

## Content Schema (src/content.config.ts)
Each site entry is a `.md` file with only frontmatter:
```yaml
name: "Site Name"
url: "https://example.com"
domain: "example.com"
description: "One sentence."
credit: "Creator"
category: "Category"
tags: ["tag1", "tag2"]       # min 2, max 6, lowercase
education: true
private: false
loginRequired: false
pricing: "free"               # "free" | "freemium" | "paid" — defaults to "free"
previewMood: "science"        # see valid values below
```

**Valid previewMood values:** `3d` · `map` · `science` · `medical` · `code` · `design` · `ai` · `data` · `writing` · `video` · `research` · `utility` · `image` · `default`

**Pricing values:** `free` (no badge) → subtle green FREE pill · `freemium` → amber FREE+ pill · `paid` → red PAID pill

## Astro 6 Notes
- Content config lives at `src/content.config.ts` — not `src/content/config.ts`
- Uses glob loader: `import { glob } from 'astro/loaders'`

## Design Rules
- No `box-shadow` — except glassmorphism surfaces (`.glass-search`, `.collection-card`, `.col-cta`) where it creates the floating-glass illusion
- No hardcoded hex in components — use CSS custom properties / Tailwind theme tokens
- Color modes via `data-mode` attribute
