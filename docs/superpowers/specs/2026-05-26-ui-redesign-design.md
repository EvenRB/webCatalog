# UI Redesign — Design Spec

**Date:** 2026-05-26  
**Status:** Approved

---

## Goal

Replace the current sidebar+card layout with a professional gallery UI (Concept B+C) using Astro 6 + Tailwind CSS v4. Add Microlink-powered live site preview screenshots that fade in over the mood-art placeholder.

---

## Stack

- Astro 6 (static output)
- Tailwind CSS v4 via `@tailwindcss/vite` — imported with `@import "tailwindcss"` in global.css
- TypeScript strict
- CSS custom properties for design tokens (dark mode via `data-mode` on `<html>`)

---

## Visual Design

**Palette (light mode):**
- Background: `#FAFAF9`
- Card background: `#FFFFFF`
- Foreground: `#0F0F0E`
- Muted: `#6B6966`
- Subtle: `#A09D99`
- Accent: `#2563EB`
- Border/line: `#E8E6E1`
- Pill bg: `#F0EEE9`

**Dark mode** via `[data-mode="dark"]` on `<html>`.

**Typography:** Inter (body/UI) + DM Mono (domain, tags, counts). Loaded via Google Fonts.

---

## Layout

```
┌─────────────────────────────────────────────────────────┐
│  HEADER (sticky, 56px, frosted glass)                    │
│  [◈ Catalog]  [_______ search _______]  [143 sites] [☀] │
├─────────────────────────────────────────────────────────┤
│  CATEGORY BAR (44px, horizontal scroll)                  │
│  [All 143] [Science 18] [Code 24] [AI 15] ...           │
├─────────────────────────────────────────────────────────┤
│  MAIN (max-w-[1280px], px-6 py-6)                        │
│  All Sites ─────────────────────── 143 results           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                 │
│  │ card     │ │ card     │ │ card     │                  │
│  └──────────┘ └──────────┘ └──────────┘                 │
└─────────────────────────────────────────────────────────┘
```

- No sidebar. Categories live in the horizontal pill bar.
- 3-col grid with 1px hairline gap borders (no box-shadow).
- Grid collapses: 2-col ≤1024px, 1-col ≤640px.

---

## Card Anatomy

```
┌─────────────────────────────┐
│  THUMB (120px tall)          │
│  [gradient mood art]         │
│  [microlink screenshot img   │  ← fades in over gradient
│   loads async, ~3-4s]        │
│  [favicon 20px bottom-left]  │
│  [EDU badge top-right]       │
├─────────────────────────────┤
│  BODY                        │
│  Site Name          (bold)   │
│  domain.com         (mono)   │
│  Description text (2 lines)  │
│  [tag] [tag] [tag]           │
└─────────────────────────────┘
```

- Microlink URL: `https://api.microlink.io/?url={ENCODED_URL}&screenshot=true&meta=false&embed=screenshot.url`
- Screenshot `<img>` starts with `opacity: 0`, fades to `opacity: 1` on `load` event.
- On error, stays invisible — gradient shows through.
- Favicon via `https://www.google.com/s2/favicons?domain={domain}&sz=32`.

---

## Filtering & Search

- **Category bar:** clicking a pill sets `data-active-category` on the grid container; JS hides/shows cards by `data-category`. "All" shows everything.
- **Search:** `<input>` in header filters by name + description + tags.
- Both filters compose (AND): active category + search term must both match.
- Result count updates live.

---

## Dark Mode

`data-mode="dark"` on `<html>`. Restored from `localStorage('portal-mode')` via inline script in `<head>` before first paint. Toggle button in header.

Dark palette:
- `--bg: #111110`
- `--bg-card: #1C1C1B`
- `--accent: #3B82F6`
- `--line: #2A2927`

---

## Files Touched

| File | Action |
|---|---|
| `src/styles/global.css` | Update tokens to B+C palette, keep Tailwind import |
| `src/components/Layout.astro` | New header design, Inter font, remove sidebar wrapper |
| `src/components/CategoryBar.astro` | NEW — horizontal category pills |
| `src/components/SiteCard.astro` | Full redesign + Microlink preview |
| `src/components/PreviewArt.astro` | No change (still renders SVG mood art) |
| `src/components/SearchBar.astro` | DELETE — search moves into Layout.astro header |
| `src/components/FilterBar.astro` | DELETE — replaced by CategoryBar |
| `src/components/ResultCount.astro` | Simplify — just a `<span>` with count |
| `src/components/LoginBadge.astro` | Keep, minor style update |
| `src/pages/index.astro` | Remove sidebar, add CategoryBar, new layout |
