import assert from 'node:assert/strict';
import test from 'node:test';
import { stepLiquidScroll } from './liquidFlow';

test('stepLiquidScroll clamps skew and elastic lag under fast scroll deltas', () => {
  let velocity = 0;
  let state = stepLiquidScroll(velocity, 500, 300, 1000);
  for (let i = 0; i < 25; i += 1) {
    state = stepLiquidScroll(state.velocity, 500, 300, 1000);
  }
  assert.ok(state.skewDeg > 0 && state.skewDeg <= 1.85);
  assert.ok(state.lagPx > 0 && state.lagPx <= 12);
  assert.equal(state.progress, 0.3);
});

test('stepLiquidScroll smoothly decays back to 0 when scrolling stops', () => {
  let state = stepLiquidScroll(60, 0, 500, 1000);
  for (let i = 0; i < 80; i += 1) {
    state = stepLiquidScroll(state.velocity, 0, 500, 1000);
  }
  assert.equal(state.velocity, 0);
  assert.equal(state.skewDeg, 0);
  assert.equal(state.lagPx, 0);
});

test('stepLiquidScroll bounds progress between 0 and 1', () => {
  assert.equal(stepLiquidScroll(0, 0, -20, 1000).progress, 0);
  assert.equal(stepLiquidScroll(0, 0, 1500, 1000).progress, 1);
  assert.equal(stepLiquidScroll(0, 0, 100, 0).progress, 0);
});
