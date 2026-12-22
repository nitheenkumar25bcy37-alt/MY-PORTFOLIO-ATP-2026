import { ChevronDown, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { DecryptHeading } from '../components/DecryptHeading';
import { LiquidButton, LiquidLink } from '../components/LiquidButton';
import { PORTFOLIO_DATA, type SectionId } from '../data/portfolioData';
import { PageShell } from './PageShell';

interface ProjectsPageProps {
  reducedMotion: boolean;
  onNavigatePage: (page: SectionId) => void;
}

export function ProjectsPage({
  reducedMotion,
  onNavigatePage,
}: ProjectsPageProps) {
  const [openProjectIds, setOpenProjectIds] = useState<Record<string, boolean>>({});

  const toggleProject = (id: string) => {
    setOpenProjectIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <PageShell
      pageId="projects"
      reducedMotion={reducedMotion}
      onNavigatePage={onNavigatePage}
    >
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="reveal-child" style={{ ['--stagger-index' as string]: 0 }}>
          <span
            className="mb-2.5 block text-xs font-medium tracking-[0.14em]"
            style={{ color: 'var(--accent-text)' }}
          >
            04. Security Builds
          </span>
          <DecryptHeading
            as="h1"
            text="Projects"
            reducedMotion={reducedMotion}
            className="font-display text-balance mt-0 mb-8 text-[clamp(2.4rem,6.5vw,5rem)] leading-none font-bold tracking-[-0.03em]"
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {PORTFOLIO_DATA.projects.map((proj, idx) => {
            const isOpen = Boolean(openProjectIds[proj.id]);
            return (
              <article
                key={proj.id}
                className="reveal-child flex flex-col justify-between gap-4 rounded-xl border p-6"
                style={{
                  ['--stagger-index' as string]: idx + 1,
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <h2 className="font-display mt-0 mb-2 text-2xl font-bold">
                    {proj.name}
                  </h2>
                  <p
                    className="mt-0 mb-3.5 text-sm leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {proj.summary}
                  </p>
                  <div
                    className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {proj.tags.map((tag, tIdx) => (
                      <span key={tag} className="inline-flex items-center gap-2">
                        <span>{tag}</span>
                        {tIdx < proj.tags.length - 1 && (
                          <span
                            aria-hidden="true"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div
                    className="flex flex-wrap items-center justify-between gap-2.5 border-t pt-3.5"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    {proj.githubUrl ? (
                      <LiquidLink
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="surface"
                        reducedMotion={reducedMotion}
                        className="inline-flex max-w-[190px] items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--bg)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <span className="truncate">{proj.github}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </LiquidLink>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {proj.github}
                      </span>
                    )}

                    <LiquidButton
                      type="button"
                      variant="surface"
                      reducedMotion={reducedMotion}
                      aria-expanded={isOpen}
                      onClick={() => toggleProject(proj.id)}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        color: 'var(--text)',
                      }}
                    >
                      <span>{isOpen ? 'Hide Details' : 'Details'}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-400 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        style={{
                          transitionTimingFunction:
                            'cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                        aria-hidden="true"
                      />
                    </LiquidButton>
                  </div>

                  <div
                    className="accordion-shell"
                    data-open={isOpen ? 'true' : 'false'}
                  >
                    <div className="accordion-inner">
                      <div
                        className="mt-3 rounded-md border border-dashed p-3 text-xs leading-relaxed"
                        style={{
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <strong style={{ color: 'var(--text)' }}>
                          What I learned:
                        </strong>{' '}
                        {proj.learned}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
}
