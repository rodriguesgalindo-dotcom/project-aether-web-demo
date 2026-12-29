# Sprites complementares genéricos do aventureiro

Esta pasta reúne folhas adicionais para **preencher lacunas** do conjunto principal de sprites do aventureiro do Project Aether. Os recursos são genéricos e reutilizáveis: não pertencem exclusivamente a um personagem, classe, gênero, equipamento ou aparência.

## Finalidade e utilização no jogo

Use estas folhas como uma biblioteca de complementos para estados, direções, poses ou ações que não estejam cobertos — ou estejam incompletos — no conjunto principal. Exemplos:

- completar uma direção ausente de caminhada ou corrida;
- fornecer uma pose de repouso, sentada, agachada ou de transição;
- complementar uma ação específica;
- fornecer uma variação visual ou um elemento de equipamento que realmente esteja ausente;
- substituir temporariamente um frame defeituoso somente depois de confirmar que o frame complementar representa a mesma ação, direção e ponto do ciclo.

Os sprites complementares devem ser associados ao perfil visual genérico do aventureiro e reutilizados por qualquer personagem compatível. **Não crie um novo personagem nem uma classe para cada folha.** A seleção deve ser feita pelo estado de animação, direção e variante necessários.

### Ordem de preferência do runtime

1. Usar o frame correspondente do conjunto principal quando estiver disponível e validado.
2. Consultar a biblioteca complementar somente quando houver uma lacuna ou quando o frame principal estiver formalmente marcado como pendente/inválido.
3. Verificar se o complemento corresponde à mesma direção, pose, escala visual, orientação e fase da animação.
4. Se não houver correspondência confiável, manter o estado sem substituição automática e registrar a ausência para revisão.

Não misturar frames de ciclos diferentes apenas porque parecem visualmente semelhantes. Não alternar entre arte principal e complementar no meio de uma sequência sem validar continuidade, pivô e cadência.

## Organização

- `source/` — folhas originais recebidas, preservadas sem alterações;
- `processed/` — versões extraídas/preparadas para o runtime;
- `metadata/` — manifestos, mapas de frames e observações de extração.

Criar as subpastas quando os respectivos arquivos forem adicionados. Não duplicar assets já catalogados em outro local.

## Regras de preservação e integração

1. Preservar os arquivos-fonte originais; nunca sobrescrevê-los.
2. Manter transparência real RGBA, proporções, resolução, enquadramento e qualidade da arte.
3. Registrar grade, dimensões das células, ordem dos frames, direção, estado e pivô quando conhecidos.
4. Não presumir que frames adjacentes formam um ciclo contínuo de animação.
5. Não inventar partes ausentes, armas, acessórios ou variações de aparência.
6. Não deformar, esticar ou redimensionar sprites individualmente para fazê-los caber no runtime. Ajustar a integração/câmera ao material original.
7. Comparar cada folha com as pranchas principais e verificar alpha, recortes, alinhamento, pivôs, escala e fragmentos indesejados.
8. Manter os complementos independentes até a validação; não substituir automaticamente frames principais.
9. Armas e acessórios incorporados à arte devem continuar sendo tratados como parte do sprite. Não adicionar sobreposições duplicadas sem confirmar que o asset exige um elemento separado.
10. Para poses sentadas/agachadas, registrar eventual ponto de contato com o solo específico, sem deslocar a sombra do plano do chão.

## Convenção de nomes

Usar nomes descritivos e neutros, por exemplo:

- `movement_<direction>_<variant>.png`
- `action_<action>_<variant>.png`
- `pose_<pose>_<variant>.png`
- `equipment_<slot>_<variant>.png`

Evitar nomes de NPCs, classes ou personagens específicos quando o recurso for genérico.

## Metadados por folha

Registrar em JSON ou README próprio:

- arquivo-fonte e arquivo processado;
- resolução total e formato de cor;
- quantidade de linhas/colunas e dimensões das células;
- sequência e índices dos frames;
- direção, estado e fase/cadência representados;
- pivô e linha/socket de contato com o solo, se aplicável;
- observações sobre transparência, recortes e limitações;
- compatibilidade pretendida com o conjunto principal;
- status: recebido, catalogado, extraído, validado ou integrado.

## Critérios de aceite antes de integrar

- Alpha transparente preservado e sem fundo acidental;
- nenhum fragmento solto ou bleeding entre células;
- recortes e pivôs coerentes entre frames;
- escala e proporções consistentes com o aventureiro;
- direção e pose identificadas corretamente;
- continuidade visual testada em idle, movimento e transições relevantes;
- sombra permanece no plano do solo, com compensação de contato apenas quando necessária;
- teste no preview Three.js em fundo neutro e na cena.

## Status atual

A pasta e estas instruções estão preparadas para receber as novas folhas. Nenhuma folha adicional foi presumida, extraída ou marcada como integrada. A integração no preview Three.js depende da inspeção dos arquivos reais e da validação visual.
