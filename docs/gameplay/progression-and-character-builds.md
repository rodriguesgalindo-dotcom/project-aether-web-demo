# Progressão, ficha e construção de personagem — Project Aether

**Estado:** arquitetura de referência em implementação incremental na demo web; valores de balanceamento continuam provisórios e não são cânone.
**Referências de design:** Diablo IV (legibilidade da ficha e escolhas conectadas), Path of Exile 2 (combinações e especialização de builds) e Last Epoch (árvores individuais por habilidade).

## Princípios obrigatórios

1. O jogador começa como aventureiro sem classe. A classe inicial só é desbloqueada ao concluir a prova do instrutor correspondente no Bastião.
2. Classes iniciais canônicas: Guerreiro (Ilyria), Patrulheiro (Saelen), Clérigo (Celene) e Arcanista (Camile). A prova de Camile ainda está especificada, não implementada.
3. A progressão avançada só ocorre após o desbloqueio da Corrupção. Não antecipar Arquimago, Elementalista, Paladino ou outras classes avançadas no Bastião inicial.
4. Guardião exige a combinação de pré-requisitos Guerreiro + Clérigo. Não confundir Faelen Guardião (zona inicial) com Faelen Paladino (região avançada).
5. Não existe limite fixo de espaços ou quantidade de Auras. Todas as Auras desbloqueadas/equipadas e concedidas por itens, conjuntos, classe ou árvore funcionam passivamente; nunca criar botão de ativação. Conflitos são resolvidos por regras explícitas de sinergia/empilhamento, não por corte de capacidade.
6. Preservar as raridades canônicas: comum, incomum, raro, excepcional, ultra raro, lendário e épico. Raridades altas não devem ser distribuídas no início.
7. Preservar identidade, proporções e arte canônica dos personagens. Não alterar PNGs canônicos para construir a interface.
8. A arena Catacumbas da Ruptura é atualmente um ambiente de teste isolado; não presumir que seu personagem, XP, inventário ou salvamento estejam conectados à campanha.
9. A demo atual salva perfil e quests localmente no navegador. Isso não é autoridade multiplayer; não apresentar invasão simulada como PvP online.

## Inspirações adaptadas

- **Diablo IV:** ficha com valores ofensivos/defensivos legíveis, comparação clara de equipamento e escolhas de habilidades que expliquem sinergias.
- **Path of Exile 2:** liberdade de combinação entre habilidades, armas e passivas, mas sem reproduzir uma rede gigantesca difícil de usar no celular.
- **Last Epoch:** cada habilidade ativa pode ter uma pequena árvore própria que altera comportamento, área, custo, elemento, encadeamento ou função — não apenas o dano.

Aether deve ser mais legível em tela móvel e ligar cada escolha a uma mudança perceptível no combate.

## Sistema de Auras integrado à árvore e à maestria

- **Sem slots e sem limite numérico:** Auras desbloqueadas, equipadas, concedidas por itens/conjuntos e liberadas por classe ficam ativas automaticamente. A interface apresenta a coleção ativa em lista/ícones adaptáveis, sem reservar três posições.
- **Três estados distintos:** descoberta/desbloqueio (a Aura passa a pertencer ao personagem), ativa (sua fonte está válida e seus efeitos passivos estão aplicados) e maestria (progresso individual adquirido ao produzir efeitos válidos). Não confundir esses estados.
- **Árvore de skills:** a ramificação Essência/Ressonância deve conectar-se às famílias de Aura. Nós podem desbloquear novas Auras, ampliar alcance/condição, melhorar eficiência, alterar interação elemental, criar sinergias entre famílias ou reduzir conflitos. Cada nó precisa descrever e aplicar uma mudança de comportamento verificável.
- **Maestria treinável:** cada Aura mantém XP e nível próprios. Só ações/efeitos válidos geram progresso (por exemplo, queimar um alvo com Ígnea, aplicar lentidão com Glacial ou propagar um salto com Elétrica); tempo passivo sem ocorrência útil não concede XP. A maestria não deve ser substituída por XP genérico de combate.
- **Marcos de maestria:** Iniciado → Praticante → Adepto → Especialista → Mestre. Marcos podem abrir uma escolha de especialização por Aura, com efeitos funcionais alternativos em vez de apenas bônus numéricos. Evoluções escolhidas ficam salvas no perfil.
- **Sinergias e conflitos:** cada Aura declara grupo e política de empilhamento. Efeitos compatíveis coexistem; efeitos que conflitam seguem regra de dados determinística, visível na ficha. Nunca descartar silenciosamente uma Aura por falta de espaço.
- **Ficha:** mostrar todas as Auras ativas e suas fontes, efeito/condição, maestria individual, próximo marco e especialização. A ficha também deve separar desbloqueadas mas inativas quando a fonte depender de equipamento temporário.
- **Desempenho móvel:** limitar custo visual/partículas por Aura e agregar efeitos semelhantes no renderizador; não limitar a quantidade lógica de Auras. O Galaxy A15 deve receber qualidade visual adaptativa sem desativar os efeitos de gameplay.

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
- A aba **Auras** fica ao lado de **Skills** na ficha do personagem, como área de Ressonância. Ela apresenta Auras ativas/disponíveis, fontes, efeitos, sinergias e maestria individual.
- Não há slots fixos: Auras compatíveis coexistem e funcionam passivamente, sem ativação manual.
- Mostrar fonte da Aura (personagem, skill, classe ou item), efeito, alcance/condição e contribuição total sem duplicar bônus.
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
4. **Skills:** árvore de skills/passivas, coleção de habilidades, espaços ativos, recargas/custos e árvores individuais.
5. **Auras:** aba própria ao lado de Skills, dentro da área de Ressonância; coleção sem limite fixo, fontes, sinergias, efeitos e maestria individual treinada pelo uso.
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
4. Ligar as seis passivas existentes e o sistema ilimitado de Auras ao cálculo de combate; conectar a aba Auras à árvore de Skills/Ressonância.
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


