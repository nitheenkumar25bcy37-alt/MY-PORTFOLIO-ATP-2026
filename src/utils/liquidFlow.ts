export interface LiquidScrollState {
  /** Smoothed scroll velocity in px/frame */
  velocity: number;
  /** Subtle skew angle in degrees, clamped to [-maxSkew, maxSkew] */
  skewDeg: number;
  /** Subtle vertical elastic lag in px, clamped to [-maxLag, maxLag] */
  lagPx: number;
  /** Scroll progress in [0, 1] */
  progress: number;
}

/**
 * Computes damped liquid scroll physics from raw scroll delta and previous velocity.
 * Keeps skew and vertical lag subtle so typography stays sharp while motion feels fluid.
 */
export function stepLiquidScroll(
  prevVelocity: number,
  rawDeltaY: number,
  scrollY: number,
  maxScroll: number,
  options?: { damping?: number; maxSkew?: number; maxLag?: number }
): LiquidScrollState {
  const damping = options?.damping ?? 0.14;
  const maxSkew = options?.maxSkew ?? 1.85;
  const maxLag = options?.maxLag ?? 12;

  const clampedDelta = Math.max(-180, Math.min(180, rawDeltaY));
  const nextVelocity = prevVelocity + (clampedDelta - prevVelocity) * damping;
  const settledVelocity = Math.abs(nextVelocity) < 0.04 ? 0 : nextVelocity;

  const skewDeg = Math.max(
    -maxSkew,
    Math.min(maxSkew, Math.round(settledVelocity * 0.022 * 1000) / 1000)
  );
  const lagPx = Math.max(
    -maxLag,
    Math.min(maxLag, Math.round(settledVelocity * 0.14 * 100) / 100)
  );
  const progress =
    maxScroll <= 0 ? 0 : Math.max(0, Math.min(1, scrollY / maxScroll));

  return {
    velocity: settledVelocity,
    skewDeg,
    lagPx,
    progress: Math.round(progress * 10000) / 10000,
  };
}
