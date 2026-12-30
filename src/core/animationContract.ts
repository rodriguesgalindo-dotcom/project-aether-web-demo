/**
 * Contrato-base para as futuras folhas humanoides padronizadas.
 *
 * A grade 8x6 e as dimensões físicas são o alvo de produção das novas sprites.
 * Não aplicar este contrato aos atlas antigos de recortes irregulares: eles
 * continuam usando seus mapas explícitos até serem substituídos/adaptados.
 */
export const SPRITE_CONTRACT = Object.freeze({
  columns: 8,
  rows: 6,
  baseWidth: 1.0,
  baseHeight: 1.8,
  pivot: 'bottom-center' as const,
  anchor: Object.freeze({ x: 0.5, y: 0 }),
});

export type HumanoidAnimationState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'attack'
  | 'hurt'
  | 'death';
