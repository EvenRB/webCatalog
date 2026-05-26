# UI Redesign (B+C Professional Gallery) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the sidebar layout with a sticky header + horizontal category bar + 3-column gallery grid, add Microlink live screenshot previews, switch fonts to Inter + DM Mono, and apply the B+C professional color palette.

**Architecture:** All filtering and search is client-side JS on `data-*` attributes already on card elements. The Microlink preview is a lazy-loaded `<img>` that fades in over the SVG mood-art placeholder — no API key required (free tier). Tailwind v4 handles layout/spacing utilities; CSS custom properties handle design tokens and dark mode.

**Tech Stack:** Astro 6, Tailwind CSS v4 (`@tailwindcss/vite`), TypeScript strict, Microlink screenshot API (free, no key), Google Fonts (Inter + DM Mono)

---

## Task 1: Update Design Tokens in global.css

**Files:**
- Modify: `src/styles/global.css`

- [ ] **Step 1: Replace the `:root` token block**

Replace everything from `:root {` through the closing `}` of the root block (keep all the `[data-mode="dark"]` block and any component styles below it) with:

```css
@import "tailwindcss";

/* ============================================================
   DESIGN TOKENS
   ============================================================ */

:root {
  --bg:        #FAFAF9;
  --bg-card:   #FFFFFF;
  --fg:        #0F0F0E;
  --fg-muted:  #6B6966;
  --fg-subtle: #A09D99;
  --accent:    #2563EB;
  --accent-fg: #FFFFFF;
  --line:      #E8E6E1;
  --line-mid:  #D1CEC9;
  --pill-bg:   #F0EEE9;
  --pill-fg:   #3D3A35;

  --font-display: 'Inter', system-ui, sans-serif;
  --font-mono:    'DM Mono', monospace;
  --font-body:    'Inter', system-ui, sans-serif;

  --header-h:    56px;
  --catbar-h:    44px;
  --card-radius: 8px;
  --pill-radius: 4px;
}

[data-mode="dark"] {
  --bg:        #111110;
  --bg-card:   #1C1C1B;
  --fg:        #F0EDE8;
  --fg-muted:  #9A9690;
  --fg-subtle: #5C5956;
  --accent:    #3B82F6;
  --line:      #2A2927;
  --line-mid:  #3A3835;
  --pill-bg:   #242321;
  --pill-fg:   #C8C4BE;
}

/* ============================================================
   BASE
   ============================================================ */

*, *::before, *::after { box-sizing: border-box; }

html { background: var(--bg); color: var(--fg); }

body {
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.5;
  min-height: 100vh;
}
```

- [ ] **Step 2: Replace the preview-art token blocks**

