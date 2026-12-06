export interface StarFlickerResult {
  /** Normalized flicker intensity in [0, 1] */
  intensity: number;
  /** Core alpha in [0.24, 1] */
  alpha: number;
  /** Halo radius multiplier for pulsing glow */
  haloScale: number;
  /** Subtle glint strength for bright peaks [0, 1] */
  glint: number;
}

/**
 * Computes an organic, slight flickering glow using layered incommensurate
 * harmonics so stars shimmer gently without strobing or moving in lockstep.
 */
export function computeStarFlicker(
  phase: number,
  flickerPhase: number,
  baseAlpha: number,
  reducedMotion: boolean
): StarFlickerResult {
  if (reducedMotion) {
    return {
      intensity: 0.72,
      alpha: Math.min(1, Math.max(0.24, baseAlpha + 0.25)),
      haloScale: 5.4,
      glint: 0.2,
    };
  }

  // Slow primary breathing wave + subtle faster atmospheric scintillation
  const slowWave = 0.5 + 0.5 * Math.sin(phase);
  const microFlicker =
    0.5 +
    0.32 * Math.sin(flickerPhase * 2.3) +
    0.18 * Math.cos(flickerPhase * 4.7 + phase * 0.5);

  const intensity = Math.max(
    0,
    Math.min(1, slowWave * 0.62 + microFlicker * 0.38)
  );

  // Subtle dip-and-glow range: visible gentle flicker, never harsh flashing
  const minAlpha = Math.max(0.24, baseAlpha * 0.55);
  const alpha = Math.min(1, minAlpha + intensity * (1 - minAlpha));

  // Softly breathing halo radius tied to flicker intensity
  const haloScale = 4.2 + intensity * 3.8;

  // Delicate cross-glint appears only near bright shimmer peaks
  const glint = intensity > 0.68 ? (intensity - 0.68) / 0.32 : 0;

  return { intensity, alpha, haloScale, glint };
}
