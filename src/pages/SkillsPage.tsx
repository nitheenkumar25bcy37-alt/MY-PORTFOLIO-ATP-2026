import { DecryptHeading } from '../components/DecryptHeading';
import { PORTFOLIO_DATA, type SectionId } from '../data/portfolioData';
import { PageShell } from './PageShell';

interface SkillsPageProps {
  reducedMotion: boolean;
  onNavigatePage: (page: SectionId) => void;
}

export function SkillsPage({ reducedMotion, onNavigatePage }: SkillsPageProps) {
  return (
    <PageShell
      pageId="skills"
      reducedMotion={reducedMotion}
      onNavigatePage={onNavigatePage}
    >
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="reveal-child" style={{ ['--stagger-index' as string]: 0 }}>
          <span
            className="mb-2.5 block text-xs font-medium tracking-[0.14em]"
            style={{ color: 'var(--accent-text)' }}
          >
            03. Toolkit
          </span>
          <DecryptHeading
            as="h1"
            text="Skills"
            reducedMotion={reducedMotion}
            className="font-display text-balance mt-0 mb-8 text-[clamp(2.4rem,6.5vw,5rem)] leading-none font-bold tracking-[-0.03em]"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {PORTFOLIO_DATA.skills.map((group, idx) => (
            <div
              key={group.group}
              className="reveal-child rounded-xl border p-6"
              style={{
                ['--stagger-index' as string]: idx + 1,
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h2 className="font-display mt-0 mb-3.5 text-xl font-bold">
                {group.group}
              </h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2"
                    style={{ color: 'var(--text)' }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
