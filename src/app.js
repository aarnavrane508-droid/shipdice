import { validateCatalog, filterIdeas, rollIdea, formatBrief, suggestFilters } from './core.js';
import { loadState, saveState } from './storage.js';
import { readLocation, locationFor } from './navigation.js';
import { loadProfile, saveProfile, validateProfile } from './profile.js';
import { dialStops, landingRotation } from './dial.js';
import { quoteForIdea } from './quotes.js';

const $ = id => document.getElementById(id);
const status = message => { $('status').textContent = message; };
const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
let catalog = [], state = { saved: [], history: [] }, current = null, storage;
let removed = null;
let spinning = false, spinAnimation = null, spinToken = 0, rotation = 0;
function rollLabel(text) {
  $('roll').replaceChildren(document.createTextNode(text), el('span', '↻'));
  $('roll').lastElementChild.setAttribute('aria-hidden', 'true');
}
function cancelSpin() {
  spinToken++;
  spinAnimation?.cancel(); spinAnimation = null; spinning = false;
  $('reveal-now').hidden = true;
  $('result').removeAttribute('aria-busy');
  $('dial-state').textContent = 'READY';
  $('roll').disabled = !catalog.length || !filterIdeas(catalog, filters()).length;
  rollLabel(current ? 'Spin Again' : 'Spin for an Idea');
}
const number = new Intl.NumberFormat(navigator.language);
try { storage = window.localStorage; } catch { /* Private browser modes may block storage. */ }
let profile = loadProfile(storage), skippedProfile = false;
try { skippedProfile = sessionStorage.getItem('shipdice:welcome-skipped') === 'yes'; } catch {}
function profileContext() {
  const context = $('profile-context');
  context.hidden = !profile;
  if (profile) {
    const goals = { portfolio: 'Find something worth adding to your portfolio.', learning: 'Pick a project and learn by building.', exploring: 'See where a new idea takes you.' };
    context.textContent = `${profile.name ? profile.name + ', ' : ''}${goals[profile.goal]}`;
  }
}
const filters = () => Object.fromEntries(new FormData($('filters')));
function syncLocation(replace = false) {
  const url = locationFor(window.location.href, filters(), current?.id);
  if (url.href !== window.location.href) window.history[replace ? 'replaceState' : 'pushState'](null, '', url);
  showView(url.searchParams.get('view'));
}
function showView(view, focus = false) {
  const welcome = view === 'welcome' || (!profile && !skippedProfile);
  const saved = view === 'saved' && !welcome;
  if ((welcome || saved) && spinning) cancelSpin();
  $('welcome-view').hidden = !welcome;
  $('discover-view').hidden = saved || welcome;
  $('saved-view').hidden = !saved;
  $('discover-nav').toggleAttribute('aria-current', !saved && !welcome);
  $('saved-nav').toggleAttribute('aria-current', saved);
  $('profile-nav').toggleAttribute('aria-current', welcome);
  (welcome ? $('profile-nav') : saved ? $('saved-nav') : $('discover-nav')).setAttribute('aria-current', 'page');
  document.querySelector('.feedback').hidden = welcome;
  document.querySelector('nav').hidden = welcome;
  if (welcome) {
    $('profile-name').value = profile?.name || '';
    $('profile-level').value = profile?.level || 'any';
    $('profile-form').elements.namedItem('goal').value = profile?.goal || 'portfolio';
    $('profile-form-heading').textContent = profile ? 'Your Preferences' : 'Make Yourself at Home';
    $('profile-form').querySelector('[type="submit"]').textContent = profile ? 'Save Preferences' : 'Find My Next Project';
    $('skip-profile').textContent = profile ? 'Back to Discover' : 'Skip to the Ideas';
  }
  profileContext();
  const discoverUrl = new URL(window.location.href); discoverUrl.searchParams.delete('view'); discoverUrl.hash = '';
  const savedUrl = new URL(discoverUrl); savedUrl.searchParams.set('view', 'saved');
  $('discover-nav').href = discoverUrl.href;
  $('saved-nav').href = savedUrl.href;
  const profileUrl = new URL(discoverUrl); profileUrl.searchParams.set('view', 'welcome');
  $('profile-nav').href = profileUrl.href;
  if (focus) {
    const heading = $(welcome ? 'welcome-heading' : saved ? 'saved-heading' : 'intro-heading');
    heading.tabIndex = -1; heading.focus();
  }
}
for (const [id, view] of [['discover-nav', 'discover'], ['saved-nav', 'saved'], ['profile-nav', 'welcome']]) {
  $(id).addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (spinning) { cancelSpin(); waiting(); updateCount(); }
    const url = new URL(window.location.href); url.hash = '';
    if (view !== 'discover') url.searchParams.set('view', view); else url.searchParams.delete('view');
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    showView(view, true);
    status(view === 'saved' ? 'Your saved ideas stay on this browser.' : 'Ready when you are.');
  });
}
$('profile-form').addEventListener('submit', event => {
  event.preventDefault();
  const next = validateProfile(Object.fromEntries(new FormData($('profile-form'))));
  if (!next) {
    $('profile-error').textContent = 'Use a name of 40 characters or fewer and choose one of the listed options.';
    $('profile-error').hidden = false; $('profile-extra').open = true; $('profile-name').focus(); return;
  }
  profile = next; $('profile-error').hidden = true;
  const stored = saveProfile(storage, profile);
  const url = new URL(window.location.href); url.searchParams.delete('view'); url.searchParams.delete('idea');
  if (profile.level === 'any') url.searchParams.delete('level'); else url.searchParams.set('level', profile.level);
  window.history.pushState(null, '', url); restoreLocation();
  $('intro-heading').tabIndex = -1; $('intro-heading').focus();
  status(stored ? 'Your preferences are saved on this browser. Ready for your first roll?' : 'Your preferences are active for this visit. Browser storage is unavailable, so they won’t be remembered after a reload.');
});
$('skip-profile').addEventListener('click', () => {
  skippedProfile = true;
  try { sessionStorage.setItem('shipdice:welcome-skipped', 'yes'); } catch {}
  $('profile-error').hidden = true;
  const url = new URL(window.location.href); url.searchParams.delete('view');
  window.history.pushState(null, '', url); restoreLocation();
  $('intro-heading').tabIndex = -1; $('intro-heading').focus();
  status('Explore freely. You can set your preferences from Profile anytime.');
});
function waiting(message = 'Choose Your Next Direction.') {
  $('dial-stage').hidden = false;
  $('result').hidden = true;
  rollLabel('Spin for an Idea');
  const box = el('div', null, 'placeholder');
  const icon = el('span', '⚄', 'placeholder-icon'); icon.setAttribute('aria-hidden', 'true');
  box.append(icon, el('h2', message), el('p', 'Your preferences are set. Roll an idea and see what you could build.'));
  $('result').replaceChildren(box);
}
function preferencesChanged() {
  cancelSpin();
  current = null; waiting(); updateCount(); syncLocation();
}
function restoreLocation() {
  cancelSpin();
  const route = readLocation(window.location.search, catalog);
  for (const [key, value] of Object.entries(route.filters)) $(key).value = value;
  current = null; waiting(); updateCount();
  if (route.idea) renderIdea(route.idea);
  showView(new URLSearchParams(window.location.search).get('view'));
}
function persist() {
  if (!saveState(storage, state)) status('Browser storage is unavailable. Your saves will last for this session only.');
}
function button(text, action, secondary = true) {
  const node = el('button', text, secondary ? 'secondary' : ''); node.type = 'button'; node.addEventListener('click', action); return node;
}
function renderIdea(idea) {
  current = idea;
  $('dial-stage').hidden = true;
  $('result').hidden = false;
  rollLabel('Spin Again');
  const card = el('article', null, 'card');
  const tags = el('div', null, 'tags');
  for (const value of [idea.domain, idea.level, idea.size]) tags.append(el('span', value, 'tag'));
  const title = el('h2', idea.title); title.tabIndex = -1;
  const objectives = el('ul'); idea.objectives.forEach(x => objectives.append(el('li', x)));
  const actions = el('div', null, 'actions');
  const saveButton = button(state.saved.includes(idea.id) ? 'Saved · Remove' : 'Save Idea', () => toggleSave(idea.id, 'card'));
  saveButton.className = 'save-button';
  saveButton.setAttribute('aria-pressed', String(state.saved.includes(idea.id)));
  saveButton.id = 'save-current';
  actions.append(saveButton, button('Copy Brief', async () => {
    try { await navigator.clipboard.writeText(formatBrief(idea)); status('Project brief copied.'); }
    catch {
      let text = card.querySelector('[data-brief]');
      if (!text) { text = el('textarea'); text.dataset.brief = 'true'; text.readOnly = true; text.setAttribute('aria-label', 'Project brief to copy'); card.append(text); }
      text.value = formatBrief(idea); text.focus(); text.select();
      status('Automatic copy is unavailable. Select and copy the brief below.');
    }
  }), button('Copy Link', async () => {
    const url = locationFor(window.location.href, filters(), idea.id); url.hash = 'generator';
    try { await navigator.clipboard.writeText(url.href); status('Idea link copied. Send a little inspiration.'); }
    catch {
      let field = card.querySelector('[data-link]');
      if (!field) { field = el('textarea'); field.dataset.link = 'true'; field.readOnly = true; field.setAttribute('aria-label', 'Idea link to copy'); card.append(field); }
      field.value = url.href; field.focus(); field.select(); status('Select and copy the link below.');
    }
  }));
  card.append(tags, title, el('p', idea.description), el('h3', 'Objectives'), objectives, actions);
  const quote = el('figure', null, 'project-quote');
  const selectedQuote = quoteForIdea(idea.id);
  const attribution = el('figcaption');
  const source = el('a', `— ${selectedQuote.author} · ${selectedQuote.work}`);
  source.href = selectedQuote.source; source.target = '_blank'; source.rel = 'noopener noreferrer';
  attribution.append(source);
  quote.append(el('blockquote', `“${selectedQuote.text}”`), attribution);
  $('result').replaceChildren(card, quote);
}
function toggleSave(id, origin = 'list') {
  const exists = state.saved.includes(id);
  if (exists) { removed = { id, index: state.saved.indexOf(id) }; $('undo').hidden = false; }
  else if (removed?.id === id) { removed = null; $('undo').hidden = true; }
  state.saved = exists ? state.saved.filter(x => x !== id) : [...state.saved, id];
  status(exists ? 'Idea removed from saved ideas.' : 'Idea saved on this device.');
  persist(); renderSaved(); if (current) renderIdea(current);
  if (origin === 'card') $('save-current').focus();
  else { $('saved-heading').tabIndex = -1; $('saved-heading').focus(); }
}
function renderSaved() {
  $('saved-count').textContent = number.format(state.saved.length);
  $('nav-saved-count').textContent = number.format(state.saved.length);
  $('saved-list').replaceChildren();
  if (!state.saved.length) {
    const empty = el('div', null, 'saved-empty'), icon = el('span', '▱', 'shelf-icon'), copy = el('div');
    icon.setAttribute('aria-hidden', 'true');
    copy.append(el('strong', 'Nothing Saved Yet'), el('p', 'Save an idea from Discover to find it here later.'));
    empty.append(icon, copy); $('saved-list').append(empty);
  }
  for (const id of state.saved) {
    const idea = catalog.find(x => x.id === id);
    const row = el('div', null, 'saved-row'), info = el('div'), actions = el('div', null, 'actions');
    const link = el('a', idea.title);
    const url = locationFor(window.location.href, filters(), idea.id); url.hash = 'generator'; link.href = url.href;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault(); renderIdea(idea); syncLocation(); showView('discover'); $('result').querySelector('h2').focus(); status(`Viewing saved idea: ${idea.title}.`);
    });
    info.append(link, el('span', `${idea.domain} · ${idea.level} · ${idea.size}`, 'saved-meta'));
    const remove = button('Remove', () => toggleSave(id)); remove.setAttribute('aria-label', `Remove ${idea.title} from saved ideas`);
    actions.append(remove);
    row.append(info, actions); $('saved-list').append(row);
  }
}
function updateCount() {
  const count = filterIdeas(catalog, filters()).length;
  $('dial-count').textContent = number.format(count);
  $('dial-state').textContent = count ? 'READY' : 'NO MATCHES';
  $('roll').disabled = !count || spinning;
  if (!spinning) {
    rotation = 0; $('dial-rotor').style.transform = '';
    if (count) $('dial-rotor').style.background = `conic-gradient(${dialStops(count, 0)})`;
  }
  $('match-count').textContent = `${number.format(count)} matching ${count === 1 ? 'idea' : 'ideas'} · ${number.format(catalog.length)} in the library`;
  status(count ? 'Ready when you are.' : 'No ideas match this combination yet. Choose a suggested adjustment below.');
  if (!count) renderEmpty();
}
function renderEmpty() {
  current = null;
  $('dial-stage').hidden = true; $('result').hidden = false;
  const box = el('div', 'No matching ideas yet. You can broaden your search:', 'placeholder');
  const actions = el('div', null, 'actions');
  const names = { domain: 'domain', level: 'skill level', size: 'project size' };
  for (const suggestion of suggestFilters(catalog, filters())) {
    actions.append(button(`Any ${suggestion.relaxed.map(key => names[key]).join(' + ')} (${suggestion.count} ${suggestion.count === 1 ? 'idea' : 'ideas'})`, () => {
      for (const [key, value] of Object.entries(suggestion.filters)) $(key).value = value;
      preferencesChanged(); $('roll').focus();
    }));
  }
  box.append(actions); $('result').replaceChildren(box);
}
$('filters').addEventListener('change', preferencesChanged);
$('reset-filters').addEventListener('click', () => {
  $('filters').reset(); preferencesChanged(); $('domain').focus();
});
$('undo').addEventListener('click', () => {
  if (!removed) return;
  if (!state.saved.includes(removed.id)) state.saved.splice(Math.min(removed.index, state.saved.length), 0, removed.id);
  removed = null; $('undo').hidden = true; renderSaved(); if (current) renderIdea(current);
  status('Idea restored to your saved ideas.'); persist();
  ($('saved-view').hidden ? ($('save-current') || $('roll')) : $('saved-heading')).focus();
});
$('reveal-now').addEventListener('click', () => spinAnimation?.finish());
$('filters').addEventListener('submit', async event => {
  event.preventDefault();
  if (spinning) return;
  const selectedFilters = filters();
  const matches = filterIdeas(catalog, selectedFilters);
  const idea = rollIdea(catalog, selectedFilters, state.history);
  if (!idea) { current = null; $('result').replaceChildren(el('div', 'No matching ideas. Broaden a filter and try again.', 'placeholder')); updateCount(); return; }
  const token = ++spinToken;
  spinning = true; current = null;
  $('result').hidden = true; $('dial-stage').hidden = false;
  $('result').setAttribute('aria-busy', 'true');
  $('roll').disabled = true; rollLabel('Selecting…');
  $('dial-state').textContent = 'SELECTING';
  status('Selecting a project from your matching ideas…');
  const index = matches.indexOf(idea), target = landingRotation(matches.length, index, rotation);
  const rotor = $('dial-rotor');
  rotor.style.background = `conic-gradient(${dialStops(matches.length, index)})`;
  const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches || matches.length === 1 || !rotor.animate;
  if (!instant) {
    $('reveal-now').hidden = false;
    spinAnimation = rotor.animate([{ transform: `rotate(${rotation}deg)` }, { transform: `rotate(${target}deg)` }], { duration: 2100, easing: 'cubic-bezier(.12,.65,.12,1)', fill: 'forwards' });
    try { await spinAnimation.finished; } catch { return; }
    if (token !== spinToken) return;
  }
  rotation = target; rotor.style.transform = `rotate(${target}deg)`;
  spinAnimation?.cancel(); spinAnimation = null; spinning = false;
  $('reveal-now').hidden = true; $('roll').disabled = false; $('result').removeAttribute('aria-busy');
  state.history = [...state.history, idea.id].slice(-1000);
  renderIdea(idea); syncLocation(); status(`Rolled ${idea.title}. ${filterIdeas(catalog, filters()).length === 1 ? 'This is the only match for these filters.' : 'Roll again to explore another idea.'}`); persist();
  $('result').querySelector('h2').focus({ preventScroll: true });
  if (window.matchMedia('(max-width: 720px)').matches) {
    $('result').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
});
try {
  const response = await fetch(new URL('../data/ideas.json', import.meta.url));
  if (!response.ok) throw new Error('Catalog request failed.');
  catalog = validateCatalog(await response.json());
  if (profile && !window.location.search && profile.level !== 'any') {
    const url = new URL(window.location.href); url.searchParams.set('level', profile.level);
    window.history.replaceState(null, '', url);
  }
  state = loadState(storage, new Set(catalog.map(x => x.id)));
  for (const domain of [...new Set(catalog.map(x => x.domain))].sort()) { const option = el('option', domain); option.value = domain; $('domain').append(option); }
  $('roll').disabled = false; renderSaved(); restoreLocation();
  window.addEventListener('popstate', restoreLocation);
} catch (error) { waiting('The Library Couldn’t Load.'); $('dial-stage').hidden = true; $('result').hidden = false; $('result').querySelector('p').textContent = 'Refresh the page to try again.'; status('The idea library could not load. Refresh to try again.'); console.error(error); }
