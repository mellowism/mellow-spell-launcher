import { pathExists } from './fallback.js';

export const MODULE_ID = 'mellow-spell-launcher';

export const SETTINGS = {
  SPELL_LIBRARY: 'spellLibrary',
  SOUNDS: 'spellSounds',
  DEBUG: 'debugLogging'
};

/** World settings that carry over from the module's old id (see migrate.js). */
export const MIGRATED_SETTINGS = [SETTINGS.SPELL_LIBRARY, SETTINGS.SOUNDS];

/**
 * Library is a lookup table: spell-name → animation config.
 * Keys are exact spell names as they appear on actor sheets (case-sensitive).
 * Minimal default — only paths verified working in JB2A free. Users add more
 * via the inline configure dialog (click an unmapped spell in the palette).
 */
export const DEFAULT_LIBRARY = {
  'Fire Bolt':       { kind: 'range', file: 'jb2a.fire_bolt.orange' },
  'Eldritch Blast':  { kind: 'range', file: 'jb2a.eldritch_blast.purple' }
};

export const SPELL_KINDS = ['range', 'cone', 'marker', 'teleport', 'melee', 'self'];

/** Called from the `init` hook. Names and hints are localization keys; Foundry localizes them. */
export function registerSettings() {
  game.settings.register(MODULE_ID, SETTINGS.SPELL_LIBRARY, {
    name: 'SPELL_LAUNCHER.Settings.SpellLibrary.Name',
    hint: 'SPELL_LAUNCHER.Settings.SpellLibrary.Hint',
    scope: 'world',
    config: false,
    type: String,
    default: JSON.stringify(DEFAULT_LIBRARY, null, 2),
    requiresReload: false
  });
  game.settings.register(MODULE_ID, SETTINGS.SOUNDS, {
    name: 'SPELL_LAUNCHER.Settings.Sounds.Name',
    hint: 'SPELL_LAUNCHER.Settings.Sounds.Hint',
    scope: 'world',
    config: true,
    type: Boolean,
    default: true
  });
  game.settings.register(MODULE_ID, SETTINGS.DEBUG, {
    name: 'SPELL_LAUNCHER.Settings.Debug.Name',
    hint: 'SPELL_LAUNCHER.Settings.Debug.Hint',
    scope: 'client',
    config: true,
    type: Boolean,
    default: false
  });
}

/** console.log, but only when the "Debug logging" client setting is on. */
export function log(...args) {
  let on = false;
  try { on = game.settings.get(MODULE_ID, SETTINGS.DEBUG) === true; } catch (_) { /* not registered yet */ }
  if (on) console.log(`[${MODULE_ID}]`, ...args);
}

let _warnedRaw = null;

/**
 * Read the stored library.
 *
 * Returns { stored, cleaned, writable }:
 *   stored   — the parsed object as saved (entries kept as-is), the base for writes
 *   cleaned  — only entries with a string kind and file, for reads
 *   writable — false when the stored value can't be parsed; writes must then
 *              refuse, or they would save the defaults over the user's mappings
 */
function readStoredLibrary() {
  let raw;
  try {
    raw = game.settings.get(MODULE_ID, SETTINGS.SPELL_LIBRARY);
  } catch (_) {
    return { stored: null, cleaned: DEFAULT_LIBRARY, writable: false };
  }
  // Nothing stored (or emptied by hand): nothing to lose, start from the defaults.
  if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) {
    return { stored: { ...DEFAULT_LIBRARY }, cleaned: DEFAULT_LIBRARY, writable: true };
  }
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      warnInvalid(raw, e);
      return { stored: null, cleaned: DEFAULT_LIBRARY, writable: false };
    }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    warnInvalid(raw, new Error('Spell Library is not a JSON object'));
    return { stored: null, cleaned: DEFAULT_LIBRARY, writable: false };
  }
  const cleaned = {};
  for (const [name, entry] of Object.entries(parsed)) {
    if (!entry || typeof entry !== 'object') continue;
    if (typeof entry.kind !== 'string' || typeof entry.file !== 'string') continue;
    cleaned[name] = entry;
  }
  return { stored: parsed, cleaned, writable: true };
}

/** Warn once per broken value, not on every read. */
function warnInvalid(raw, error) {
  if (_warnedRaw === raw) return;
  _warnedRaw = raw;
  console.warn(`[${MODULE_ID}] Spell Library could not be read; using the defaults and refusing to save until it is fixed`, error);
  ui.notifications?.warn(game.i18n.localize('SPELL_LAUNCHER.Notifications.InvalidLibrary'), { permanent: true });
}

/**
 * A default mapping whose animation isn't installed (JB2A missing) is left
 * out, so the spell shows as unmapped instead of making Sequencer throw.
 * Only checked once Sequencer's database exists.
 */
function isMissingDefault(name, entry) {
  const def = DEFAULT_LIBRARY[name];
  if (!def || def.file !== entry.file || !globalThis.Sequencer?.Database) return false;
  return !pathExists(entry.file);
}

/**
 * @returns {Record<string, { kind: string, file: string }>}
 */
export function getSpellLibrary() {
  const { cleaned } = readStoredLibrary();
  const out = {};
  for (const [name, entry] of Object.entries(cleaned)) {
    if (!isMissingDefault(name, entry)) out[name] = entry;
  }
  return out;
}

/** True when the stored library can be read, i.e. saving is allowed. */
export function isSpellLibraryWritable() {
  return readStoredLibrary().writable;
}

/** The stored library exactly as saved (string), for export. */
export function getRawSpellLibrary() {
  try {
    const raw = game.settings.get(MODULE_ID, SETTINGS.SPELL_LIBRARY);
    return typeof raw === 'string' ? raw : JSON.stringify(raw ?? {}, null, 2);
  } catch (_) {
    return JSON.stringify(DEFAULT_LIBRARY, null, 2);
  }
}

function refuseWrite() {
  ui.notifications?.warn(game.i18n.localize('SPELL_LAUNCHER.Notifications.LibraryNotSaved'));
  return false;
}

/**
 * Apply changes to the stored library in one save. `changes` maps spell
 * name → mapping, or → null to remove it. Returns false (and saves nothing)
 * while the stored library can't be read.
 */
export async function updateSpellMappings(changes) {
  const { stored, writable } = readStoredLibrary();
  if (!writable) return refuseWrite();
  const next = { ...stored };
  for (const [name, mapping] of Object.entries(changes)) {
    if (mapping === null) delete next[name];
    else next[name] = mapping;
  }
  await game.settings.set(MODULE_ID, SETTINGS.SPELL_LIBRARY, JSON.stringify(next, null, 2));
  return true;
}

/**
 * Save (add or overwrite) a single spell mapping. Used by the inline
 * configure dialog so users never touch JSON directly.
 */
export function setSpellMapping(name, mapping) {
  return updateSpellMappings({ [name]: mapping });
}

export function removeSpellMapping(name) {
  return updateSpellMappings({ [name]: null });
}

/**
 * Replace the whole library (import). Deliberately allowed while the stored
 * value is broken: it is the way to repair it. Throws on invalid input.
 */
export async function replaceSpellLibrary(json) {
  const parsed = typeof json === 'string' ? JSON.parse(json) : json;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Expected a JSON object of spell name → { kind, file }');
  }
  await game.settings.set(MODULE_ID, SETTINGS.SPELL_LIBRARY, JSON.stringify(parsed, null, 2));
  _warnedRaw = null;
  return Object.keys(parsed).length;
}
