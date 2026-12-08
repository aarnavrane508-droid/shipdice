const KEY = 'shipdice:v1';
export function loadState(storage, validIds) {
  try {
    const serialized = storage.getItem(KEY) || '{}';
    if (serialized.length > 250_000) return { saved: [], history: [] };
    const raw = JSON.parse(serialized);
    const clean = value => Array.isArray(value) ? value.slice(-5000).filter(id => typeof id === 'string' && validIds.has(id)) : [];
    return { saved: [...new Set(clean(raw.saved))], history: clean(raw.history).slice(-1000) };
  } catch { return { saved: [], history: [] }; }
}
export function saveState(storage, state) {
  try { storage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}
