import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

export const ADVENTURER_ASSET_ROOT = new URL('../../assets/sprites/characters/adventurer/', import.meta.url);
export const DEFAULT_ADVENTURER_PALETTE = Object.freeze({
  skin: '#b89570', hair: '#302a24', eye: '#493629', outfit: '#b7a58a'
});
const DIRECTIONAL = new Set(['north','northeast_east','south_southeast','west_northwest']);

export class AdventurerSpriteSheetManager {
  constructor({ onProgress = null } = {}) {
    this.loader = new THREE.TextureLoader();
    this.loader.setCrossOrigin('anonymous');
    this.onProgress = onProgress;
    this.manifestPromise = null;
    this.textureCache = new Map();
    this.disposed = false;
  }
  async loadManifest() {
    if (this.disposed) throw new Error('AdventurerSpriteSheetManager já foi descartado.');
    if (!this.manifestPromise) {
      const url = new URL('adventurer_manifest.json', ADVENTURER_ASSET_ROOT);
      this.manifestPromise = fetch(url).then(async response => {
        if (!response.ok) throw new Error('Manifesto do aventureiro indisponível (' + response.status + ').');
        const manifest = await response.json();
        if (!Array.isArray(manifest.sequences) || !Array.isArray(manifest.portraits)) throw new Error('Manifesto do aventureiro inválido.');
        return manifest;
      });
    }
    return this.manifestPromise;
  }
  async _loadTexture(url) {
    const key = url.href;
    if (this.textureCache.has(key)) return this.textureCache.get(key);
    const texture = await this.loader.loadAsync(key);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.premultiplyAlpha = false;
    texture.flipY = true;
    this.textureCache.set(key, texture);
    this.onProgress?.({ type: 'texture-loaded', url: key });
    return texture;
  }
  async loadSequence(appearance, sequence) {
    const variant = appearance === 'female' ? 'female' : 'male';
    const raw = String(sequence);
    const suffix = raw.startsWith(variant + '_') ? raw.slice(variant.length + 1) : raw;
    const id = variant + '_' + suffix;
    const manifest = await this.loadManifest();
    const meta = manifest.sequences.find(item => item.sequence === id && item.appearance === variant);
    if (!meta) throw new Error('Sequência não encontrada: ' + id);
    const family = DIRECTIONAL.has(suffix) ? 'directional' : (suffix === 'idle' || suffix === 'stretch_rest' ? 'idle' : 'actions');
    const url = new URL(variant + '/' + family + '/' + meta.file, ADVENTURER_ASSET_ROOT);
    const texture = await this._loadTexture(url);
    if (texture.image.width !== meta.width || texture.image.height !== meta.height) {
      throw new Error('Dimensões divergentes em ' + id + ': atlas ' + texture.image.width + 'x' + texture.image.height + ', manifesto ' + meta.width + 'x' + meta.height + '.');
    }
    return { ...meta, family, texture, url: url.href };
  }
  async getPortrait(appearance, expression = 'neutral') {
    const variant = appearance === 'female' ? 'female' : 'male';
    const manifest = await this.loadManifest();
    const meta = manifest.portraits.find(item => item.appearance === variant && item.expression === expression);
    if (!meta) throw new Error('Retrato não encontrado: ' + variant + '/' + expression);
    const url = new URL(meta.file, ADVENTURER_ASSET_ROOT);
    return { ...meta, url: url.href };
  }
  async loadPortrait(appearance, expression = 'neutral') {
    const record = await this.getPortrait(appearance, expression);
    const texture = await this._loadTexture(new URL(record.url));
    return { ...record, texture };
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const texture of this.textureCache.values()) texture.dispose();
    this.textureCache.clear();
    this.manifestPromise = null;
  }
}

export function createAdventurerPaletteMaterial(texture, palette = DEFAULT_ADVENTURER_PALETTE, { faceVisible = false } = {}) {
  const color = value => new THREE.Color(value || '#ffffff');
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: texture },
      frameScale: { value: new THREE.Vector2(1, 1) },
      frameOffset: { value: new THREE.Vector2(0, 0) },
      skinColor: { value: color(palette.skin) },
      hairColor: { value: color(palette.hair) },
      eyeColor: { value: color(palette.eye) },
      outfitColor: { value: color(palette.outfit) },
      faceVisible: { value: faceVisible ? 1 : 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      #include <common>
      #include <colorspace_pars_fragment>
      uniform sampler2D map;
      uniform vec2 frameScale;
      uniform vec2 frameOffset;
      uniform vec3 skinColor;
      uniform vec3 hairColor;
      uniform vec3 eyeColor;
      uniform vec3 outfitColor;
      uniform float faceVisible;
      varying vec2 vUv;
      vec3 colorize(vec3 source, vec3 tint) {
        float lum = dot(source, vec3(0.299, 0.587, 0.114));
        float tintLum = max(dot(tint, vec3(0.299, 0.587, 0.114)), 0.04);
        return clamp(tint * (lum / tintLum), 0.0, 1.0);
      }
      void main() {
        vec2 atlasUv = vUv * frameScale + frameOffset;
        vec4 texel = texture2D(map, atlasUv);
        if (texel.a < 0.035) discard;
        vec3 c = texel.rgb;
        float lum = dot(c, vec3(0.299, 0.587, 0.114));
        float hi = max(max(c.r, c.g), c.b);
        float lo = min(min(c.r, c.g), c.b);
        float sat = hi - lo;
        float warm = smoothstep(0.025, 0.12, c.r - c.g) * smoothstep(0.015, 0.09, c.g - c.b);
        float skinMask = warm * smoothstep(0.24, 0.37, lum) * (1.0 - smoothstep(0.52, 0.64, lum));
        skinMask *= smoothstep(0.18, 0.30, vUv.y) * (1.0 - smoothstep(0.91, 0.97, vUv.y));
        float hairMask = (1.0 - smoothstep(0.07, 0.17, lum)) * smoothstep(0.82, 0.91, vUv.y);
        hairMask *= smoothstep(0.025, 0.08, c.r - c.b);
        float shirtMask = (1.0 - smoothstep(0.14, 0.27, sat)) * smoothstep(0.48, 0.59, lum);
        shirtMask *= smoothstep(0.24, 0.35, vUv.y) * (1.0 - smoothstep(0.72, 0.82, vUv.y));
        shirtMask *= (1.0 - skinMask);
        float eyeRegion = smoothstep(0.79, 0.82, vUv.y) * (1.0 - smoothstep(0.89, 0.92, vUv.y));
        eyeRegion *= smoothstep(0.24, 0.33, vUv.x) * (1.0 - smoothstep(0.67, 0.76, vUv.x));
        float eyeMask = faceVisible * eyeRegion * (1.0 - smoothstep(0.07, 0.15, lum));
        c = mix(c, colorize(c, skinColor), clamp(skinMask, 0.0, 0.88));
        c = mix(c, colorize(c, hairColor), clamp(hairMask, 0.0, 0.92));
        c = mix(c, colorize(c, outfitColor), clamp(shirtMask, 0.0, 0.92));
        c = mix(c, colorize(c, eyeColor), clamp(eyeMask, 0.0, 0.95));
        gl_FragColor = vec4(c, texel.a);
        #include <colorspace_fragment>
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false
  });
}
