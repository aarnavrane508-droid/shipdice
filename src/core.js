export const LEVELS = ['beginner', 'intermediate', 'advanced'];
export const SIZES = ['small', 'medium', 'large'];

export function validateCatalog(ideas) {
  if (!Array.isArray(ideas) || !ideas.length) throw new Error('Catalog must contain ideas.');
  const ids = new Set();
  for (const [index, idea] of ideas.entries()) {
    if (!idea || typeof idea !== 'object' || Array.isArray(idea)) throw new Error(`Invalid idea at index ${index}.`);
    for (const field of ['id', 'title', 'description', 'domain']) {
      if (typeof idea[field] !== 'string' || !idea[field].trim()) throw new Error(`Missing ${field}.`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(idea.id)) throw new Error(`Invalid id: ${idea.id}`);
    if (ids.has(idea.id)) throw new Error(`Duplicate idea: ${idea.id}`);
    ids.add(idea.id);
    if (!LEVELS.includes(idea.level) || !SIZES.includes(idea.size)) throw new Error(`Invalid tags: ${idea.id}`);
    if (!Array.isArray(idea.objectives) || idea.objectives.length < 3 || idea.objectives.length > 5 || idea.objectives.some(x => typeof x !== 'string' || !x.trim())) throw new Error(`Invalid objectives: ${idea.id}`);
    if (new Set(idea.objectives.map(x => x.trim().toLowerCase())).size !== idea.objectives.length) throw new Error(`Duplicate objectives: ${idea.id}`);
  }
  return ideas;
}

export function filterIdeas(ideas, filters = {}) {
  return ideas.filter(idea => ['domain', 'level', 'size'].every(key => !filters[key] || filters[key] === 'any' || idea[key] === filters[key]));
}

// Reconstruct the current cycle from matching history, including when filters change.
export function rollIdea(ideas, filters, history = [], random = Math.random) {
  const matches = filterIdeas(ideas, filters);
  if (!matches.length) return null;
  const ids = new Set(matches.map(idea => idea.id));
  const seen = new Set();
  for (const id of history) {
    if (ids.has(id)) seen.add(id);
    if (seen.size === matches.length) seen.clear();
  }
  let pool = matches.filter(idea => !seen.has(idea.id));
  if (pool.length > 1) pool = pool.filter(idea => idea.id !== history.at(-1));
  return pool[Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)))];
}

export function suggestFilters(ideas, filters) {
  const keys = ['domain', 'level', 'size'].filter(key => filters[key] && filters[key] !== 'any');
  for (let count = 1; count <= keys.length; count++) {
    const suggestions = [];
    for (let mask = 1; mask < (1 << keys.length); mask++) {
      const relaxed = keys.filter((_, index) => mask & (1 << index));
      if (relaxed.length !== count) continue;
      const next = { ...filters, ...Object.fromEntries(relaxed.map(key => [key, 'any'])) };
      const matches = filterIdeas(ideas, next).length;
      if (matches) suggestions.push({ filters: next, relaxed, count: matches });
    }
    if (suggestions.length) return suggestions.sort((a, b) => b.count - a.count);
  }
  return [];
}

export function formatBrief(idea) {
  return `${idea.title}\n\n${idea.description}\n\nObjectives\n${idea.objectives.map(x => `- ${x}`).join('\n')}`;
}
