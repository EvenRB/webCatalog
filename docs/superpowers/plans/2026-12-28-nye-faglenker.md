# Nye Faglenker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the front page with a spotlight on new finds, one swipeable shelf per subject and a search that understands words, on a cleaned-up catalogue.

**Architecture:** Site entries stay one Markdown file each. The page inlines the catalogue as JSON, and one shared render module draws the cards in the browser. Search, areas and card art are pure TypeScript modules with unit tests.

**Tech Stack:** Astro 6, TypeScript strict, Tailwind v4 import, `node --test`, Playwright for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-28-nye-faglenker-design.md`

## Global Constraints

- Colours live in `src/styles/global.css` as tokens. No hex in components.
- `data-mode` on `<html>`, stored as `portal-mode`. Language as `data-lang`, stored as `portal-lang`.
- No request to any other host while browsing. Fonts and screenshots are stored in the repository.
- Text at least 14 px, contrast at least 4.5, touch targets at least 44 px (carousel dots 26 px wide).
- All copy exists in Norwegian and English. Norwegian is the default.
- "Ny" shows for 60 days after `added`.
- Nothing is published to faglenker.vercel.app before Even has seen the preview.

## Review Focus

- A shared address with an unknown area or an odd search text: show everything, do not crash.
- A name or search text with `<`, `&` or quotes: shown as text.
- A search from inside an area: search the whole catalogue, and make that visible.
- The back button after choosing an area and searching: return to the previous view.
- JavaScript that is blocked: a plain list of links is still there.

### Task 1: Content

**Files:** Modify `src/content.config.ts`, `src/content/sites/*.md`. Create `src/lib/areas.ts`, `public/shots/*.webp`, `tests/content.test.ts`.

**Interfaces:** Produces `AREAS: {slug, nb, en}[]` and the fields `area: slug`, `descriptionEn`, `added?`, `spotlight?`, `pricing?`. A screenshot exists when `public/shots/<id>.webp` exists.

- [ ] Write tests: 239 entries; every `area` is a known slug; every entry has both descriptions; no two entries share a URL; `spotlight` values are 1 to 6; every file in `public/shots` belongs to an entry.
- [ ] Run `node --test tests/*.test.ts` and see it fail.
- [ ] Remove the 63 entries on the clean-up list, add the 20 finds, replace `category` with `area`, translate descriptions.
- [ ] Run the tests and the build. Commit.

### Task 2: Search

**Files:** Create `src/lib/search.ts`, `tests/search.test.ts`.

**Interfaces:** Produces `prepare(items)`, `search(items, query): Item[]`, `readState(params): State`, `writeState(state): string`, with `State = {q, area, open, fresh}`.

- [ ] Write tests: "kunstig intelligens" equals "ki"; "ki" does not match "maskin"; "interaktive kart" gives more than 10; "brøk" gives at least 1; best match first; unknown area is ignored; `writeState(readState(x))` keeps `q`, `fag`, `fri`, `nye`.
- [ ] See them fail, implement, see them pass. Commit.

### Task 3: Page

**Files:** Create `src/lib/art.ts`, `src/lib/minis.ts`, `src/lib/card.ts`, `src/scripts/spotlight.ts`, `src/scripts/catalog.ts`, `src/components/Spotlight.astro`, `src/components/Catalog.astro`. Rewrite `Layout.astro`, `index.astro`, `global.css`. Delete `CategoryBar`, `FeaturedCategories`, `FilterPanel`, `SiteCard`, `PreviewArt`.

**Interfaces:** Consumes Tasks 1 and 2. Produces `card(item, lang, heading): string`.

- [ ] Port the approved sketch. Keep logo, dark mode and NO/EN.
- [ ] Write `tests/browser.mjs`: spotlight buttons, drag, pads by keyboard, area by address, back button, search, empty result, both languages, both modes, no JavaScript, no requests to other hosts, no overflow at 390 and 1280 px, contrast.
- [ ] Run it, fix, commit.

### Task 4: Documentation and preview

**Files:** Modify `CLAUDE.md`, `CLAUDE-project.md`, `package.json` (`test` script).

- [ ] Describe the new fields and how to add a find. Run all tests, `astro check` and the build. Open the pull request and create a Vercel preview.

Weekly search for finds and the weekly link check come in a separate pull request.
