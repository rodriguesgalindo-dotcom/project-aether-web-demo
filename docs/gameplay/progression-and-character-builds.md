# Progressão, ficha e construção de personagem — Project Aether

**Estado:** proposta de arquitetura e experiência; valores de balanceamento ainda não são canônicos.
**Referências de design:** Diablo IV (legibilidade da ficha e escolhas conectadas), Path of Exile 2 (combinações e especialização de builds) e Last Epoch (árvores individuais por habilidade).

## Princípios obrigatórios

1. O jogador começa como aventureiro sem classe. A classe inicial só é desbloqueada ao concluir a prova do instrutor correspondente no Bastião.
2. Classes iniciais canônicas: Guerreiro (Ilyria), Patrulheiro (Saelen), Clérigo (Celene) e Arcanista (Camile). A prova de Camile ainda está especificada, não implementada.
3. A progressão avançada só ocorre após o desbloqueio da Corrupção. Não antecipar Arquimago, Elementalista, Paladino ou outras classes avançadas no Bastião inicial.
4. Guardião exige a combinação de pré-requisitos Guerreiro + Clérigo. Não confundir Faelen Guardião (zona inicial) com Faelen Paladino (região avançada).
5. O jogador equipa três espaços de Aura passiva. Auras equipadas funcionam automaticamente; não criar botão de ativação. Auras podem vir do personagem e de itens/equipamentos.
6. Preservar as raridades canônicas: comum, incomum, raro, ultra raro, lendário e épico. Raridades altas não devem ser distribuídas no início.
7. Preservar identidade, proporções e arte canônica dos personagens. Não alterar PNGs canônicos para construir a interface.
8. A arena Catacumbas da Ruptura é atualmente um ambiente de teste isolado; não presumir que seu personagem, XP, inventário ou salvamento estejam conectados à campanha.
9. A demo atual salva perfil e quests localmente no navegador. Isso não é autoridade multiplayer; não apresentar invasão simulada como PvP online.

## Inspirações adaptadas

- **Diablo IV:** ficha com valores ofensivos/defensivos legíveis, comparação clara de equipamento e escolhas de habilidades que expliquem sinergias.
- **Path of Exile 2:** liberdade de combinação entre habilidades, armas e passivas, mas sem reproduzir uma rede gigantesca difícil de usar no celular.
- **Last Epoch:** cada habilidade ativa pode ter uma pequena árvore própria que altera comportamento, área, custo, elemento, encadeamento ou função — não apenas o dano.

Aether deve ser mais legível em tela móvel e ligar cada escolha a uma mudança perceptível no combate.

## Modelo de progressão

### 1. Nível e experiência
- XP vem de combate, exploração, missões, objetivos de masmorra e chefes.
- A interface mostra nível atual, barra de XP, XP até o próximo nível e origem do último ganho.
- Subir de nível concede pontos de atributo e/ou pontos de habilidade conforme uma tabela de progressão configurável. Quantidades e curva ficam em dados de balanceamento, não espalhadas pelo código.
- Recompensas de missão, desbloqueios de classe e progresso de história não podem ser duplicados por repetir interações.

### 2. Atributos propostos (balanceamento pendente)
- **Força:** dano físico de armas pesadas e eficiência de bloqueio/armadura.
- **Destreza:** precisão, velocidade de ataque e esquiva.
- **Vitalidade:** vida máxima, resistência e recuperação.
- **Inteligência:** poder arcano, eficiência de magia e recursos arcanos.
- **Sintonia:** energia máxima/regeneração e eficácia de Auras/efeitos elementais.

Cada atributo precisa exibir: valor base, bônus de equipamento, bônus temporários, total e uma explicação do impacto real. Evitar atributos redundantes ou bônus percentuais sem leitura clara. Fórmulas e valores finais só se tornam canônicos após testes de balanceamento.

### 3. Classes e especializações
- A prova de instrutor desbloqueia a escolha da classe inicial correspondente.
- A árvore da classe contém ramos ofensivo, defensivo e utilitário, com escolhas mutuamente exclusivas quando mudarem radicalmente o estilo.
- O desbloqueio da Corrupção abre a progressão avançada conforme o cânone narrativo.
- Classes híbridas exigem os pré-requisitos definidos; não liberar por simples nível.
- O perfil deve mostrar classe, título, instrutor, prova concluída e próximos requisitos.

### 4. Habilidades ativas e especialização individual
- Habilidades aprendidas ficam numa coleção; apenas as equipadas ocupam espaços de ação.
- Cada habilidade evolui com uso/experiência ou pontos específicos, conforme balanceamento.
- A árvore individual de habilidade deve alterar comportamento de forma visível: projétil que ricocheteia, golpe que atravessa, cura em área, armadilha persistente, controle de grupo etc.
- Cada nó mostra pré-requisitos, custo, efeito atual e efeito após a escolha.
- A interface deve permitir comparar antes/depois e desfazer uma alocação de teste enquanto o sistema de respec não estiver definido.
- Não criar dezenas de habilidades genéricas antes de haver animação, efeito, custo e comportamento funcional.

