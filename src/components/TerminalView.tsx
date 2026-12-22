import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  PORTFOLIO_DATA,
  type SectionId,
  type ThemeMode,
  type ViewMode,
} from '../data/portfolioData';
import { WRITEUPS } from '../data/writeups';
import { LiquidButton } from './LiquidButton';

type LineTone = 'default' | 'muted' | 'accent' | 'success' | 'error';

type TerminalEntry =
  | {
      id: string;
      kind: 'line';
      text: string;
      tone: LineTone;
    }
  | {
      id: string;
      kind: 'echo';
      command: string;
    }
  | {
      id: string;
      kind: 'banner';
    };

const TERMINAL_FILES = [
  'about.txt',
  'education.txt',
  'skills.txt',
  'projects.txt',
  'learning.txt',
  'writeups.txt',
  'certs.txt',
  'links.txt',
];

const BASE_COMMANDS = [
  'help',
  'whoami',
  'about',
  'education',
  'skills',
  'projects',
  'project',
  'learning',
  'writeups',
  'writeup',
  'blogs',
  'certs',
  'contact',
  'links',
  'theme',
  'mode',
  'clear',
  'history',
  'ls',
  'cat',
  'goto',
  'sudo',
  'hack',
];

const QUICK_CHIPS = [
  'help',
  'whoami',
  'about',
  'education',
  'skills',
  'projects',
  'learning',
  'writeups',
  'certs',
  'links',
  'contact',
  'hack',
];

const SECTION_TARGETS: SectionId[] = [
  'home',
  'about',
  'education',
  'skills',
  'projects',
  'learning',
  'writeups',
  'contact',
];

interface TerminalViewProps {
  reducedMotion: boolean;
  onSwitchToClassic: (
    section?: SectionId,
    focusContact?: boolean,
    writeupSlug?: string | null
  ) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onSetMode: (mode: ViewMode) => void;
}

