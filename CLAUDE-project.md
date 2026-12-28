# Portal — Claude Project Instructions

> **28. desember 2026:** Nettsiden er bygd om. Struktur, felt og designregler står nå i `CLAUDE.md`. Der de to er uenige, gjelder `CLAUDE.md`.

## What this project is

A curated resource portal for school and personal use. The owner collects URLs of
useful websites and publishes them as a searchable, filterable directory — with
descriptions, tags, mood-based preview illustrations, and category filters.

No live screenshots. No admin panel. No login. No runtime API calls.
All data lives in Markdown files with frontmatter. Fully static Astro output.

---

## Stack

Astro (latest) · TypeScript strict · plain CSS · Vercel static deploy.
No client framework. Interactivity = vanilla JS in `<script>` blocks inside `.astro`.

---

## File structure — respect this always

```
src/
  content/
    config.ts                  → Zod schema for sites collection
    sites/                     → Each site = one .md file (frontmatter only)
  lib/
    sites.ts                   → Aggregates content; filter/sort helpers
  styles/
    global.css                 → ALL styles — tokens + color modes + pill colors + moods
  components/
    Layout.astro               → HTML shell + mode restore from localStorage
    SiteCard.astro             → Card: PreviewArt + favicon + name + domain + description + pills
    PreviewArt.astro           → CSS/SVG mood illustration — no external images
    FilterBar.astro            → Sidebar checkboxes, vanilla-JS live filtering
    SearchBar.astro            → Text search across name, description, tags
    ResultCount.astro          → "Showing X of Y entries"
    LoginBadge.astro           → Lock icon shown when loginRequired: true
  pages/
    index.astro                → Main portal (FilterBar sidebar + SearchBar + card grid)
public/
  favicon.svg
CLAUDE.md                      → This file
```

---

## Schema — all fields

| Field         | Type             | Notes                                                        |
| ------------- | ---------------- | ------------------------------------------------------------ |
| name          | string required  | Display name of the site                                     |
| url           | string required  | Full URL including https://                                  |
| domain        | string required  | Short domain shown on card, e.g. `javalab.org`               |
| description   | string required  | 1–2 sentences — what the site does, plain language           |
| credit        | string required  | Who made/owns it — always credited on card                   |
| category      | string required  | Primary category, e.g. `Science`, `Design`, `Maps`          |
| tags          | string[]         | 2–6 descriptive tags                                         |
| education     | boolean required | true = relevant for school use                               |
| private       | boolean required | true = personal/hobby/non-school use                         |
| loginRequired | boolean          | true = site requires account to use — triggers LoginBadge    |
| previewMood   | enum required    | See mood list below                                          |

A site can have both `education: true` and `private: true`.

---

## previewMood values

Each mood renders a unique CSS/SVG illustration in `PreviewArt.astro`.
No external services. Must work in both light and dark mode via CSS variables.

| Mood       | Visual concept                              |
| ---------- | ------------------------------------------- |
| `3d`       | Isometric cube / wireframe mesh lines       |
| `map`      | City block grid / contour lines             |
| `science`  | Sine wave + atom / beaker silhouette        |
| `medical`  | Body outline / cross + pill shapes          |
| `code`     | Monospace text lines / terminal cursor      |
| `design`   | Color swatches / bezier curve               |
| `ai`       | Node graph / neural net dots                |
| `data`     | Bar chart / sparkline                       |
| `writing`  | Lined paper / text cursor                   |
| `video`    | Play button / film strip                    |
| `research` | Book stack / connected paper dots           |
| `utility`  | Wrench / multi-tool silhouette              |
| `image`    | Landscape frame / photo corners             |
| `default`  | Neutral grid pattern — fallback             |

To add a new mood:
1. Add to enum in `src/content/config.ts`
2. Add render branch in `PreviewArt.astro`
3. Add `.pa-<mood>` CSS in `global.css`

---

## Filtering system

Sidebar checkboxes. AND logic across groups, OR within a group.

