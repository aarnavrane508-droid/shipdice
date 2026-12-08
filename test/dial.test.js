import test from 'node:test';
import assert from 'node:assert/strict';
import { dialStops, landingRotation } from '../src/dial.js';
test('every selected idea lands at the fixed top pointer', () => {
  for (let count = 1; count <= 200; count++) {
    for (let index = 0; index < count; index++) {
      const rotation = landingRotation(count, index, 1732);
      const segmentCenter = (index + .5) * 360 / count;
      const error = (rotation + segmentCenter) % 360;
      assert.ok(Math.min(error, 360 - error) < 0.000001);
      assert.ok(rotation > 1732 + 3 * 360);
    }
  }
});
test('wheel sectors cover exactly the candidate count with one highlighted selection', () => {
  const stops = dialStops(4, 2);
  assert.equal(stops.split(', ').length, 4);
  assert.ok(stops.includes('var(--mint) 180deg 270deg'));
  assert.ok(stops.endsWith('360deg'));
  assert.equal((stops.match(/var\(--mint\)/g) || []).length, 1);
});
test('invalid wheel inputs are rejected', () => {
  assert.throws(() => dialStops(0));
  assert.throws(() => landingRotation(4, 4));
  assert.throws(() => landingRotation(0, 0));
});
