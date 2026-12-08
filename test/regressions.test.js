import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { rollIdea, validateCatalog } from '../src/core.js';
import { loadState, saveState } from '../src/storage.js';
const ideas = JSON.parse(await readFile(new URL('../data/ideas.json', import.meta.url), 'utf8'));

test('each subsequent cycle shows all matching ideas before repeating', () => {
  const pool = ideas.slice(0, 3), history = [];
  for (let cycle = 0; cycle < 10; cycle++) {
    const batch = [];
    for (let i = 0; i < pool.length; i++) {
      const idea = rollIdea(pool, {}, history, () => 0);
      assert.notEqual(idea.id, history.at(-1));
      history.push(idea.id); batch.push(idea.id);
    }
    assert.equal(new Set(batch).size, pool.length, `Cycle ${cycle + 1} repeated an idea too early`);
  }
});

test('malformed catalog entries produce actionable validation errors', () => {
  assert.throws(() => validateCatalog([null]), /Invalid idea at index 0/);
  assert.throws(() => validateCatalog([{ ...ideas[0], objectives: ['Same', 'Same', 'Same'] }]), /Duplicate objectives/);
  assert.throws(() => validateCatalog([{ ...ideas[0], id: ' invalid id ' }]), /Invalid id/);
});

test('denied reads and full storage do not crash or mutate session state', () => {
  const storage = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('QuotaExceededError'); } };
  const state = { saved: [ideas[0].id], history: [ideas[1].id] };
  assert.deepEqual(loadState(storage, new Set(ideas.map(x => x.id))), { saved: [], history: [] });
  assert.equal(saveState(storage, state), false);
  assert.deepEqual(state, { saved: [ideas[0].id], history: [ideas[1].id] });
});

test('large stored histories retain the most recent 1,000 valid rolls', () => {
  const history = Array.from({ length: 5000 }, (_, i) => ideas[i % ideas.length].id);
  const storage = { getItem: () => JSON.stringify({ history, saved: [] }) };
  assert.deepEqual(loadState(storage, new Set(ideas.map(x => x.id))).history, history.slice(-1000));
});
