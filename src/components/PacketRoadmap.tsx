import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { RoadmapNode } from '../data/portfolioData';
import { LiquidButton } from './LiquidButton';

interface PacketRoadmapProps {
  nodes: RoadmapNode[];
  reducedMotion: boolean;
}

export function PacketRoadmap({ nodes, reducedMotion }: PacketRoadmapProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(2);
  const [packetY, setPacketY] = useState(0);
  const roadmapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updatePosition = () => {
      const container = roadmapRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const maxTravel = Math.max(0, container.offsetHeight - 28);
      const viewportCenter = window.innerHeight * 0.55;
      const progress = Math.min(
        1,
        Math.max(0, (viewportCenter - rect.top) / Math.max(1, rect.height))
      );
      setPacketY(Math.round(progress * maxTravel));
    };

    updatePosition();
    const raf = window.requestAnimationFrame(updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });
    window.addEventListener('resize', updatePosition);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', updatePosition);
    };
  }, [expandedIndex]);

  return (
    <div ref={roadmapRef} className="relative mt-6 pl-9">
      {/* Vertical Track */}
      <div
        aria-hidden="true"
        className="absolute top-3 bottom-3 left-[11px] w-[2px]"
        style={{ backgroundColor: 'var(--border)' }}
      />

      {/* Scroll-Linked Packet Dot synced to spring easing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-1 z-10 h-4 w-4 rounded-full"
        style={{
          backgroundColor: 'var(--accent)',
          boxShadow: '0 0 18px var(--accent), 0 0 32px rgba(255, 214, 10, 0.55)',
          transform: `translate3d(0, ${packetY}px, 0)`,
          transition: reducedMotion
            ? 'none'
            : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      <div className="grid gap-4">
        {nodes.map((node, idx) => {
          const isExpanded = expandedIndex === idx;
          const isFuture = node.state === 'future';

          return (
            <div key={node.title} className="relative">
              {/* Node Marker */}
              <span
                aria-hidden="true"
                className="absolute top-[18px] -left-[31px] z-[1] h-3.5 w-3.5 rounded-full border-2 transition-colors duration-400"
                style={{
                  backgroundColor: isFuture ? 'var(--bg)' : 'var(--accent)',
                  borderColor: isFuture ? 'var(--border)' : 'var(--accent)',
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />

              <div
                className="overflow-hidden rounded-xl border transition-all duration-400"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: isExpanded
                    ? 'var(--border-strong)'
                    : 'var(--border)',
                  boxShadow: 'var(--shadow-card)',
                  opacity: isFuture ? 0.78 : 1,
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <LiquidButton
                  type="button"
                  variant="surface"
                  reducedMotion={reducedMotion}
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedIndex((prev) => (prev === idx ? null : idx))
                  }
                  className="flex w-full items-center justify-between gap-3 px-4.5 py-4 text-left"
                  style={{ color: 'var(--text)' }}
                >
                  <span className="flex w-full items-center justify-between gap-3">
                    <span className="font-display text-base font-bold">
                      {node.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-2.5 text-xs">
                      <span className="font-medium opacity-85">
                        {node.statusLabel}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-400 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        style={{
                          transitionTimingFunction:
                            'cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                        aria-hidden="true"
                      />
                    </span>
                  </span>
                </LiquidButton>

                <div
                  className="accordion-shell"
                  data-open={isExpanded ? 'true' : 'false'}
                >
                  <div className="accordion-inner">
                    <div
                      className="border-t px-4.5 pt-3 pb-4 text-sm leading-relaxed"
                      style={{
                        borderColor: 'var(--border)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {node.note}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
