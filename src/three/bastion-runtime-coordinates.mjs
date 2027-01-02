const METERS_PER_RUNTIME_UNIT = 0.25;

export function runtimeToBastionMeters(runtimePosition) {
  const x = Number(runtimePosition?.x) * METERS_PER_RUNTIME_UNIT;
  const z = Number(runtimePosition?.y) * METERS_PER_RUNTIME_UNIT;
  if (!Number.isFinite(x) || !Number.isFinite(z)) throw new TypeError('Posição legada do jogador inválida.');
  return Object.freeze({ x, z });
}
