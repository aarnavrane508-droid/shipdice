import test from 'node:test';
import assert from 'node:assert/strict';
import { readLocation, locationFor } from '../src/navigation.js';
const catalog = [
  { id: 'borrow-board', domain: 'Community', level: 'beginner', size: 'medium' },
  { id: 'shared-tab', domain: 'Personal finance', level: 'intermediate', size: 'medium' }
];
test('share URLs round-trip filters and a project on subdirectory hosting', () => {
  const filters = { domain: 'Personal finance', level: 'intermediate', size: 'medium' };
  const url = locationFor('https://example.com/shipdice/?source=test', filters, 'shared-tab');
  assert.equal(url.pathname, '/shipdice/');
  assert.equal(url.searchParams.get('source'), 'test');
  assert.deepEqual(readLocation(url.search, catalog), { filters, idea: catalog[1] });
});
test('reset removes stale filters and project without losing unrelated URL state', () => {
  const url = locationFor('https://example.com/?domain=Community&level=beginner&size=medium&idea=borrow-board#generator', { domain: 'any', level: 'any', size: 'any' }, null);
  assert.equal(url.search, '');
  assert.equal(url.hash, '#generator');
});
test('unknown URL values recover to valid preferences without selecting an unrelated idea', () => {
  assert.deepEqual(readLocation('?domain=Unknown&level=expert&size=huge&idea=deleted', catalog), {
    filters: { domain: 'any', level: 'any', size: 'any' }, idea: null
  });
});
test('direct links can display a saved idea independently of active filters', () => {
  const route = readLocation('?domain=Community&idea=shared-tab', catalog);
  assert.equal(route.filters.domain, 'Community');
  assert.equal(route.idea.id, 'shared-tab');
});

test('opening or sharing an idea leaves the saved view and preserves its filters', () => {
  const url = locationFor('https://example.com/?view=saved', { domain: 'Community' }, 'borrow-board');
  assert.equal(url.searchParams.has('view'), false);
  assert.equal(url.searchParams.get('idea'), 'borrow-board');
  assert.equal(url.searchParams.get('domain'), 'Community');
});
