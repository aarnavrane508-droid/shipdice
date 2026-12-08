import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateCatalog, filterIdeas, rollIdea, formatBrief, LEVELS, SIZES } from '../src/core.js';
import { loadState, saveState } from '../src/storage.js';
const ideas = JSON.parse(await readFile(new URL('../data/ideas.json', import.meta.url), 'utf8'));
test('catalog contains unique valid briefs across broad domains', () => {
  validateCatalog(ideas);
  assert.ok(new Set(ideas.map(x => x.domain)).size >= 12);
  for (const level of LEVELS) assert.ok(ideas.some(x => x.level === level));
  for (const size of SIZES) assert.ok(ideas.some(x => x.size === size));
  assert.throws(() => validateCatalog([...ideas, ideas[0]]), /Duplicate/);
});
test('every filter combination returns only exact matches or an explicit empty result', () => {
  for (const domain of ['any', ...new Set(ideas.map(x => x.domain))]) {
    for (const level of ['any', ...LEVELS]) for (const size of ['any', ...SIZES]) {
      const filters = { domain, level, size };
      const matches = filterIdeas(ideas, filters);
      for (const idea of matches) for (const [key, value] of Object.entries(filters)) assert.ok(value === 'any' || idea[key] === value);
      const rolled = rollIdea(ideas, filters);
      assert.ok(rolled ? matches.includes(rolled) : matches.length === 0);
    }
  }
  assert.equal(filterIdeas(ideas).length, ideas.length);
  assert.equal(rollIdea(ideas, { domain: 'nonexistent' }), null);
});
test('rolls exhaust unseen ideas and avoid immediate repetition afterward', () => {
  const pool = ideas.slice(0, 3), history = [];
  for (let i = 0; i < 3; i++) history.push(rollIdea(pool, {}, history, () => 0).id);
  assert.equal(new Set(history).size, 3);
  assert.notEqual(rollIdea(pool, {}, history, () => .999).id, history.at(-1));
  assert.equal(rollIdea([ideas[0]], {}, [ideas[0].id]).id, ideas[0].id);
});
test('saved state survives reload, drops stale IDs, and tolerates corruption', () => {
  let value = null;
  const storage = { getItem: () => value, setItem: (_, next) => { value = next; } };
  const ids = new Set(ideas.map(x => x.id));
  const state = { saved: [ideas[0].id], history: [ideas[1].id] };
  assert.equal(saveState(storage, state), true);
  assert.deepEqual(loadState(storage, ids), state);
  value = JSON.stringify({ saved: ['gone', ideas[0].id, ideas[0].id], history: [42] });
  assert.deepEqual(loadState(storage, ids), { saved: [ideas[0].id], history: [] });
  for (const bad of ['broken', 'null', '[]']) { value = bad; assert.deepEqual(loadState(storage, ids), { saved: [], history: [] }); }
  assert.equal(saveState(undefined, state), false);
  assert.deepEqual(loadState(undefined, ids), { saved: [], history: [] });
});
test('copied briefs include all objectives without implementation prescriptions', () => {
  const text = formatBrief(ideas[0]);
  assert.ok(text.startsWith(ideas[0].title));
  for (const objective of ideas[0].objectives) assert.ok(text.includes(`- ${objective}`));
});
