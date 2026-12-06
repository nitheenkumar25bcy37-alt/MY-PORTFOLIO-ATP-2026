import { ExternalLink } from 'lucide-react';
import { DecryptHeading } from '../components/DecryptHeading';
import { PORTFOLIO_DATA, type SectionId } from '../data/portfolioData';
import { PageShell } from './PageShell';

interface AboutPageProps {
  reducedMotion: boolean;
  onNavigatePage: (page: SectionId) => void;
}

export function AboutPage({ reducedMotion, onNavigatePage }: AboutPageProps) {
  return (
    <PageShell
      pageId="about"
      reducedMotion={reducedMotion}
      onNavigatePage={onNavigatePage}
    >
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="reveal-child" style={{ ['--stagger-index' as string]: 0 }}>
          <span
            className="mb-2.5 block text-xs font-medium tracking-[0.14em]"
            style={{ color: 'var(--accent-text)' }}
          >
            01. Profile
          </span>
          <DecryptHeading
            as="h1"
            text="About"
            reducedMotion={reducedMotion}
            className="font-display text-balance mt-0 mb-8 text-[clamp(2.4rem,6.5vw,5rem)] leading-none font-bold tracking-[-0.03em]"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div
            className="reveal-child rounded-xl border p-6"
            style={{
              ['--stagger-index' as string]: 1,
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <p className="mt-0 mb-4 text-sm leading-relaxed sm:text-base">
              {PORTFOLIO_DATA.about.summary}
            </p>
            <p
              className="m-0 text-sm font-bold sm:text-base"
              style={{ color: 'var(--accent-text)' }}
            >
              {PORTFOLIO_DATA.about.goal}
            </p>
          </div>

          <div
            className="reveal-child rounded-xl border p-6"
            style={{
              ['--stagger-index' as string]: 2,
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h2 className="font-display mt-0 mb-4 text-xl font-bold">Links</h2>
            <ul className="grid gap-3">
              {Object.values(PORTFOLIO_DATA.links).map((link) => {
                const isExternal = link.url.startsWith('http');
                return (
                  <li
                    key={link.label}
                    className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 last:border-b-0 last:pb-0"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span
                      className="text-xs font-medium"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {link.label}
                    </span>
                    <a
                      href={link.url}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      <span>{link.handle}</span>
                      {isExternal && (
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
