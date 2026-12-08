import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { filterIdeas, LEVELS, SIZES } from '../src/core.js';
const ideas = JSON.parse(await readFile(new URL('../data/ideas.json', import.meta.url), 'utf8'));
const domains = ['Local business', 'Climate and circular economy', 'Accessibility and inclusion', 'Civic and public services', 'Learning and livelihoods', 'Community logistics'];

test('practical product domains cover every skill and scope combination', () => {
  for (const domain of domains) for (const level of LEVELS) for (const size of SIZES) {
    assert.ok(filterIdeas(ideas, { domain, level, size }).length, `${domain}/${level}/${size}`);
  }
});

test('expanded catalog preserves distinct titles, problems, and objective sets', () => {
  for (const values of [ideas.map(x => x.title.toLowerCase()), ideas.map(x => x.description.toLowerCase()), ideas.map(x => JSON.stringify(x.objectives))]) {
    assert.equal(new Set(values).size, ideas.length);
  }
});
