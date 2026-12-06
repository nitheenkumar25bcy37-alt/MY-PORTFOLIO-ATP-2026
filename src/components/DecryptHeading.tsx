import { useEffect, useRef, useState } from 'react';

interface DecryptHeadingProps {
  as?: 'h1' | 'h2';
  text: string;
  className?: string;
  id?: string;
  reducedMotion: boolean;
}

const CIPHER_CHARS = '!@#$%^&*01ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Spring-like ease-out curve matching cubic-bezier(0.22, 1, 0.36, 1)
 */
function springEaseOut(t: number): number {
  return 1 - Math.pow(1 - t, 3.2);
}

export function DecryptHeading({
  as = 'h2',
  text,
  className = '',
  id,
  reducedMotion,
}: DecryptHeadingProps) {
  const [displayText, setDisplayText] = useState(text);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const hasDecryptedRef = useRef(false);

  useEffect(() => {
    setDisplayText(text);
  }, [text]);

  useEffect(() => {
    const el = headingRef.current;
    if (!el || reducedMotion || !('IntersectionObserver' in window)) {
      setDisplayText(text);
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || hasDecryptedRef.current) continue;
          hasDecryptedRef.current = true;

          const duration = 520;
          const start = performance.now();
          let lastSwap = 0;

          const step = (now: number) => {
            const elapsed = now - start;
            const rawProgress = Math.min(1, elapsed / duration);
            const eased = springEaseOut(rawProgress);
            const resolvedCount = Math.floor(eased * text.length);

            if (now - lastSwap >= 28 || rawProgress >= 1) {
              lastSwap = now;
              if (rawProgress >= 1) {
                setDisplayText(text);
              } else {
                const nextText = text
                  .split('')
                  .map((ch, idx) => {
                    if (ch === ' ') return ' ';
                    if (idx < resolvedCount) return ch;
                    return CIPHER_CHARS[
                      Math.floor(Math.random() * CIPHER_CHARS.length)
                    ];
                  })
                  .join('');
                setDisplayText(nextText);
              }
            }

            if (rawProgress < 1) {
              rafId = window.requestAnimationFrame(step);
            }
          };

          rafId = window.requestAnimationFrame(step);
          observer.unobserve(el);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [text, reducedMotion]);

  const Tag = as;

  return (
    <Tag id={id} ref={headingRef} className={className}>
      {displayText}
    </Tag>
  );
}
