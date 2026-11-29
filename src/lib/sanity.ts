/**
 * Sanity client + image URL helper. Only fetches when CONTENT_SOURCE=sanity.
 * Reads published content from a public dataset at build time (no token needed).
 * Set SANITY_PROJECT_ID (and optionally SANITY_DATASET) in .env and in Netlify.
 */
import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';

export const sanityConfig = {
  // Placeholder keeps local-only builds working before a Sanity project exists.
  projectId: import.meta.env.SANITY_PROJECT_ID || 'not-configured',
  dataset: import.meta.env.SANITY_DATASET || 'production',
  apiVersion: '2025-02-19',
};

// useCdn: false: builds should always see the latest published content.
export const sanityClient = createClient({ ...sanityConfig, useCdn: false, perspective: 'published' });

const builder = imageUrlBuilder(sanityClient);
export type SanityImageSource = Parameters<typeof builder.image>[0];
export const urlFor = (source: SanityImageSource) => builder.image(source);
