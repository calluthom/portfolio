# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor) working on this repo. I build this site with agents, and this file is how I keep their changes consistent.

## The project

A one-page portfolio for callumthomas.ca. Plain HTML, CSS and a little JavaScript in `public/`. There is no framework, no package.json and no build step: Cloudflare serves `public/` exactly as it is.

Keep it that way. Don't add a framework, bundler, CSS library or dependency unless I ask.

## Files

- `public/index.html`: the page. Each section is a `<section aria-labelledby="…">` with an `<h2>`; jobs are `<article class="job">`; skill and tech chips are `<ul class="tags">`.
- `public/styles.css`: all styles. Use the existing CSS variables in `:root` (colours, `--sans`, `--mono`) instead of new hard-coded values.
- `public/dots.js`: the background animation. Respect `prefers-reduced-motion`.
- `public/index.md` and `public/resume.json`: the résumé for AI readers, linked from `public/llms.txt`.

## Rules

1. **Keep the résumé in sync.** Any change to experience, skills or contact details goes into `index.html`, `index.md` and `resume.json` in the same commit. `resume.json` must stay valid JSON.
2. **Only true facts.** Don't invent achievements, numbers, titles or dates. If something isn't already in the repo, ask me.
3. **Plain writing.** Short, specific sentences. No buzzwords or filler like "passionate", "leveraged" or "cutting-edge".
4. **Accessible and responsive.** Semantic HTML, alt text on images, visible focus, and a layout that works at 390px wide as well as on desktop.
5. **External links** open in a new tab with `rel="noopener"` and a `?ref=callumthomas.ca` param, like the existing ones.

## Checking your work

- Open `public/index.html` (or run `npx serve public`) and look at it at desktop and phone widths.
- Validate the JSON: `python3 -m json.tool public/resume.json`.
- Keep commits small, with a message that says what changed and why.
