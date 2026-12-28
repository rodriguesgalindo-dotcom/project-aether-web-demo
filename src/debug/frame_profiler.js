export class FrameProfiler {
  constructor(windowSize = 180) {
    this.windowSize = windowSize;
    this.samples = [];
    this.spikes = 0;
    this.tierChanges = [];
  }

  record(realDtSec, tier, activeParticles, activeLights, nowMs) {
    const ms = realDtSec * 1000;
    this.samples.push(ms);
    if (this.samples.length > this.windowSize) this.samples.shift();
    if (ms > 33.3) this.spikes++;

    const last = this.tierChanges[this.tierChanges.length - 1];
    if (!last || last.tier !== tier) {
      this.tierChanges.push({ tier, atMs: Math.round(nowMs) });
    }

    this.activeParticles = activeParticles;
    this.activeLights = activeLights;
  }

  summary() {
    if (!this.samples.length) {
      return { avg: 0, p95: 0, max: 0, spikes: 0, tierChanges: this.tierChanges.length };
    }
    const sorted = [...this.samples].sort((a, b) => a - b);
    const sum = sorted.reduce((acc, v) => acc + v, 0);
    const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
    return {
      avg: Number((sum / sorted.length).toFixed(1)),
      p95: Number(sorted[p95Idx].toFixed(1)),
      max: Number(sorted[sorted.length - 1].toFixed(1)),
      spikes: this.spikes,
      tierChanges: this.tierChanges.length
    };
  }
}