Find and replace the preview art mood CSS custom properties section. The `.preview-art` base class and each `.pa-*` variant should stay intact. Only update if the background token names changed (they didn't — `--pa-bg`, `--pa-a`, `--pa-b` stay the same).

Confirm the `.preview-art` base rule exists and looks like this (add if missing):

```css
/* ============================================================
   PREVIEW ART
   ============================================================ */

.preview-art {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.preview-art svg {
  width: 100%;
  height: 100%;
}

.pa-science  { --pa-bg: #EBF5FB; --pa-a: #2196F3; --pa-b: #1565C0; background: var(--pa-bg); }
.pa-code     { --pa-bg: #EAF3E8; --pa-a: #388E3C; --pa-b: #1B5E20; background: var(--pa-bg); }
.pa-ai       { --pa-bg: #F3E5F5; --pa-a: #8E24AA; --pa-b: #4A148C; background: var(--pa-bg); }
.pa-design   { --pa-bg: #FFF3E0; --pa-a: #F57C00; --pa-b: #E65100; background: var(--pa-bg); }
.pa-data     { --pa-bg: #E8EAF6; --pa-a: #5C6BC0; --pa-b: #1A237E; background: var(--pa-bg); }
.pa-medical  { --pa-bg: #FFEBEE; --pa-a: #E53935; --pa-b: #B71C1C; background: var(--pa-bg); }
.pa-research { --pa-bg: #E0F2F1; --pa-a: #00796B; --pa-b: #004D40; background: var(--pa-bg); }
.pa-utility  { --pa-bg: #F5F5F5; --pa-a: #757575; --pa-b: #424242; background: var(--pa-bg); }
.pa-map      { --pa-bg: #E8F5E9; --pa-a: #388E3C; --pa-b: #1B5E20; background: var(--pa-bg); }
.pa-3d       { --pa-bg: #EDE7F6; --pa-a: #5E35B1; --pa-b: #311B92; background: var(--pa-bg); }
.pa-writing  { --pa-bg: #FFFDE7; --pa-a: #F9A825; --pa-b: #F57F17; background: var(--pa-bg); }
.pa-video    { --pa-bg: #FCE4EC; --pa-a: #E91E63; --pa-b: #880E4F; background: var(--pa-bg); }
.pa-image    { --pa-bg: #E3F2FD; --pa-a: #1976D2; --pa-b: #0D47A1; background: var(--pa-bg); }
.pa-default  { --pa-bg: #F5F5F5; --pa-a: #9E9E9E; --pa-b: #616161; background: var(--pa-bg); }
```

- [ ] **Step 3: Remove all old component styles**

Delete all CSS rules for: `.site-header`, `.site-brand`, `.brand-glyph`, `.brand-name`, `.mode-toggle`, `.portal`, `.portal-sidebar`, `.portal-main`, `.card-grid`, `.site-card`, `.card-body`, `.card-site-header`, `.card-favicon`, `.card-name`, `.card-domain`, `.card-description`, `.card-credit`, `.card-footer`, `.card-pills`, `.pill`, `.pill-education`, `.filter-bar`, `.filter-toggle-btn`, `.filter-panels`, `.filter-group`, `.filter-group-heading`, `.filter-label`, `.filter-reset`, `.search-bar`, `.search-input`, `.result-count`.

These are all being rewritten as Tailwind utility classes directly on elements.

- [ ] **Step 4: Verify dev server compiles cleanly**

```bash
npm run dev
```

Expected: no CSS errors in the terminal (the site will look broken visually — that's fine at this stage).

- [ ] **Step 5: Commit**

```bash
git add src/styles/global.css
git commit -m "feat: apply B+C design tokens, remove legacy component CSS"
```

---

## Task 2: Update Layout.astro — New Header + Fonts

**Files:**
- Modify: `src/components/Layout.astro`

- [ ] **Step 1: Replace Layout.astro entirely**

```astro
---
import '../styles/global.css';

interface Props {
  title?: string;
  siteCount?: number;
}

const { title = 'Web Catalog', siteCount = 0 } = Astro.props;
---

<!doctype html>
<html lang="en" data-mode="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{title}</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap"
      rel="stylesheet"
    />

    <script is:inline>
      try {
        const m = localStorage.getItem('portal-mode');
        if (m === 'dark') document.documentElement.setAttribute('data-mode', 'dark');
      } catch (_) {}
    </script>
  </head>

  <body>
    <header
      class="sticky top-0 z-50 h-[var(--header-h)] flex items-center gap-4 px-6
             border-b border-[var(--line)]"
      style="background: rgba(250,250,249,0.92); backdrop-filter: blur(12px);"
    >
      <a href="/" class="flex items-center gap-2 shrink-0 no-underline">
        <span
          class="w-7 h-7 rounded-md flex items-center justify-center
                 text-[13px] font-bold text-[var(--accent-fg)]"
          style="background: var(--accent);"
        >◈</span>
        <span class="font-bold text-[15px] tracking-tight text-[var(--fg)]">
          Web Catalog
        </span>
      </a>

      <div class="flex-1 flex justify-center">
        <div class="relative w-full max-w-[400px]">
          <span
            class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)] text-sm pointer-events-none"
          >⌕</span>
          <input
            id="search-input"
            type="search"
            placeholder={`Search ${siteCount} sites…`}
            autocomplete="off"
            class="w-full h-[34px] pl-8 pr-3 text-[13px] rounded-md
                   border border-[var(--line-mid)] bg-[var(--bg-card)]
                   text-[var(--fg)] outline-none
                   focus:border-[var(--accent)]
                   placeholder:text-[var(--fg-subtle)]"
          />
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <span id="result-count" class="text-[12px] text-[var(--fg-muted)] font-[var(--font-mono)]">
          {siteCount} sites
        </span>
        <button
          id="mode-toggle"
          aria-label="Toggle color mode"
          class="w-[30px] h-[30px] rounded-md border border-[var(--line-mid)]
                 bg-[var(--bg-card)] text-[var(--fg-muted)] text-sm
                 flex items-center justify-center cursor-pointer"
        >☀</button>
      </div>
    </header>

    <slot />

    <script>
      document.getElementById('mode-toggle')?.addEventListener('click', () => {
        const html = document.documentElement;
        const next = html.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-mode', next);
        const btn = document.getElementById('mode-toggle');
        if (btn) btn.textContent = next === 'dark' ? '☾' : '☀';
        try { localStorage.setItem('portal-mode', next); } catch (_) {}
      });

      // Sync toggle icon on load
      const stored = document.documentElement.getAttribute('data-mode');
      const btn = document.getElementById('mode-toggle');
      if (btn && stored === 'dark') btn.textContent = '☾';
    </script>
  </body>
</html>
```

- [ ] **Step 2: Run dev server and verify header renders**

```bash
npm run dev
```

Open http://localhost:4321. Expected: sticky header with brand, search input centered, count + toggle on right.

- [ ] **Step 3: Commit**

```bash
git add src/components/Layout.astro
git commit -m "feat: new sticky header with centered search, Inter font"
```

---

## Task 3: Create CategoryBar.astro

**Files:**
- Create: `src/components/CategoryBar.astro`

- [ ] **Step 1: Create the component**

```astro
---
interface Props {
  categories: string[];
  counts: Record<string, number>;
  total: number;
}

const { categories, counts, total } = Astro.props;
---

<div
  class="sticky z-40 h-[var(--catbar-h)] flex items-center gap-0.5 px-5
         overflow-x-auto border-b border-[var(--line)] bg-[var(--bg)]"
  style="top: var(--header-h); scrollbar-width: none;"
  id="category-bar"
>
  <button
    class="cat-pill cat-pill--active"
    data-cat="all"
  >
    All
    <span class="cat-count">{total}</span>
  </button>

  {categories.map(cat => (
    <button
      class="cat-pill"
      data-cat={cat}
    >
      {cat}
      <span class="cat-count">{counts[cat] ?? 0}</span>
    </button>
  ))}
</div>

<style>
  .cat-pill {
    height: 28px;
    padding: 0 10px;
    border-radius: var(--pill-radius);
    font-size: 12px;
    font-weight: 500;
    color: var(--fg-muted);
    white-space: nowrap;
    cursor: pointer;
    border: none;
    background: transparent;
    display: flex;
    align-items: center;
    gap: 5px;
    transition: background 0.12s, color 0.12s;
    flex-shrink: 0;
  }
  .cat-pill:hover {
    background: var(--pill-bg);
    color: var(--fg);
  }
  .cat-pill--active {
    background: var(--accent);
    color: var(--accent-fg);
  }
  .cat-count {
    font-family: var(--font-mono);
    font-size: 10px;
    opacity: 0.65;
  }
  #category-bar::-webkit-scrollbar { display: none; }
</style>

<script>
  function initCategoryBar() {
    const bar   = document.getElementById('category-bar');
    const grid  = document.getElementById('card-grid');
    if (!bar || !grid) return;

    const pills = bar.querySelectorAll<HTMLButtonElement>('.cat-pill');
    const cards = [...grid.querySelectorAll<HTMLElement>('[data-category]')];
    const countEl = document.getElementById('result-count');
    const searchInput = document.getElementById('search-input') as HTMLInputElement | null;

    let activeCategory = 'all';

    function getSearchTerm(): string {
      return (searchInput?.value ?? '').toLowerCase().trim();
    }

    function applyFilters() {
      let visible = 0;
      const term = getSearchTerm();

      cards.forEach(card => {
        const catMatch = activeCategory === 'all' || card.dataset['category'] === activeCategory;
        let searchMatch = true;
        if (term) {
          const name = (card.dataset['name'] ?? '').toLowerCase();
          const desc = (card.dataset['description'] ?? '').toLowerCase();
          const tags = (card.dataset['tags'] ?? '').toLowerCase();
          searchMatch = name.includes(term) || desc.includes(term) || tags.includes(term);
        }
        const show = catMatch && searchMatch;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });

      if (countEl) {
        countEl.textContent = visible === cards.length
          ? `${cards.length} sites`
          : `${visible} of ${cards.length}`;
      }
    }

    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        activeCategory = pill.dataset['cat'] ?? 'all';
        pills.forEach(p => p.classList.toggle('cat-pill--active', p === pill));
        applyFilters();
      });
    });

    searchInput?.addEventListener('input', applyFilters);
  }

  initCategoryBar();
</script>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/CategoryBar.astro
git commit -m "feat: add horizontal CategoryBar with JS filter + search"
```

---

## Task 4: Rebuild SiteCard.astro

**Files:**
- Modify: `src/components/SiteCard.astro`

- [ ] **Step 1: Replace SiteCard.astro entirely**

```astro
---
import PreviewArt from './PreviewArt.astro';
import type { SiteData } from '../lib/sites';

interface Props {
  site: SiteData;
}

const { site } = Astro.props;

const faviconUrl  = `https://www.google.com/s2/favicons?domain=${site.domain}&sz=32`;
const microlinkUrl = `https://api.microlink.io/?url=${encodeURIComponent(site.url)}&screenshot=true&meta=false&embed=screenshot.url`;

const purposes: string[] = [];
if (site.education) purposes.push('education');
if (site.private)   purposes.push('private');
---

<a
  href={site.url}
  target="_blank"
  rel="noopener noreferrer"
  class="site-card flex flex-col bg-[var(--bg-card)] cursor-pointer transition-colors duration-100 hover:bg-[#FDFCFB] no-underline"
  data-name={site.name}
  data-description={site.description}
  data-tags={site.tags.join(',')}
  data-purpose={purposes.join(',') || 'none'}
  data-access={site.loginRequired ? 'login' : 'nologin'}
  data-category={site.category}
>
  <!-- Thumbnail -->
  <div class="relative h-[112px] overflow-hidden shrink-0">
    <PreviewArt mood={site.previewMood} />

    <img
      class="screenshot absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500"
      data-src={microlinkUrl}
      alt=""
      loading="lazy"
      decoding="async"
    />

    <img
      class="absolute bottom-2 left-2.5 w-5 h-5 rounded bg-[var(--bg-card)] p-0.5"
      src={faviconUrl}
      alt=""
      width="20"
      height="20"
      loading="lazy"
    />

    {site.education && (
      <span class="absolute top-2 right-2 text-[9px] font-bold tracking-wide text-white px-1.5 py-0.5 rounded-[3px]"
            style="background: #1D4ED8; letter-spacing: 0.06em;">
        EDU
      </span>
    )}

    {site.loginRequired && (
      <span class="absolute top-2 left-2 text-[9px] font-bold tracking-wide px-1.5 py-0.5 rounded-[3px]"
            style="background: var(--pill-bg); color: var(--fg-muted); letter-spacing: 0.06em;">
        LOGIN
      </span>
    )}
  </div>

  <!-- Body -->
  <div class="flex flex-col gap-1 px-3.5 pt-3 pb-3.5 flex-1">
    <span class="text-[13px] font-semibold tracking-tight leading-snug text-[var(--fg)]">
      {site.name}
    </span>
    <span class="text-[11px] font-medium text-[var(--accent)]" style="font-family: var(--font-mono);">
      {site.domain}
    </span>
    <p class="text-[12px] text-[var(--fg-muted)] leading-relaxed mt-0.5 line-clamp-2">
      {site.description}
    </p>
    <div class="flex flex-wrap gap-1 mt-1.5">
      {site.tags.map(tag => (
        <span class="text-[10px] font-medium px-1.5 py-0.5 rounded-[var(--pill-radius)]"
              style="background: var(--pill-bg); color: var(--pill-fg); font-family: var(--font-mono);">
          {tag}
        </span>
      ))}
    </div>
  </div>
</a>

<script>
  function initScreenshots() {
    const imgs = document.querySelectorAll<HTMLImageElement>('img.screenshot[data-src]');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target as HTMLImageElement;
        const src = img.dataset['src'];
        if (!src) return;
        img.src = src;
        img.addEventListener('load', () => {
          img.classList.remove('opacity-0');
        }, { once: true });
        observer.unobserve(img);
      });
    }, { rootMargin: '200px' });

    imgs.forEach(img => observer.observe(img));
  }

  initScreenshots();
