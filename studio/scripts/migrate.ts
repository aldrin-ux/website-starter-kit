/**
 * Imports the site's local content (src/data/content.json + src/assets/images/)
 * into Sanity. Run from the studio folder:
 *
 *   npx sanity exec scripts/migrate.ts --with-user-token
 *
 * - Creates documents with fixed IDs, so running it twice never duplicates anything.
 * - Refuses to run if Site settings already exist in Sanity, to protect edits
 *   made in the Studio. To overwrite anyway:
 *     npx sanity exec scripts/migrate.ts --with-user-token -- --force
 * - "copy" (headlines and intros) stays in content.json and is not imported.
 */
import {getCliClient} from 'sanity/cli'
import {createReadStream, existsSync, readFileSync} from 'node:fs'
import path from 'node:path'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any

const client = getCliClient({apiVersion: '2025-02-19'})
const content: Any = JSON.parse(readFileSync(path.resolve('..', 'src', 'data', 'content.json'), 'utf8'))
const assetsDir = path.resolve('..', 'src', 'assets', 'images')
const force = process.argv.includes('--force')

const uploaded = new Map<string, string>()
async function imageRef(file: string | null | undefined, alt?: string) {
  if (!file) return undefined
  const full = path.join(assetsDir, file)
  if (!existsSync(full)) throw new Error(`Missing image: ${full}`)
  if (!uploaded.has(file)) {
    const asset = await client.assets.upload('image', createReadStream(full), {filename: file})
    uploaded.set(file, asset._id)
    console.log(`  uploaded ${file}`)
  }
  return {_type: 'image', asset: {_type: 'reference', _ref: uploaded.get(file)!}, ...(alt ? {alt} : {})}
}

const clean = (o: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null))
const keyed = (items: Any[], prefix: string, type?: string) =>
  items.map((x, i) => ({_key: `${prefix}${i}`, ...(type ? {_type: type} : {}), ...x}))
const sections = (list: Any[] = []) =>
  keyed(
    list.map((s) => clean({heading: s.heading, body: s.body ?? []})),
    's',
    'section',
  )
const slug = (current: string) => ({_type: 'slug', current})

async function main() {
  const existing = await client.fetch<number>('count(*[_id == "siteSettings"])')
  if (existing > 0 && !force) {
    console.error(
      'Site settings already exist in Sanity, so nothing was imported (to protect Studio edits).\n' +
        'Re-run with "-- --force" to overwrite with the content in src/data/content.json.',
    )
    process.exit(1)
  }

  const docs: Record<string, unknown>[] = []
  const s = content.site ?? {}
  docs.push(
    clean({
      _id: 'siteSettings',
      _type: 'siteSettings',
      email: s.email,
      phone: s.phone,
      location: s.location,
      businessType: s.businessType,
      address: s.address,
      hours: s.hours ?? [],
      areaServed: s.areaServed,
      social: keyed((s.social ?? []).map((x: Any) => ({label: x.label, url: x.href})), 'social', 'socialLink'),
      budgetRanges: s.budgetRanges ?? [],
    }),
  )

  for (const [i, p] of (content.projects ?? []).entries()) {
    const cs = p.caseStudy
    const gallery = cs?.gallery
      ? await Promise.all(
          cs.gallery.map(async (g: Any, j: number) =>
            clean({_key: `g${j}`, _type: 'galleryItem', image: await imageRef(g.image), alt: g.alt, label: g.label, wide: Boolean(g.wide)}),
          ),
        )
      : undefined
    docs.push(
      clean({
        _id: `project-${p.slug}`,
        _type: 'project',
        name: p.name,
        slug: slug(p.slug),
        category: p.category,
        status: p.status,
        summary: p.summary,
        scope: p.scope,
        url: p.url,
        image: await imageRef(p.image, p.imageAlt),
        placeholderLabel: p.placeholderLabel,
        order: (i + 1) * 10,
        caseStudy: cs ? clean({brief: cs.brief, approach: cs.approach, gallery, outcome: cs.outcome}) : undefined,
      }),
    )
  }

  for (const [i, sv] of (content.services ?? []).entries()) {
    docs.push(clean({_id: `service-${sv.id}`, _type: 'service', name: sv.name, tier: sv.tier, summary: sv.summary, items: sv.items, order: (i + 1) * 10}))
  }

  const list = (type: string, items: Any[] = [], map: (x: Any) => Promise<Record<string, unknown>> | Record<string, unknown> = (x) => x) =>
    Promise.all(
      items.map(async (item, i) => docs.push(clean({_id: `${type}-${i + 1}`, _type: type, ...(await map(item)), order: (i + 1) * 10}))),
    )
  await list('processStep', content.processSteps)
  await list('practice', (content.practices ?? []).map((text: string) => ({text})))
  await list('value', content.values)
  await list('audience', content.audiences)
  await list('feature', content.features)
  await list('faq', content.faqs)
  await list('testimonial', content.testimonials)
  await list('clientLogo', content.clients, async (c) => ({name: c.name, url: c.url, verified: c.verified, logo: await imageRef(c.logo)}))
  await list('stat', content.stats)
  await list('package', content.packages)
  await list('teamMember', content.team, async (t) => ({name: t.name, role: t.role, bio: t.bio, photo: await imageRef(t.photo, t.photoAlt)}))

  for (const p of content.pages ?? []) {
    docs.push(clean({_id: `page-${p.slug}`, _type: 'page', title: p.title, slug: slug(p.slug), description: p.description, updated: p.updated, sections: sections(p.sections)}))
  }
  for (const p of content.posts ?? []) {
    docs.push(
      clean({
        _id: `post-${p.slug}`,
        _type: 'post',
        title: p.title,
        slug: slug(p.slug),
        date: p.date,
        excerpt: p.excerpt,
        cover: await imageRef(p.cover, p.coverAlt),
        sections: sections(p.sections),
      }),
    )
  }

  console.log(`Writing ${docs.length} documents…`)
  const tx = client.transaction()
  docs.forEach((d) => tx.createOrReplace(d as {_id: string; _type: string}))
  await tx.commit()
  console.log(`Done: ${docs.length} documents, ${uploaded.size} images.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
