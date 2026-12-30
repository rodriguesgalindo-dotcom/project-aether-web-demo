# Migração do mundo jogável para Three.js — Bastião de Aether

**Estado em 2026-12-29:** layout canônico do Bastião definido; migração do runtime de campanha ainda bloqueada pela preparação de arte de cenário e NPCs iniciais. Não declarar a migração concluída.

## Direção visual de produção

A diretriz ativa de qualidade visual está em `docs/architecture/VISUAL_QUALITY_STANDARD.md`. Low-poly permanece somente em arquivos históricos; novas cenas devem buscar materiais, silhuetas, iluminação, profundidade e movimento de alta qualidade, validados no Galaxy A15 real. A geometria simples atualmente presente na prévia da fogueira é provisória e não representa o padrão visual final.

## Decisão arquitetural

A campanha web deve ter um único runtime jogável Three.js 0.180.0, com projeção isométrica ortográfica, personagens 2D em billboards com pivôs no chão, ordenação de profundidade por posição no mundo, colisões e navegação no plano X/Z, elevação em Y e controles por toque. As páginas de prévia existentes continuam sendo ferramentas de inspeção, não o jogo.

A migração deve preservar os sistemas existentes de combate, inventário, progressão, quests e salvamento. Eles serão separados do desenho legado e expostos como estado/ações de jogo para o renderer Three.js. Não manter um segundo mundo Canvas 2D como fallback visual.

## Bastião de Aether — conceito aprovado

O Bastião deixa de ser uma cidade pronta e passa a ser um acampamento de sobreviventes improvisado, protegido por muralha de madeira, portão principal e quatro torres de vigia posicionadas nos quatro cantos/direções. O acampamento deve parecer habitado, funcional, vulnerável e em processo de recuperação.

O layout e as coordenadas de referência estão em `assets/sprites/world/maps/bastion_of_aether.json`.

### Instalações

- Baú Pessoal — armazenamento individual.
- Loja de Armas Simples — comércio de equipamentos básicos.
- Forja Simples — reparos e fabricação inicial.
- Estábulo Simples — animais de transporte e registro de montarias.
- Hospedaria Simples — descanso e recuperação.
- Barracão de Atendimento — enfermaria, tratamento dos feridos e diálogos.
- Tenda de Pesquisa Arcana — posto de Camile.
- Pátio central — fogueira, suprimentos, avisos e reunião de sobreviventes.

As construções devem usar madeira rústica, lona remendada, cordas, pedra reaproveitada e tábuas desgastadas. Serviços podem evoluir visualmente com o progresso da campanha.

## NPCs e narrativa

- Saelen: patrulha os arredores, procura sobreviventes e concede a prova do Patrulheiro.
- Ilyria: organiza a defesa, treina guardas e concede a prova do Guerreiro.
- Celene: clériga e responsável pelos cuidados espirituais e médicos, concede a prova do Clérigo.
- Camile: Maga presente somente no acampamento inicial; pesquisa fenômenos arcanos e concede a prova do Arcanista. Camile Arquimaga permanece exclusiva da região avançada.

Os quatro NPCs se revezam no atendimento aos feridos, conforme a disponibilidade narrativa e suas responsabilidades. Os sobreviventes são personagens persistentes, com histórias sobre expedições perdidas, estradas perigosas, ruínas e o evento que os trouxe ao refúgio. Suas conversas podem revelar pistas e locais de exploração. O protagonista é um aventureiro resgatado, não Saelen.

## Abertura do jogo

1. O aventureiro é encontrado desacordado fora do perímetro.
2. É levado ao barracão e desperta entre outros feridos.
3. Conhece os sobreviventes e os quatro instrutores.
4. Recebe acesso ao baú, hospedaria, loja, forja e estábulo.
5. Escolhe uma prova de classe; apenas uma fica ativa por vez.
6. Parte para a primeira expedição na fronteira.

## Bloqueio de arte verificado

Os dois ZIPs de mundo foram inspecionados por diretório central:

- `sprites_cenario.zip`: seis PNGs de pranchas temáticas.
- `sprites_traps_debris_scenery.zip`: duas PNGs de pranchas temáticas.

