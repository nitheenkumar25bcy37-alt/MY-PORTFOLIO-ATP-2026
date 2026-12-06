import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import {
  NAV_SECTIONS,
  PORTFOLIO_DATA,
  type SectionId,
} from '../data/portfolioData';
import { buildPortfolioPath } from '../utils/router';

interface PageShellProps {
  pageId: SectionId;
  reducedMotion: boolean;
  onNavigatePage: (page: SectionId) => void;
  children: ReactNode;
  hidePager?: boolean;
}

export function PageShell({
  pageId,
  reducedMotion,
  onNavigatePage,
  children,
  hidePager = false,
}: PageShellProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (reducedMotion) {
      el.classList.add('is-visible');
      return;
    }
    el.classList.remove('is-visible');
    const raf = window.requestAnimationFrame(() => {
      el.classList.add('is-visible');
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pageId, reducedMotion]);

  const currentIdx = NAV_SECTIONS.findIndex((item) => item.id === pageId);
  const prevItem = currentIdx > 0 ? NAV_SECTIONS[currentIdx - 1] : null;
  const nextItem =
    currentIdx >= 0 && currentIdx < NAV_SECTIONS.length - 1
      ? NAV_SECTIONS[currentIdx + 1]
      : null;

  return (
    <div className="flex min-h-[calc(100vh-68px)] flex-col justify-between">
      <section
        id={pageId}
        ref={sectionRef}
        className="reveal-section flex-1 py-14 lg:py-20"
      >
        {children}

        {!hidePager && (prevItem || nextItem) && (
          <div className="mx-auto mt-14 max-w-[1120px] px-5">
            <nav
              aria-label="Page navigation"
              className="flex flex-wrap items-center justify-between gap-3 border-t pt-6"
              style={{ borderColor: 'var(--border)' }}
            >
              {prevItem ? (
                <a
                  href={buildPortfolioPath(prevItem.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage(prevItem.id);
                  }}
                  className="inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors duration-300 hover:border-[var(--border-strong)]"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text)',
                  }}
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{prevItem.label}</span>
                </a>
              ) : (
                <span />
              )}

              {nextItem && (
                <a
                  href={buildPortfolioPath(nextItem.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage(nextItem.id);
                  }}
                  className="inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors duration-300 hover:border-[var(--border-strong)]"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <span>Next: {nextItem.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </nav>
          </div>
        )}
      </section>

      <footer
        className="relative z-[1] border-t px-5 py-8 text-center text-xs"
        style={{
          borderColor: 'var(--border)',
          color: 'var(--text-muted)',
        }}
      >
        {PORTFOLIO_DATA.name} — {PORTFOLIO_DATA.tagline}
      </footer>
    </div>
  );
}
