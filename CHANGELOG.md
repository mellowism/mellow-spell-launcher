# Changelog

All notable changes to Mellow Spell Launcher (until 0.8.4: Foundry Spell Launcher) are documented here.

## [0.10.0] — 2026-12-21

### Changed — Foundry v14 only
- Needs Foundry v14 (verified on 14.371), dnd5e 6.x (verified on 6.1.2) and Sequencer 4.2.1 or newer. Foundry v13 is no longer supported; stay on 0.9.2 for v13.
- Install and update from the release manifest: `https://github.com/mellowism/mellow-spell-launcher/releases/latest/download/module.json`.

### Changed — Picking a target
- Range, touch, marker and teleport spells (and **Move** in Effects) no longer use Sequencer's crosshair, which filled the console with v14 deprecation warnings. Click the target: left-click picks (snapped to the square; hold Shift to place freely), right-click or Esc cancels. The token under the cursor is outlined, and the spell's range is drawn as a ring around the caster.
- Touch spells (Cure Wounds) and markers without an area (Hunter's Mark, Hex) now attach to the token you click, so they follow it when it moves. Casting the same marker on the same token again removes it.
- Teleport moves the token with Foundry v14's movement API (still instant, still ignores walls).

### Added
- **Spell mappings → Export / Import** in the module settings: back up your mappings to a file or copy them to another world.
- **Debug logging** (client setting, off by default). The console stays quiet unless you turn it on.

### Fixed
- If the saved mappings ever become unreadable, the module no longer overwrites them with the two default mappings the next time a spell is saved or mapped automatically. It warns and saves nothing until they are repaired (Export, fix, Import).
- Removing every mapping no longer brings the default ones back.
- Automatic mapping saves once per palette open instead of once per spell.
- Without JB2A, the default Fire Bolt and Eldritch Blast mappings no longer try to play a missing animation; those spells show as unmapped.
- Actor, token and spell names with special characters (`<`, `&`, quotes) display correctly and can't inject HTML into the palette, its tooltips, the configure dialog or the Effects window.

### Removed
- The raw "Spell Library (JSON)" field is no longer shown in Configure Settings; use Export / Import instead.

## [0.9.2] — 2026-12-19

### Fixed
- Cancelling an area while you aim it (right-click or Esc on a cone or an area spell) now cancels the cast. Before, Sequencer's old crosshair came up instead, and it filled the console with Foundry v14 deprecation warnings.

## [0.9.1] — 2026-12-16

### Added
- The GM gets a message at start-up when neither JB2A (free) nor JB2A Patreon is active, since no animation can play without one of them.

### Changed
- README rewritten for a first-time user: requirements (JB2A in practice), how to cast, mapping, lasting effects.

## [0.9.0] — 2026-12-16

### Changed — new name: Mellow Spell Launcher
The module is now **Mellow Spell Launcher**, id `mellow-spell-launcher`, repo `github.com/mellowism/mellow-spell-launcher`. Foundry sees it as a new module:
1. Uninstall *Foundry Spell Launcher*.
2. Install from `https://raw.githubusercontent.com/mellowism/mellow-spell-launcher/main/module.json` and enable it in the world.

On the first load the GM's client copies the old **spell library** (hand-saved mappings included) and the **sounds** setting over. Lasting effects cast with the old version still show in **Effects** and can be removed there. For other modules: `game.modules.get("mellow-spell-launcher").api.openPalette(...)`.

## [0.8.4] — 2026-12-16

### Changed — ready to share
Manifest: Spell Launcher is declared for the **dnd5e** system (5.0+), since it reads dnd5e activities and spell data. **PSFX** (sounds) is now listed as recommended next to JB2A; Sequencer stays required.

## [0.8.3] — 2026-12-16

### Added — API for other modules
`game.modules.get("foundry-spell-launcher").api.openPalette(token, position?)` opens (or closes) the spell palette for a token. foundry-table-mode's token menu uses it for its **Spells** entry, since that menu replaces the token HUD where the palette button lives.

## [0.8.2] — 2026-12-15

### Fixed — Area placement snaps to whole squares while you place it

Foundry's region placement (used by dnd5e 6 for spell areas) snaps to half squares and highlights every square the area touches, so a 20 ft Entangle held half a square off lit up 5×5 squares during placement. While a spell area is being placed, the launcher now hooks the placement's `onMove` and snaps to whole squares: squares and cubes put their corner on a grid intersection; circles centre on an intersection when an even number of squares across (Moonbeam) and on a square's centre when odd. Cones, lines and emanations are unchanged. Hold Shift to place freely. Square grids only.

0.8.1's template-removal change addressed a different symptom (the area was in fact always removed); it is kept as a harmless hardening.

## [0.8.1] — 2026-12-15

### Fixed — Placed area templates are removed

After an area spell was placed, dnd5e's highlighted area stayed on the scene at its unsnapped position, next to the grid-snapped animation (Entangle placed between squares showed the pink area half a square off the vines). The removal was an un-awaited `delete()` inside a `try`, so any failure was silent, and only the first of the placed documents was targeted. Now every document from the placement is deleted through the scene, the result is checked, it is retried once after a second, and failures are logged. Applies to cones too.

## [0.8.0] — 2026-12-15

### Added — Spell sounds (PSFX)

Spells now play sounds from PSFX (Peri's Sound Effects) when it is installed. Like animations: a PSFX sound named after the spell if there is one (Eldritch Blast, Mind Sliver, Fire Bolt, Moonbeam, Shield, ...), otherwise a generic cast sound per kind plus an impact sound per damage type ~0.45 s later. Range sounds pick the distance variant that matches the cast distance; variant groups pick at random and skip "outro" parts. Sounds request Foundry's interface channel where Sequencer supports it.

Per spell, the configure dialog has a **Sound** field: empty = automatic, `none` = silent, or a PSFX path — with **Choose…** opening the picker in sound mode (search + audio preview). A world setting **Spell sounds** turns all sounds off.

### Changed — Auras look like auras

Lasting self-spells now get aura assets where JB2A Free has them (Armor of Agathys → orbiting ice ring; nature/metal rings, fire/eldritch shields, energy field otherwise), drawn **below** the token at 2× token size so the figure stays visible.

### Changed — Automatic mappings are refreshed

Mappings made by auto-map (name match or generic guess) are re-detected each time the palette opens, so improvements like the aura table reach existing worlds. Mappings saved by hand in the configure dialog are never touched.

## [0.7.1] — 2026-12-15
- Area animations snap to whole grid squares on square grids.

## [0.7.0] — 2026-12-15
- Area spells fill their real size; lasting effects follow the spell's duration; auras follow the caster; effects can be moved; palette search.

## [0.6.0] — 2026-12-15
- Generic fallback animations by damage type or school; searchable animation picker with preview.

## [0.5.0] — 2026-12-12
- Foundry v14 and dnd5e 6.x support.

## [0.4.9] — 2026-05-14
- Cone animation placement fix.

## [0.4.8] — 2026-05-14
- More reliable area template placement.

## [0.4.7] — 2026-05-14
- Area template placement fix.

## [0.4.6] — 2026-05-14
- Area template preview compatibility fixes.

## [0.4.5] — 2026-05-14
- Area templates work with dnd5e activities.

## [0.4.4] — 2026-05-14
- Cone rendering and automatic animation matching improvements.

## [0.4.3] — 2026-05-14
- Cones are placed with dnd5e's template preview.

## [0.4.2] — 2026-05-14
- More spells get a sensible kind automatically.

## [0.4.1] — 2026-05-14
- Better animation choice per kind; kind overrides for well-known spells.

## [0.4.0] — 2026-05-14
- New kinds `melee` and `self`; teleport moves the caster.

## [0.3.4] — 2026-05-14
- Cone animations stretch from the caster.

## [0.3.3] — 2026-05-14
- Kind detection reads the dnd5e 5.x data model.

## [0.3.2] — 2026-05-14
- Per-effect removal in the Effects window; better animation matching for cones.

## [0.3.1] — 2026-05-14
- Automatic mapping when the palette opens; right-click a spell to edit its mapping.

## [0.3.0] — 2026-05-14
- Automatic mapping from the Sequencer database and dnd5e spell data.

## [0.2.2] — 2026-05-14
- Stylesheet caching fix.

## [0.2.1] — 2026-05-14
- Palette layout fixes.

## [0.2.0] — 2026-05-14
- All of the actor's spells are shown; configure a spell inline without editing JSON.

## [0.1.5] — 2026-05-14
- Palette window fix.

## [0.1.4] — 2026-05-14
- Spells grouped by level.

## [0.1.3] — 2026-05-14
- Internal diagnostics.

## [0.1.2] — 2026-05-14
- Token HUD button fix.

## [0.1.1] — 2026-05-14
- Opened from the Token HUD instead of the scene controls.

## [0.1.0] — 2026-05-14
- Initial release.
