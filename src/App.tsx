import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Navbar } from './components/Navbar';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { TerminalView } from './components/TerminalView';
import {
  type SectionId,
  type ThemeMode,
  type ViewMode,
} from './data/portfolioData';
import { WRITEUPS } from './data/writeups';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { EducationPage } from './pages/EducationPage';
import { HomePage } from './pages/HomePage';
import { LearningPage } from './pages/LearningPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SkillsPage } from './pages/SkillsPage';
import { WriteupsPage } from './pages/WriteupsPage';
import { stepLiquidScroll } from './utils/liquidFlow';
import { computeRevealRadius } from './utils/motionMath';
import {
  buildPortfolioPath,
  getPageDocumentTitle,
  parsePortfolioRoute,
} from './utils/router';

const STORAGE_KEYS = {
  theme: 'nk_portfolio_theme',
  mode: 'nk_portfolio_mode',
};

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  } catch {
    return 'dark';
  }
}

function getInitialRoute() {
  if (typeof window === 'undefined') {
    return { page: 'home' as SectionId, writeupSlug: null as string | null };
  }
  return parsePortfolioRoute(window.location.pathname, window.location.hash);
}

function getInitialMode(initialPage: SectionId): ViewMode {
  // Deep links to any dedicated page open directly in Classic multi-page view
  if (initialPage !== 'home') {
    return 'classic';
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.mode);
    return saved === 'classic' || saved === 'terminal' ? saved : 'terminal';
  } catch {
    return 'terminal';
  }
}

