import { type RefObject } from 'react';
import { ContactSection } from '../components/ContactSection';
import { DecryptHeading } from '../components/DecryptHeading';
import { type SectionId } from '../data/portfolioData';
import { PageShell } from './PageShell';

interface ContactPageProps {
  reducedMotion: boolean;
  contactNameRef: RefObject<HTMLInputElement | null>;
  onNavigatePage: (page: SectionId) => void;
}

export function ContactPage({
  reducedMotion,
  contactNameRef,
  onNavigatePage,
}: ContactPageProps) {
  return (
    <PageShell
      pageId="contact"
      reducedMotion={reducedMotion}
      onNavigatePage={onNavigatePage}
    >
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="reveal-child" style={{ ['--stagger-index' as string]: 0 }}>
          <span
            className="mb-2.5 block text-xs font-medium tracking-[0.14em]"
            style={{ color: 'var(--accent-text)' }}
          >
            07. Reach Out
          </span>
          <DecryptHeading
            as="h1"
            text="Contact"
            reducedMotion={reducedMotion}
            className="font-display text-balance mt-0 mb-8 text-[clamp(2.4rem,6.5vw,5rem)] leading-none font-bold tracking-[-0.03em]"
          />
        </div>

        <ContactSection
          nameInputRef={contactNameRef}
          reducedMotion={reducedMotion}
        />
      </div>
    </PageShell>
  );
}
