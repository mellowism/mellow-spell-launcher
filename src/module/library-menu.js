import { getRawSpellLibrary, getSpellLibrary, isSpellLibraryWritable, replaceSpellLibrary, log } from './settings.js';
import { escapeHtml } from './util.js';

/** Offer `text` as a file download. */
function downloadText(text, filename) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Let the user pick a .json file; resolves with its text, or null. */
function pickTextFile() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      resolve(file ? await file.text() : null);
    }, { once: true });
    input.click();
  });
}

/**
 * Settings menu: export the saved spell mappings to a file, or import a
 * file (replaces all mappings). Import also repairs a library that can no
 * longer be read.
 */
export class SpellLibraryMenu extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: 'spell-launcher-library',
    classes: ['spell-launcher-library'],
    tag: 'div',
    window: { frame: true, positioned: true, title: 'Spell mappings' },
    position: { width: 420, height: 'auto' }
  };

  async _renderHTML() {
    const writable = isSpellLibraryWritable();
    const count = Object.keys(getSpellLibrary()).length;
    const status = writable
      ? `<p>${escapeHtml(count)} spell mapping(s) saved in this world.</p>`
      : `<p class="lib-warning"><strong>The saved mappings can't be read</strong> (invalid JSON). Nothing is saved until this is fixed: export the file, repair it in a text editor and import it again.</p>`;
    return `
      <div class="lib-shell">
        ${status}
        <p class="lib-hint">Mappings are stored per world and keyed by spell name. Use a file to back them up or copy them to another world. Importing replaces all mappings in this world.</p>
        <div class="lib-actions">
          <button type="button" class="lib-export"><i class="fas fa-file-export"></i> Export…</button>
          <button type="button" class="lib-import"><i class="fas fa-file-import"></i> Import…</button>
        </div>
      </div>`;
  }

  async _replaceHTML(html, content) {
    content.innerHTML = html;
    content.querySelector('.lib-export')?.addEventListener('click', () => {
      const world = String(game.world?.id ?? 'world').replace(/[^a-z0-9_-]+/gi, '-');
      downloadText(getRawSpellLibrary(), `spell-mappings-${world}.json`);
    });
    content.querySelector('.lib-import')?.addEventListener('click', async () => {
      const text = await pickTextFile();
      if (text === null) return;
      let parsed;
      try {
        parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not a JSON object');
      } catch (e) {
        ui.notifications.error(`That file is not a spell mapping export (${e.message}).`);
        return;
      }
      const count = Object.keys(parsed).length;
      const ok = await foundry.applications.api.DialogV2.confirm({
        window: { title: 'Import spell mappings' },
        content: `<p>Replace all spell mappings in this world with the ${escapeHtml(count)} from the file?</p>`
      });
      if (!ok) return;
      await replaceSpellLibrary(parsed);
      log('imported spell mappings', { count });
      ui.notifications.info(`Imported ${count} spell mapping(s).`);
      this.render({ force: true });
    });
  }
}
