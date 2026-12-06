import {
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  computeMagneticOffset,
  getRelativePointerPosition,
} from '../utils/motionMath';

interface RippleItem {
  id: number;
  x: number;
  y: number;
}

function useLiquidInteraction(magnetic: boolean, reducedMotion: boolean) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const rippleIdRef = useRef(0);

  const isFinePointer = (e: PointerEvent) => e.pointerType === 'mouse';

  const handlePointerEnter = (e: PointerEvent<HTMLElement>) => {
    if (reducedMotion || !isFinePointer(e)) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const pos = getRelativePointerPosition(e.clientX, e.clientY, rect);
    el.style.setProperty('--x', `${pos.x}px`);
    el.style.setProperty('--y', `${pos.y}px`);
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reducedMotion || !isFinePointer(e)) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const pos = getRelativePointerPosition(e.clientX, e.clientY, rect);
    el.style.setProperty('--x', `${pos.x}px`);
    el.style.setProperty('--y', `${pos.y}px`);

    if (magnetic) {
      const offset = computeMagneticOffset(e.clientX, e.clientY, rect, 8);
      el.style.setProperty('--mag-x', `${offset.x}px`);
      el.style.setProperty('--mag-y', `${offset.y}px`);
    }
  };

  const handlePointerLeave = (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    if (!reducedMotion && isFinePointer(e)) {
      const rect = el.getBoundingClientRect();
      const pos = getRelativePointerPosition(e.clientX, e.clientY, rect);
      el.style.setProperty('--x', `${pos.x}px`);
      el.style.setProperty('--y', `${pos.y}px`);
    }
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
  };

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const pos = getRelativePointerPosition(e.clientX, e.clientY, rect);
    rippleIdRef.current += 1;
    const id = rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-3), { id, x: pos.x, y: pos.y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 600);
  };

  return {
    ripples,
    handlers: {
      onPointerEnter: handlePointerEnter,
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
      onPointerDown: handlePointerDown,
    },
  };
}

interface LiquidBaseProps {
  variant?: 'primary' | 'surface';
  magnetic?: boolean;
  reducedMotion?: boolean;
  children: ReactNode;
}

export type LiquidButtonProps = LiquidBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement>;

export function LiquidButton({
  variant = 'surface',
  magnetic = false,
  reducedMotion = false,
  className = '',
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...rest
}: LiquidButtonProps) {
  const { ripples, handlers } = useLiquidInteraction(magnetic, reducedMotion);

  return (
    <button
      {...rest}
      className={`liquid-btn ${
        variant === 'primary' ? 'liquid-btn-primary' : 'liquid-btn-surface'
      } ${className}`}
      onPointerEnter={(e) => {
        handlers.onPointerEnter(e);
        onPointerEnter?.(e);
      }}
      onPointerMove={(e) => {
        handlers.onPointerMove(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        handlers.onPointerLeave(e);
        onPointerLeave?.(e);
      }}
      onPointerDown={(e) => {
        handlers.onPointerDown(e);
        onPointerDown?.(e);
      }}
    >
      <span className="liquid-fill-layer" aria-hidden="true">
        <span className="liquid-blob" />
      </span>
      <span className="liquid-ripple-layer" aria-hidden="true">
        {ripples.map((r) => (
          <span
            key={r.id}
            className="liquid-ripple"
            style={{
              ['--rx' as string]: `${r.x}px`,
              ['--ry' as string]: `${r.y}px`,
            }}
          />
        ))}
      </span>
      <span className="liquid-label">{children}</span>
    </button>
  );
}

export type LiquidLinkProps = LiquidBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement>;

export function LiquidLink({
  variant = 'surface',
  magnetic = false,
  reducedMotion = false,
  className = '',
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...rest
}: LiquidLinkProps) {
  const { ripples, handlers } = useLiquidInteraction(magnetic, reducedMotion);

  return (
    <a
      {...rest}
      className={`liquid-btn ${
        variant === 'primary' ? 'liquid-btn-primary' : 'liquid-btn-surface'
      } ${className}`}
      onPointerEnter={(e) => {
        handlers.onPointerEnter(e);
        onPointerEnter?.(e);
      }}
      onPointerMove={(e) => {
        handlers.onPointerMove(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        handlers.onPointerLeave(e);
        onPointerLeave?.(e);
      }}
      onPointerDown={(e) => {
        handlers.onPointerDown(e);
        onPointerDown?.(e);
      }}
    >
      <span className="liquid-fill-layer" aria-hidden="true">
        <span className="liquid-blob" />
      </span>
      <span className="liquid-ripple-layer" aria-hidden="true">
        {ripples.map((r) => (
          <span
            key={r.id}
            className="liquid-ripple"
            style={{
              ['--rx' as string]: `${r.x}px`,
              ['--ry' as string]: `${r.y}px`,
            }}
          />
        ))}
      </span>
      <span className="liquid-label">{children}</span>
    </a>
  );
}
