export class PerformanceGovernor {
  constructor({ lighting, particles, onLightingResize }) {
    this.lighting = lighting;
    this.particles = particles;
    this.onLightingResize = onLightingResize;

    this.tier = 0;
    this.samples = [];
    this.lastTierChangeMs = 0;
    this.lowLoadSinceMs = null;
    this.fps = 60;
    this.frameMs = 16.7;
    this.applyTier(0, 0);
  }

  recordFrame(realDtSec, nowMs) {
    const dtMs = realDtSec * 1000;
    this.samples.push(dtMs);
    if (this.samples.length > 45) this.samples.shift();

    const avgMs = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    this.frameMs = avgMs;
    this.fps = avgMs > 0 ? Math.min(120, Math.round(1000 / avgMs)) : 60;

    if (nowMs - this.lastTierChangeMs < 5000) return;

    // The Galaxy A15 target is a stable 30 FPS floor, not a 60 FPS chase.
    if (avgMs > 30 && this.tier < 2) {
      this.lowLoadSinceMs = null;
      this.applyTier(this.tier + 1, nowMs);
    } else if (avgMs < 18 && this.tier > 0 && this.samples.length >= 45) {
      if (this.lowLoadSinceMs === null) this.lowLoadSinceMs = nowMs;
      if (nowMs - this.lowLoadSinceMs >= 6000) {
        this.lowLoadSinceMs = null;
        this.applyTier(this.tier - 1, nowMs);
      }
    } else {
      this.lowLoadSinceMs = null;
    }
  }

  applyTier(nextTier, nowMs) {
    this.tier = nextTier;
    this.lastTierChangeMs = nowMs;

    if (nextTier === 0) {
      this.particles.budgetScale = 1.0;
      this.lighting.maxLights = 8;
      this.lighting.scale = 0.5;
    } else if (nextTier === 1) {
      this.particles.budgetScale = 0.6;
      this.lighting.maxLights = 6;
      this.lighting.scale = 0.38;
    } else {
      this.particles.budgetScale = 0.3;
      this.lighting.maxLights = 4;
      this.lighting.scale = 0.25;
    }
    this.onLightingResize?.();
  }
}
