import { ArrowUpRight, BookOpen, Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DecryptHeading } from '../components/DecryptHeading';
import { LiquidButton, LiquidLink } from '../components/LiquidButton';
import { PORTFOLIO_DATA, type SectionId } from '../data/portfolioData';
import { buildPortfolioPath } from '../utils/router';
import { PageShell } from './PageShell';

interface HomePageProps {
  reducedMotion: boolean;
  onOpenTerminal: () => void;
  onNavigatePage: (page: SectionId) => void;
}

const DIRECTORY_CARDS: Array<{
  id: SectionId;
  code: string;
  title: string;
  blurb: string;
}> = [
  {
    id: 'about',
    code: '01',
    title: 'About',
    blurb: 'Background, 2027 internship target, and official links.',
  },
  {
    id: 'education',
    code: '02',
    title: 'Education',
    blurb: 'B.Tech CSE (Cyber Security) at IIIT Kottayam & coursework.',
  },
  {
    id: 'skills',
    code: '03',
    title: 'Skills',
    blurb: 'Languages, web stack, network tools, and security toolkit.',
  },
  {
    id: 'projects',
    code: '04',
    title: 'Projects',
    blurb: 'NETRA-Mail, Phishing Shield AI, and SentinelMail AI.',
  },
  {
    id: 'learning',
    code: '05',
    title: 'Learning',
    blurb: 'Packet Journey roadmap, TryHackMe tracks, and certifications.',
  },
  {
    id: 'writeups',
    code: '06',
    title: 'Writeups',
    blurb: 'Security notes, CTF walkthroughs, and engineering blogs.',
  },
];

