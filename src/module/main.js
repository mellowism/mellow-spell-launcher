import { MODULE_ID, registerSettings, log } from './settings.js';
import { onRenderTokenHUD } from './toolbar.js';
import { togglePalette } from './palette.js';
import { migrateFromOldId } from './migrate.js';
import { SpellLibraryMenu } from './library-menu.js';

Hooks.once('init', () => {
  registerSettings();
  game.settings.registerMenu(MODULE_ID, 'spellLibraryMenu', {
    name: 'SPELL_LAUNCHER.Settings.LibraryMenu.Name',
    label: 'SPELL_LAUNCHER.Settings.LibraryMenu.Label',
    hint: 'SPELL_LAUNCHER.Settings.LibraryMenu.Hint',
    icon: 'fas fa-book',
    type: SpellLibraryMenu,
    restricted: true
  });
  // For other modules (foundry-table-mode's token menu): open the palette for a token.
  const mod = game.modules.get(MODULE_ID);
  if (mod) mod.api = { openPalette: (token, position) => togglePalette({ token, position }) };
  log('init');
});

Hooks.once('ready', () => {
  migrateFromOldId().catch(e => console.error(`[${MODULE_ID}] migration failed`, e));
  // Animations come from JB2A (free or Patreon); Foundry can't require "one of two", so say it here.
  if (game.user?.isGM && !['JB2A_DnD5e', 'jb2a_patreon'].some(id => game.modules.get(id)?.active)) {
    ui.notifications.warn(game.i18n.localize('SPELL_LAUNCHER.Notifications.Jb2aMissing'), { permanent: true });
  }
  log(`ready — user=${game.user?.name} gm=${game.user?.isGM}`);
});

Hooks.on('renderTokenHUD', onRenderTokenHUD);
