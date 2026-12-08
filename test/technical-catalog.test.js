import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { filterIdeas, LEVELS, SIZES } from '../src/core.js';
const ideas = JSON.parse(await readFile(new URL('../data/ideas.json', import.meta.url), 'utf8'));
const technicalDomains = ['Systems programming', 'Distributed systems', 'Databases and storage', 'Networking', 'Security engineering', 'Compilers and languages', 'Cloud and infrastructure', 'Data engineering', 'Machine learning', 'Web engineering', 'Mobile and offline', 'Graphics and simulation'];

test('every technical domain offers every skill and scope combination', () => {
  for (const domain of technicalDomains) for (const level of LEVELS) for (const size of SIZES) {
    assert.ok(filterIdeas(ideas, { domain, level, size }).length > 0, `${domain}/${level}/${size} has no project`);
  }
});

test('technical briefs have distinct statements and objective sets', () => {
  const technical = ideas.filter(idea => technicalDomains.includes(idea.domain));
  for (const key of ['title', 'description']) {
    assert.equal(new Set(technical.map(idea => idea[key].trim().toLowerCase())).size, technical.length);
  }
  assert.equal(new Set(technical.map(idea => JSON.stringify(idea.objectives))).size, technical.length);
});
