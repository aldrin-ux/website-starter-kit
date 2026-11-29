/** Image URL helpers for Sanity images and share (Open Graph) thumbnails. */
import type { Img } from './content';
import { urlFor } from './sanity';

const WIDTHS = [640, 960, 1280, 1600, 2000];

/** Responsive srcset for a Sanity image cropped to `ratio` (width / height), respecting its hotspot. */
export function sanitySrcset(img: Extract<Img, { kind: 'sanity' }>, ratio: number) {
  const widths = WIDTHS.filter((w) => w <= img.width);
  if (!widths.length) widths.push(img.width);
  const url = (w: number) =>
    urlFor(img.source).width(w).height(Math.round(w / ratio)).fit('crop').auto('format').quality(80).url();
  const largest = widths[widths.length - 1];
  return {
    src: url(Math.min(1280, largest)),
    srcset: widths.map((w) => `${url(w)} ${w}w`).join(', '),
    width: largest,
    height: Math.round(largest / ratio),
  };
}

/** Absolute-or-root URL plus true dimensions for an og:image. */
export function shareImage(img: Img | null): { src: string; width: number; height: number } | undefined {
  if (!img) return undefined;
  if (img.kind === 'local') return { src: img.meta.src, width: img.meta.width, height: img.meta.height };
  return { src: urlFor(img.source).width(1200).height(630).fit('crop').auto('format').url(), width: 1200, height: 630 };
}

