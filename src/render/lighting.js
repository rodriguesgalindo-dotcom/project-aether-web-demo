export class DynamicLighting {
  constructor(scale = 0.5, maxLights = 14) {
    this.scale = scale;
    this.maxLights = maxLights;
    this.canvas = document.createElement("canvas");
    this.ctx = this.canvas.getContext("2d");
    this.ambientColor = "rgba(18, 15, 28, 0.62)";
  }

  resize(sceneW, sceneH) {
    this.canvas.width = Math.max(1, Math.round(sceneW * this.scale));
    this.canvas.height = Math.max(1, Math.round(sceneH * this.scale));
  }

  render(targetCtx, sceneW, sceneH, lights, worldToScreen, nowMs) {
    const { ctx, canvas, scale } = this;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = this.ambientColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Recorta buracos de luz com base no raio
    ctx.globalCompositeOperation = "destination-out";
    const activeLights = lights.slice(0, this.maxLights);

    for (const l of activeLights) {
      const p = worldToScreen(l.x, l.y);
      const flicker = l.flicker ? 1 + Math.sin(nowMs * 0.009 + (l.seed || 0)) * 0.08 : 1;
      const r = l.radius * flicker * scale;
      const sx = p.x * scale;
      const sy = p.y * scale;

      const grad = ctx.createRadialGradient(sx, sy, r * 0.08, sx, sy, r);
      grad.addColorStop(0, `rgba(0,0,0,${l.strength ?? 0.95})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    targetCtx.save();
    targetCtx.drawImage(canvas, 0, 0, sceneW, sceneH);

    // Tonalidade quente/mágica aditiva
    targetCtx.globalCompositeOperation = "lighter";
    for (const l of activeLights) {
      if (!l.color) continue;
      const p = worldToScreen(l.x, l.y);
      const r = l.radius * 0.75;
      const grad = targetCtx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r);
      grad.addColorStop(0, l.color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.arc(p.x, p.y, r, 0, Math.PI * 2);
      targetCtx.fill();
    }
    targetCtx.restore();
  }
}
