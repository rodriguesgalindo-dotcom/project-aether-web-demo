# Three.js NPC runtime

This folder contains the first isolated Three.js runtime module for the 2.5D NPC layer.

## Module

- `npc-runtime.js`: per-instance texture clone/UV state, 12-frame animation accumulator, Y-only billboard, camera-relative eight-way direction selection, ground shadow, zone lifecycle and progression checks.
- Three.js is loaded from the public jsDelivr CDN at version 0.180.0. No paid dependency or asset is used.

## Integration contract

The caller supplies a `THREE.Texture` and a verified normalized `crop` rectangle:

```js
{
  x: 0.0,      // left edge of the clean animation grid / source width
  y: 0.0,      // top edge of the clean animation grid / source height
  width: 1.0,  // grid width / source width
  height: 1.0  // grid height / source height
}
```

The crop must describe only the actual 12-column animation grid. Do not use the full image rectangle when the source contains a title, labels, background or margins. Direction rows default to N, NE, E, SE, S, SW, W, NW, but can be overridden after the sheet has been inspected.

Example construction:

```js
const texture = await loadNpcTexture(assetUrl);
const npc = new DirectionalSpriteController({
  texture,
  crop: verifiedCrop,
  framesPerRow: 12,
  totalRows: 8,
  heightMeters: 1.93 // Faelen; Camile uses 1.56
});
scene.add(npc.group);
```

Each controller clones its texture so UV animation is independent. Call `npc.update(deltaSeconds, camera)` from the render loop and `npc.dispose()` when removing it.

## Zone rules

`WorldZoneManager` starts with `starter_city` enabled and `advanced_city` disabled. The starter zone spawns only Faelen Guardião and Camile Maga. The advanced zone spawns only Faelen Paladino and Camile Arquimaga; enable it only when that map exists. Paladin and Archmage unlock checks require level 13 and their respective quest flags.

## Asset validation blocker

The repository manifest describes the 756×1344 character sheets as RGBA, but the inspected Faelen Guardião movement sheet visibly contains a full-page textured presentation background, title, direction labels and margins around the character grid. The manifest alone does not establish that those background pixels are transparent. Therefore this module deliberately requires an explicit verified crop and does not guess atlas bounds or claim the source is ready for direct in-world rendering.

Before activating these NPCs in the live scene, prepare clean transparent PNG strips from the original sheets, verify alpha and exact 12-frame cell bounds, then provide the measured crop/row map. Do not use the presentation board as a final in-world sprite and do not remove the textured background with a crude color key (it can damage gray armor, shadows and edge pixels).

This module is intentionally not wired into the existing legacy renderer yet. It is an isolated Three.js integration layer; switching the live demo to it requires the prepared transparent sprite strips and a dedicated Three.js scene integration, not a silent Canvas 2D fallback.
