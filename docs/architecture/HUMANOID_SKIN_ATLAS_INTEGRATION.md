# Contrato de integração das skins 4×2 com o HumanoidRig

## Fonte visual canônica

As 13 skins atuais em `assets/sprites/skins/humanoids/npcs/` são a fonte canônica de aparência de todos os NPCs. Toda variante desarmada, recorte técnico, camada de equipamento ou folha animada deve derivar destas referências e preservar a identidade visual aprovada. Sprites antigas divergentes ficam exclusivamente na galeria histórica e nunca podem alimentar o runtime, manifestos ativos, testes ou integrações.

## Problema identificado

As 13 pranchas novas em `assets/sprites/skins/humanoids/npcs/` são folhas estáticas de oito vistas em grade 4×2. O `HumanoidSkin` atual usa o contrato de animação `SPRITE_CONTRACT` de 8×6, e o `HumanoidRig.applyCurrentFrame()` seleciona colunas/linhas de acordo com os estados idle, walk, run, attack, hurt e death.

Esses contratos não são intercambiáveis. Passar uma prancha 4×2 diretamente ao rig atual faria a máquina de estados selecionar células erradas ou fora dos limites. A auditoria visual 4×2 não é uma aprovação de runtime.

## Separação obrigatória

1. **Aparência direcional estática (4×2):** oito vistas neutras do NPC, uma por direção. Deve usar um atlas/layout próprio, com retângulos por célula, bounds visíveis, pivô de contato dos pés e metadados de adereços.
2. **Animação (folhas específicas por estado/ação):** movimento e combate continuam vindo das folhas animadas mapeadas individualmente. Não presumir que uma prancha 4×2 contenha quadros de idle/walk/attack.
3. **HumanoidRig:** mantém root no chão em y=0, Bottom-Center, estados centralizados, escala visual isolada e âncora da cabeça. A seleção de direção da aparência e a seleção temporal da animação precisam ser resolvidas por um adaptador explícito, não por reinterpretar as dimensões da textura.
4. **Armas e adereços por etapa:** durante ajustes de aparência, limites de célula e pivôs, usar preferencialmente uma skin-base sem armas equipadas. Armas não devem contaminar o bounding box nem deslocar a âncora do corpo. Na versão animada final, integrar cada arma como adereço separado, com pivô, camada de profundidade e regra de oclusão próprios. Eryndor exige atenção especial ao cajado e sua oclusão; em Ilyria, espada e escudo ficam próximos aos limites de algumas células e devem ser separados da base.
5. **Altura:** a altura visual do NPC deve ser aplicada no contêiner visual. Não alterar root, colisão ou plano do chão.

## Manifesto estático v1 — preparado, não aprovado para runtime

O manifesto `assets/sprites/skins/humanoids/npcs/atlas-manifests/static-skins.v1.json` registra as 13 fontes, suas dimensões auditadas e 104 retângulos candidatos de célula (4×2 por NPC). A origem das coordenadas é o canto superior esquerdo. A ordem row-major é apenas uma organização geométrica provisória: os oito sentidos ainda não foram atribuídos.

Todos os campos `direction`, `footPivot` e `visibleBounds` permanecem nulos até revisão visual individual. O manifesto não aprova recortes, pivôs, escala ou integração no HumanoidRig.

### Regra de skin-base desarmada

O PNG canônico original é imutável. Não remover armas por apagamento automático, preenchimento generativo ou corte de pixels. Uma base desarmada, quando necessária, deve ser produzida como derivado controlado da arte canônica, idealmente a partir das camadas-fonte, e nunca substituir a skin oficial. Quando uma arma estiver incorporada à prancha, obter a fonte desarmada ou a arte em camadas; até lá, a skin-base permanece bloqueada para aprovação final.

- **Eryndor:** cajado separado do corpo-base; validar pivô próprio, ordem de profundidade e oclusão em todas as direções.
- **Ilyria:** espada e escudo separados do corpo-base; revisar bounds de cada célula antes de criar os adereços animados.
- **Demais NPCs:** não presumir que estejam desarmados; revisar acessórios individualmente antes da aprovação.

O validador `tools/asset_pipeline/validate_npc_skin_manifests.py` verifica integridade estrutural dos 13 registros, dimensões, 104 retângulos e bloqueios de aprovação. Ele não substitui revisão visual nem declara pivôs/direções válidos.

## Próxima implementação permitida

- Criar um manifesto explícito para as 8 células de cada prancha, preservando os arquivos originais.
- Revisar manualmente os bounds e marcar o pivô Bottom-Center de cada vista.
- Criar um adaptador de aparência 4×2 separado do atlas animado 8×6.
- Integrar o adaptador ao HumanoidRig somente depois de testes de direção, pivô, escala, alpha, oclusão e troca para as folhas animadas.

## Bloqueios atuais

- Pivôs manuais: pendentes para as 13 skins.
- Armas incorporadas às pranchas de ajuste: separar ou obter variantes-base desarmadas antes da aprovação final de integração. Prioridade de revisão: cajado de Eryndor; espada e escudo de Ilyria.
- Adereços e profundidade: revisão individual pendente.
- Integração no runtime: bloqueada até manifesto e adaptador testados.

## Regra de segurança

Não converter, cortar, renomear ou sobrescrever os PNGs canônicos originais durante a preparação. Sprites antigas divergentes devem ser arquivadas somente em `assets/sprites/archive/historical-gallery/`, sem referências no runtime ou nos manifestos ativos. Toda normalização deve ocorrer em cópias derivadas e ser rastreável por manifesto/hash.