</script>
```

- [ ] **Step 2: Verify cards render with mood art**

```bash
npm run dev
```

Open http://localhost:4321. Expected: cards visible with gradient mood art thumbnails. Screenshots will start loading (may take 3–4s each).

- [ ] **Step 3: Commit**

```bash
git add src/components/SiteCard.astro
git commit -m "feat: rebuild SiteCard with Microlink screenshot overlay and new layout"
```

---

## Task 5: Update index.astro — New Page Structure

**Files:**
- Modify: `src/pages/index.astro`
- Delete: `src/components/SearchBar.astro`
- Delete: `src/components/FilterBar.astro`
- Modify: `src/components/ResultCount.astro`

- [ ] **Step 1: Delete obsolete components**

```bash
Remove-Item src/components/SearchBar.astro
Remove-Item src/components/FilterBar.astro
```

- [ ] **Step 2: Simplify ResultCount.astro**

Replace `src/components/ResultCount.astro` with:

```astro
---
interface Props {
  total: number;
}
const { total } = Astro.props;
---
```

(Empty — ResultCount is now handled by CategoryBar's JS + the header count span. This file can be deleted if nothing imports it.)

Actually delete it too:
```bash
Remove-Item src/components/ResultCount.astro
```

- [ ] **Step 3: Rewrite index.astro**

```astro
---
import Layout from '../components/Layout.astro';
import CategoryBar from '../components/CategoryBar.astro';
import SiteCard from '../components/SiteCard.astro';
import { getAllSites, getCategories } from '../lib/sites';

