export const WEAPON_SKILL_CONSOLES = {
  stick: { weaponName: 'Graveto', weaponIcon: '⌁', basic: { id: 'basic_stick', name: 'Golpe simples', icon: '⌁', description: 'Ataque comum com o graveto equipado.' }, advanced: [
    { id: 'stick_sweeping_strike', name: 'Varredura', icon: '〰', description: 'Arco amplo contra vários inimigos.' },
    { id: 'stick_hook', name: 'Gancho', icon: '↶', description: 'Puxa a guarda e desequilibra.' },
    { id: 'stick_thrust', name: 'Estocada', icon: '➤', description: 'Ataque direto de alcance ampliado.' },
    { id: 'stick_bone_breaker', name: 'Quebra-ossos', icon: '✣', description: 'Impacto pesado contra alvo lento.' },
    { id: 'stick_wide_sweep', name: 'Varredura ampla', icon: '✥', description: 'Amplia o arco e os alvos atingidos.' }
  ] },
  sword: { weaponName: 'Espada e escudo', weaponIcon: '⚔', basic: { id: 'basic_sword', name: 'Corte básico', icon: '⚔', description: 'Corte comum com espada e escudo equipados.' }, advanced: [
    { id: 'sword_shield_bash', name: 'Impacto de escudo', icon: '⛨', description: 'Interrompe e reduz o movimento do alvo.' },
    { id: 'sword_diagonal_cut', name: 'Corte diagonal', icon: '╱', description: 'Corte marcial de trajetória diagonal.' },
    { id: 'warrior_riposte', name: 'Riposta marcial', icon: '↯', description: 'Contra-ataque após abrir a guarda.' },
    { id: 'sword_guarding_advance', name: 'Avanço protegido', icon: '⇢', description: 'Avança mantendo proteção frontal.' },
    { id: 'sword_crescent_edge', name: 'Fio crescente', icon: '☽', description: 'Golpe curvo contra alvos próximos.' }
  ] },
  bow: { weaponName: 'Arco', weaponIcon: '➶', basic: { id: 'basic_bow', name: 'Flecha comum', icon: '➶', description: 'Disparo básico com o arco equipado.' }, advanced: [
    { id: 'bow_piercing_shot', name: 'Disparo perfurante', icon: '➤', description: 'Flecha que atravessa a linha inimiga.' },
    { id: 'ranger_pin', name: 'Tiro imobilizador', icon: '⌖', description: 'Prende o alvo e reduz sua mobilidade.' },
    { id: 'bow_triple_volley', name: 'Salva tripla', icon: '⋘', description: 'Três flechas em leque estreito.' },
    { id: 'bow_quick_draw', name: 'Saque veloz', icon: '»', description: 'Disparo rápido para manter pressão.' },
    { id: 'bow_steady_aim', name: 'Mira firme', icon: '◎', description: 'Disparo preciso com dano ampliado.' }
  ] },
  staff: { weaponName: 'Cajado', weaponIcon: '♜', basic: { id: 'basic_staff', name: 'Faísca arcana', icon: '✧', description: 'Ataque mágico comum com o cajado equipado.' }, advanced: [
    { id: 'fire_bolt', name: 'Projétil ígneo', icon: '🔥', description: 'Projétil de fogo concentrado.' },
    { id: 'arcanist_flame_wave', name: 'Onda ígnea', icon: '♨', description: 'Explosão de fogo em área.' },
    { id: 'staff_arcane_burst', name: 'Explosão arcana', icon: '✴', description: 'Pulso arcano de impacto.' },
    { id: 'cleric_radiant_smite', name: 'Punição radiante', icon: '☼', description: 'Poder sagrado que também restaura vida.' },
    { id: 'healing_light', name: 'Luz restauradora', icon: '✚', description: 'Canaliza energia para recuperar vida.' }
  ] }
};
export function getWeaponSkillConsole(weaponId) {
  return WEAPON_SKILL_CONSOLES[weaponId] || WEAPON_SKILL_CONSOLES.stick;
}
