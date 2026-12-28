const PRESETS = {
  stone: { color: "#8c8275", size: 3.5, speed: 65, life: 0.45, gravity: 180 },
  leaf:  { color: "#5c8d4f", size: 4.5, speed: 42, life: 0.85, gravity: 35 },
  spark: { color: "#ffd166", size: 3.0, speed: 120, life: 0.28, gravity: 90 },
  blood: { color: "#9e1b24", size: 4.0, speed: 95, life: 0.55, gravity: 210 },
  electric: { color: "#cbbcff", size: 3.2, speed: 120, life: 0.32, gravity: 70 }
};

export class ParticlePool {
  constructor(capacity = 320) {
    this.capacity = capacity;
    this.budgetScale = 1.0;
    this.activeCount = 0;
    this.pool = Array.from({ length: capacity }, () => ({
      active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      life: 0, maxLife: 0.4, size: 3, color: "#fff", gravity: 120
    }));
  }

  emit(x, y, type = "spark", count = 8, { priority = "normal", z = 8 } = {}) {
    const preset = PRESETS[type] || PRESETS.spark;
    const maxByBudget = Math.max(1, Math.round(count * this.budgetScale));
    const hardCap = priority === "high" ? count : maxByBudget;
    let spawned = 0;
    for (let i = 0; i < this.capacity && spawned < hardCap; i++) {
      const p = this.pool[i];
      if (p.active) continue;
      const angle = Math.random() * Math.PI * 2;
      const spd = preset.speed * (0.45 + Math.random() * 0.85);
      p.active = true;
      p.x = x; p.y = y; p.z = z;
      p.vx = Math.cos(angle) * spd;
      p.vy = Math.sin(angle) * spd * 0.65;
      p.vz = 45 + Math.random() * 65;
      p.life = 0;
      p.maxLife = preset.life * (0.75 + Math.random() * 0.5);
      p.size = preset.size;
      p.color = preset.color;
      p.gravity = preset.gravity;
      spawned++;
    }
    this.recount();
    return spawned;
  }

  recount() {
    let n = 0;
    for (let i = 0; i < this.capacity; i++) if (this.pool[i].active) n++;
    this.activeCount = n;
  }

  update(dt) {
    let active = 0;
    for (let i = 0; i < this.capacity; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) { p.active = false; continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vz -= p.gravity * dt;
      p.z = Math.max(0, p.z + p.vz * dt);
      p.vx *= 0.96;
      p.vy *= 0.96;
      active++;
    }
    this.activeCount = active;
  }

  draw(ctx, worldToScreen) {
    ctx.save();
    for (let i = 0; i < this.capacity; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      const t = p.life / p.maxLife;
      const pos = worldToScreen(p.x, p.y);
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.fillStyle = p.color;
      ctx.fillRect(pos.x - p.size * 0.5, pos.y - p.z - p.size * 0.5, p.size, p.size);
    }
    ctx.restore();
  }
}
