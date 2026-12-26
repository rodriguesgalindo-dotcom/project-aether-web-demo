# Saelen — Patrulheiro das Sombras

## Inventário das quatro folhas recebidas

Os quatro PNGs enviados em 26/12/2026 foram identificados visualmente e organizados por finalidade. Os nomes originais do upload foram preservados como referência no histórico do Git; os mesmos blobs foram realocados sem recompressão.

- `reference/saelen_character_reference.png` — prancha de referência do personagem: retrato principal, retratos menores/expressões e vistas de corpo inteiro (frente, perfil e costas), incluindo apresentação visual de vestimenta/equipamento. **É uma prancha composta, não um retrato isolado pronto para UI.**
- `animations/saelen_directional_movement_atlas.png` — atlas em grade com sequências de movimento e poses em múltiplas direções.
- `animations/saelen_idle_actions_atlas.png` — atlas com sequências de poses/ações, incluindo posturas paradas e ações com arco.
- `animations/saelen_combat_movement_atlas.png` — atlas de movimentos de combate com arco, deslocamentos e sequências de ataque.

## Estado de integração

Estas imagens são pranchas compostas com títulos/legendas incorporados. Antes de usá-las como sprites diretamente no jogo, é necessário medir células, recortar os quadros, identificar a ordem real das animações, conferir pivôs/áreas transparentes e gerar um manifesto de animação. Não assumir grade uniforme nem mapear todas as linhas automaticamente.

Os PNGs existentes fora desta pasta e o ZIP-fonte em `source/` não foram alterados. Nenhum recurso foi substituído no renderer da demo.

Função narrativa: batedor-chefe do Bastião de Aether. Sua linha de missão envolve atravessar/desarmar armadilhas e recuperar a Bússola de Éter com discernimento e furtividade.
