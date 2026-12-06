import assert from 'node:assert/strict';
import test from 'node:test';
import { computeStarFlicker } from './starFlicker';

test('computeStarFlicker stays bounded and varies smoothly over time', () => {
  const samples = Array.from({ length: 40 }, (_, i) =>
    computeStarFlicker(i * 0.2, i * 0.35, 0.52, false)
  );

  for (const s of samples) {
    assert.ok(s.intensity >= 0 && s.intensity <= 1);
    assert.ok(s.alpha >= 0.24 && s.alpha <= 1);
    assert.ok(s.haloScale >= 4.2 && s.haloScale <= 8.01);
    assert.ok(s.glint >= 0 && s.glint <= 1);
  }

  const alphas = samples.map((s) => s.alpha);
  const spread = Math.max(...alphas) - Math.min(...alphas);
  assert.ok(spread > 0.25, `Expected visible flicker spread, got ${spread}`);
});

test('computeStarFlicker returns steady glow when reducedMotion is enabled', () => {
  const a = computeStarFlicker(0.1, 0.2, 0.6, true);
  const b = computeStarFlicker(4.5, 9.1, 0.6, true);
  assert.deepEqual(a, b);
});
