import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { filterIdeas, rollIdea, suggestFilters } from '../src/core.js';
const ideas = JSON.parse(await readFile(new URL('../data/ideas.json', import.meta.url), 'utf8'));
function seeded(seed) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
const domains = ['any', ...new Set(ideas.map(x => x.domain))];
const levels = ['any', 'beginner', 'intermediate', 'advanced'];
const sizes = ['any', 'small', 'medium', 'large'];

test(`${domains.length * levels.length * sizes.length * 100} simulated rolls respect all ${domains.length * levels.length * sizes.length} filter combinations`, () => {
  const random = seeded(20261208);
  for (const domain of domains) for (const level of levels) for (const size of sizes) {
    const filters = { domain, level, size }, matches = filterIdeas(ideas, filters), history = [];
    let cycle = new Set();
    for (let i = 0; i < 100; i++) {
      const idea = rollIdea(ideas, filters, history, random);
      if (!matches.length) { assert.equal(idea, null); continue; }
      assert.ok(matches.includes(idea));
      if (matches.length > 1) assert.notEqual(idea.id, history.at(-1));
      assert.ok(!cycle.has(idea.id), `Early repeat for ${JSON.stringify(filters)}`);
      cycle.add(idea.id); history.push(idea.id);
      if (cycle.size === matches.length) cycle = new Set();
    }
  }
});

test('10,000 rolls with changing filters and bounded history never violate constraints', () => {
  const random = seeded(91), choose = array => array[Math.floor(random() * array.length)];
  let history = [];
  for (let i = 0; i < 10000; i++) {
    const filters = { domain: choose(domains), level: choose(levels), size: choose(sizes) };
    const matches = filterIdeas(ideas, filters), idea = rollIdea(ideas, filters, history, random);
    if (!matches.length) { assert.equal(idea, null); continue; }
    assert.ok(matches.includes(idea));
    if (matches.length > 1) assert.notEqual(idea.id, history.at(-1));
    history = [...history, idea.id].slice(-1000);
  }
});

test('every empty filter combination has a truthful minimal relaxation', () => {
  let empty = 0;
  for (const domain of domains) for (const level of levels) for (const size of sizes) {
    const filters = { domain, level, size };
    if (filterIdeas(ideas, filters).length) continue;
    empty++;
    const suggestions = suggestFilters(ideas, filters);
    assert.ok(suggestions.length);
    for (const suggestion of suggestions) {
      assert.equal(filterIdeas(ideas, suggestion.filters).length, suggestion.count);
      assert.ok(suggestion.count > 0);
      for (const key of ['domain', 'level', 'size']) assert.equal(suggestion.filters[key], suggestion.relaxed.includes(key) ? 'any' : filters[key]);
    }
  }
  assert.ok(empty > 0);
});

test(`full-library sampling stays balanced over ${ideas.length * 25} rolls`, () => {
  const random = seeded(42), counts = new Map(ideas.map(x => [x.id, 0])), history = [];
  for (let i = 0; i < ideas.length * 25; i++) {
    const idea = rollIdea(ideas, {}, history, random);
    history.push(idea.id); counts.set(idea.id, counts.get(idea.id) + 1);
  }
  for (const count of counts.values()) assert.equal(count, 25);
});
