/**
 * BRAND CONFIG: the one file to change for each new client.
 *
 * Everything visual that differs between clients lives here: name, colours,
 * fonts, logo, loader and optional modules. Pages and components read from
 * this file, so you rarely need to touch them to rebrand.
 *
 * The defaults are deliberately brandless (greys, system font, text
 * wordmark). Fill these values from the homepage canvas approved in the
 * Design phase.
 */
export const brand = {
  /** Business name, used in titles, the wordmark, the footer and structured data. */
  name: '[Site name]',
  /** One or two letters for the generated favicon. */
  initials: 'S',
  /** Default meta description (each page can override it). */
  description: '[One sentence: what the business does and who it is for.]',
  /** <html lang> and the Open Graph locale. */
  lang: 'en',
  ogLocale: 'en_US',

  /**
   * Colours. `ground` is the main dark surface; light sections use `light`
   * and `ink`. Keep text contrast at 4.5:1 or more:
   *   accentInk  sits behind white button text, or is small text on light
   *   accentSoft is small text on `ground`
   */
  colors: {
    ground: '#141414',
    groundDeep: '#0d0d0d',
    groundRaised: '#1f1f1f',
    light: '#ffffff',
    lightAlt: '#f4f4f4',
    ink: '#141414',
    inkMuted: '#555555',
    inkSubtle: '#6b6b6b',
    line: '#dadada',
    accent: '#9a9a9a',
    accentInk: '#3d3d3d',
    accentSoft: '#b8b8b8',
    error: '#c4302b',
  },

  /**
   * Fonts. Use any CSS font stack. To load web fonts, paste a Google Fonts
   * stylesheet URL into `googleFontsHref` and name the families in the stacks.
   */
  fonts: {
    sans: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    heading: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    googleFontsHref: null as string | null,
  },

  /**
   * Logo. Put SVG files in /public and give their paths here, e.g.
   * '/logo-light.svg' for dark backgrounds and '/logo-dark.svg' for light ones.
   * Leave null to show `name` as a plain text wordmark.
   */
  logo: {
    onDark: null as string | null,
    onLight: null as string | null,
    /** Height in px of the logo in the header. */
    height: 24,
  },

  /** Full-screen logo intro, played once per visit. */
  loader: false,
  /** Subtle film-grain overlay. Add /public/grain.png before turning it on. */
  grain: false,

  /** Optional modules. */
  features: {
    /** Blog at /blog/: posts from src/data/posts.ts or Sanity. */
    blog: false,
  },

  /** Main navigation. The CTA button is added after these links. */
  nav: [
    { label: 'Work', href: '/work/' },
    { label: 'Services', href: '/services/' },
    { label: 'About', href: '/about/' },
  ],
  /** Header button and default call to action. */
  cta: { label: 'Get in touch', href: '/contact/' },
  /** Extra links shown in the footer (legal pages, etc.). */
  footerLinks: [
    { label: 'Privacy', href: '/privacy/' },
    { label: 'Terms', href: '/terms/' },
  ],
};

export type Brand = typeof brand;
