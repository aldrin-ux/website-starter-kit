/**
 * Content layer: every page and component reads content from here.
 *
 * CONTENT_SOURCE=local  (default) → src/data/content.json + images in src/assets/images/
 * CONTENT_SOURCE=sanity           → the Sanity project in SANITY_PROJECT_ID, fetched once per build
 *
 * Both sources are normalised to the same shapes, so components never care
 * where content comes from. "copy" (headlines and intros) always comes from
 * content.json; everything else switches source.
 */
import type { ImageMetadata } from 'astro';
import raw from '../data/content.json';
import type { SanityImageSource } from './sanity';

export const contentSource: 'local' | 'sanity' =
  import.meta.env.CONTENT_SOURCE === 'sanity' ? 'sanity' : 'local';

/* ---------- Shapes ---------- */
export type Img =
  | { kind: 'local'; meta: ImageMetadata }
  | { kind: 'sanity'; source: SanityImageSource; width: number; height: number };

export interface Section { heading?: string; body: string[] }
export interface GalleryItem { image: Img | null; alt: string; label: string; wide?: boolean }
export interface CaseStudy { brief?: string; approach?: string[]; gallery?: GalleryItem[]; outcome?: string }
export interface Project {
  slug: string;
  name: string;
  category: string;
  status?: string;
  summary: string;
  scope: string[];
  url?: string;
  image: Img | null;
  imageAlt: string;
  placeholderLabel?: string;
  caseStudy?: CaseStudy;
}
export interface Service { id: string; name: string; tier: 'primary' | 'secondary'; summary: string; items: string[] }
export interface TitledItem { title: string; body: string }
export interface Faq { question: string; answer: string }
export interface Testimonial { quote: string; name: string; role?: string; company?: string }
export interface ClientLogo { name: string; logo: Img | null; url?: string }
export interface Stat { value: string; label: string; source?: string }
export interface Package { name: string; price?: string; priceNote?: string; summary?: string; features: string[]; highlighted?: boolean }
export interface TeamMember { name: string; role?: string; bio?: string; photo: Img | null; photoAlt: string }
export interface Page { slug: string; title: string; description: string; updated?: string; sections: Section[] }
export interface Post { slug: string; title: string; date: string; excerpt: string; cover: Img | null; coverAlt: string; sections: Section[] }
export interface Address { street?: string; city?: string; region?: string; postalCode?: string; country?: string }
export interface SiteSettings {
  email: string | null;
  phone: string | null;
  location: string;
  businessType: string;
  address: Address | null;
  hours: string[];
  areaServed: string | null;
  social: { label: string; href: string }[];
  budgetRanges: string[];
}

export type Copy = typeof raw.copy;
export const copy: Copy = raw.copy;

/** A case study is "ready" (indexed, in the sitemap) once it has a brief and an approach. */
export const isCaseStudyReady = (p: Project) => Boolean(p.caseStudy?.brief && p.caseStudy?.approach?.length);

/* ---------- Helpers ---------- */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const opt = <T>(v: T | null | undefined): T | undefined => (v === null || v === undefined || v === '' ? undefined : v);
const list = <T>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v : []);
/** Only items the client has verified are ever shown. */
const verified = <T extends { verified?: boolean }>(items: T[]) => items.filter((x) => x.verified === true);

/* ---------- Local source ---------- */
const localFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/images/*.{png,jpg,jpeg,webp,avif,svg}', { eager: true });
const localImages = new Map(Object.entries(localFiles).map(([p, m]) => [p.split('/').pop() as string, m.default]));
function localImg(file: string | null | undefined): Img | null {
  if (!file) return null;
  const meta = localImages.get(file);
  if (!meta) throw new Error(`content.json references "${file}", but src/assets/images/${file} does not exist.`);
  return { kind: 'local', meta };
}

/* ---------- Sanity source ---------- */
const img = `{ ..., "dims": asset->metadata.dimensions{width, height} }`;
const sections = `sections[]{ heading, "body": coalesce(body, []) }`;
const QUERY = `{
  "site": *[_id == "siteSettings"][0]{ email, phone, location, businessType, address, hours, areaServed, "social": social[]{ label, "href": url }, budgetRanges },
  "projects": *[_type == "project" && defined(slug.current)] | order(order asc){
    "slug": slug.current, name, category, status, summary, "scope": coalesce(scope, []), url,
    "image": image${img}, "imageAlt": coalesce(image.alt, name), placeholderLabel,
    caseStudy{ brief, approach, outcome, gallery[]{ alt, label, wide, "image": image${img} } }
  },
  "services": *[_type == "service"] | order(order asc){ "id": _id, name, tier, "summary": coalesce(summary, ""), "items": coalesce(items, []) },
  "processSteps": *[_type == "processStep"] | order(order asc){ title, body },
  "practices": *[_type == "practice"] | order(order asc).text,
  "values": *[_type == "value"] | order(order asc){ title, body },
  "audiences": *[_type == "audience"] | order(order asc){ title, body },
  "features": *[_type == "feature"] | order(order asc){ title, body },
  "faqs": *[_type == "faq"] | order(order asc){ question, answer },
  "testimonials": *[_type == "testimonial" && verified == true] | order(order asc){ quote, name, role, company, verified },
  "clients": *[_type == "clientLogo" && verified == true] | order(order asc){ name, url, verified, "logo": logo${img} },
  "stats": *[_type == "stat" && verified == true] | order(order asc){ value, label, source, verified },
  "packages": *[_type == "package"] | order(order asc){ name, price, priceNote, summary, "features": coalesce(features, []), highlighted },
  "team": *[_type == "teamMember"] | order(order asc){ name, role, bio, "photo": photo${img}, "photoAlt": coalesce(photo.alt, name) },
  "pages": *[_type == "page" && defined(slug.current)]{ "slug": slug.current, title, "description": coalesce(description, ""), updated, ${sections} },
  "posts": *[_type == "post" && defined(slug.current)] | order(date desc){ "slug": slug.current, title, date, "excerpt": coalesce(excerpt, ""), "cover": cover${img}, "coverAlt": coalesce(cover.alt, title), ${sections} }
}`;

