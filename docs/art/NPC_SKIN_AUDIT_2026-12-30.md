# Auditoria das skins de NPCs — 2026-12-30

## Escopo e método

Auditoria inicial dos 13 PNGs atualmente presentes em `assets/sprites/skins/humanoids/npcs/`.
A existência e os cabeçalhos PNG foram conferidos diretamente no branch `main`. As imagens foram abertas visualmente para revisão preliminar em sete arquivos; os demais aguardam revisão visual individual.

**Importante:** cabeçalho PNG com color type 6 confirma RGBA, mas não prova que os pixels de fundo tenham alfa zero. A distribuição dos valores do canal alfa ainda precisa ser medida por decodificação integral. Nenhum arquivo original foi alterado nesta auditoria.

## Inventário técnico

| NPC | Arquivo | Dimensões | Profundidade | Tipo |
|---|---|---:|---:|---|
| Camile | `camile_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Celene | `celene_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Ysoria | `ysoria_kest_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Eryndor | `eryndor_veylith_skin.png` | 1344×756 | 8 bit | RGBA |
| Faelen | `faelen_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Ilyria | `ilyria_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Maelis | `maelis_dorn_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Maerith | `maerith_thalvyr_skin.png` | 1344×756 | 8 bit | RGBA |
| Nym | `nym_ardel_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Othmar | `othmar_vale_skin_humanoidrig.png` | 1408×704 | 8 bit | RGBA |
| Rurik | `rurik_vhal_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Saelen | `saelen_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |
| Taren | `taren_voss_skin_humanoidrig.png` | 1344×756 | 8 bit | RGBA |

Doze arquivos usam 1344×756 (proporção 16:9); Othmar usa 1408×704 (2:1). As pranchas apresentam composição visual de oito vistas em arranjo aparente 4×2, mas não se deve inferir células de dimensões idênticas sem medir os limites reais de cada personagem.

## Revisão visual preliminar — sete arquivos

- **Saelen:** cabelo branco confirmado; identidade corresponde ao cânone. Não usar versões antigas de cabelo escuro.
- **Faelen:** armadura pesada e silhueta de Guardião legíveis; precisa validar escala e âncora.
- **Camile:** vestimenta de maga com capuz; fundo texturizado visível na visualização.
- **Celene:** vestimenta clerical/nun; fundo texturizado visível na visualização.
- **Othmar:** vestimenta clerical masculina; dimensões diferentes do grupo principal e requer células medidas individualmente.
- **Eryndor:** cajado aparece separado do corpo em uma das vistas; não tratar automaticamente como uma única célula corporal.
- **Maerith:** chifres e cabelo estão dentro da prancha; linhas divisórias e artefato esverdeado visíveis na parte inferior. A cauda não está claramente identificável na revisão atual; confirmar na fonte antes de aprovar.

**Revisão visual ainda pendente:** Ilyria, Ysoria, Rurik, Taren, Maelis e Nym.

## Bloqueios para integração

1. Decodificar cada PNG e medir a distribuição real do alfa (mínimo, máximo, contagem de pixels transparentes e bounding box por célula).
2. Medir os oito recortes individualmente; não impor grade regular por suposição.
3. Identificar fundo incorporado, linhas, textos, halos e artefatos; remover somente em cópias de trabalho, preservando originais.
4. Confirmar oito direções e orientação consistente; a prancha estática não substitui animações.
5. Medir o contato dos pés com o solo e definir pivô Bottom-Center por vista.
6. Separar adereços independentes (ex.: cajado de Eryndor) quando necessário, com pivô e profundidade próprios.
7. Validar altura relativa e contorno anatômico, incluindo chifres e cauda de Maerith.
8. Gerar previews sobre fundo claro e escuro e executar testes do HumanoidRig antes de registrar qualquer skin como aprovada.

## Status

- Existência no GitHub: **13/13 confirmada**.
- Cabeçalho PNG RGBA8: **13/13 confirmado**.
- Arranjo visual 4×2: **aparente**, ainda sem medição de células.
- Revisão visual: **7/13 preliminar**.
- Alfa por pixel, recortes e pivôs: **pendentes**.
- Integração HumanoidRig/runtime: **bloqueada** até a validação acima.

Nenhum NPC além dos que já possuem animação e pivôs aprovados deve ser introduzido como personagem renderizado na fogueira ou no runtime jogável.
