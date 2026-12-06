import { Menu, Moon, Sun, X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  NAV_SECTIONS,
  PORTFOLIO_DATA,
  type SectionId,
  type ThemeMode,
  type ViewMode,
} from '../data/portfolioData';
import { computeNavPillMetrics, type PillMetrics } from '../utils/motionMath';
import { LiquidButton } from './LiquidButton';

interface NavbarProps {
  mode: ViewMode;
  theme: ThemeMode;
  activeSection: SectionId;
  reducedMotion: boolean;
  onModeChange: (mode: ViewMode) => void;
  onThemeToggle: (origin?: { x: number; y: number }) => void;
  onNavigateSection: (section: SectionId) => void;
}

export function Navbar({
  mode,
  theme,
  activeSection,
  reducedMotion,
  onModeChange,
  onThemeToggle,
  onNavigateSection,
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hoveredSection, setHoveredSection] = useState<SectionId | null>(null);
  const [pillMetrics, setPillMetrics] = useState<PillMetrics | null>(null);
  const [modeThumb, setModeThumb] = useState<{ x: number; width: number }>({
    x: 0,
    width: 68,
  });
  const [modeMorphing, setModeMorphing] = useState(false);

  const navListRef = useRef<HTMLUListElement | null>(null);
  const linkRefs = useRef<Partial<Record<SectionId, HTMLAnchorElement | null>>>({});
  const themeBtnRef = useRef<HTMLButtonElement | null>(null);
  const modeGroupRef = useRef<HTMLDivElement | null>(null);
  const terminalBtnRef = useRef<HTMLButtonElement | null>(null);
  const classicBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevModeRef = useRef<ViewMode>(mode);

  useEffect(() => {
    if (mode === 'terminal') {
      setDrawerOpen(false);
      setHoveredSection(null);
    }
  }, [mode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const updatePill = useCallback((targetSection: SectionId) => {
    const container = navListRef.current;
    const targetEl = linkRefs.current[targetSection];
    if (!container || !targetEl) return;
    const metrics = computeNavPillMetrics(
      targetEl.getBoundingClientRect(),
      container.getBoundingClientRect()
    );
    setPillMetrics(metrics);
  }, []);

  const updateModeThumb = useCallback(() => {
    const group = modeGroupRef.current;
    const activeBtn =
      mode === 'terminal' ? terminalBtnRef.current : classicBtnRef.current;
    if (!group || !activeBtn) return;
    const groupRect = group.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    // Account for 2px inset on .mode-liquid-track
    setModeThumb({
      x: Math.max(0, Math.round((btnRect.left - groupRect.left - 2) * 10) / 10),
      width: Math.round(btnRect.width * 10) / 10,
    });
  }, [mode]);

  useLayoutEffect(() => {
    updateModeThumb();
    const raf = window.requestAnimationFrame(updateModeThumb);
    return () => window.cancelAnimationFrame(raf);
  }, [mode, updateModeThumb]);

  useEffect(() => {
    if (prevModeRef.current !== mode && !reducedMotion) {
      prevModeRef.current = mode;
      setModeMorphing(true);
      const timer = window.setTimeout(() => setModeMorphing(false), 580);
      return () => window.clearTimeout(timer);
    }
    prevModeRef.current = mode;
  }, [mode, reducedMotion]);

  const pillTarget = hoveredSection ?? activeSection;

  useLayoutEffect(() => {
    if (mode !== 'classic') return;
    updatePill(pillTarget);
    const raf = window.requestAnimationFrame(() => updatePill(pillTarget));
    return () => window.cancelAnimationFrame(raf);
  }, [mode, pillTarget, updatePill]);

  useEffect(() => {
    const onResize = () => {
      updateModeThumb();
      if (mode === 'classic') updatePill(hoveredSection ?? activeSection);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [mode, hoveredSection, activeSection, updatePill, updateModeThumb]);

  const handleLinkClick = (section: SectionId) => {
    setDrawerOpen(false);
    onNavigateSection(section);
  };

  const handleThemeClick = () => {
    const rect = themeBtnRef.current?.getBoundingClientRect();
    if (rect) {
      onThemeToggle({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      onThemeToggle();
    }
  };

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 h-[68px] border-b backdrop-blur-lg transition-colors duration-400"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-5">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              onNavigateSection('home');
            }}
            className="font-display shrink-0 whitespace-nowrap text-[15px] font-bold tracking-tight transition-opacity duration-300 hover:opacity-85 sm:text-base"
            style={{ color: 'var(--text)' }}
          >
            {PORTFOLIO_DATA.name}
          </a>

          {/* Zone 2: Dedicated page links with sliding liquid pill indicator (Classic Mode on Desktop) */}
          {mode === 'classic' && (
            <nav aria-label="Primary navigation" className="hidden lg:block">
              <ul
                ref={navListRef}
                onMouseLeave={() => setHoveredSection(null)}
                className="relative flex items-center gap-0.5 xl:gap-1"
              >
                {pillMetrics && (
                  <li
                    aria-hidden="true"
                    data-testid="nav-liquid-pill"
                    className="nav-liquid-pill"
                    style={{
                      width: `${pillMetrics.width}px`,
                      height: `${pillMetrics.height}px`,
                      transform: `translate3d(${pillMetrics.x}px, ${pillMetrics.y}px, 0)`,
                      opacity: 1,
                    }}
                  />
                )}
                {NAV_SECTIONS.map((item) => {
                  const isHighlighted = pillTarget === item.id;
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id} className="relative z-[1]">
                      <a
                        ref={(el) => {
                          linkRefs.current[item.id] = el;
                        }}
                        href={item.path}
                        aria-current={isActive ? 'page' : undefined}
                        onMouseEnter={() => setHoveredSection(item.id)}
                        onFocus={() => setHoveredSection(item.id)}
                        onBlur={() => setHoveredSection(null)}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                            return;
                          }
                          e.preventDefault();
                          handleLinkClick(item.id);
                        }}
                        className="block shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] transition-colors duration-300 xl:px-3"
                        style={{
                          color: isHighlighted
                            ? 'var(--accent-text)'
                            : 'var(--text-muted)',
                          fontWeight: isActive ? 700 : 500,
                        }}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          {/* Zone 3: High-Liquidity Mode Switcher + Theme Toggle + Mobile Menu */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              ref={modeGroupRef}
              role="group"
              aria-label="View mode"
              className="mode-liquid-group inline-flex rounded-md border p-0.5"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-card)',
              }}
            >
              {/* Gooey sliding liquid capsule behind Terminal | Classic buttons */}
              <div className="mode-liquid-track" aria-hidden="true">
                <div
                  data-testid="mode-liquid-thumb"
                  className={`mode-liquid-thumb ${
                    modeMorphing ? 'is-morphing' : ''
                  }`}
                  style={{
                    width: `${modeThumb.width}px`,
                    transform: `translate3d(${modeThumb.x}px, 0, 0)`,
                  }}
                />
                <div
                  className={`mode-liquid-drop ${
                    modeMorphing ? 'is-morphing' : ''
                  }`}
                  style={{
                    transform: `translate3d(${
                      modeThumb.x + modeThumb.width * 0.5 - 7
                    }px, 0, 0)`,
                  }}
                />
              </div>

              <button
                ref={terminalBtnRef}
                type="button"
                aria-pressed={mode === 'terminal'}
                onClick={() => onModeChange('terminal')}
                className="relative z-[2] shrink-0 whitespace-nowrap rounded-[4px] px-2 py-1.5 text-xs transition-colors duration-400 sm:px-2.5"
                style={{
                  color:
                    mode === 'terminal'
                      ? 'var(--accent-ink)'
                      : 'var(--text-muted)',
                  fontWeight: mode === 'terminal' ? 700 : 500,
                }}
              >
                Terminal
              </button>
              <button
                ref={classicBtnRef}
                type="button"
                aria-pressed={mode === 'classic'}
                onClick={() => onModeChange('classic')}
                className="relative z-[2] shrink-0 whitespace-nowrap rounded-[4px] px-2 py-1.5 text-xs transition-colors duration-400 sm:px-2.5"
                style={{
                  color:
                    mode === 'classic'
                      ? 'var(--accent-ink)'
                      : 'var(--text-muted)',
                  fontWeight: mode === 'classic' ? 700 : 500,
                }}
              >
                Classic
              </button>
            </div>

            <span ref={themeBtnRef as React.RefObject<HTMLSpanElement>}>
              <LiquidButton
                type="button"
                variant="surface"
                reducedMotion={reducedMotion}
                onClick={handleThemeClick}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} color theme`}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text)',
                }}
              >
                {theme === 'dark' ? (
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {theme === 'dark' ? 'Dark' : 'Light'}
                </span>
              </LiquidButton>
            </span>

            {mode === 'classic' && (
              <LiquidButton
                type="button"
                variant="surface"
                reducedMotion={reducedMotion}
                onClick={() => setDrawerOpen((prev) => !prev)}
                aria-label={
                  drawerOpen ? 'Close navigation menu' : 'Open navigation menu'
                }
                aria-expanded={drawerOpen}
                aria-controls="mobile-drawer"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border lg:hidden"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text)',
                }}
              >
                {drawerOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </LiquidButton>
            )}
          </div>
        </div>

        {/* Liquid Scroll Progress Filament along bottom of header in Classic mode */}
        <div
          aria-hidden="true"
          data-testid="header-liquid-rail"
          data-active={mode === 'classic' ? 'true' : 'false'}
          className="header-liquid-rail"
        >
          <div className="header-liquid-bar" />
          <div className="header-liquid-drop" />
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mode === 'classic' && (
        <div
          id="mobile-drawer"
          aria-hidden={!drawerOpen}
          className={`fixed top-[68px] left-0 right-0 z-40 border-b backdrop-blur-md transition-all duration-400 lg:hidden ${
            drawerOpen
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none -translate-y-3 opacity-0'
          }`}
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border)',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <ul className="grid gap-2 px-5 py-4">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    tabIndex={drawerOpen ? 0 : -1}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                        return;
                      }
                      e.preventDefault();
                      handleLinkClick(item.id);
                    }}
                    className="block rounded-md border px-3 py-2.5 text-sm transition-colors duration-300"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--accent-soft)'
                        : 'transparent',
                      borderColor: isActive
                        ? 'var(--border-strong)'
                        : 'transparent',
                      color: isActive ? 'var(--accent-text)' : 'var(--text)',
                      fontWeight: isActive ? 700 : 500,
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
