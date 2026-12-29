# Adventurer movement and combat sheets

This folder is the intake location for the 14 new sprite sheets intended exclusively for the two canonical playable adventurers: male and female.

## Expected delivery

- 2 movement sheets, 24 frames each.
- 12 combat sheets covering weapon use and magic.
- These are animation/action resources, **not skins**.
- Keep each uploaded original PNG unchanged. Do not overwrite or merge with the existing base sheets or the complementary-assets folder.

## Processing rules

1. Inventory all 14 originals before editing or extracting anything.
2. Record dimensions, color mode, alpha channel, frame layout, frame count, and visual content for each sheet.
3. Identify whether each sheet belongs to the male adventurer, female adventurer, or a shared animation. Do not assume a sheet is shared merely because its action name matches.
4. Build contact sheets/previews and compare poses, proportions, equipment, pivots, ground contact, and animation continuity against the corresponding base adventurer.
5. Keep weapon art and magic/VFX layers distinct when the source art permits; never add a second weapon or effect when it is already baked into the character frame.
6. Preserve the source files. Put processed derivatives and manifests in clearly named subfolders only after inspection.
7. Do not integrate unvalidated sheets into the playable runtime.

## Skin system is separate

Appearance skins are a separate layered system applied over the canonical male/female base adventurer. The base body, movement, combat timing, pivots, and gameplay identity remain the animation foundation; a skin changes appearance only and must not be confused with these 14 movement/combat sheets. Skin assets will have a separate intake location and compatibility rules.

## Upload

Upload the 14 original PNG sheets directly into this folder. If the GitHub web interface does not allow uploading a folder, open this folder and use **Add file → Upload files**. Keep descriptive filenames where possible; otherwise use stable names such as `movement_male_01.png`, `combat_female_01.png`, and include a short note identifying the intended adventurer and action when the filename is ambiguous.
