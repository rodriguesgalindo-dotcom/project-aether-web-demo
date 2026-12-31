# Sistema de loot e drops — Project Aether

**Status:** especificação de design e contrato de integração. Não representa implementação runtime concluída.

## Objetivo

Loot é uma camada transversal obrigatória do jogo. Deve funcionar desde a masmorra procedural tutorial, continuar no resgate e no Bastião e permanecer consistente em todas as regiões do mundo aberto. Não pode existir como minijogo ou sistema isolado.

## Fontes de recompensa

1. **Criaturas e fauna:** carne, couro, peles, ossos, presas, penas, essências e materiais coerentes com a espécie. Criaturas pacíficas podem fugir; só concedem drops se forem caçadas e abatidas.
2. **Monstros:** materiais de criatura, componentes de fabricação, consumíveis, moeda e, conforme família/região, equipamento.
3. **Chefes e elites:** tabela própria, recompensas de marco e componentes especiais. O chefe da saída da masmorra tutorial é narrativamente muito superior ao jogador: não deve ser balanceado como vitória inicial nem exigir que o jogador o mate para ativar o resgate. A recompensa desse encontro precisa respeitar a lógica narrativa (resgate/descoberta; sem fingir uma vitória).
4. **Objetos destrutíveis:** caixas, barris, depósitos, nódulos, móveis, estruturas frágeis, acampamentos e obstáculos com conteúdo plausível. Cada objeto tem tabela e estado próprios; não transformar toda decoração em piñata.
5. **Locais exploráveis:** baús, esconderijos, ruínas, cadáveres, depósitos, pontos de coleta, passagens secretas e recompensas de exploração. Alguns exigem chave, ferramenta, habilidade, pista ou acesso por rota alternativa.

## Compatibilidade de nível: jogador + região

- Cada região define recommendedLevel, minDropLevel, maxDropLevel, faixa de ameaça e identidade de loot.
- Cada fonte define sourceLevel, categoria, família, tabela e limites próprios.
- O nível de item é escolhido a partir da faixa da região e da fonte, com ajuste moderado ao nível do jogador. A região limita o resultado: estar supernivelado não converte uma área inicial em fonte de equipamento de endgame.
- Em conteúdo acima do nível do jogador, a região pode oferecer materiais e itens utilizáveis, mas a dificuldade deve permanecer legível e não ser anulada por escalonamento invisível.
- Em conteúdo abaixo do nível do jogador, recompensas continuam úteis como materiais, moeda, coleção, receitas ou progresso de fabricação; não inflar artificialmente o nível dos itens.
- O nível do item, seus requisitos de uso, atributos e raridade são campos distintos. Equipamento não deve ser equipável antes dos requisitos de nível/classe/atributo, salvo exceções explicitamente definidas.
- A masmorra tutorial usa uma faixa inicial controlada, adequada ao personagem recém-criado; a geração procedural varia salas, caminhos, obstáculos, criaturas e recompensas sem quebrar essa faixa.

## Raridade e qualidade

Usar exatamente a escala canônica: **comum, incomum, raro, excepcional, ultra raro, lendário e épico**.

Raridade não é sinônimo de nível ou poder bruto. Ela controla orçamento de atributos especiais, quantidade/qualidade de afixos, efeitos, sinergias e apresentação visual. A faixa regional e o nível do item controlam a adequação de progressão. Raridades altas devem ser progressivamente mais improváveis e nunca ser exigidas para avançar na campanha.

## Famílias de recompensa

- Equipamentos: armas, armaduras por camada/parte, escudos e acessórios.
- Materiais: recursos naturais, partes de criaturas, minérios, essências e componentes.
- Consumíveis: cura, recuperação, resistência e utilidades.
- Moedas e valores negociáveis: integrar economia do Bastião, lojas/ferreiro e futura circulação entre cidades.
- Conhecimento e fabricação: receitas, projetos, mapas, chaves e componentes de melhoria.
- Recompensas de exploração: relíquias, registros, tesouros escondidos e itens de missão.