## Implementação incremental da demo web — 31/12/2026

Esta seção registra somente o que foi integrado ao protótipo; não significa que a progressão completa esteja pronta ou sincronizada com a campanha principal.

### Controles de combate integrados
- Joystick virtual continua responsável pelo movimento.
- **Atacar:** golpe básico, com alvo mais próximo dentro do alcance e direção do personagem.
- **Esquiva:** botão independente, deslocamento rápido na direção atual e janela curta de evasão; recarga provisória de 4 segundos.
- **Técnica:** botão independente com comportamento baseado na arma equipada. Armas corpo a corpo atingem até três alvos próximos no arco frontal; arco e cajado disparam um projétil reforçado. Recarga provisória de 8 segundos.
- A HUD dos dois botões exibe a recarga restante. No teclado, Espaço ataca, C esquiva, R executa a técnica e E interage.
- Os tempos, multiplicadores e limites são valores de protótipo para teste, não números finais de balanceamento.

### XP, talentos e domínio pelo uso
- A barra de XP e o nível já são alimentados pela experiência recebida em combate; o nível concede um ponto para a árvore passiva.
- A aba **Skills** reúne a árvore de habilidades e progressão, incluindo os ramos de Combate, Sobrevivência, Essência e Convergência, com pré-requisitos. A aba **Auras**, ao lado, apresenta a coleção, a sintonização e a maestria individual.
- Domínio de arma, estilos corpo a corpo/à distância/arcano e domínio individual de cada Aura avançam por acertos e efeitos válidos. A Ressonância conecta Skills, Auras, classe e equipamento; Auras compatíveis podem ser sintonizadas sem limite fixo de espaços. Ao atingir Adepto, o jogador escolhe uma evolução de estilo entre duas opções.
- O salvamento do domínio foi consolidado: além dos três estilos, agora persiste o domínio geral de arma e os domínios individuais de Auras, mantendo compatibilidade com o formato antigo que salvava apenas os estilos.
- A ficha continua sendo o local de leitura de nível, XP, pontos, passivas e domínio. As Auras sintonizadas concedem efeitos passivos, sem botão de ativação e sem limite fixo de slots; a aba Auras mostra quantidade ativa e progresso de maestria.

### Próximas etapas de implementação
1. Validar a nova esquiva e técnica em aparelho móvel e ajustar tamanho/posição dos botões após teste real.
2. Exibir feedback de XP e pontos disponíveis sem interromper o combate.
3. Completar árvores individuais das técnicas com escolhas que alterem comportamento, não apenas dano.
4. Unificar atributos, equipamento, passivas e Auras em um perfil versionado, preservando saves existentes.
5. Acrescentar XP de missões e exploração com recompensas únicas, sem duplicação por repetição de interações.
6. Só então expandir talentos de classe e progressão avançada, respeitando as provas dos instrutores e o desbloqueio da Corrupção.
