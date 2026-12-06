import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  PenLine,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { DecryptHeading } from '../components/DecryptHeading';
import { LiquidButton } from '../components/LiquidButton';
import { type SectionId } from '../data/portfolioData';
import {
  WRITEUP_CATEGORIES,
  WRITEUPS,
  type WriteupCategory,
  type WriteupPost,
} from '../data/writeups';
import {
  buildPortfolioPath,
  estimateReadTime,
  slugifyTitle,
} from '../utils/router';
import { PageShell } from './PageShell';

const DRAFTS_STORAGE_KEY = 'nk_portfolio_custom_writeups';

function loadSavedWriteups(): WriteupPost[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WriteupPost[]) : [];
  } catch {
    return [];
  }
}

function saveCustomWriteups(posts: WriteupPost[]) {
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

interface WriteupsPageProps {
  activeSlug: string | null;
  reducedMotion: boolean;
  onNavigatePage: (page: SectionId, writeupSlug?: string | null) => void;
}

export function WriteupsPage({
  activeSlug,
  reducedMotion,
  onNavigatePage,
}: WriteupsPageProps) {
  const [customPosts, setCustomPosts] = useState<WriteupPost[]>(loadSavedWriteups);
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | WriteupCategory
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);

  // Composer form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WriteupCategory>('TryHackMe');
  const [tagsInput, setTagsInput] = useState('');
  const [summary, setSummary] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [codeLang, setCodeLang] = useState('bash');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allPosts = useMemo(
    () => [...customPosts, ...WRITEUPS],
    [customPosts]
  );

  const customSlugSet = useMemo(
    () => new Set(customPosts.map((p) => p.slug)),
    [customPosts]
  );

  const activePost = useMemo(
    () => (activeSlug ? allPosts.find((p) => p.slug === activeSlug) ?? null : null),
    [activeSlug, allPosts]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPosts.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allPosts, selectedCategory, searchQuery]);

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const handlePublishDraft = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanBody = bodyText.trim();
    if (!cleanTitle || !cleanBody) {
      setFormError('Please enter both a title and your writeup content.');
      return;
    }

    const baseSlug = slugifyTitle(cleanTitle);
    const existingSlugs = new Set(allPosts.map((p) => p.slug));
    let finalSlug = baseSlug;
    let suffix = 2;
    while (existingSlugs.has(finalSlug)) {
      finalSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const paragraphs = cleanBody
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newPost: WriteupPost = {
      slug: finalSlug,
      title: cleanTitle,
      date: new Date().toISOString().slice(0, 10),
      readTime: estimateReadTime(cleanBody),
      category,
      tags: parsedTags.length > 0 ? parsedTags : [category],
      summary:
        summary.trim() ||
        paragraphs[0].slice(0, 160) + (paragraphs[0].length > 160 ? '...' : ''),
      sections: [
        {
          paragraphs,
          ...(codeSnippet.trim()
            ? {
                code: {
                  lang: codeLang.trim() || 'bash',
                  snippet: codeSnippet.trim(),
                },
              }
            : {}),
        },
      ],
    };

    const nextCustom = [newPost, ...customPosts];
    setCustomPosts(nextCustom);
    saveCustomWriteups(nextCustom);
    setTitle('');
    setTagsInput('');
    setSummary('');
    setBodyText('');
    setCodeSnippet('');
    setFormError(null);
    setComposerOpen(false);
    onNavigatePage('writeups', newPost.slug);
  };

  const handleDeleteDraft = (slug: string) => {
    const nextCustom = customPosts.filter((p) => p.slug !== slug);
    setCustomPosts(nextCustom);
    saveCustomWriteups(nextCustom);
    if (activeSlug === slug) {
      onNavigatePage('writeups', null);
    }
  };

  // ARTICLE READER VIEW (/writeups/:slug)
  if (activePost) {
    const isCustom = customSlugSet.has(activePost.slug);
    const tsSnippet = JSON.stringify(activePost, null, 2);

    return (
      <PageShell
        pageId="writeups"
        reducedMotion={reducedMotion}
        onNavigatePage={(p) => onNavigatePage(p, null)}
        hidePager
      >
        <article className="mx-auto max-w-[780px] px-5">
          <div className="reveal-child mb-8" style={{ ['--stagger-index' as string]: 0 }}>
            <a
              href={buildPortfolioPath('writeups')}
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('writeups', null);
              }}
              className="inline-flex items-center gap-2 text-xs font-medium underline-offset-4 hover:underline"
              style={{ color: 'var(--accent-text)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Writeups</span>
            </a>
          </div>

          <header
            className="reveal-child mb-8 border-b pb-6"
            style={{
              ['--stagger-index' as string]: 1,
              borderColor: 'var(--border)',
            }}
          >
            <div
              className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              <span
                className="font-bold tracking-[0.08em] uppercase"
                style={{ color: 'var(--accent-text)' }}
              >
                {activePost.category}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={activePost.date}>{activePost.date}</time>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {activePost.readTime}
              </span>
              {isCustom && (
                <>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: 'var(--accent-text)' }}>Local Draft</span>
                </>
              )}
            </div>

            <h1 className="font-display text-balance mt-0 mb-4 text-[clamp(1.9rem,4.5vw,3rem)] leading-[1.08] font-bold tracking-[-0.03em]">
              {activePost.title}
            </h1>

            <p
              className="mt-0 mb-4 text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--text-muted)' }}
            >
              {activePost.summary}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs"
                style={{ color: 'var(--accent-text)' }}
              >
                {activePost.tags.map((tag, idx) => (
                  <span key={tag} className="inline-flex items-center gap-2.5">
                    <span>#{tag}</span>
                    {idx < activePost.tags.length - 1 && (
                      <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>

              {isCustom && (
                <div className="flex flex-wrap items-center gap-2">
                  <LiquidButton
                    type="button"
                    variant="surface"
                    reducedMotion={reducedMotion}
                    onClick={() => handleCopyText('ts-export', tsSnippet)}
                    className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--text)',
                    }}
                  >
                    {copiedId === 'ts-export' ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copiedId === 'ts-export'
                        ? 'Copied for writeups.ts'
                        : 'Copy for writeups.ts'}
                    </span>
                  </LiquidButton>

                  <LiquidButton
                    type="button"
                    variant="surface"
                    reducedMotion={reducedMotion}
                    onClick={() => handleDeleteDraft(activePost.slug)}
                    className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--danger)',
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </LiquidButton>
                </div>
              )}
            </div>
          </header>

          <div
            className="reveal-child grid gap-7 rounded-xl border p-6 sm:p-8"
            style={{
              ['--stagger-index' as string]: 2,
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {activePost.sections.map((sec, idx) => (
              <section key={idx} className="grid gap-3.5">
                {sec.heading && (
                  <h2 className="font-display m-0 text-xl font-bold sm:text-2xl">
                    {sec.heading}
                  </h2>
                )}
                {sec.paragraphs.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className="m-0 text-sm leading-[1.8] sm:text-[15.5px]"
                    style={{ color: 'var(--text)' }}
                  >
                    {para}
                  </p>
                ))}
                {sec.code && (
                  <div
                    className="overflow-hidden rounded-xl border"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg-terminal)',
                    }}
                  >
                    <div
                      className="flex items-center justify-between border-b px-3.5 py-2 text-xs"
                      style={{
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--bg-terminal-bar)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <span>{sec.code.lang}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(`code-${idx}`, sec.code!.snippet)
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium transition-colors hover:opacity-80"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        {copiedId === `code-${idx}` ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{copiedId === `code-${idx}` ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <pre
                      className="m-0 overflow-x-auto p-4 text-xs leading-relaxed sm:text-[13px]"
                      style={{ color: 'var(--text)' }}
                    >
                      <code>{sec.code.snippet}</code>
                    </pre>
                  </div>
                )}
              </section>
            ))}
          </div>
        </article>
      </PageShell>
    );
  }

  // INDEX VIEW (/writeups)
  return (
    <PageShell
      pageId="writeups"
      reducedMotion={reducedMotion}
      onNavigatePage={(p) => onNavigatePage(p, null)}
    >
      <div className="mx-auto max-w-[1120px] px-5">
        <div
          className="reveal-child mb-8 flex flex-wrap items-end justify-between gap-4"
          style={{ ['--stagger-index' as string]: 0 }}
        >
          <div>
            <span
              className="mb-2.5 block text-xs font-medium tracking-[0.14em]"
              style={{ color: 'var(--accent-text)' }}
            >
              06. Security Notes &amp; Blogs
            </span>
            <DecryptHeading
              as="h1"
              text="Writeups"
              reducedMotion={reducedMotion}
              className="font-display text-balance m-0 text-[clamp(2.4rem,6.5vw,5rem)] leading-none font-bold tracking-[-0.03em]"
            />
          </div>

          <LiquidButton
            type="button"
            variant="primary"
            magnetic
            reducedMotion={reducedMotion}
            onClick={() => setComposerOpen((prev) => !prev)}
            data-testid="new-writeup-toggle"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2.5 text-xs font-bold"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            {composerOpen ? (
              <>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Close Editor</span>
              </>
            ) : (
              <>
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Writeup</span>
              </>
            )}
          </LiquidButton>
        </div>

        {/* Built-in Writeup Composer */}
        <div
          className="accordion-shell mb-6"
          data-open={composerOpen ? 'true' : 'false'}
        >
          <div className="accordion-inner">
            <form
              onSubmit={handlePublishDraft}
              className="grid gap-4 rounded-xl border p-6"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-strong)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display m-0 text-lg font-bold">
                  Draft a Writeup
                </h2>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Saves locally &amp; exports cleanly to <code>src/data/writeups.ts</code>
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
                <div className="grid gap-1.5">
                  <label htmlFor="wp-title" className="text-xs font-bold">
                    Title *
                  </label>
                  <input
                    id="wp-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., TryHackMe Blue — EternalBlue Walkthrough"
                    className="w-full rounded-md border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text)',
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="wp-category" className="text-xs font-bold">
                    Category
                  </label>
                  <select
                    id="wp-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as WriteupCategory)
                    }
                    className="w-full rounded-md border px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text)',
                    }}
                  >
                    {WRITEUP_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="wp-summary" className="text-xs font-bold">
                    Short Summary
                  </label>
                  <input
                    id="wp-summary"
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="One-line takeaway shown in the list..."
                    className="w-full rounded-md border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text)',
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="wp-tags" className="text-xs font-bold">
                    Tags (comma-separated)
                  </label>
                  <input
                    id="wp-tags"
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Nmap, SMB, Privilege Escalation"
                    className="w-full rounded-md border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text)',
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="wp-body" className="text-xs font-bold">
                  Writeup Body * (separate paragraphs with a blank line)
                </label>
                <textarea
                  id="wp-body"
                  rows={5}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  placeholder="Document your recon steps, methodology, findings, and lessons learned..."
                  className="w-full rounded-md border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                <div className="grid gap-1.5">
                  <label htmlFor="wp-lang" className="text-xs font-bold">
                    Code Language
                  </label>
                  <input
                    id="wp-lang"
                    type="text"
                    value={codeLang}
                    onChange={(e) => setCodeLang(e.target.value)}
                    placeholder="bash"
                    className="w-full rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text)',
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="wp-code" className="text-xs font-bold">
                    Optional Command / Code Snippet
                  </label>
                  <textarea
                    id="wp-code"
                    rows={2}
                    value={codeSnippet}
                    onChange={(e) => setCodeSnippet(e.target.value)}
                    placeholder="nmap -sC -sV -oN initial.txt 10.10.x.x"
                    className="w-full rounded-md border px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text)',
                    }}
                  />
                </div>
              </div>

              {formError && (
                <p className="m-0 text-xs font-medium" style={{ color: 'var(--danger)' }}>
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <LiquidButton
                  type="submit"
                  variant="primary"
                  reducedMotion={reducedMotion}
                  className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-ink)',
                  }}
                >
                  Publish Writeup
                </LiquidButton>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="text-xs font-medium underline-offset-4 hover:underline"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Category Filter + Search Bar */}
        <div
          className="reveal-child mb-7 flex flex-wrap items-center justify-between gap-4"
          style={{ ['--stagger-index' as string]: 1 }}
        >
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter writeups by category">
            {WRITEUP_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className="rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-300"
                  style={{
                    borderColor: active ? 'var(--border-strong)' : 'var(--border)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                    color: active ? 'var(--accent-text)' : 'var(--text-muted)',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-[260px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search writeups or tags..."
              aria-label="Search writeups"
              className="w-full rounded-md border py-2 pr-3 pl-8 text-xs outline-none transition-colors duration-300 focus:border-[var(--accent)]"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text)',
              }}
            />
          </div>
        </div>

        {/* Writeups List */}
        {filteredPosts.length === 0 ? (
          <div
            className="reveal-child rounded-xl border p-8 text-center"
            style={{
              ['--stagger-index' as string]: 2,
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border)',
            }}
          >
            <p className="m-0 text-sm" style={{ color: 'var(--text-muted)' }}>
              No writeups match your current filter. Try clearing the search or
              draft a new writeup above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5">
            {filteredPosts.map((post, idx) => {
              const isCustom = customSlugSet.has(post.slug);
              return (
                <article
                  key={post.slug}
                  className="reveal-child group rounded-xl border p-6 transition-colors duration-300 hover:border-[var(--border-strong)]"
                  style={{
                    ['--stagger-index' as string]: idx + 2,
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div
                    className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span
                      className="font-bold tracking-[0.06em] uppercase"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={post.date}>{post.date}</time>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                    {isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: 'var(--accent-text)' }}>Draft</span>
                      </>
                    )}
                  </div>

                  <h2 className="font-display mt-0 mb-2 text-xl font-bold sm:text-2xl">
                    <a
                      href={buildPortfolioPath('writeups', post.slug)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePage('writeups', post.slug);
                      }}
                      className="transition-colors duration-300 hover:opacity-85"
                      style={{ color: 'var(--text)' }}
                    >
                      {post.title}
                    </a>
                  </h2>

                  <p
                    className="mt-0 mb-4 max-w-[75ch] text-sm leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {post.summary}
                  </p>

                  <div
                    className="flex flex-wrap items-center justify-between gap-3 border-t pt-3.5"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div
                      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {post.tags.map((tag, tIdx) => (
                        <span key={tag} className="inline-flex items-center gap-2">
                          <span>#{tag}</span>
                          {tIdx < post.tags.length - 1 && (
                            <span aria-hidden="true">·</span>
                          )}
                        </span>
                      ))}
                    </div>

                    <LiquidButton
                      type="button"
                      variant="surface"
                      reducedMotion={reducedMotion}
                      onClick={() => onNavigatePage('writeups', post.slug)}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium"
                      style={{
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--bg)',
                        color: 'var(--accent-text)',
                      }}
                    >
                      <span>Read Writeup</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </LiquidButton>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </PageShell>
  );
}
