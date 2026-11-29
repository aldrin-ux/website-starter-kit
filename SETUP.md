# Setup checklist

One-time steps per project. Claude can do the repo, code and Sanity CLI parts; dashboard sign-ins are yours.

## 1. Repo and first deploy (Build phase)
- [ ] GitHub: **Use this template** → new repo `client-name-site`.
- [ ] Netlify: **Add new project → Import from Git** → pick the repo. Build settings come from `netlify.toml`.
- [ ] Netlify → Site configuration → **Forms → Enable form detection**, then redeploy.
- [ ] Send a test message from the live contact form; check Netlify → Forms.
- [ ] Netlify → Forms → **Form notifications** → email to the client (and you).
- [ ] Create a `dev` branch; Netlify builds a preview for it automatically.

## 2. Sanity CMS (CMS phase, optional)
- [ ] Create the project: `cd studio && npx sanity init --env` (or create one at sanity.io/manage). Note the project ID.
- [ ] `studio/.env`: copy `studio/.env.example`, set `SANITY_STUDIO_PROJECT_ID`.
- [ ] `.env` (site): set `SANITY_PROJECT_ID`, keep `CONTENT_SOURCE=local` for now.
- [ ] `cd studio && npm install`
- [ ] Import content: `npx sanity exec scripts/migrate.ts --with-user-token`
- [ ] Host the Studio: `npx sanity deploy` → pick a name (`client-name.sanity.studio`). Put the printed appId in `SANITY_STUDIO_APP_ID`.
- [ ] sanity.io/manage → API → **CORS origins**: add the Netlify URL and the final domain.
- [ ] Netlify env vars: `SANITY_PROJECT_ID`, `SANITY_DATASET=production`, `CONTENT_SOURCE=sanity`.
- [ ] Netlify → Build & deploy → **Build hooks** → add "Sanity publish" (keep the URL private).
- [ ] sanity.io/manage → API → **Webhooks** → POST to the build hook URL, dataset `production`, on create/update/delete.
- [ ] Test: publish one edit in the Studio → Netlify rebuilds → change is live.

## 3. Analytics (optional)
- [ ] Netlify env vars: `PUBLIC_GA4_ID` and/or `PUBLIC_GTM_ID` and/or `PUBLIC_META_PIXEL_ID`. The cookie notice appears automatically.

## 4. Launch (Live phase: explicit approval required)
- [ ] `npm run check` passes with no content problems.
- [ ] Real email, phone, socials in Site settings; budget ranges or none.
- [ ] `public/og-default.png` replaced with the brand share image (1200 × 630).
- [ ] Privacy policy / terms text approved by the client.
- [ ] Old URLs listed in `public/_redirects` (redesigns).
- [ ] Netlify → Domain management → add the custom domain; update DNS at the registrar.
- [ ] Netlify env vars: `SITE_URL=https://the-domain.com`, `CONTENT_STRICT=1`. Redeploy.
- [ ] Check HTTPS, the netlify.app → domain redirect, share previews, 404 page, sitemap.
