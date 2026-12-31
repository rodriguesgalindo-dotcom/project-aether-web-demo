# Autoria de personagens humanoides — Project Aether

Este diretório recebe somente fontes Blender autorais completas (.blend). Os arquivos aqui são candidatos à exportação de produção; os templates em `../_templates/` são referências de armature e não devem ser sobrescritos.

## Primeiro personagem-piloto: Saelen Veyrath

- ID canônico: `saelen-veyrath`
- Arquivo-fonte esperado: `saelen_veyrath.blend`
- Armature: `HumanoidRig_3D`
- Altura canônica: **1,80 m**
- Referência visual canônica: `assets/sprites/skins/humanoids/npcs/saelen_veyrath/saelen_skin_humanoidrig.png`
- Identidade: patrulheiro/ batedor masculino, cabelo branco. Não reutilizar o personagem masculino de cabelo escuro que apareceu em arquivos antigos nomeados Saelen; ele não é Saelen canônico.

A arte PNG é referência de identidade, roupa, paleta e silhueta. Não deve ser convertida em plano 2D nem deformada como se fosse um corpo 3D.

## Etapa de autoria preparada no Blender

O workflow também gera `assets/models/blender/_authoring/saelen_veyrath_reference_stage.blend`. É uma cena de preparação, não um NPC pronto: contém o HumanoidRig_3D e as 13 Actions/NLA, além da skin canônica 4x2 de Saelen empacotada intacta como referência visual no viewport. A prancha inteira permanece sem corte porque a grade e a direção de cada célula ainda são candidatas, não aprovadas.

A cena não contém malha de personagem, geometria provisória ou projeção da skin sobre um corpo. A modelagem volumétrica autoral ainda precisa ser feita e comparada com a referência antes de qualquer exportação GLB.

## Requisitos do arquivo .blend

1. Personagem tridimensional completo e volumétrico: corpo, rosto reconhecível, cabelo com volume, roupas e acessórios com espessura adequada.
2. Armature chamada exatamente `HumanoidRig_3D`, com os ossos definidos em `assets/specs/rigs.json`.
3. Malhas finais com modificador Armature apontando para essa armature e pesos de deformação reais. Não deixar vértices sem peso; soma por vértice: 1,0 ± 0,01.
4. Origem da armature centralizada entre os pés; ponto inferior da malha em Z=0 ± 0,025 m. Blender usa Z-up e metros.
5. Seis ações nomeadas exatamente `Idle`, `Walk`, `Run`, `Attack`, `Hurt` e `Death`, vinculadas à armature pela ação ativa ou por strips NLA.
6. Preservar a identidade, proporções, cabelo branco e vestuário aprovados. Não substituir por boneco genérico ou geometria de teste.

## Validação e exportação

Ao adicionar o .blend neste diretório, o workflow **Build authored 3D rigs (Blender to GLB)** valida o arquivo e gera um GLB como artifact do GitHub Actions. O exportador não modifica o .blend original. A entrada de runtime é `loadHumanoidGLB(url)`, que volta a validar malha deformável, ossos, pesos, origem no chão e clips.

A validação automatizada não substitui inspeção visual no jogo: verificar rosto, cabelo, roupas, deformação em ombros/cotovelos/punhos/quadris/joelhos/tornozelos, escala e animações antes de aprovar o personagem.

**Não marcar o NPC como concluído até o GLB autoral ser carregado e aprovado visualmente no runtime Three.js.**
