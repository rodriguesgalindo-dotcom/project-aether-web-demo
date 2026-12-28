export function drawContactShadow(ctx, screenX, screenY, { radiusX = 18, radiusY = 8, heightZ = 0, baseAlpha = 0.42 }) {
  const scale = Math.max(0.45, 1 - heightZ / 160);
  ctx.save();
  ctx.globalAlpha = baseAlpha * scale;
  ctx.fillStyle = "#060508";
  ctx.beginPath();
  ctx.ellipse(screenX, screenY, radiusX * scale, radiusY * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
