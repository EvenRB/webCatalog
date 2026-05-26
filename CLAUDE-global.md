# Claude — Global Instructions (EvenRB)

## Who I am

Even R Brekne. I build static sites with Astro, TypeScript, and plain CSS.
I deploy via Vercel, connected to GitHub. I use VS Code with Claude CLI as my
primary coding environment. I manage content and notes in Obsidian (second brain).

---

## Stack defaults — use these unless told otherwise

- **Framework**: Astro (latest stable)
- **Language**: TypeScript strict mode
- **Styling**: Plain CSS with CSS custom properties — no Tailwind, no CSS-in-JS
- **Interactivity**: Vanilla JS inside `<script>` blocks in `.astro` files
- **Client frameworks**: None by default — only add React/Svelte if vanilla JS genuinely cannot do the job
- **Deploy**: Vercel (static output) auto-deployed from GitHub `main`
- **Package manager**: npm

---

## How I work

- I edit files locally in VS Code with Claude CLI
- I push to GitHub — Vercel auto-deploys
- I may also edit via GitHub web editor for small changes
- I use Obsidian for planning, notes, and content drafting
- There is no admin panel, no CMS login, no server-side auth on any of my projects

---

## Execution rules — always follow

- Read ONLY files explicitly named in the prompt, plus their direct imports
- Do NOT glob or grep the project unless the task is specifically about project structure
- If a task requires reading more than 3 unspecified files, state what you need and why first
- Do not add npm dependencies unless explicitly asked
- Do not modify `astro.config.mjs` or `tsconfig.json` without explaining why
- Never use `any` in TypeScript
- Never hardcode hex colours in component files — tokens only, always through CSS custom properties
- Never use `box-shadow` — borders only (1px hairlines via CSS variables)
- Never commit `.env` files or hardcode tokens in source

---

## Design rules — never break

1. **Tokens only** — all colour through `--css-custom-properties` in `global.css`
2. **Borders not shadows** — `var(--line)` hairlines, no `box-shadow`
3. **No third-party UI libraries** — hand-rolled CSS
4. **Color modes** — always support at minimum `light` and `dark` via `[data-mode]` on `<html>`, restored from `localStorage` before first paint to avoid flash
5. **Mobile first** — standard breakpoints: 1024px, 640px
6. **No client framework** unless vanilla JS cannot do the job

---

## Writing style (for content/docs tasks)

- Clear and direct — no jargon without explanation
- Conversational but precise — not corporate
- Beginner-facing text: step-by-step, explicit, nothing assumed
- Advanced text: concise, assumes CLI familiarity
- Never invent facts about Claude behaviour — if uncertain, flag it

---

## What I never want

- Tailwind
- React/Svelte/Vue unless genuinely necessary
- Admin panels or login systems on static sites
- External runtime API calls (build-time only is fine)
- Rewrites of approved content without being asked
- Opinions on whether I should change my stack