interface ViewTransitionLike {
  ready: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

type CurtainPhase = 'idle' | 'to-classic' | 'to-terminal';

export default function App() {
  const initialRoute = getInitialRoute();
  const initialMode = getInitialMode(initialRoute.page);

  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [mode, setMode] = useState<ViewMode>(initialMode);
  const [renderedMode, setRenderedMode] = useState<ViewMode>(initialMode);
  const [activePage, setActivePage] = useState<SectionId>(initialRoute.page);
  const [renderedPage, setRenderedPage] = useState<SectionId>(initialRoute.page);
  const [activeWriteupSlug, setActiveWriteupSlug] = useState<string | null>(
    initialRoute.writeupSlug
  );
  const [renderedWriteupSlug, setRenderedWriteupSlug] = useState<string | null>(
    initialRoute.writeupSlug
  );
  const [viewPhase, setViewPhase] = useState<'idle' | 'exiting' | 'entering'>(
    'entering'
  );
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>('idle');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const contactNameRef = useRef<HTMLInputElement | null>(null);
  const modeTimerRef = useRef<number | null>(null);
  const curtainTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const syncThemeAttributes = useCallback((nextTheme: ThemeMode) => {
    const root = document.documentElement;
    root.setAttribute('data-theme', nextTheme);
    root.classList.toggle('dark', nextTheme === 'dark');
    root.classList.toggle('light', nextTheme === 'light');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  useEffect(() => {
    syncThemeAttributes(theme);
  }, [theme, syncThemeAttributes]);

  useEffect(() => {
    document.documentElement.setAttribute('data-mode', renderedMode);
    try {
      localStorage.setItem(STORAGE_KEYS.mode, renderedMode);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [renderedMode]);

  // Keep browser tab title synced with the active page or writeup
  useEffect(() => {
    const writeupMatch = activeWriteupSlug
      ? WRITEUPS.find((w) => w.slug === activeWriteupSlug)
      : undefined;
    document.title = getPageDocumentTitle(activePage, writeupMatch?.title);
  }, [activePage, activeWriteupSlug]);

  // Support browser Back / Forward navigation across dedicated pages
  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePortfolioRoute(
        window.location.pathname,
        window.location.hash
      );
      setActivePage(parsed.page);
      setRenderedPage(parsed.page);
      setActiveWriteupSlug(parsed.writeupSlug);
      setRenderedWriteupSlug(parsed.writeupSlug);
      if (parsed.page !== 'home') {
        setMode('classic');
        setRenderedMode('classic');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // High-liquidity damped scroll physics (runs RAF only while scrolling)
  useEffect(() => {
    const root = document.documentElement;

    if (renderedMode !== 'classic') {
      root.style.setProperty('--scroll-skew', '0deg');
      root.style.setProperty('--scroll-lag', '0px');
      root.style.setProperty('--scroll-progress', '0');
      root.style.setProperty('--scroll-drop-scale', '0.7');
      return;
    }

    let lastScrollY = window.scrollY;
    let velocity = 0;
    let rafId: number | null = null;

    const tickLiquidScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const rawDelta = scrollY - lastScrollY;
      lastScrollY = scrollY;

      const next = stepLiquidScroll(velocity, rawDelta, scrollY, maxScroll);
      velocity = next.velocity;

      root.style.setProperty('--scroll-progress', String(next.progress));

      if (!reducedMotion) {
        root.style.setProperty('--scroll-skew', `${next.skewDeg}deg`);
        root.style.setProperty('--scroll-lag', `${next.lagPx}px`);
        const dropScale = Math.min(1.45, 0.72 + Math.abs(next.velocity) * 0.015);
        root.style.setProperty('--scroll-drop-scale', dropScale.toFixed(2));
      } else {
        root.style.setProperty('--scroll-skew', '0deg');
        root.style.setProperty('--scroll-lag', '0px');
        root.style.setProperty('--scroll-drop-scale', '0.8');
      }

      if (velocity !== 0 && !reducedMotion) {
        rafId = window.requestAnimationFrame(tickLiquidScroll);
      } else {
        rafId = null;
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tickLiquidScroll);
      }
    };

    tickLiquidScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      root.style.setProperty('--scroll-skew', '0deg');
      root.style.setProperty('--scroll-lag', '0px');
    };
  }, [renderedMode, renderedPage, renderedWriteupSlug, reducedMotion]);

  const pushRouteUrl = useCallback(
    (page: SectionId, writeupSlug: string | null = null) => {
      const targetPath = buildPortfolioPath(page, writeupSlug);
      if (window.location.pathname !== targetPath || window.location.hash) {
        try {
          window.history.pushState(null, '', targetPath);
        } catch {
          // Fallback silently in sandboxed origins
        }
      }
    },
    []
  );

  // Smooth dedicated-page navigation (loads the clicked page cleanly at scroll top)
  const navigateToPage = useCallback(
    (
      nextPage: SectionId,
      options?: {
        writeupSlug?: string | null;
        focusContact?: boolean;
      }
    ) => {
      const nextSlug = options?.writeupSlug ?? null;

      if (modeTimerRef.current !== null) {
        window.clearTimeout(modeTimerRef.current);
      }
      if (curtainTimerRef.current !== null) {
        window.clearTimeout(curtainTimerRef.current);
      }

      pushRouteUrl(nextPage, nextSlug);
      setActivePage(nextPage);
      setActiveWriteupSlug(nextSlug);

      const switchingFromTerminal = renderedMode !== 'classic';

      // Already on the exact same page & writeup
      if (
        !switchingFromTerminal &&
        nextPage === renderedPage &&
        nextSlug === renderedWriteupSlug
      ) {
        window.scrollTo({
          top: 0,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
        if (options?.focusContact) {
          window.setTimeout(() => contactNameRef.current?.focus(), 140);
        }
        return;
      }

      setMode('classic');

      if (reducedMotion) {
        setRenderedMode('classic');
        setRenderedPage(nextPage);
        setRenderedWriteupSlug(nextSlug);
        setViewPhase('idle');
        window.scrollTo({ top: 0, behavior: 'auto' });
        if (options?.focusContact) {
          window.setTimeout(() => contactNameRef.current?.focus(), 60);
        }
        return;
      }

      if (switchingFromTerminal) {
        setCurtainPhase('idle');
        window.requestAnimationFrame(() => {
          setCurtainPhase('to-classic');
        });
      }

      setViewPhase('exiting');
      const swapDelay = switchingFromTerminal ? 270 : 150;

      modeTimerRef.current = window.setTimeout(() => {
        setRenderedMode('classic');
        setRenderedPage(nextPage);
        setRenderedWriteupSlug(nextSlug);
        setViewPhase('entering');
        window.scrollTo({ top: 0, behavior: 'auto' });

        if (options?.focusContact) {
          window.setTimeout(() => contactNameRef.current?.focus(), 160);
        }

        modeTimerRef.current = window.setTimeout(() => {
          setViewPhase('idle');
        }, 560);
      }, swapDelay);

      if (switchingFromTerminal) {
        curtainTimerRef.current = window.setTimeout(() => {
          setCurtainPhase('idle');
        }, 720);
      }
    },
    [
      renderedMode,
      renderedPage,
      renderedWriteupSlug,
      reducedMotion,
      pushRouteUrl,
    ]
  );

  // High-liquidity Mode Switch (Terminal <-> Classic): SVG wave curtain + elastic blur morph
  const switchModeSmooth = useCallback(
    (
      nextMode: ViewMode,
      options?: {
        page?: SectionId;
        writeupSlug?: string | null;
        focusContact?: boolean;
      }
    ) => {
      if (nextMode === 'classic' && options?.page) {
        navigateToPage(options.page, {
          writeupSlug: options.writeupSlug ?? null,
          focusContact: options.focusContact,
        });
        return;
      }

      if (nextMode === renderedMode) {
        return;
      }

      if (modeTimerRef.current !== null) {
        window.clearTimeout(modeTimerRef.current);
      }
      if (curtainTimerRef.current !== null) {
        window.clearTimeout(curtainTimerRef.current);
      }

      setMode(nextMode);

      if (reducedMotion) {
        setRenderedMode(nextMode);
        setViewPhase('idle');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      const nextCurtain: CurtainPhase =
        nextMode === 'classic' ? 'to-classic' : 'to-terminal';
      setCurtainPhase('idle');
      window.requestAnimationFrame(() => {
        setCurtainPhase(nextCurtain);
      });

      setViewPhase('exiting');
      modeTimerRef.current = window.setTimeout(() => {
        setRenderedMode(nextMode);
        setViewPhase('entering');
        window.scrollTo({ top: 0, behavior: 'auto' });

        modeTimerRef.current = window.setTimeout(() => {
          setViewPhase('idle');
        }, 600);
      }, 270);

      curtainTimerRef.current = window.setTimeout(() => {
        setCurtainPhase('idle');
      }, 720);
    },
    [renderedMode, reducedMotion, navigateToPage]
  );

  useEffect(() => {
    return () => {
      if (modeTimerRef.current !== null) {
        window.clearTimeout(modeTimerRef.current);
      }
      if (curtainTimerRef.current !== null) {
        window.clearTimeout(curtainTimerRef.current);
      }
    };
  }, []);

  // Circular reveal theme toggle using View Transitions API with 400ms crossfade fallback
  const applyThemeWithTransition = useCallback(
    (nextTheme: ThemeMode, origin?: { x: number; y: number }) => {
      if (nextTheme === theme) return;

      const doc = document as DocumentWithViewTransition;
      const cx = origin?.x ?? window.innerWidth - 72;
      const cy = origin?.y ?? 34;

      if (reducedMotion) {
        syncThemeAttributes(nextTheme);
        setTheme(nextTheme);
        return;
      }

      if (typeof doc.startViewTransition === 'function') {
        const endRadius = computeRevealRadius(
          cx,
          cy,
          window.innerWidth,
          window.innerHeight
        );

        const transition = doc.startViewTransition(() => {
          syncThemeAttributes(nextTheme);
          flushSync(() => {
            setTheme(nextTheme);
          });
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${cx}px ${cy}px)`,
                  `circle(${endRadius}px at ${cx}px ${cy}px)`,
                ],
              },
              {
                duration: 520,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Fallback already applied
          });
        return;
      }

      document.documentElement.classList.add('theme-crossfade');
      syncThemeAttributes(nextTheme);
      setTheme(nextTheme);
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-crossfade');
      }, 420);
    },
    [theme, reducedMotion, syncThemeAttributes]
  );

  const handleSwitchToClassic = useCallback(
    (
      page?: SectionId,
      focusContact = false,
      writeupSlug: string | null = null
    ) => {
      navigateToPage(page ?? 'home', { focusContact, writeupSlug });
    },
    [navigateToPage]
  );

  const handleNavPageClick = useCallback(
    (page: SectionId, writeupSlug: string | null = null) => {
      navigateToPage(page, { writeupSlug });
    },
    [navigateToPage]
  );

  const stageClass =
    viewPhase === 'exiting'
      ? 'view-stage view-stage-exiting'
      : viewPhase === 'entering'
      ? 'view-stage view-stage-entering'
      : 'view-stage';

  const renderDedicatedPage = () => {
    switch (renderedPage) {
      case 'about':
        return (
          <AboutPage
            reducedMotion={reducedMotion}
            onNavigatePage={(p) => handleNavPageClick(p)}
          />
        );
      case 'education':
        return (
          <EducationPage
            reducedMotion={reducedMotion}
            onNavigatePage={(p) => handleNavPageClick(p)}
          />
        );
      case 'skills':
        return (
          <SkillsPage
            reducedMotion={reducedMotion}
            onNavigatePage={(p) => handleNavPageClick(p)}
          />
        );
      case 'projects':
        return (
          <ProjectsPage
            reducedMotion={reducedMotion}
            onNavigatePage={(p) => handleNavPageClick(p)}
          />
        );
      case 'learning':
        return (
          <LearningPage
            reducedMotion={reducedMotion}
            onNavigatePage={(p) => handleNavPageClick(p)}
          />
        );
      case 'writeups':
        return (
          <WriteupsPage
            activeSlug={renderedWriteupSlug}
            reducedMotion={reducedMotion}
            onNavigatePage={(p, slug) => handleNavPageClick(p, slug ?? null)}
          />
        );
      case 'contact':
        return (
          <ContactPage
            reducedMotion={reducedMotion}
            contactNameRef={contactNameRef}
            onNavigatePage={(p) => handleNavPageClick(p)}
          />
        );
      case 'home':
      default:
        return (
          <HomePage
            reducedMotion={reducedMotion}
            onOpenTerminal={() => switchModeSmooth('terminal')}
            onNavigatePage={(p) => handleNavPageClick(p)}
          />
        );
    }
  };

  return (
    <div className="liquid-scroll-body relative min-h-screen">
      {/* Global SVG Gooey Filter applied ONLY to liquid fill/thumb/rail layers, never text */}
      <svg
        aria-hidden="true"
        focusable="false"
        style={{
          position: 'absolute',
          width: 0,
          height: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <filter id="liquid-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      {/* Organic Liquid Wave Curtain for Terminal <-> Classic Mode Shifts */}
      <div
        aria-hidden="true"
        data-testid="liquid-mode-curtain"
        data-phase={curtainPhase}
        className="liquid-mode-curtain"
      >
        <svg
          className="liquid-curtain-wave"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="liquid-wave-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 214, 10, 0.38)" />
              <stop offset="28%" stopColor="rgba(255, 214, 10, 0.12)" />
              <stop offset="72%" stopColor="rgba(255, 214, 10, 0.10)" />
              <stop offset="100%" stopColor="rgba(255, 214, 10, 0.36)" />
            </linearGradient>
          </defs>
          <path
            d="M0,180 C260,70 520,270 760,170 C1020,70 1240,230 1440,145 L1440,740 C1180,830 940,650 680,755 C420,855 200,685 0,770 Z"
            fill="var(--bg)"
            fillOpacity="0.82"
          />
          <path
            d="M0,200 C300,90 540,295 820,185 C1080,85 1260,245 1440,165 L1440,720 C1160,810 920,630 660,735 C400,835 180,665 0,750 Z"
            fill="url(#liquid-wave-grad)"
            stroke="rgba(255, 214, 10, 0.65)"
            strokeWidth="3"
          />
        </svg>
      </div>

      <a
        href="#main-content"
        className="fixed -top-24 left-4 z-[9999] rounded-md px-4 py-2.5 text-xs font-bold transition-all focus:top-4"
        style={{
          backgroundColor: 'var(--accent)',
          color: 'var(--accent-ink)',
        }}
      >
        Skip to content
      </a>

      <StarfieldCanvas theme={theme} reducedMotion={reducedMotion} />

      <Navbar
        mode={mode}
        theme={theme}
        activeSection={activePage}
        reducedMotion={reducedMotion}
        onModeChange={(nextMode) => switchModeSmooth(nextMode)}
        onThemeToggle={(origin) =>
          applyThemeWithTransition(theme === 'dark' ? 'light' : 'dark', origin)
        }
        onNavigateSection={(page) => handleNavPageClick(page)}
      />

      <main id="main-content" className="relative z-[1] pt-[68px]">
        <div className={stageClass}>
          {renderedMode === 'terminal' ? (
            <TerminalView
              reducedMotion={reducedMotion}
              onSwitchToClassic={handleSwitchToClassic}
              onSetTheme={(nextTheme) => applyThemeWithTransition(nextTheme)}
              onSetMode={(nextMode) => switchModeSmooth(nextMode)}
            />
          ) : (
            renderDedicatedPage()
          )}
        </div>
      </main>
    </div>
  );
}
