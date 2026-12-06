import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeMagneticOffset,
  computeNavPillMetrics,
  computeRevealRadius,
  getRelativePointerPosition,
  nextSubmitMorphState,
} from './motionMath';

test('getRelativePointerPosition clamps pointer coordinates inside button bounds', () => {
  const rect = { left: 100, top: 50, width: 200, height: 44 };
  assert.deepEqual(getRelativePointerPosition(150, 72, rect), { x: 50, y: 22 });
  assert.deepEqual(getRelativePointerPosition(20, 10, rect), { x: 0, y: 0 });
  assert.deepEqual(getRelativePointerPosition(450, 120, rect), { x: 200, y: 44 });
});

test('computeMagneticOffset caps pull at maxOffset (8px) and centers at 0', () => {
  const rect = { left: 100, top: 100, width: 160, height: 48 };
  assert.deepEqual(computeMagneticOffset(180, 124, rect, 8), { x: 0, y: 0 });
  assert.deepEqual(computeMagneticOffset(260, 148, rect, 8), { x: 8, y: 8 });
  assert.deepEqual(computeMagneticOffset(0, 0, rect, 8), { x: -8, y: -8 });
});

test('computeRevealRadius covers the farthest corner of the viewport', () => {
  const radius = computeRevealRadius(1360, 34, 1440, 900);
  const expected = Math.ceil(Math.hypot(1360, 866));
  assert.equal(radius, expected);
});

test('computeNavPillMetrics calculates container-relative geometry', () => {
  const container = { left: 400, top: 16, width: 500, height: 36 };
  const link = { left: 520.5, top: 18, width: 74.2, height: 32 };
  assert.deepEqual(computeNavPillMetrics(link, container), {
    x: 120.5,
    y: 2,
    width: 74.2,
    height: 32,
  });
});

test('nextSubmitMorphState transitions cleanly across idle, loading, success, and error', () => {
  assert.equal(nextSubmitMorphState('idle', 'SUBMIT'), 'loading');
  assert.equal(nextSubmitMorphState('loading', 'VALID_DONE'), 'success');
  assert.equal(nextSubmitMorphState('success', 'RESET'), 'idle');
  assert.equal(nextSubmitMorphState('idle', 'INVALID'), 'error');
  assert.equal(nextSubmitMorphState('error', 'RESET'), 'idle');
});
