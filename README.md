# Website starter kit

A brandless starting point for client websites: Astro + TypeScript + Tailwind CSS v4, an optional Sanity CMS, deployed on Netlify.

Every new project starts here. The look comes from the homepage canvas approved in the Design phase; this kit provides the structure, components and plumbing.

## Start a new project

1. On GitHub: **Use this template → Create a new repository** (e.g. `client-name-site`).
2. Fill in the brief with the Website Project Brief form and paste it into a new Claude chat.
3. Claude follows `CLAUDE.md` and the website-build-framework skill: Brief → Design → Build → CMS → Assets → Deploy → Audit → Go live.

## Run it

```bash
npm install
npm run dev            # http://localhost:4321, shows [To add] placeholders
npm run build          # production build to dist/ (placeholders hidden)
npm run check          # type check + build + content check
npm run check:content  # content check on an existing build
```

Node 20.3+ (Netlify uses Node 22, set in `netlify.toml`).

## Where things live

| What | Where |
|---|---|
| Name, colours, fonts, logo, loader, nav, modules | `brand.config.ts` (the one file to rebrand) |
| All content (local) | `src/data/content.json`, images in `src/assets/images/` |
| Content switch (local or Sanity) | `src/lib/content.ts`, `CONTENT_SOURCE` env var |
| Pages | `src/pages/`: home, about, services, work, work/[slug], contact, [slug] (privacy, terms…), blog (optional), 404 |
| Core components | `src/components/` |
| Section blocks | `src/components/blocks/`: FAQ, testimonials, logo strip, stats, pricing, team, features, gallery, rich text |
| Motion | `src/scripts/motion.ts` + `data-reveal` attributes, styles in `src/styles/global.css` |
| Sanity Studio | `studio/`, import script `studio/scripts/migrate.ts` |
| Content check | `scripts/check-content.mjs` |
| Redirects | `public/_redirects` |

## Rules built in

- Testimonials, client logos and stats render only when `verified: true`.
- Placeholders (`[To add]` boxes, image placeholders) show only in `npm run dev`.
- Unfinished case studies are `noindex` and left out of the sitemap.
- `CONTENT_STRICT=1` (set at launch) makes any leftover placeholder fail the Netlify build.
- Analytics load only when an ID is set and the visitor accepts the cookie notice.

Setup steps for Sanity, Netlify and the domain: `SETUP.md`.
