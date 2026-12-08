export const PROFILE_KEY = 'shipdice:profile:v1';
export const GOALS = { portfolio: 'Build my portfolio', learning: 'Learn by building', exploring: 'Explore something new' };
export function validateProfile(value) {
  if (!value || typeof value !== 'object') return null;
  if (typeof value.name !== 'string' || value.name.trim().length > 40) return null;
  if (!['beginner', 'intermediate', 'advanced', 'any'].includes(value.level)) return null;
  if (!Object.hasOwn(GOALS, value.goal)) return null;
  return { name: value.name.trim(), level: value.level, goal: value.goal };
}
export function loadProfile(storage) {
  try {
    const serialized = storage.getItem(PROFILE_KEY);
    if (!serialized || serialized.length > 4096) return null;
    return validateProfile(JSON.parse(serialized));
  }
  catch { return null; }
}
export function saveProfile(storage, value) {
  const profile = validateProfile(value);
  if (!profile) return false;
  try { storage.setItem(PROFILE_KEY, JSON.stringify(profile)); return true; }
  catch { return false; }
}
