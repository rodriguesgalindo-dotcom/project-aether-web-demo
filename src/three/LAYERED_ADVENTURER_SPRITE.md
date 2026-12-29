# Layered Adventurer Sprite

This module implements a cosmetic layer compositor for the canonical male/female adventurer. It does not replace the base adventurer animation system and is not wired into the campaign runtime yet.

## Contract

- A valid `body` record is mandatory.
- The body sequence controls frame order, FPS, loop behavior, physical size, and pivot.
- Optional layers can be registered hidden and enabled later with `setLayerVisible()`.
- Every layer must use the exact same sequence key, frame dimensions, pivot, FPS, and loop setting as the body.
- A layer with a different atlas cell order must supply an explicit `frameMap` from each body sequence cursor to a valid layer cell.
- A skin is a cosmetic overlay only. It must not replace movement/combat sequences, timing, or base-body identity.
- Portraits are separate assets and are not sprite layers.

## Record shape

Each body/layer record comes from the asset loader and must include:

```js
{
  texture,             // loaded Three.js Texture
  sequence,            // exact key, e.g. "male_idle"
  appearance,          // "male", "female", or "shared" for a layer
  cols, rows,          // atlas grid
  width, height,       // complete texture dimensions in pixels
  frame_width, frame_height,
  pivot: [x, y],       // common per-cell anchor, in pixels
  frames: [{ frame: 0 }, ...], // playback order; integers are also accepted
  fps,
  loop,
  frameMap: [0, 1, 2]  // optional; required if the layer cell order differs
}
```

The texture dimensions must exactly match the metadata, and the atlas grid must divide the image without remainder. The pivot must be inside the cell.

## Example

```js
const actor = new LayeredAdventurerSprite({
  body: bodyRecord, // required
  layers: {
    armor: { ...armorRecord, visible: true },
    hair: { ...hairRecord, visible: false }
  },
  heightMeters: 1.75
});

scene.add(actor.root);
actor.setLayerVisible('hair', true);
actor.update(deltaSeconds);

// For a seated/crouched pose, offset only the sprite group.
// The ground shadow remains attached to the world-ground anchor.
actor.setContactOffset(0, -0.025);
```

## Safety and ownership

- The module clones every source texture before applying UV changes. The loader retains ownership of the original cached textures.
- Each rendered layer owns its material, cloned texture, and geometry; `dispose()` releases only those clones/resources.
- The ground shadow is a sibling of the sprite layer group. Pose contact offsets therefore do not move the ground shadow.
- A missing optional layer is allowed; a missing body is a hard error.
- Incompatible layers fail fast instead of being stretched, silently hidden, or mapped by guessed frame indices.
- The module does not synthesize missing art, alter source PNGs, or add duplicate weapons/effects.

## Current status

The module is committed and syntax-checked by CI. It is not yet connected to `AdventurerBillboard`, the character creator, or the campaign renderer. Integration is blocked on the pixel-level audit and compatibility classification of the supplied complementary, movement/combat, class-visual, and skin sheets.
