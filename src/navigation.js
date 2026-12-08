export function readLocation(search, catalog) {
  const params = new URLSearchParams(search);
  const filters = {};
  for (const key of ['domain', 'level', 'size']) {
    const value = params.get(key);
    filters[key] = catalog.some(idea => idea[key] === value) ? value : 'any';
  }
  return { filters, idea: catalog.find(idea => idea.id === params.get('idea')) || null };
}
export function locationFor(base, filters, ideaId) {
  const url = new URL(base);
  for (const key of ['domain', 'level', 'size']) {
    if (filters[key] && filters[key] !== 'any') url.searchParams.set(key, filters[key]);
    else url.searchParams.delete(key);
  }
  if (ideaId) { url.searchParams.set('idea', ideaId); url.searchParams.delete('view'); }
  else url.searchParams.delete('idea');
  return url;
}
