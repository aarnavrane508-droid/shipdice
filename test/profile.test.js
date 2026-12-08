import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProfile, loadProfile, saveProfile } from '../src/profile.js';
test('profile trims the optional name and stores only the three allowed fields', () => {
  assert.deepEqual(validateProfile({ name: ' Alex ', level: 'beginner', goal: 'portfolio', email: 'discarded' }), { name: 'Alex', level: 'beginner', goal: 'portfolio' });
  assert.ok(validateProfile({ name: '', level: 'any', goal: 'exploring' }));
});
test('malformed profiles and unsupported choices are rejected', () => {
  for (const value of [null, [], {}, { name: 'a'.repeat(41), level: 'beginner', goal: 'portfolio' }, { name: '', level: 'expert', goal: 'portfolio' }, { name: '', level: 'beginner', goal: '__proto__' }]) assert.equal(validateProfile(value), null);
});
test('preferences survive reload while corrupted or unavailable storage recovers safely', () => {
  let data;
  const storage = { getItem: () => data, setItem: (_, value) => { data = value; } };
  const profile = { name: 'Alex', level: 'intermediate', goal: 'learning' };
  assert.equal(saveProfile(storage, profile), true);
  assert.deepEqual(loadProfile(storage), profile);
  data = 'broken'; assert.equal(loadProfile(storage), null);
  assert.equal(loadProfile(undefined), null);
  assert.equal(saveProfile(undefined, profile), false);
  assert.equal(saveProfile(storage, {}), false);
});