Eles não contêm sprites individuais prontos. As oito fontes são pranchas de apresentação compostas, com títulos, numeração e fundo. O manifesto de mundo mantém `regions: []`, corretamente, porque nenhum retângulo de extração foi medido e aprovado.

A folha idle de Camile também foi inspecionada: os quadros estão em uma prancha com títulos, numeração e fundo ilustrado. Não recortar por grade presumida, não aplicar chroma key e não remover fundo automaticamente.

## Portões obrigatórios antes de ativar o novo runtime

1. Medir regiões de cada prancha por revisão visual; registrar bounding boxes no manifesto.
2. Exportar PNG RGBA sem alterar originais e revisar bordas, sombras, transparência e integridade de cada objeto.
3. Obter/validar folhas limpas dos NPCs iniciais (Saelen, Ilyria, Celene e Camile), incluindo quadros, direções, pivôs e escala. Não substituir Camile por inimigo mago nem reutilizar personagem avançado como se fosse NPC inicial.
4. Montar tilesets e props com metadados de colisão, profundidade, pivô, escala e categoria.
5. Implementar cena Three.js do Bastião usando somente arte aprovada, câmera ortográfica isométrica, ordenação de profundidade, colisão e navegação.
6. Integrar protagonista real, NPCs, sobreviventes, interações, baú e serviços.
7. Migrar o estado de jogo (movimento, combate, IA, drops, inventário, quests, XP, progressão e persistência) para módulos independentes do renderer e ligá-lo à cena Three.js.
8. Criar primeira região desafiadora fora do perímetro e ligar transições/portões.
9. Validar sintaxe/asset integrity em CI; depois executar teste real no Chrome Android, incluindo Galaxy A15. CI não equivale a teste físico.

## Restrições de implementação

- Não usar Canvas 2D como runtime principal ou fallback visual.
- Não usar primitivas geométricas, formas procedurais, blockouts ou sprites genéricos como substitutos de arte final.
- Não exibir pranchas inteiras de apresentação como tiles.
- Não inventar recortes, dimensões de células, animações ou pivôs.
- Preservar todos os PNGs e ZIPs originais.
- Pets e animais adotáveis são invioláveis e nunca recebem dano, efeitos nocivos ou morte.
- Não reintroduzir arena ou ondas de inimigos; ameaças permanecem fora da área segura, com ecologia territorial.
- Não ativar região/cidade avançada sem mapa próprio.

## Entrega desta etapa

Foi criado o layout de mapa em JSON para estabelecer topologia, coordenadas, serviços, NPCs, funções narrativas e requisitos artísticos. Isso é dado de mapa, não um cenário visual jogável. O runtime principal permanece inalterado até os portões de arte serem cumpridos; isso evita publicar uma migração falsa baseada em blockout.


## Atualização de expansão — 2026-12-30

O Bastião foi ampliado em 20% no sistema de coordenadas, mantendo a planta irregular, a paliçada fechada, as quatro torres, o portão sudoeste e o pátio central. O mapa JSON agora lista os 11 NPCs residentes do acampamento, com posições próprias. Eryndor e Maerith continuam fora do Bastião, na região avançada.

A expansão reserva três áreas de uso: alojamento adicional de sobreviventes, clareira de treinamento e extensão logística junto ao acesso sudoeste. Isso amplia a capacidade do acampamento sem convertê-lo em cidade pronta.

A página da fogueira também recebeu enquadramento maior e falas dos sete residentes adicionados ao roster. **As falas não significam que os sete já estejam renderizados**: a cena mantém a regra de exibir somente sprites com animação e pivôs aprovados.

## Auditoria de skins — 2026-12-30

A auditoria inicial encontrou os 13 PNGs e confirmou cabeçalho RGBA8. Doze medem 1344×756; Othmar mede 1408×704. A revisão visual preliminar de sete arquivos identificou pontos que impedem aprovação automática: fundo texturizado aparente em algumas folhas, linhas/artefatos em Maerith e adereço separado em uma vista de Eryndor. A distribuição real do alfa, os recortes individuais e os pivôs ainda precisam ser medidos. Ver docs/art/NPC_SKIN_AUDIT_2026-12-30.md.

O runtime principal não foi alterado. Canvas 2D não foi removido. A cena Three.js do Bastião continua bloqueada até os assets de cenário e personagens passarem pelos portões de validação.
