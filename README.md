# Mellow Spell Launcher

**Spell effects without the spell-card overhead.** Mellow Spell Launcher is a GM tool for Foundry VTT and dnd5e that turns a caster's spell list into a palette of icons: pick a caster, click a spell, click the target, and a JB2A animation with sound plays on the map. No chat cards, no slots, no rolls: it is made for tables that track the rules on paper or D&D Beyond and want Foundry to show what happens.

## Features

- **Spell palette per caster.** Opens from the Token HUD and lists the actor's spells by level (Warlock pact spells at their pact level). Type to search; Enter casts when one spell matches.
- **Automatic mapping.** Each spell gets a JB2A animation named after it if there is one, otherwise a generic one picked from its damage type or school. The kind (bolt, cone, area, aura …) comes from the spell's range, area and duration.
- **Real-size areas.** Cones and area spells are placed with dnd5e's own template placement, at their true size, snapped to whole squares. The animation fills the area and the template is removed.
- **Lasting effects.** Spells with a duration stay on the map (Moonbeam), stick to their target (Hunter's Mark) or follow the caster as an aura (Armor of Agathys). Move or remove them from the **Effects** window.
- **Sounds.** With PSFX installed, each spell plays a sound named after it, or a generic cast and impact sound by damage type.
- **Edit anything.** Right-click a spell to change its kind, animation (searchable picker with video preview), sound and whether it stays. Your choices are never overwritten by the automatic mapping.
- **Backup.** Export the mappings to a file and import them in another world.

## Screenshots

<!-- Screenshots go here: the palette, aiming a cone, the configure dialog, the Effects window. -->

## Requirements

| | |
|---|---|
| **Foundry VTT** | v14 (verified on 14.371). For Foundry v13, use version 0.9.2. |
| **System** | dnd5e 6.x (verified on 6.1.2) |
| **Required module** | [Sequencer](https://foundryvtt.com/packages/sequencer) 4.2.1 or newer (plays the animations) |
| **Needed in practice** | [JB2A](https://foundryvtt.com/packages/JB2A_DnD5e), the free version or Patreon. All animations, the automatic mapping and the fallbacks come from JB2A; without it nothing plays. Foundry can't require "one of two modules", so JB2A is listed as recommended and the module warns the GM at start-up when neither is active. |
| **Recommended** | [PSFX](https://foundryvtt.com/packages/psfx) (Peri's Sound Effects) for spell sounds. [Foundry Table Mode](https://github.com/mellowism/foundry-table-mode) adds a **Spells** entry to its token menu. |

## Install

In Foundry: **Add-on Modules → Install Module**, paste this manifest URL and press **Install**:

```
https://github.com/mellowism/mellow-spell-launcher/releases/latest/download/module.json
```

Then enable **Mellow Spell Launcher**, **Sequencer** and **JB2A** in your world.

## How to cast

1. Right-click the caster's token and press the **wand** button in the Token HUD (or **Spells** in Foundry Table Mode's token menu).
2. The palette shows the actor's spells. Grey icons have no animation yet: click one to set it up.
3. Click a spell, then aim:
   - **Cones and area spells:** dnd5e's area appears under the cursor. Move it (cones rotate around the caster), left-click to place. Hold Shift to place freely.
   - **Everything else:** left-click the target. The cursor snaps to the centre of a square (Shift places freely), a token under the cursor is outlined, and the spell's range (when it has one in feet) is drawn as a ring around the caster.
   - Right-click or Esc cancels the cast.
4. The animation and sound play.

## Spell types

| Kind | What happens | Examples |
|---|---|---|
| **range** | A projectile flies from the caster to the clicked token or point. | Fire Bolt, Eldritch Blast, Magic Missile |
| **cone** | Place dnd5e's cone from the caster; the animation fills it. | Burning Hands, Cone of Cold |
| **marker** | Area spells: place the area, the animation fills it and stays while the spell lasts. Without an area: a mark on the clicked token (follows it) or spot. Casting the same marker on the same token again removes it. | Moonbeam, Entangle, Hunter's Mark, Hex |
| **teleport** | A puff at the caster and at the clicked spot, and the caster's token moves there. | Misty Step, Dimension Door |
| **melee** | Plays on the clicked token (or spot). | Cure Wounds, Shocking Grasp, Bless |
| **self** | Plays on the caster, no target. Lasting spells become an aura that follows the caster; casting again removes it. | Shield, Mage Armor, Armor of Agathys |

## Mappings and lasting effects

A *mapping* links a spell name to a kind, an animation (a Sequencer path such as `jb2a.fire_bolt.orange`), an optional sound and whether it stays on the map.

- **Automatic mappings** are made when the palette opens and refreshed as matching improves. A generic guess has an amber border and **≈**.
- **Right-click** any spell to edit it: kind, animation (**Choose…** searches the Sequencer database with a preview), sound (empty = automatic, `none` = silent, or a PSFX path) and **Stays on the map** (auto follows the spell's duration). What you save by hand is never replaced automatically. **Remove mapping** forgets it.
- **Effects** in the palette lists the lasting effects on the scene. Remove one, clear all, or **Move** an effect placed on the map (click the new spot).

## Settings

| Setting | Scope | |
|---|---|---|
| **Spell sounds** | World | Turn all spell sounds off. |
| **Spell mappings → Export / Import** | World (GM) | Save the mappings to a JSON file, or replace them with a file from another world or a backup. |
| **Debug logging** | Per user | Write detailed messages to the browser console (F12). Leave off unless you are tracking down a problem. |

## Limitations

- **GM only.** The palette button appears for the GM; players don't cast through it.
- **Teleport moves the token and ignores walls.** It jumps straight to the clicked spot.
- **English spell names.** Automatic matching uses the spell name to find JB2A and PSFX files, so translated spell names mostly get generic animations. You can still map them by hand.
- **Square grids for snapping.** Areas snap to whole squares on square grids only; gridless and hex scenes place freely.
- **Mappings are per world and keyed by spell name.** Two spells with the same name share a mapping; renaming a spell on the sheet loses its mapping. Use Export / Import to copy mappings between worlds.
- Animations are visuals only: no damage, saves, conditions or spell slots.

## Troubleshooting

- **Nothing plays / "JB2A is not active" at start-up.** Install and enable JB2A (free or Patreon) and Sequencer in the world.
- **A spell is grey or plays the wrong thing.** Right-click it and pick another kind or animation with **Choose…**.
- **No sound.** Install and enable PSFX, check **Spell sounds** in the settings, and check the spell's Sound field isn't `none`. Sounds use Foundry's Interface volume.
- **"The saved spell mappings are not valid JSON".** Changes are not saved until this is fixed, so nothing is lost. Open **Spell mappings → Export / Import**, export the file, repair it in a text editor and import it again.
- **The area doesn't appear when casting a cone or area spell.** The spell on the sheet needs an activity with an area (target template) in dnd5e. Without one, you click a target instead.
- **Reporting a bug.** Turn on **Debug logging**, reproduce the problem and include the console output (F12) in an [issue](https://github.com/mellowism/mellow-spell-launcher/issues).

## JB2A free vs Patreon

Both work. The free version has named animations for a few dozen spells (Fire Bolt, Eldritch Blast, Magic Missile …); every other spell gets a generic animation by damage type or school, which the module picks for you. JB2A Patreon has many more spell-specific animations and colour variants, so more spells match by name. Install either one.

## API

```js
game.modules.get("mellow-spell-launcher").api.openPalette(token, { left, top });
```

Opens (or closes) the palette for a token. Foundry Table Mode uses it for its **Spells** entry.

## Upgrading from Foundry Spell Launcher

Until 0.8.4 this module was called *Foundry Spell Launcher* (`foundry-spell-launcher`). Foundry sees the renamed module as a new one: uninstall *Foundry Spell Launcher* and install this one. On the first load the GM's client copies the old spell mappings (including hand-saved ones) and the sounds setting over. Lasting effects cast with the old version still show in **Effects** and can be removed there.

## License

MIT. See LICENSE.
