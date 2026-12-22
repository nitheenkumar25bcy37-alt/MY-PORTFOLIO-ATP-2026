import { DecryptHeading } from '../components/DecryptHeading';
import { PacketRoadmap } from '../components/PacketRoadmap';
import { PORTFOLIO_DATA, type SectionId } from '../data/portfolioData';
import { PageShell } from './PageShell';

interface LearningPageProps {
  reducedMotion: boolean;
  onNavigatePage: (page: SectionId) => void;
}

export function LearningPage({
  reducedMotion,
  onNavigatePage,
}: LearningPageProps) {
  return (
    <PageShell
      pageId="learning"
      reducedMotion={reducedMotion}
      onNavigatePage={onNavigatePage}
    >
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="reveal-child" style={{ ['--stagger-index' as string]: 0 }}>
          <span
            className="mb-2.5 block text-xs font-medium tracking-[0.14em]"
            style={{ color: 'var(--accent-text)' }}
          >
            05. TryHackMe &amp; Roadmap
          </span>
          <DecryptHeading
            as="h1"
            text="Learning"
            reducedMotion={reducedMotion}
            className="font-display text-balance mt-0 mb-8 text-[clamp(2.4rem,6.5vw,5rem)] leading-none font-bold tracking-[-0.03em]"
          />
        </div>

        <div className="grid items-start gap-8 md:grid-cols-2">
          <div className="reveal-child" style={{ ['--stagger-index' as string]: 1 }}>
            <h2 className="font-display mt-0 mb-1.5 text-xl font-bold">
              Packet Journey
            </h2>
            <p className="mt-0 text-sm" style={{ color: 'var(--text-muted)' }}>
              Scroll to trace the packet. Click any node to inspect what I am
              doing here.
            </p>
            <PacketRoadmap
              nodes={PORTFOLIO_DATA.learning.packetJourney}
              reducedMotion={reducedMotion}
            />
          </div>

          <div className="grid gap-5">
            <div
              className="reveal-child rounded-xl border p-6"
              style={{
                ['--stagger-index' as string]: 2,
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h2 className="font-display mt-0 mb-4 text-xl font-bold">
                TryHackMe Track
              </h2>
              <ul className="grid gap-3">
                {PORTFOLIO_DATA.learning.tryHackMe.map((item) => {
                  const isActive =
                    item.status === 'Done' || item.status === 'In Progress';
                  return (
                    <li
                      key={item.name}
                      className="flex items-center justify-between gap-3 border-b pb-2.5 text-sm last:border-b-0 last:pb-0"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <span>{item.name}</span>
                      <span
                        className="text-xs font-medium"
                        style={{
                          color: isActive
                            ? 'var(--accent-text)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {item.status}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div
              className="reveal-child rounded-xl border p-6"
              style={{
                ['--stagger-index' as string]: 3,
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h2 className="font-display mt-0 mb-4 text-xl font-bold">
                Certifications
              </h2>
              <ul className="grid gap-3">
                {PORTFOLIO_DATA.certifications.map((cert) => (
                  <li
                    key={cert.name}
                    className="flex items-center justify-between gap-3 border-b pb-2.5 text-sm last:border-b-0 last:pb-0"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span>{cert.name}</span>
                    <span
                      className="text-xs font-medium"
                      style={{
                        color:
                          cert.status === 'Completed'
                            ? 'var(--accent-text)'
                            : 'var(--text-muted)',
                      }}
                    >
                      {cert.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