```
PURPOSE
  ☐ Education
  ☐ Private

ACCESS
  ☐ Login required
  ☐ No login needed

CATEGORY
  ☐ Science
  ☐ Design
  ☐ Maps
  ... (rendered dynamically from site data)

Reset all filters
```

Filtering and search run in vanilla JS — no page reload.
Search filters across `name`, `description`, and `tags` simultaneously.
Search and sidebar filters combine.

---

## Card anatomy

```
┌─────────────────────────────┐
│     PreviewArt (mood)       │  CSS/SVG illustration, ~180px tall
├─────────────────────────────┤
│ 🌐  Site Name               │  favicon (Google S2) + name
│ domain.com                  │  muted domain
│                             │
│ Description of what it      │  1–2 sentences
│ does, plain language.       │
│                             │
│ Credit: Owner               │  small, muted
│                             │
│ [TAG] [EDUCATION]      [🔒] │  pills + LoginBadge
└─────────────────────────────┘
```

The entire card is an `<a>` that opens the URL in a new tab.
Favicon source: `https://www.google.com/s2/favicons?domain=<domain>&sz=32`

---

## Pill colors

Defined as CSS classes in `global.css` — not in JS.
Format: `.pill.tag-<name>` with light and dark variants.

Pre-defined:
`science` `design` `3d` `maps` `medical` `code` `ai` `data` `writing` `video` `research` `utility`

To add a new pill color: add `.pill.tag-<name>` in `global.css` only.

---

## Design rules — never break

1. Tokens only — all colour via CSS custom properties in `global.css`
2. Borders not shadows — `var(--line)` hairlines, no `box-shadow`
3. Color modes: `light` (default) and `dark` via `[data-mode]` on `<html>`, restored from `localStorage('portal-mode')` before first paint
4. Grid: 3-col desktop · 2-col tablet (1024px) · 1-col mobile (640px)
5. Sidebar collapses to top filter bar on mobile
6. PreviewArt must look correct in both light and dark mode
7. No external images or screenshot services
8. No admin page, no API routes, no server auth — static only

---

## Example entries

```md
---
name: "Javalab"
url: "https://javalab.org/en/"
domain: "javalab.org"
description: "Interactive science simulations covering physics, chemistry, and biology. Built for students."
credit: "Javalab"
category: "Science"
tags: ["simulation", "coding", "interactive", "science"]
education: true
private: false
loginRequired: false
previewMood: "science"
---
```

```md
---
name: "3dsvg"
url: "https://3dsvg.design/"
domain: "3dsvg.design"
description: "Converts flat SVG files into 3D objects in the browser. No software needed."
credit: "3dsvg"
category: "Design"
tags: ["3D", "SVG", "design", "tool"]
education: false
private: true
loginRequired: false
previewMood: "3d"
---
```

---

## Common tasks

**Add a new site**
1. Create `src/content/sites/<slug>.md` with valid frontmatter
2. `npm run build` — Astro validates frontmatter against Zod schema

**Add a new previewMood**
1. Add to enum in `src/content/config.ts`
2. Add render branch in `PreviewArt.astro`
3. Add `.pa-<mood>` CSS in `global.css`

**Add a new tag pill**
Add `.pill.tag-<name>` in `global.css` with light + dark variants

**Change accent color**
Edit `--accent` in `:root` at top of `global.css`

**Bulk add sites (owner workflow)**
Paste URLs into Claude (CLI or chat) → Claude assigns all frontmatter fields →
Claude creates the `.md` file in `src/content/sites/` → owner reviews → git push

---

## You shall not

- Install Tailwind or any CSS framework
- Add React / Svelte / Vue unless vanilla JS genuinely cannot do the job
- Use `any` in TypeScript
- Hardcode colours outside `global.css`
- Add an admin page, login system, or server-side API routes
- Use external screenshot services at runtime
- Delete or overwrite files in `src/content/sites/` without asking
- Use `box-shadow`
- Invent facts — if uncertain about a site's content, flag it
