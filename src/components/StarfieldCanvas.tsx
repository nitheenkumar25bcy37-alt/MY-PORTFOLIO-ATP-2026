import { useEffect, useRef } from 'react';
import type { ThemeMode } from '../data/portfolioData';
import { computeStarFlicker } from '../utils/starFlicker';

interface Star {
  nx: number;
  ny: number;
  r: number;
  layer: 1 | 2;
  color: string;
  phase: number;
  speed: number;
  flickerPhase: number;
  flickerSpeed: number;
  baseAlpha: number;
}

interface StarfieldCanvasProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

export function StarfieldCanvas({ theme, reducedMotion }: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const STAR_COUNT = 200;
    let width = 0;
    let height = 0;
    let rafId: number | null = null;

    const stars: Star[] = Array.from({ length: STAR_COUNT }, () => {
      const isYellow = Math.random() < 0.28;
      const layer: 1 | 2 = Math.random() < 0.5 ? 1 : 2;
      return {
        nx: Math.random(),
        ny: Math.random(),
        r:
          layer === 1
            ? Math.random() * 0.9 + 0.55
            : Math.random() * 1.4 + 0.85,
        layer,
        color: isYellow ? '255, 214, 10' : '255, 255, 255',
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.028 + 0.014,
        flickerPhase: Math.random() * Math.PI * 2,
        flickerSpeed: Math.random() * 0.055 + 0.03,
        baseAlpha: layer === 1 ? 0.42 : 0.62,
      };
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const scrollY = window.scrollY || 0;

      for (const s of stars) {
        if (!reducedMotion) {
          s.phase += s.speed;
          s.flickerPhase += s.flickerSpeed;
        }

        const { alpha, haloScale, glint } = computeStarFlicker(
          s.phase,
          s.flickerPhase,
          s.baseAlpha,
          reducedMotion
        );

        const parallaxFactor = reducedMotion ? 0 : s.layer === 1 ? 0.05 : 0.14;
        const x = s.nx * width;
        let y = (s.ny * height - scrollY * parallaxFactor) % height;
        if (y < 0) y += height;

        // Soft pulsing outer glow halo
        const haloRadius = s.r * haloScale;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
        grad.addColorStop(0, `rgba(${s.color}, ${(alpha * 0.72).toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(${s.color}, ${(alpha * 0.28).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${s.color}, 0)`);
        ctx.beginPath();
        ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Delicate 4-point shimmer glint on bright flicker peaks for foreground stars
        if (glint > 0.05 && s.layer === 2) {
          const arm = s.r * (3.6 + glint * 3.4);
          ctx.save();
          ctx.strokeStyle = `rgba(${s.color}, ${(glint * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(x - arm, y);
          ctx.lineTo(x + arm, y);
          ctx.moveTo(x, y - arm);
          ctx.lineTo(x, y + arm);
          ctx.stroke();
          ctx.restore();
        }

        // Luminous flickering star core
        ctx.beginPath();
        ctx.arc(x, y, s.r * (0.88 + alpha * 0.22), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
        ctx.shadowBlur = s.r * (5.5 + alpha * 5.5);
        ctx.shadowColor = `rgba(${s.color}, ${(alpha * 0.95).toFixed(3)})`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const loop = () => {
      if (!document.hidden && theme === 'dark') {
        draw();
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    };

    resize();
    const handleResize = () => {
      resize();
      if (reducedMotion && theme === 'dark') draw();
    };
    const handleVisibility = () => {
      if (!document.hidden && !reducedMotion && rafId === null) {
        loop();
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    if (reducedMotion) {
      if (theme === 'dark') draw();
    } else {
      loop();
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [theme, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="starfield-canvas"
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full transition-opacity duration-400 ${
        theme === 'dark' ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