### 5. Passivas e Auras
- Preservar as seis passivas já especificadas: Lâmina Precisa (+8% dano), Mãos Ligeiras (+8% velocidade de ataque), Vigor (+20 vida máxima), Passo do Batedor (+8% movimento), Sintonização (+10% eficácia de Aura) e Guarda Natural (-5% dano recebido).
- Auras equipadas ocupam três espaços passivos e não têm ativação manual.
- Mostrar fonte da Aura (personagem ou item), efeito, alcance/condição e contribuição total sem duplicar bônus.
- Resolver conflitos de empilhamento por regra de dados explícita.

### 6. Equipamento e inventário
- Começar por arma equipada, dano, alcance, velocidade, requisitos e troca direta já prevista no protótipo.
- Evoluir para armadura, elmo, luvas, botas, acessórios e itens com Aura quando cada slot tiver efeito implementado.
- Comparação lado a lado: equipado vs. selecionado, variação de atributos, DPS estimado e efeitos especiais.
- Cor de raridade nunca deve ser o único indicador; usar nome, ícone e texto.
- Preservar a economia e circulação de itens do mundo; não criar recompensas de alta raridade em áreas iniciais.

## Ficha de personagem — estrutura visual

A ficha deve ser uma tela/modal de leitura rápida, em paisagem e retrato, com rolagem interna e sem cobrir os controles quando fechada.

Abas sugeridas:
1. **Resumo:** retrato/modelo, nome, nível, classe, XP, vida, recurso principal e poder geral.
2. **Atributos:** cinco atributos, derivados ofensivos/defensivos, resistências e detalhamento de fontes.
3. **Equipamento:** personagem central com slots clicáveis e comparação de itens.
4. **Habilidades:** coleção, espaços ativos, recargas/custos e árvores individuais.
5. **Passivas e Auras:** passivas adquiridas e três slots de Aura equipados.
6. **Progressão:** classe atual, prova de instrutor, requisitos da próxima etapa e Corrupção quando desbloqueada.

## Direção visual e UX

- Fantasia sombria de Aether: pedra escura, metal envelhecido, pergaminho, dourado discreto e cores de raridade reservadas aos itens.
- Painéis com hierarquia clara, ícones consistentes, tipografia legível e tooltips curtos; evitar excesso de molduras, brilho e texto minúsculo.
- Em celular: botões grandes, alvos de toque separados, abas horizontais roláveis e conteúdo em painéis empilhados. Em desktop, usar duas colunas quando houver espaço.
- A HUD durante combate mostra apenas vida, recurso, XP, efeitos importantes e habilidades equipadas. Ficha, árvore e inventário abrem em painel próprio e pausam ações locais para evitar comandos acidentais.
- Feedback de evolução: animação curta, som/efeito, resumo do ganho e destaque de escolhas disponíveis. Não bloquear o jogador com telas longas após cada nível.
- Nenhum painel pode cobrir joystick ou botões de combate na arena móvel.

## Arquitetura técnica proposta

Separar dados, regras e apresentação:
- `src/engine/progression/`: experiência, níveis, atributos, pontos, desbloqueios e requisitos.
- `src/engine/skills/`: definições de habilidades, nós, pré-requisitos, efeitos e especializações.
- `src/engine/items/`: itens, slots, afixos, raridade, comparação e Auras concedidas por equipamento.
- `src/ui/character/`: ficha, atributos, inventário, árvore de classe e árvores individuais.
- `assets/data/progression/`: tabelas versionadas de XP, classes, atributos, habilidades, nós e itens.
- Um único `CharacterProfile` versionado deve ser a fonte do estado persistente. A UI não altera atributos diretamente; solicita ações ao motor de regras.
- Migrações de perfil devem preservar saves antigos `aether.playerProfile` e `aether.classQuests`. Nenhuma migração deve apagar progresso.
- Regras críticas devem ser determinísticas e testáveis sem renderer; salvar localmente é aceitável para protótipo, mas PvP/coop futuro exigirá autoridade de servidor.

## Ordem de implementação

1. Auditar e consolidar o perfil atual, quests e inventário; definir esquema versionado e testes de migração.
2. Criar ficha funcional com Resumo, Atributos e Equipamento, alimentada pelo perfil real.
3. Implementar XP/nível e atributos derivados com fórmulas configuráveis e testes.
4. Ligar as seis passivas existentes e três slots de Aura ao cálculo de combate.
5. Implementar árvore das quatro classes iniciais respeitando as provas dos instrutores.
6. Implementar especialização por habilidade com poucas habilidades completas e demonstráveis.
7. Adicionar progressão avançada após Corrupção e testar pré-requisitos.
8. Integrar a arena ao mesmo perfil somente quando campanha e salvamento estiverem unificados.

## Critérios de aceite

- Recarregar a página não perde nível, classe, atributos, habilidades ou equipamento.
- Uma recompensa/desbloqueio não pode ser recebido duas vezes.
- A ficha reflete os valores reais calculados pelo motor.
- Equipar/trocar item atualiza atributos, Auras e feedback de combate imediatamente.
- Cada nó de habilidade muda comportamento ou valor real, com descrição correta.
- Nenhuma Aura exige botão de ativação; três espaços passivos são respeitados.
- Quests e classes respeitam o cânone e os pré-requisitos.
- UI testada em Galaxy A15, horizontal e vertical, sem sobreposição com controles.
- Nenhuma skin canônica ou arte histórica é modificada/reintroduzida como substituta.
