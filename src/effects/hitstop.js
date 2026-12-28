export class HitstopController {
  constructor() {
    this.remainingMs = 0;
  }

  trigger(durationMs = 55) {
    this.remainingMs = Math.max(this.remainingMs, durationMs);
  }

  update(realDtSec) {
    if (this.remainingMs <= 0) return 0;
    const realMs = realDtSec * 1000;
    if (realMs >= this.remainingMs) {
      const leftoverSec = (realMs - this.remainingMs) / 1000;
      this.remainingMs = 0;
      return leftoverSec;
    }
    this.remainingMs -= realMs;
    return 0;
  }

  get active() {
    return this.remainingMs > 0;
  }
}
