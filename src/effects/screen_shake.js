export class ScreenShake {
  constructor() {
    this.intensity = 0;
    this.durationMs = 0;
    this.elapsedMs = 0;
    this.dirX = 0;
    this.dirY = 0;
    this.offsetX = 0;
    this.offsetY = 0;
  }

  add({ intensity = 6, durationMs = 140, dirX = 0, dirY = 0 }) {
    this.intensity = Math.max(this.intensity, intensity);
    this.durationMs = Math.max(this.durationMs, durationMs);
    this.elapsedMs = 0;
    const len = Math.hypot(dirX, dirY) || 1;
    this.dirX = dirX / len;
    this.dirY = dirY / len;
  }

  update(realDtSec) {
    if (this.durationMs <= 0) {
      this.offsetX = 0;
      this.offsetY = 0;
      return;
    }
    this.elapsedMs += realDtSec * 1000;
    const t = Math.min(1, this.elapsedMs / this.durationMs);
    const decay = (1 - t) * (1 - t);
    const mag = this.intensity * decay;

    const jitterX = (Math.random() * 2 - 1) * 0.65 + this.dirX * 0.55;
    const jitterY = (Math.random() * 2 - 1) * 0.65 + this.dirY * 0.55;

    this.offsetX = jitterX * mag;
    this.offsetY = jitterY * mag;

    if (t >= 1) {
      this.intensity = 0;
      this.durationMs = 0;
      this.offsetX = 0;
      this.offsetY = 0;
    }
  }
}
