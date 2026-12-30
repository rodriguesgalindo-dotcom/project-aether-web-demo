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

export type AnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'attack'
  | 'hurt'
  | 'death';

export type HumanoidAnimationState = AnimState;

export interface AnimationClip {
  /** Linha da animação na folha canônica. */
  row: number;
  /** Quantidade de quadros consecutivos a partir da coluna zero. */
  frames: number;
  /** Quadros por segundo. */
  fps: number;
  loop: boolean;
}

/**
 * Mapeamento lógico inicial para a futura folha 8x6.
 * A temporização é um padrão inicial e poderá ser refinada com as sprites finais.
 */
export const ANIM_CLIPS: Readonly<Record<AnimState, AnimationClip>> = Object.freeze({
  idle:   Object.freeze({ row: 0, frames: 4, fps: 4,  loop: true }),
  walk:   Object.freeze({ row: 1, frames: 8, fps: 10, loop: true }),
  run:    Object.freeze({ row: 2, frames: 8, fps: 14, loop: true }),
  attack: Object.freeze({ row: 3, frames: 6, fps: 12, loop: false }),
  hurt:   Object.freeze({ row: 4, frames: 3, fps: 8,  loop: false }),
  death:  Object.freeze({ row: 5, frames: 8, fps: 8,  loop: false }),
});
