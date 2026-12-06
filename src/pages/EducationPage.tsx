import { DecryptHeading } from '../components/DecryptHeading';
import { PORTFOLIO_DATA, type SectionId } from '../data/portfolioData';
import { PageShell } from './PageShell';

interface EducationPageProps {
  reducedMotion: boolean;
  onNavigatePage: (page: SectionId) => void;
}

export function EducationPage({
  reducedMotion,
  onNavigatePage,
}: EducationPageProps) {
  return (
    <PageShell
      pageId="education"
      reducedMotion={reducedMotion}
      onNavigatePage={onNavigatePage}
    >
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="reveal-child" style={{ ['--stagger-index' as string]: 0 }}>
          <span
            className="mb-2.5 block text-xs font-medium tracking-[0.14em]"
            style={{ color: 'var(--accent-text)' }}
          >
            02. Academics
          </span>
          <DecryptHeading
            as="h1"
            text="Education"
            reducedMotion={reducedMotion}
            className="font-display text-balance mt-0 mb-8 text-[clamp(2.4rem,6.5vw,5rem)] leading-none font-bold tracking-[-0.03em]"
          />
        </div>

        <div
          className="reveal-child rounded-xl border p-6"
          style={{
            ['--stagger-index' as string]: 1,
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display mt-0 mb-1 text-2xl font-bold">
                {PORTFOLIO_DATA.education.degree}
              </h2>
              <p
                className="m-0 text-sm font-bold"
                style={{ color: 'var(--accent-text)' }}
              >
                {PORTFOLIO_DATA.education.institution}
              </p>
            </div>
            <div className="tabular-nums text-left sm:text-right">
              <div className="text-sm">
                <strong>CGPA:</strong> {PORTFOLIO_DATA.education.cgpa}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Expected: {PORTFOLIO_DATA.education.expectedGraduation}
              </div>
            </div>
          </div>

          <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <div
              className="mb-2 text-xs font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              Relevant Coursework
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm">
              {PORTFOLIO_DATA.education.coursework.map((course, idx) => (
                <span key={course} className="inline-flex items-center gap-2.5">
                  <span>{course}</span>
                  {idx < PORTFOLIO_DATA.education.coursework.length - 1 && (
                    <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
