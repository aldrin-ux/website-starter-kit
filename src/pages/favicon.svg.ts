/**
 * Generated favicon: brand initials on the brand ground colour.
 * Replace with a real icon by adding public/favicon.svg and deleting this file.
 */
import type { APIRoute } from 'astro';
import { brand } from '../../brand.config';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const GET: APIRoute = () => {
  const text = esc(brand.initials.slice(0, 2));
  const size = text.length > 1 ? 28 : 38;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${brand.colors.ground}"/><text x="32" y="33" dominant-baseline="central" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="600" font-size="${size}" fill="#ffffff">${text}</text></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
