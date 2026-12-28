export class DamageNumbers {
  constructor(maxPool = 48) {
    this.pool = Array.from({ length: maxPool }, () => ({
      active: false, x: 0, y: 0, vy: -48, value: "", color: "#fff",
      scale: 1, life: 0, maxLife: 0.75, kind: "normal"
    }));
  }

  spawn({ x, y, amount, kind = "normal" }) {
    const item = this.pool.find(p => !p.active) || this.pool[0];
    const styles = {
      normal: { color: "#f3ead8", vy: -46, scale: 1.0, maxLife: 0.72, prefix: "" },
      crit:   { color: "#ffcf40", vy: -64, scale: 1.35, maxLife: 0.9, prefix: "" },
      heal:   { color: "#6be675", vy: -38, scale: 1.05, maxLife: 0.85, prefix: "+" },
      block:  { color: "#9db4c8", vy: -28, scale: 0.9, maxLife: 0.55, prefix: "" }
    };
    const st = styles[kind] || styles.normal;
    item.active = true;
    item.x = x + (Math.random() * 16 - 8);
    item.y = y - 24;
    item.vy = st.vy;
    item.value = kind === "block" ? "BLK" : `${st.prefix}${Math.round(amount)}`;
    item.color = st.color;
    item.scale = st.scale;
    item.life = 0;
    item.maxLife = st.maxLife;
    item.kind = kind;
  }

  update(dt) {
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) { p.active = false; continue; }
      p.y += p.vy * dt;
      p.vy *= 0.94;
    }
  }

  draw(ctx, worldToScreen) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const p of this.pool) {
      if (!p.active) continue;
      const progress = p.life / p.maxLife;
      const alpha = progress < 0.7 ? 1 : (1 - progress) / 0.3;
      const pop = progress < 0.15 ? 0.8 + (progress / 0.15) * 0.35 : 1.15 - (progress - 0.15) * 0.2;
      const pos = worldToScreen(p.x, p.y);

      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `700 ${Math.round(15 * p.scale * pop)}px Georgia, serif`;
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "rgba(10, 8, 12, 0.9)";
      ctx.strokeText(p.value, pos.x, pos.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.value, pos.x, pos.y);
    }
    ctx.restore();
  }
}