const sanityImg = (r: Any): Img | null =>
  r && r.asset && r.dims ? { kind: 'sanity', source: r, width: r.dims.width, height: r.dims.height } : null;

interface Bundle {
  site: SiteSettings;
  projects: Project[];
  services: Service[];
  processSteps: TitledItem[];
  practices: string[];
  values: TitledItem[];
  audiences: TitledItem[];
  features: TitledItem[];
  faqs: Faq[];
  testimonials: Testimonial[];
  clients: ClientLogo[];
  stats: Stat[];
  packages: Package[];
  team: TeamMember[];
  pages: Page[];
  posts: Post[];
}

const normSite = (s: Any): SiteSettings => ({
  email: opt(s?.email) ?? null,
  phone: opt(s?.phone) ?? null,
  location: s?.location ?? '',
  businessType: s?.businessType || 'Organization',
  address: s?.address && Object.values(s.address).some(Boolean) ? s.address : null,
  hours: list(s?.hours),
  areaServed: opt(s?.areaServed) ?? null,
  social: list(s?.social).filter((x: Any) => x?.label && x?.href),
  budgetRanges: list(s?.budgetRanges),
});
const normSections = (v: Any): Section[] => list(v).map((x: Any) => ({ heading: opt(x.heading), body: list(x.body) }));

function normalise(r: Any, toImg: (v: Any) => Img | null): Bundle {
  return {
    site: normSite(r.site),
    projects: list(r.projects).map((p: Any) => ({
      slug: p.slug,
      name: p.name,
      category: p.category ?? '',
      status: opt(p.status),
      summary: p.summary ?? '',
      scope: list(p.scope),
      url: opt(p.url),
      image: toImg(p.image),
      imageAlt: p.imageAlt ?? p.name,
      placeholderLabel: opt(p.placeholderLabel),
      caseStudy: p.caseStudy
        ? {
            brief: opt(p.caseStudy.brief),
            approach: list(p.caseStudy.approach).filter(Boolean),
            outcome: opt(p.caseStudy.outcome),
            gallery: list(p.caseStudy.gallery).map((g: Any) => ({ ...g, image: toImg(g.image) })),
          }
        : undefined,
    })),
    services: list(r.services),
    processSteps: list(r.processSteps),
    practices: list(r.practices),
    values: list(r.values),
    audiences: list(r.audiences),
    features: list(r.features),
    faqs: list(r.faqs),
    testimonials: verified(list(r.testimonials)),
    clients: verified(list(r.clients)).map((c: Any) => ({ name: c.name, url: opt(c.url), logo: toImg(c.logo) })),
    stats: verified(list(r.stats)),
    packages: list(r.packages),
    team: list(r.team).map((t: Any) => ({ ...t, photo: toImg(t.photo), photoAlt: t.photoAlt ?? t.name })),
    pages: list(r.pages).map((p: Any) => ({ ...p, description: p.description ?? '', updated: opt(p.updated), sections: normSections(p.sections) })),
    posts: list(r.posts).map((p: Any) => ({ ...p, cover: toImg(p.cover), coverAlt: p.coverAlt ?? p.title, sections: normSections(p.sections) })),
  };
}

async function loadSanity(): Promise<Bundle> {
  const { sanityClient } = await import('./sanity');
  const r: Any = await sanityClient.fetch(QUERY);
  if (!r?.site) {
    throw new Error(
      'CONTENT_SOURCE=sanity but Site settings were not found in Sanity. Run the migration (see SETUP.md) or set CONTENT_SOURCE=local.',
    );
  }
  return normalise(r, sanityImg);
}

// One load per build, shared by every page and component.
let bundle: Promise<Bundle> | undefined;
const load = () => (bundle ??= contentSource === 'sanity' ? loadSanity() : Promise.resolve(normalise(raw, localImg)));

/* ---------- Public API ---------- */
export const getContent = load;
export const getSite = async () => (await load()).site;
export const getProjects = async () => (await load()).projects;
export const getServices = async () => {
  const all = (await load()).services;
  const primary = all.filter((s) => s.tier !== 'secondary');
  return {
    primary,
    secondary: all.filter((s) => s.tier === 'secondary').map((s) => s.name),
    serviceOptions: [...primary.map((s) => s.name), 'Something else'],
  };
};
export const getPages = async () => (await load()).pages;
export const getPosts = async () =>
  [...(await load()).posts].sort((a, b) => (a.date < b.date ? 1 : -1));
