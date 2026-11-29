# Instructions for Claude

This repo was created from the website starter kit. Read `PROJECT.md` first in every session: it holds the brief, decisions and current status.

## Non-negotiable rules

- **Never invent client content.** No testimonials, stats, history, team members, client logos, prices or integrations that the client hasn't provided and verified. Missing content stays a placeholder.
- Testimonials, logos and stats need `verified: true`, which is set only with the client's written approval.
- No production deploy, DNS or domain change, or deletion without Aldrin's explicit approval.
- Never handle passwords or sign in for the user. Keep secrets (build hook URLs, tokens) out of chat and out of the repo.
- Each phase ends with Aldrin's approval: Brief → Design → Build → CMS → Assets → Deploy → Audit → Go live. Guide Aldrin through them with the website-build-framework skill.
- After each phase, update `PROJECT.md` (decisions, status, open questions, what is still placeholder).

## How to work in this repo

- **Rebrand:** edit `brand.config.ts` only (colours, fonts, logo, nav, loader, modules). Add logo SVGs to `public/`.
- **Content:** edit `src/data/content.json`; put images in `src/assets/images/` and reference them by file name. Write images before the JSON that references them.
- **Sections:** reuse `src/components/blocks/*` before writing new ones. Blocks render nothing when their content is empty.
- **Motion:** use `data-reveal="up|rise|rule|wipe"`, `data-stagger`, `data-delay`. Don't add animation libraries.
- **Placeholders:** `ContentPlaceholder` and image placeholders show only in dev. Production must never show "[...]" text.
- Push to a `dev` branch for previews; merge to `main` only when Aldrin approves.
- Before every push: `npm run check`. If the shell can't install packages, say so and ask Aldrin to run it.
- For a Webflow project instead of this stack, use Client-First class naming.

## Commands

```bash
npm run dev | build | check | check:content
npm run studio                                   # Sanity Studio locally
cd studio && npx sanity exec scripts/migrate.ts --with-user-token   # import content.json into Sanity
cd studio && npx sanity deploy                   # host the Studio
```
