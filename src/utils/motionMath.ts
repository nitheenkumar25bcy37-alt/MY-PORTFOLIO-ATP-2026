export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Computes cursor position inside an element in pixels (clamped to bounds).
 */
export function getRelativePointerPosition(
  clientX: number,
  clientY: number,
  rect: RectLike
): Point {
  const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
  const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
}

/**
 * Computes magnetic pull offset toward cursor, capped at maxOffset px (default 8px).
 */
export function computeMagneticOffset(
  clientX: number,
  clientY: number,
  rect: RectLike,
  maxOffset = 8
): Point {
  if (rect.width <= 0 || rect.height <= 0 || maxOffset <= 0) {
    return { x: 0, y: 0 };
  }
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const normX = Math.max(-1, Math.min(1, (clientX - centerX) / (rect.width / 2)));
  const normY = Math.max(-1, Math.min(1, (clientY - centerY) / (rect.height / 2)));

  return {
    x: Math.round(normX * maxOffset * 100) / 100,
    y: Math.round(normY * maxOffset * 100) / 100,
  };
}

/**
 * Computes the radius needed for a circular reveal from (originX, originY)
 * to cover the entire viewport.
 */
export function computeRevealRadius(
  originX: number,
  originY: number,
  viewportWidth: number,
  viewportHeight: number
): number {
  const dx = Math.max(originX, viewportWidth - originX);
  const dy = Math.max(originY, viewportHeight - originY);
  return Math.ceil(Math.hypot(dx, dy));
}

export interface PillMetrics {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Computes sliding nav pill transform geometry relative to the nav list container.
 */
export function computeNavPillMetrics(
  targetRect: RectLike,
  containerRect: RectLike
): PillMetrics {
  return {
    x: Math.round((targetRect.left - containerRect.left) * 10) / 10,
    y: Math.round((targetRect.top - containerRect.top) * 10) / 10,
    width: Math.round(targetRect.width * 10) / 10,
    height: Math.round(targetRect.height * 10) / 10,
  };
}

export type SubmitMorphState = 'idle' | 'loading' | 'success' | 'error';

export function nextSubmitMorphState(
  current: SubmitMorphState,
  event: 'SUBMIT' | 'VALID_DONE' | 'INVALID' | 'RESET'
): SubmitMorphState {
  switch (event) {
    case 'SUBMIT':
      return current === 'loading' ? 'loading' : 'loading';
    case 'VALID_DONE':
      return 'success';
    case 'INVALID':
      return 'error';
    case 'RESET':
      return 'idle';
  }
}