const sites      = await getAllSites();
const categories = getCategories(sites);

const counts: Record<string, number> = {};
for (const site of sites) {
  counts[site.data.category] = (counts[site.data.category] ?? 0) + 1;
}
---

<Layout title="Web Catalog" siteCount={sites.length}>
  <CategoryBar categories={categories} counts={counts} total={sites.length} />

  <main class="max-w-[1280px] mx-auto px-6 py-6">
    <div class="flex items-baseline justify-between mb-4">
      <span class="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--fg-muted)]">
        All Sites
      </span>
      <span class="text-[12px] text-[var(--fg-subtle)]" style="font-family: var(--font-mono);">
        {sites.length} results
      </span>
    </div>

    <div
      id="card-grid"
      class="grid grid-cols-3 gap-px bg-[var(--line)] border border-[var(--line)] rounded-[var(--card-radius)] overflow-hidden"
    >
      {sites.map(site => (
        <SiteCard site={site.data} />
      ))}
    </div>
  </main>
</Layout>

<style>
  @media (max-width: 1024px) {
    #card-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 640px) {
    #card-grid { grid-template-columns: 1fr; }
  }
</style>
```

- [ ] **Step 4: Run check**

```bash
npm run check
```

Expected: no TypeScript errors. Fix any import errors from deleted components.

- [ ] **Step 5: Verify in browser**

```bash
npm run dev
```

Open http://localhost:4321. Verify:
- Header: brand + search + count
- Category bar: "All" pill active + per-category pills
- 3-col grid with hairline borders
- Mood art thumbnails visible
- Screenshots loading/fading in

- [ ] **Step 6: Commit**

```bash
git add src/pages/index.astro src/components/
git commit -m "feat: new gallery layout — remove sidebar, add CategoryBar, 3-col grid"
```

---

## Task 6: Update LoginBadge.astro

**Files:**
- Modify: `src/components/LoginBadge.astro`

- [ ] **Step 1: Check if LoginBadge is still imported anywhere**

Since `SiteCard.astro` now renders login badge inline (no longer imports LoginBadge), check:

```bash
grep -r "LoginBadge" src/
```

Expected: no results. If no imports remain, delete the file:

```bash
Remove-Item src/components/LoginBadge.astro
```

If still imported somewhere, keep it and update its styles to use CSS custom properties.

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "chore: remove LoginBadge (inlined into SiteCard)"
```