## Regras de distribuição

- Usar tabelas de drop por família de fonte, bioma/região, faixa de nível e raridade; permitir entradas garantidas, rolagens ponderadas e condições especiais.
- Diferenciar recompensa garantida de recompensa aleatória. Missões e marcos narrativos não podem depender de sorte.
- Evitar repetição sem valor: duplicatas podem virar materiais, moeda ou progresso de coleção quando apropriado.
- Aplicar limites por fonte/instância e retornos decrescentes a locais facilmente repetíveis; não punir exploração normal nem impedir farming legítimo.
- Baús e pontos únicos devem registrar estado de abertura/saque por instância ou perfil conforme a natureza do conteúdo. Recursos renováveis devem ter regra explícita de reaparecimento.
- Drops devem ter dono/instância e estado de coleta para impedir duplicação, coleta dupla ou perda ao trocar de cena.
- Loot de missão, loot pessoal e loot compartilhado devem ser categorias explícitas antes de multiplayer; não presumir multiplayer no protótipo atual.
- Não gerar itens de raridade/nível incompatíveis apenas para preencher uma tabela. Se uma rolagem não for válida, escolher alternativa válida ou conceder material equivalente.

## Fluxo integrado

1. A geração procedural cria salas, rotas, ameaças, objetos destrutíveis e pontos exploráveis com metadados de região e nível.
2. Cada entidade/objeto recebe um identificador de fonte e uma tabela válida para sua família.
3. Ao derrotar, destruir, abrir ou coletar, o sistema resolve a recompensa uma única vez e grava o resultado na instância.
4. A recompensa aparece no mundo como drop ou interação de coleta, com leitura visual clara e sem poluir a tela mobile.
5. A coleta atualiza inventário, moeda, coleção, fabricação e/ou missão; os dados persistem na transição masmorra → resgate → barraca de campanha do Bastião.
6. O inventário e os equipamentos continuam disponíveis no Bastião, nas lojas/ferreiro e nas regiões seguintes; recompensas não podem ser apagadas na transição narrativa.

## Contrato de dados sugerido

- region: id, recommendedLevel, minDropLevel, maxDropLevel, lootProfile.
- lootSource: id, kind (creature, monster, boss, destructible, container, harvest, exploration), family, sourceLevel, tableId, respawnPolicy, oncePerInstance.
- dropTable: id, guaranteed[], rolls[], rarityWeights, levelPolicy, regionTags, sourceTags.
- item: id, category, rarity, itemLevel, requiredLevel, requiredClass, affixes[], regionTags, salvageValue.
- dropInstance: sourceInstanceId, seed, resolved, items[], collected[], ownerScope.

## Integração obrigatória

- Skills e Auras podem desbloquear acesso, eficiência, identificação, coleta ou sinergias com recursos, mas não devem transformar toda fonte em drop garantido.
- Ferraria, lojas, baús, fabricação, economia e progressão devem consumir os mesmos identificadores e definições de item.
- A raridade visual segue a escala canônica, mas nunca substitui ícones, silhuetas e informações acessíveis em telas pequenas.
- O HUD deve comunicar coleta sem sobrepor controles, barra de XP ou indicadores adaptativos de Skills.
- O sistema deve ser testado com tabelas determinísticas e seeds fixas: faixa de nível, limites regionais, uma única resolução por fonte, persistência entre cenas, prevenção de duplicação e distribuição de raridade.

## Critérios de aceite

- Uma criatura, um monstro, um objeto destrutível e um ponto explorável podem conceder recompensas por regras distintas.
- O mesmo conteúdo gera resultados reprodutíveis com a mesma seed.
- Nenhuma rolagem produz item fora dos limites de nível definidos para região/fonte.
- Raridade e nível são independentes e validados separadamente.
- Drops e inventário sobrevivem à transição da masmorra para a barraca de campanha do Bastião.
- Chefes e marcos narrativos não exigem drop aleatório para continuar a história.
- O sistema não duplica loot ao reabrir UI, recarregar cena ou repetir evento de coleta.
