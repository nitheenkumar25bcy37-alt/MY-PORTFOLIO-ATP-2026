import { NAV_SECTIONS, type SectionId } from '../data/portfolioData';

export interface ParsedRoute {
  page: SectionId;
  writeupSlug: string | null;
}

const VALID_PAGES = new Set<SectionId>(NAV_SECTIONS.map((item) => item.id));

/**
 * Parses a browser pathname (and optional legacy hash) into a strongly typed page route.
 * Supports:
 * - "/" or "/home" -> { page: "home", writeupSlug: null }
 * - "/about", "/education", "/skills", "/projects", "/learning", "/contact"
 * - "/writeups" and "/writeups/:slug"
 * - Legacy "#section" hashes when pathname is "/"
 */
export function parsePortfolioRoute(
  pathname: string,
  hash = ''
): ParsedRoute {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/' || cleanPath === '/index.html') {
    const cleanHash = hash.replace(/^#\/?/, '').trim().toLowerCase();
    if (cleanHash.startsWith('writeups/')) {
      const slug = decodeURIComponent(cleanHash.slice('writeups/'.length)).trim();
      return { page: 'writeups', writeupSlug: slug || null };
    }
    if (VALID_PAGES.has(cleanHash as SectionId)) {
      return { page: cleanHash as SectionId, writeupSlug: null };
    }
    return { page: 'home', writeupSlug: null };
  }

  const segments = cleanPath
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) {
    return { page: 'home', writeupSlug: null };
  }

  const first = segments[0].toLowerCase();

  if (first === 'writeups' || first === 'blog' || first === 'blogs') {
    const slug = segments[1] ? decodeURIComponent(segments[1]) : null;
    return { page: 'writeups', writeupSlug: slug };
  }

  if (VALID_PAGES.has(first as SectionId)) {
    return { page: first as SectionId, writeupSlug: null };
  }

  return { page: 'home', writeupSlug: null };
}

/**
 * Builds the canonical URL path for a given page and optional writeup slug.
 */
export function buildPortfolioPath(
  page: SectionId,
  writeupSlug?: string | null
): string {
  if (page === 'home') return '/';
  if (page === 'writeups' && writeupSlug) {
    return `/writeups/${encodeURIComponent(writeupSlug)}`;
  }
  return `/${page}`;
}

/**
 * Computes a concise browser tab title for the current page.
 */
export function getPageDocumentTitle(
  page: SectionId,
  writeupTitle?: string
): string {
  const base = 'Nitheen Kumar — Cybersecurity Portfolio';
  if (page === 'home') return base;
  if (page === 'writeups' && writeupTitle) {
    return `${writeupTitle} · Writeups — Nitheen Kumar`;
  }
  const nav = NAV_SECTIONS.find((n) => n.id === page);
  return nav ? `${nav.label} — Nitheen Kumar` : base;
}

/**
 * Generates a URL-safe slug from a writeup title.
 */
export function slugifyTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'untitled-writeup';
}

/**
 * Estimates reading time from plain body text (~200 wpm).
 */
export function estimateReadTime(body: string): string {
  const words = body
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}