---

## Task 7: Production Build Verification

**Files:** none

- [ ] **Step 1: Run production build**

```bash
npm run build
```

Expected: build completes with no errors. Check output in `dist/`.

- [ ] **Step 2: Preview production build**

```bash
npm run preview
```

Open http://localhost:4321. Verify same as dev: header, category bar, 3-col grid, screenshots loading.

- [ ] **Step 3: Test dark mode**

Click the ☀ toggle. Verify:
- Background shifts to `#111110`
- Cards shift to `#1C1C1B`
- Accent adjusts
- Toggle icon changes to ☾

Refresh page — dark mode should persist (restored from localStorage before first paint, no flash).

- [ ] **Step 4: Test category filtering**

Click "Science" pill → only science cards visible. Count updates. Click "All" → all cards return.

- [ ] **Step 5: Test search**

Type "python" in search → filters cards matching name/description/tags. Clear → all return.

- [ ] **Step 6: Final commit**

```bash
git add -A
git commit -m "feat: complete B+C UI redesign with Microlink previews and Tailwind v4"
```

---

## Self-Review

**Spec coverage:**
- ✅ Sticky frosted header with search, count, toggle
- ✅ Horizontal category pill bar below header
- ✅ 3-col grid (1px gap borders, no box-shadow)
- ✅ Microlink screenshot lazy load + fade in
- ✅ Gradient mood art placeholder
- ✅ Inter + DM Mono fonts
- ✅ B+C color palette
- ✅ Dark mode via `data-mode`
- ✅ Category + search compose (AND logic)
- ✅ EDU badge, LOGIN badge on cards
- ✅ Tailwind v4

**Placeholder scan:** No TBDs, no "implement later", all code blocks present.

**Type consistency:**
- `SiteData` used consistently from `src/lib/sites.ts`
- `CategoryBar` props: `categories: string[]`, `counts: Record<string, number>`, `total: number`
- `Layout` props: `title?: string`, `siteCount?: number`
- `data-category` attribute on `.site-card` elements — matches CategoryBar's filter logic