export function TerminalView({
  reducedMotion,
  onSwitchToClassic,
  onSetTheme,
  onSetMode,
}: TerminalViewProps) {
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState(-1);

  const outputRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const entryCounter = useRef(0);
  const timersRef = useRef<number[]>([]);

  const nextId = () => {
    entryCounter.current += 1;
    return `term-${entryCounter.current}`;
  };

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const pushLine = (text: string, tone: LineTone = 'default') => {
    setEntries((prev) => [...prev, { id: nextId(), kind: 'line', text, tone }]);
  };

  const pushEcho = (command: string) => {
    setEntries((prev) => [...prev, { id: nextId(), kind: 'echo', command }]);
  };

  const pushBanner = () => {
    setEntries((prev) => [...prev, { id: nextId(), kind: 'banner' }]);
  };

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [entries]);

  useEffect(() => {
    clearTimers();
    setEntries([]);

    const bootLines = [
      '[BOOT] Initializing nk-sec session...',
      '[OK]   Loading portfolio profile...',
      '[OK]   Mounting /home/nk/portfolio...',
    ];

    if (reducedMotion) {
      setEntries([
        ...bootLines.map((text) => ({
          id: nextId(),
          kind: 'line' as const,
          text,
          tone: 'muted' as const,
        })),
        { id: nextId(), kind: 'banner' as const },
      ]);
      return;
    }

    bootLines.forEach((line, i) => {
      const t = window.setTimeout(() => {
        pushLine(line, 'muted');
        if (i === bootLines.length - 1) {
          const bannerTimer = window.setTimeout(() => {
            pushBanner();
          }, 160);
          timersRef.current.push(bannerTimer);
        }
      }, i * 150);
      timersRef.current.push(t);
    });

    return () => clearTimers();
  }, [reducedMotion]);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
    return () => window.clearTimeout(focusTimer);
  }, []);

  const executeCommand = (raw: string, recordHistory = true) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    if (recordHistory) {
      setCmdHistory((prev) => {
        const next = [...prev, trimmed];
        setHistoryCursor(next.length);
        return next;
      });
    }

    pushEcho(trimmed);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').trim();

    switch (cmd) {
      case 'help': {
        pushLine('Available commands:', 'accent');
        pushLine('  whoami            — short identity & focus');
        pushLine('  about             — background & goal');
        pushLine('  education         — degree, CGPA & coursework');
        pushLine('  skills            — grouped technical skills');
        pushLine('  projects          — list projects');
        pushLine('  project <name>    — details for a project (e.g. project netra-mail)');
        pushLine('  learning          — TryHackMe roadmap & 2027 goal');
        pushLine('  writeups          — list security writeups & notes');
        pushLine('  writeup <slug>    — open a writeup page directly');
        pushLine('  certs             — certifications list');
        pushLine('  links             — GitHub, LinkedIn, Email');
        pushLine('  contact           — open the contact page');
        pushLine('  ls / cat <file>   — inspect virtual files (e.g. cat about.txt)');
        pushLine('  goto <page>       — open a dedicated page (e.g. goto writeups)');
        pushLine('  theme dark|light  — switch color theme');
        pushLine('  mode classic      — switch to classic multi-page view');
        pushLine('  history / clear   — command history or clear screen');
        break;
      }

      case 'whoami': {
        pushLine(`${PORTFOLIO_DATA.name} — ${PORTFOLIO_DATA.tagline}`, 'accent');
        pushLine(`Roles: ${PORTFOLIO_DATA.roles.join(' | ')}`);
        pushLine(
          `Status: ${PORTFOLIO_DATA.statusCard.status} | Focus: ${PORTFOLIO_DATA.statusCard.focus} | Next: ${PORTFOLIO_DATA.statusCard.next}`,
          'muted'
        );
        break;
      }

      case 'about': {
        pushLine(PORTFOLIO_DATA.about.summary);
        pushLine(PORTFOLIO_DATA.about.goal, 'accent');
        break;
      }

      case 'education': {
        pushLine(
          `${PORTFOLIO_DATA.education.degree} — ${PORTFOLIO_DATA.education.institution}`,
          'accent'
        );
        pushLine(
          `CGPA: ${PORTFOLIO_DATA.education.cgpa} | Expected Graduation: ${PORTFOLIO_DATA.education.expectedGraduation}`
        );
        pushLine(
          `Coursework: ${PORTFOLIO_DATA.education.coursework.join(', ')}`,
          'muted'
        );
        break;
      }

      case 'skills': {
        PORTFOLIO_DATA.skills.forEach((group) => {
          pushLine(`${group.group}: ${group.items.join(', ')}`);
        });
        break;
      }

      case 'projects': {
        PORTFOLIO_DATA.projects.forEach((p) => {
          pushLine(`• ${p.name} (${p.id}) — ${p.summary}`, 'accent');
          pushLine(`  Tags: ${p.tags.join(', ')} | ${p.githubUrl || p.github}`, 'muted');
        });
        pushLine("Tip: run 'project <name>' for details.", 'muted');
        break;
      }

      case 'project': {
        if (!arg) {
          pushLine('Usage: project <name> (e.g. project netra-mail)', 'error');
          break;
        }
        const q = arg.toLowerCase();
        const proj = PORTFOLIO_DATA.projects.find(
          (p) => p.id.toLowerCase() === q || p.name.toLowerCase().includes(q)
        );
        if (!proj) {
          pushLine(
            `Project '${arg}' not found. Try 'projects' to see available IDs.`,
            'error'
          );
          break;
        }
        pushLine(proj.name, 'accent');
        pushLine(`Summary: ${proj.summary}`);
        pushLine(`Tech: ${proj.tags.join(', ')}`);
        pushLine(`Source: ${proj.githubUrl || proj.github}`, 'muted');
        pushLine(`What I learned: ${proj.learned}`);
        break;
      }

      case 'learning': {
        pushLine(`Goal: ${PORTFOLIO_DATA.learning.goal}`, 'accent');
        PORTFOLIO_DATA.learning.tryHackMe.forEach((item) => {
          pushLine(`  [${item.status.toUpperCase()}] ${item.name}`);
        });
        break;
      }

      case 'writeups':
      case 'blogs': {
        WRITEUPS.forEach((w) => {
          pushLine(`• [${w.category}] ${w.title}`, 'accent');
          pushLine(`  Slug: ${w.slug} | ${w.date} · ${w.readTime}`, 'muted');
        });
        pushLine("Tip: run 'writeup <slug>' or 'goto writeups' to open the page.", 'muted');
        break;
      }

      case 'writeup': {
        if (!arg) {
          pushLine('Opening Writeups page...', 'success');
          onSwitchToClassic('writeups');
          break;
        }
        const q = arg.toLowerCase();
        const post = WRITEUPS.find(
          (w) => w.slug.toLowerCase() === q || w.title.toLowerCase().includes(q)
        );
        if (!post) {
          pushLine(
            `Writeup '${arg}' not found. Run 'writeups' to see available slugs.`,
            'error'
          );
          break;
        }
        pushLine(`Opening writeup: ${post.title}...`, 'success');
        onSwitchToClassic('writeups', false, post.slug);
        break;
      }

      case 'certs': {
        PORTFOLIO_DATA.certifications.forEach((c) => {
          pushLine(`• ${c.name} (${c.status})`);
        });
        break;
      }

      case 'links': {
        Object.values(PORTFOLIO_DATA.links).forEach((l) => {
          pushLine(`${l.label}: ${l.handle} — ${l.url}`);
        });
        break;
      }

      case 'ls': {
        pushLine(TERMINAL_FILES.join('   '), 'accent');
        break;
      }

      case 'cat': {
        const f = arg.toLowerCase();
        const fileCommandMap: Record<string, string> = {
          'about.txt': 'about',
          'education.txt': 'education',
          'skills.txt': 'skills',
          'projects.txt': 'projects',
          'learning.txt': 'learning',
          'writeups.txt': 'writeups',
          'certs.txt': 'certs',
          'links.txt': 'links',
        };
        const mapped = fileCommandMap[f];
        if (mapped) {
          executeCommand(mapped, false);
        } else {
          pushLine(
            `cat: ${arg || '(missing file)'}: No such file. Try 'ls'.`,
            'error'
          );
        }
        break;
      }

      case 'theme': {
        const nextTheme = arg.toLowerCase();
        if (nextTheme === 'dark' || nextTheme === 'light') {
          onSetTheme(nextTheme);
          pushLine(`Theme switched to ${nextTheme}.`, 'success');
        } else {
          pushLine('Usage: theme dark | theme light', 'error');
        }
        break;
      }

      case 'mode': {
        const nextMode = arg.toLowerCase();
        if (nextMode === 'classic') {
          pushLine('Switching to Classic View...', 'success');
          onSetMode('classic');
        } else if (nextMode === 'terminal') {
          pushLine('Already in Terminal Mode.', 'muted');
        } else {
          pushLine('Usage: mode classic', 'error');
        }
        break;
      }

      case 'goto': {
        const target = arg.toLowerCase().replace(/^[/#]/, '') as SectionId;
        if (!SECTION_TARGETS.includes(target)) {
          pushLine(
            'Valid pages: home, about, education, skills, projects, learning, writeups, contact',
            'error'
          );
          break;
        }
        onSwitchToClassic(target);
        break;
      }

      case 'contact': {
        pushLine('Opening contact form...', 'success');
        onSwitchToClassic('contact', true);
        break;
      }

      case 'history': {
        if (cmdHistory.length === 0) {
          pushLine('No command history yet.', 'muted');
        } else {
          cmdHistory.forEach((c, idx) => pushLine(`  ${idx + 1}  ${c}`));
        }
        break;
      }

      case 'clear': {
        setEntries([]);
        break;
      }

      case 'sudo': {
        pushLine('Nice try. Permission denied.', 'error');
        break;
      }

      case 'hack': {
        const scanLines = [
          '[SCAN] Initializing harmless local port check...',
          '[INFO] 22/tcp   filtered  ssh',
          '[INFO] 80/tcp   open      http (portfolio-ui)',
          '[INFO] 443/tcp  open      https (tls-ready)',
          '[OK]   No vulnerabilities found. Just a clean student portfolio.',
        ];
        if (reducedMotion) {
          scanLines.forEach((l) => pushLine(l, 'success'));
          break;
        }
        scanLines.forEach((line, idx) => {
          const t = window.setTimeout(() => {
            pushLine(
              line,
              idx === scanLines.length - 1 ? 'success' : 'muted'
            );
          }, idx * 220);
          timersRef.current.push(t);
        });
        break;
      }

      default: {
        pushLine(`${cmd}: command not found, try help`, 'error');
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const raw = inputValue;
    setInputValue('');
    executeCommand(raw);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextCursor =
        historyCursor === -1 ? cmdHistory.length - 1 : Math.max(0, historyCursor - 1);
      setHistoryCursor(nextCursor);
      setInputValue(cmdHistory[nextCursor] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      if (historyCursor < cmdHistory.length - 1) {
        const nextCursor = historyCursor + 1;
        setHistoryCursor(nextCursor);
        setInputValue(cmdHistory[nextCursor] ?? '');
      } else {
        setHistoryCursor(cmdHistory.length);
        setInputValue('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = inputValue.split(/\s+/);
      if (parts.length === 1) {
        const match = BASE_COMMANDS.find((c) =>
          c.startsWith(parts[0].toLowerCase())
        );
        if (match) {
          const needsSpace = [
            'project',
            'writeup',
            'cat',
            'goto',
            'theme',
            'mode',
          ].includes(match);
          setInputValue(match + (needsSpace ? ' ' : ''));
        }
      } else if (parts.length === 2) {
        const cmd = parts[0].toLowerCase();
        const arg = parts[1].toLowerCase();
        let pool: string[] = [];
        if (cmd === 'cat') pool = TERMINAL_FILES;
        else if (cmd === 'project') pool = PORTFOLIO_DATA.projects.map((p) => p.id);
        else if (cmd === 'writeup') pool = WRITEUPS.map((w) => w.slug);
        else if (cmd === 'goto') pool = SECTION_TARGETS;
        else if (cmd === 'theme') pool = ['dark', 'light'];
        else if (cmd === 'mode') pool = ['classic', 'terminal'];

        const match = pool.find((item) => item.startsWith(arg));
        if (match) setInputValue(`${cmd} ${match}`);
      }
    }
  };

  const getToneColor = (tone: LineTone) => {
    switch (tone) {
      case 'accent':
        return 'var(--accent-text)';
      case 'muted':
        return 'var(--text-muted)';
      case 'success':
        return 'var(--success)';
      case 'error':
        return 'var(--danger)';
      default:
        return 'var(--text)';
    }
  };

  return (
    <section
      aria-label="Interactive portfolio terminal"
      className="mx-auto flex max-w-[980px] flex-col justify-center px-5 pt-6 pb-8"
    >
      {/* Top Status Strip + Skip to Classic View CTA */}
      <div
        className="view-stagger-item mb-3.5 flex flex-wrap items-center justify-between gap-3"
        style={{ ['--stagger' as string]: 0 }}
      >
        <div
          className="text-xs font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>Status: {PORTFOLIO_DATA.statusCard.status}</span>
          <span aria-hidden="true" className="mx-2">
            ·
          </span>
          <span>Focus: {PORTFOLIO_DATA.statusCard.focus}</span>
        </div>

        <LiquidButton
          type="button"
          variant="primary"
          magnetic
          reducedMotion={reducedMotion}
          onClick={() => onSwitchToClassic('home')}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-xs font-bold"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
          }}
        >
          <span>Skip to classic view</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </LiquidButton>
      </div>

      {/* Terminal Window */}
      <div
        onClick={() => {
          if ((window.getSelection()?.toString().length ?? 0) === 0) {
            inputRef.current?.focus();
          }
        }}
        className="view-stagger-item flex h-[clamp(380px,64vh,540px)] flex-col overflow-hidden rounded-xl border"
        style={{
          ['--stagger' as string]: 1,
          backgroundColor: 'var(--bg-terminal)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Window Chrome */}
        <div
          className="flex items-center justify-between gap-3 border-b px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--bg-terminal-bar)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            nk@portfolio: ~
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Tab: autocomplete
          </span>
        </div>

        {/* Output Buffer */}
        <div
          ref={outputRef}
          aria-live="polite"
          tabIndex={0}
          className="flex-1 overflow-y-auto p-4.5 text-[13.5px] leading-relaxed sm:text-[14px]"
        >
          {entries.map((entry) => {
            if (entry.kind === 'echo') {
              return (
                <div key={entry.id} className="mt-2.5 mb-1.5 break-words">
                  <span
                    className="font-bold"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    nk@portfolio:~$
                  </span>{' '}
                  <span style={{ color: 'var(--text)' }}>{entry.command}</span>
                </div>
              );
            }
            if (entry.kind === 'banner') {
              return (
                <div
                  key={entry.id}
                  className="my-3 rounded-md border px-3.5 py-2.5"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--accent-soft)',
                  }}
                >
                  <div
                    className="font-bold"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {PORTFOLIO_DATA.name} — {PORTFOLIO_DATA.tagline}
                  </div>
                  <div className="mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Type{' '}
                    <span
                      className="font-bold"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      help
                    </span>{' '}
                    to list commands, or click &ldquo;Skip to classic view&rdquo;.
                  </div>
                </div>
              );
            }
            return (
              <p
                key={entry.id}
                className="mb-1.5 whitespace-pre-wrap break-words"
                style={{
                  color: getToneColor(entry.tone),
                  fontWeight: entry.tone === 'accent' ? 700 : 400,
                }}
              >
                {entry.text}
              </p>
            );
          })}
        </div>

        {/* Prompt Input Row */}
        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          className="flex items-center gap-2 border-t px-4.5 py-3"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-terminal)',
          }}
        >
          <label
            htmlFor="terminal-input"
            className="shrink-0 font-bold"
            style={{ color: 'var(--accent-text)' }}
          >
            nk@portfolio:~$
          </label>
          <div className="flex flex-1 items-center">
            <input
              ref={inputRef}
              id="terminal-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              aria-label="Terminal command input"
              placeholder="type 'help'..."
              className="w-full border-none bg-transparent text-[14px] outline-none"
              style={{
                color: 'var(--text)',
                caretColor: 'var(--accent)',
              }}
            />
            <span
              aria-hidden="true"
              className="cursor-blink ml-1 inline-block h-[1.1em] w-2 shrink-0"
              style={{ backgroundColor: 'var(--accent)' }}
            />
          </div>
        </form>
      </div>

      {/* Quick-Run Command Chips with liquid fill + ripple */}
      <div
        aria-label="Quick terminal commands"
        className="view-stagger-item mt-3.5 flex flex-wrap gap-2"
        style={{ ['--stagger' as string]: 2 }}
      >
        {QUICK_CHIPS.map((cmd) => (
          <LiquidButton
            key={cmd}
            type="button"
            variant="surface"
            reducedMotion={reducedMotion}
            onClick={() => {
              executeCommand(cmd);
              inputRef.current?.focus();
            }}
            className="shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text)',
            }}
          >
            {cmd}
          </LiquidButton>
        ))}
      </div>
    </section>
  );
}
