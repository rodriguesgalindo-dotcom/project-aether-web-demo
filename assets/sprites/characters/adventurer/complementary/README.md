# Sprites complementares genéricos do aventureiro

Esta pasta reúne folhas adicionais destinadas a **complementar lacunas** do conjunto principal de sprites do aventureiro do Project Aether.

## Objetivo

Manter recursos visuais genéricos e reutilizáveis, sem associá-los exclusivamente a um personagem, classe, gênero, equipamento ou aparência específica. As folhas podem preencher ausências de:

- direções e ângulos de movimento;
- estados de animação (idle, walk, run, ações e repouso);
- poses e transições;
- partes visuais ou equipamentos que estejam ausentes no conjunto principal;
- variações necessárias para completar sequências existentes.

O conteúdo deve ser tratado como **material complementar**, não como substituto das pranchas originais nem como um novo personagem.

## Organização sugerida

- `source/` — folhas originais recebidas, preservadas sem alterações;
- `processed/` — versões recortadas ou preparadas para integração;
- `metadata/` — manifestos, mapas de frames e observações de extração.

As subpastas podem ser criadas conforme os arquivos forem adicionados. Não é necessário reorganizar ou duplicar assets que já estejam catalogados em outro local.

## Regras de preservação

1. Preservar os arquivos-fonte originais; nunca sobrescrevê-los.
2. Manter transparência real em RGBA, proporções, resolução, enquadramento e qualidade da arte.
3. Registrar grade, dimensões das células, ordem dos frames, direção, estado e pivô quando essas informações forem conhecidas.
4. Não presumir que frames adjacentes formam um ciclo contínuo de animação.
5. Não inventar partes ausentes, armas, acessórios ou variações de aparência.
6. Não deformar, esticar ou redimensionar sprites individualmente para fazê-los caber no runtime.
7. Antes da integração, comparar cada folha com os sprites principais e verificar alpha, recortes, alinhamento, pivôs, escala e possíveis fragmentos.
8. Manter os complementos independentes até que a compatibilidade seja validada; não substituir automaticamente frames do conjunto principal.

## Convenção de nomes

Usar nomes descritivos e neutros, por exemplo:

- `movement_<direction>_<variant>.png`
- `action_<action>_<variant>.png`
- `pose_<pose>_<variant>.png`
- `equipment_<slot>_<variant>.png`

Evitar nomes de NPCs, classes ou personagens específicos quando o recurso for genérico.

## Metadados recomendados

Para cada folha, registrar em JSON ou README próprio:

- arquivo-fonte e arquivo processado;
- resolução total e formato de cor;
- quantidade de linhas/colunas e dimensões das células;
- sequência e índices dos frames;
- direção e estado representados;
- pivô/linha de contato com o solo;
- observações sobre transparência, recortes e limitações;
- status: recebido, catalogado, extraído, validado ou integrado.

## Status

Pasta preparada para receber as novas folhas complementares. Nenhuma folha adicional foi presumida ou marcada como integrada. A integração no preview Three.js depende da inspeção dos arquivos e da validação visual.