export function HomePage({
  reducedMotion,
  onOpenTerminal,
  onNavigatePage,
}: HomePageProps) {
  const [typedRole, setTypedRole] = useState(
    reducedMotion ? PORTFOLIO_DATA.roles.join(' · ') : ''
  );
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    const roles = PORTFOLIO_DATA.roles;
    if (reducedMotion) {
      setTypedRole(roles.join(' · '));
      return;
    }

    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timerId = 0;

    const tick = () => {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx += 1;
        setTypedRole(current.slice(0, charIdx));
        if (charIdx === current.length) {
          deleting = true;
          timerId = window.setTimeout(tick, 1700);
          return;
        }
        timerId = window.setTimeout(tick, 55);
      } else {
        charIdx -= 1;
        setTypedRole(current.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          timerId = window.setTimeout(tick, 300);
          return;
        }
        timerId = window.setTimeout(tick, 32);
      }
    };

    tick();
    return () => window.clearTimeout(timerId);
  }, [reducedMotion]);

  return (
    <PageShell
      pageId="home"
      reducedMotion={reducedMotion}
      onNavigatePage={onNavigatePage}
      hidePager
    >
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="grid items-center gap-9 lg:grid-cols-[1.4fr_0.8fr]">
          <div>
            <span
              className="reveal-child mb-2.5 block text-xs font-medium tracking-[0.14em] uppercase"
              style={{
                ['--stagger-index' as string]: 0,
                color: 'var(--accent-text)',
              }}
            >
              {PORTFOLIO_DATA.education.institution}
            </span>

            <div className="reveal-child" style={{ ['--stagger-index' as string]: 1 }}>
              <DecryptHeading
                as="h1"
                text={PORTFOLIO_DATA.name}
                reducedMotion={reducedMotion}
                className="font-display text-balance mt-0 mb-6 text-[clamp(3rem,9vw,7rem)] leading-[0.95] font-bold tracking-[-0.04em]"
              />
            </div>

            <p
              aria-live="polite"
              className="reveal-child mt-0 mb-3 min-h-[1.8em] text-[clamp(1.05rem,2.2vw,1.35rem)] font-bold"
              style={{
                ['--stagger-index' as string]: 2,
                color: 'var(--accent-text)',
              }}
            >
              {typedRole}
              {!reducedMotion && (
                <span
                  aria-hidden="true"
                  className="cursor-blink ml-1 inline-block h-[0.95em] w-[2px] align-middle"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              )}
            </p>

            <p
              className="reveal-child mt-0 mb-7 max-w-[56ch] text-base leading-relaxed"
              style={{
                ['--stagger-index' as string]: 3,
                color: 'var(--text-muted)',
              }}
            >
              {PORTFOLIO_DATA.tagline}
            </p>

            <div
              className="reveal-child mb-7 flex flex-wrap gap-3"
              style={{ ['--stagger-index' as string]: 4 }}
            >
              <LiquidLink
                href={buildPortfolioPath('projects')}
                variant="primary"
                magnetic
                reducedMotion={reducedMotion}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('projects');
                }}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-5 py-3 text-sm font-bold"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                View Projects
              </LiquidLink>

              <LiquidLink
                href={buildPortfolioPath('writeups')}
                variant="surface"
                reducedMotion={reducedMotion}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('writeups');
                }}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-5 py-3 text-sm font-medium"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Read Writeups</span>
              </LiquidLink>

              <LiquidButton
                type="button"
                variant="surface"
                reducedMotion={reducedMotion}
                onClick={onOpenTerminal}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-5 py-3 text-sm font-medium"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              >
                <Terminal className="h-4 w-4" aria-hidden="true" />
                <span>Open Terminal Mode</span>
              </LiquidButton>
            </div>

            <div
              aria-label="Current learning status"
              className="reveal-child inline-flex flex-wrap items-center gap-x-3.5 gap-y-2 rounded-md border px-3.5 py-2.5 text-xs"
              style={{
                ['--stagger-index' as string]: 5,
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text)',
              }}
            >
              <span>
                <strong>Status:</strong> {PORTFOLIO_DATA.statusCard.status}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                ·
              </span>
              <span>
                <strong>Focus:</strong> {PORTFOLIO_DATA.statusCard.focus}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                ·
              </span>
              <span>
                <strong>Next:</strong> {PORTFOLIO_DATA.statusCard.next}
              </span>
            </div>
          </div>

          {/* Profile Portrait Frame */}
          <div
            className="reveal-child relative mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center overflow-hidden rounded-[18px] border"
            style={{
              ['--stagger-index' as string]: 2,
              borderColor: 'var(--border)',
              backgroundColor: '#0A0B0E',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {!photoFailed ? (
              <img
                src={PORTFOLIO_DATA.profilePhoto}
                alt={`${PORTFOLIO_DATA.name} portrait`}
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="block h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 p-6 text-center">
                <span
                  className="font-display text-6xl leading-none font-bold"
                  style={{ color: 'var(--accent-text)' }}
                >
                  {PORTFOLIO_DATA.monogram}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {PORTFOLIO_DATA.name}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Pages Quick Directory */}
        <div
          className="reveal-child mt-16 border-t pt-10"
          style={{
            ['--stagger-index' as string]: 6,
            borderColor: 'var(--border)',
          }}
        >
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <span
              className="text-xs font-medium tracking-[0.14em] uppercase"
              style={{ color: 'var(--accent-text)' }}
            >
              Explore Pages
            </span>
            <a
              href={buildPortfolioPath('contact')}
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('contact');
              }}
              className="text-xs font-medium underline-offset-4 hover:underline"
              style={{ color: 'var(--text-muted)' }}
            >
              Or jump to Contact →
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DIRECTORY_CARDS.map((card) => (
              <a
                key={card.id}
                href={buildPortfolioPath(card.id)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage(card.id);
                }}
                className="group flex flex-col justify-between gap-3 rounded-xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {card.code}.
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: 'var(--text-muted)' }}
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h2
                    className="font-display m-0 mb-1 text-lg font-bold"
                    style={{ color: 'var(--text)' }}
                  >
                    {card.title}
                  </h2>
                  <p
                    className="m-0 text-xs leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {card.blurb}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
