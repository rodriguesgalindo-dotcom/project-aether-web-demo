# Saelen — Patrulheiro das Sombras

## Identidade visual canônica

A referência oficial do Saelen atual é `reference/saelen_character_reference.png`. O traço obrigatório de identificação é o **cabelo branco**, além da aparência, vestimenta e equipamentos apresentados nessa referência. A referência visual prevalece sobre nomes de arquivos, pastas ou metadados antigos.

## Folhas atuais candidatas

- `animations/saelen_directional_movement_atlas.png`
- `animations/saelen_idle_actions_atlas.png`
- `animations/saelen_combat_movement_atlas.png`

As três são candidatas de animação da organização atual, mas cada uma precisa passar por comparação visual com a referência canônica antes de ser mapeada ou contabilizada.

## Materiais antigos excluídos

Os oito PNGs que permanecem na raiz de `assets/sprites/characters/` são materiais de versões anteriores e ficam fora do pipeline atual:

- `saelen_bow_moviment.png`
- `saelen_check_idle.png`
- `saelen_dagger_moviment.png`
- `saelen_equipment.png`
- `saelen_idle.png`
- `saelen_portrait.png`
- `saelen_sheet.png`
- `saelen_sheet_v2.png`

Eles são preservados no repositório por compatibilidade/histórico, mas não podem ser mapeados, validados, integrados nem contabilizados como sprites do Saelen atual.

O ZIP `source/patrulheiro_saelen_sprites.zip` também está em quarentena de identidade até que suas folhas sejam comparadas visualmente com a referência de cabelos brancos.

## Regra de liberação

1. Comparar visualmente cada folha com a referência canônica.
2. Confirmar que o personagem é o Saelen de cabelos brancos.
3. Só então medir limites de quadros, ordem de animação e pivôs.
4. Validar visualmente contato dos pés, alinhamento e consistência entre quadros.
5. Contabilizar a folha no painel somente depois do registro aprovado.

Preservar os arquivos originais, dimensões, proporções, enquadramento e alpha RGBA. Não aplicar chroma key, não presumir grade uniforme e não substituir arte no renderer sem validação.

## Auditoria visual das folhas atuais — 2026-12-29

As três folhas atuais em `animations/` foram comparadas individualmente com `reference/saelen_character_reference.png`. As três apresentam o mesmo Saelen de cabelos brancos, orelhas élficas pontudas, vestimenta verde de patrulheiro, armadura de couro e equipamento de espadas. **Identidade visual aprovada para as três folhas atuais.**

Esta aprovação libera somente a próxima etapa de medição. Não significa que frames ou pivôs estejam mapeados/validados, nem libera os PNGs antigos ou o ZIP arquivado. A medição permanece em 0 até registrar retângulos de quadros e pivôs validados. A inspeção visual também não substitui a verificação técnica do canal alpha.
