# Quests de evolução avançada e novos NPCs — Project Aether

**Status:** proposta narrativa e especificação de produção. Os nomes, NPCs, missões e ramificações abaixo são conteúdo proposto, não implementação funcional nem canon confirmado até aprovação. Não criar sprites fictícios nem reutilizar sprites de personagens existentes como se fossem os novos instrutores.

## Princípios

- O gatilho `ecos_da_corrupcao` (Tier II) revela as provas de especialização; não concede classes automaticamente.
- Cada evolução exige uma quest própria, com objetivos, narrativa, instrutor e confirmação final.
- Quando uma classe-base tem duas ramificações, cada ramificação recebe um NPC instrutor próprio e um conjunto de sprites dedicado.
- Cada NPC precisa de sprites: retrato, idle, caminhada/corrida, oito direções quando a fonte permitir, interação/gestos e animação temática da sua especialização. Produzir prancha original transparente e folhas limpas, sem fundo de apresentação, mantendo originais.
- Os NPCs instrutores das especializações podem estar em regiões avançadas apropriadas, mas nunca devem quebrar a exclusividade de variantes por zona já estabelecida para Faelen e Camile.
- A evolução é uma escolha permanente ou respec controlado por regra futura; não permitir alternância gratuita em cada diálogo.
- Não exigir uma especialização para continuar a campanha principal.

## Árvore proposta

| Classe / disciplina | Evolução | NPC novo? | Estado |
|---|---|---:|---|
| Guerreiro | Berserker | Sim | Proposta |
| Guerreiro | Cavaleiro de Guerra | Sim | Proposta |
| Patrulheiro | Caçador | Sim | Proposta |
| Patrulheiro | Sentinela | Sim | Proposta |
| Clérigo | Hierofante | Sim | Proposta |
| Clérigo | Exorcista | Sim | Proposta |
| Guardião | Paladino | Não; manter Faelen Paladino | Já registrada |
| Arcanista | Mago → Arquimago | Não; manter Camile e validar estágio Mago | Já registrada parcialmente |

## 1. Guerreiro — duas ramificações

### 1A. Berserker — quest `prova_do_sangue_fervente`

**Instrutor proposto:** Rurik Vhal, veterano conhecido como o Quebra-Ferro. Novo NPC; não confundir com Faelen.

**Local:** Charneca dos Exilados, em um antigo campo de batalha que se tornou abrigo de refugiados.

**Premissa:** Rurik acredita que a raiva pode manter alguém vivo, mas a corrupção transforma fúria sem disciplina em uma arma contra aliados. Ele não procura o guerreiro mais violento: procura alguém que saiba interromper a própria fúria.

**Etapas**
1. `rastros_no_barro`: seguir rastros de uma patrulha desaparecida e localizar sobreviventes sem atrair a matilha territorial.
2. `o_peso_da_furia`: derrotar um campeão corrompido em combate corpo a corpo, sem ativar armadilhas do cenário.
3. `conter_o_golpe`: durante um encontro roteirizado, interromper um ataque carregado no momento indicado, demonstrando controle em vez de dano bruto.
4. `ultima_vigilia`: proteger os sobreviventes de uma incursão territorial e retornar a Rurik.

**Conclusão:** Rurik ensina a disciplina Berserker. A identidade é agressão de alto risco, pressão sustentada e conversão controlada de dano recebido em oportunidade ofensiva. Não conceder imunidade, invulnerabilidade ou dano ilimitado.

**Requisitos sugeridos:** Guerreiro; nível 13; `ecos_da_corrupcao); domínio corpo a corpo em Adepto ou superior; quest completa.

**Sprite brief:** humano robusto, armadura de campanha danificada mas funcional, faixas e troféus discretos, machado ou espada pesada; retrato com expressão intensa porém lúcida; idle com respiração forte e arma apoiada; caminhada pesada; corrida inclinada; ataque amplo e recuperação visível. Paleta ferrugem, couro escuro e aço gasto. Silhueta distinta de Faelen.

### 1B. Cavaleiro de Guerra — quest `estandarte_sem_reino`

**Instrutora proposta:** Dame Ysoria Kest, estrategista de uma ordem dissolvida. Nova NPC.

**Local:** Vale das Torres Partidas, junto a uma ponte fortificada que protege a rota de refugiados.

**Premissa:** Ysoria guarda um estandarte sem brasão. Para ela, ser cavaleiro não depende de título, mas de manter uma linha defensiva quando não há exército para sustentá-la.

**Etapas**
1. `reerguer_a_linha`: recuperar três marcos defensivos em pontos ocupados por patrulhas inimigas.
2. `ordens_sob_pressao`: ativar mecanismos de defesa na ordem correta enquanto aliados resistem a uma investida territorial.
3. `ponte_dos_sem_nome`: defender a ponte sem abandonar a área designada; eliminar ameaças prioritárias e impedir que os invasores alcancem os sobreviventes.
4. `o_ultimo_estandarte`: devolver o estandarte a Ysoria e assumir o juramento de proteção.

**Conclusão:** Cavaleiro de Guerra foca defesa ativa, controle de espaço, proteção de aliados e contra-ataques. Não deve ser apenas um Guardião com mais armadura.

**Requisitos sugeridos:** Guerreiro; nível 13; `ecos_da_corrupcao); domínio corpo a corpo Adepto; `ponte_dos_sem_nome` concluída.

**Sprite brief:** combatente de armadura média/pesada, capa curta e estandarte dobrado; arma de uma mão e escudo ou lança; retrato sereno; idle em guarda; marcha disciplinada; animação de bloqueio, comando e contra-ataque. Paleta azul-petróleo, aço e tecido marfim. Proporções e silhueta diferentes do Paladino de Faelen.

## 2. Patrulheiro — duas ramificações

### 2A. Caçador — quest `a_marca_da_presa`

**Instrutor proposto:** Nym Ardel, rastreadora das terras de fronteira. Nova NPC.

**Local:** Bosque das Raízes Antigas, em uma cabana elevada entre árvores antigas.

**Premissa:** Nym investiga criaturas que abandonaram seus territórios após a corrupção. Ela ensina a distinguir uma ameaça real de um animal deslocado, preservando a ecologia e evitando caçadas indiscriminadas.

**Etapas**
1. `leitura_de_rastros`: identificar três rastros diferentes e seguir somente o da criatura corrompida.
2. `isca_e_paciencia`: preparar uma armadilha não letal para revelar a rota da presa; não ferir animais neutros ou adotáveis.
3. `a_presa_corrompida`: localizar e derrotar a criatura-alvo em seu território, usando o ambiente e evitando seus ataques de investida.
4. `trofeu_de_prova`: recolher uma marca cristalina deixada pela criatura e apresentar a Nym.

**Conclusão:** Caçador especializa rastreamento, marcação de alvos, armadilhas e dano focado em uma presa. A progressão não deve recompensar matar animais neutros.

**Requisitos sugeridos:** Patrulheiro; nível 13; `ecos_da_corrupcao`; domínio à distância Adepto; `leitura_de_rastros` concluída.

**Sprite brief:** silhueta leve, manto de viagem, arco recurvo e ferramentas de rastreamento; retrato atento; idle examinando uma flecha ou mapa; caminhada silenciosa; corrida baixa; animações de mirar, marcar alvo e disparar. Paleta musgo, verde seco e couro. Não reutilizar Saelen como instrutor.

### 2B. Sentinela — quest `as_luzes_da_fronteira`

**Instrutor proposto:** Taren Voss, vigia de uma rota de evacuação. Novo NPC.

**Local:** Cordilheira dos Ecos, em uma torre de sinalização que domina os passos montanhosos.

**Premissa:** Taren mantém uma rede de sinais para alertar o Bastião sobre deslocamentos de monstros. A corrupção apagou as luzes e a missão é reativar a rede antes que a rota seja tomada.

**Etapas**
1. `sinal_silenciado`: encontrar os três postos de sinalização sem atravessar zonas de patrulha diretamente.
2. `fogo_no_alto`: recuperar combustível e componentes para reacender os faróis.
3. `vigia_das_passagens`: ocupar pontos de observação e interromper batedores que tentem sabotar os sinais.
4. `a_rede_reacesa`: ativar a sequência de faróis e confirmar a rota segura com Taren.

**Conclusão:** Sentinela foca vigilância, proteção de áreas, armadilhas defensivas, disparos de cobertura e utilidade para aliados. Diferenciar de Caçador: menos perseguição individual, mais controle territorial.

**Requisitos sugeridos:** Patrulheiro; nível 13; `ecos_da_corrupcao`; domínio à distância Adepto; `a_rede_reacesa` concluída.

**Sprite brief:** vigia de fronteira com capa curta, capuz aberto, arco longo ou besta e luneta/sinalizador; retrato vigilante; idle observando o horizonte; caminhada firme; corrida com equipamento preso; animações de apontar, sinalizar e disparo de cobertura. Paleta ardósia, azul frio e bronze. Não reutilizar Saelen.

## 3. Clérigo — duas ramificações

Celene é freira/clériga, nunca arcanista. Ela pode reconhecer a vocação e encaminhar o jogador, mas não deve ser automaticamente transformada em uma das novas instrutoras nem ter sua identidade substituída.

### 3A. Hierofante — quest `liturgia_dos_cristais`

**Instrutor proposto:** Irmão Othmar Vale, guardião de um santuário de cura. Novo NPC.

**Local:** Mosteiro Sepultado, em uma ala preservada onde refugiados e viajantes recebem abrigo.

**Premissa:** Othmar acredita que os cristais não devem ser usados como combustível sem compreender seu custo. O candidato deve restaurar um circuito de proteção e provar que consegue sustentar outros sem se tornar dependente do poder do cristal.

**Etapas**
1. `salvar_os_registros`: recuperar textos litúrgicos de três câmaras, evitando destruir os selos de proteção.
2. `as_tres_lampadas`: reativar focos de cura em sequência, equilibrando energia e recursos.
3. `abrigo_dos_feridos`: manter um santuário protegido durante um encontro defensivo; aliados e companheiros protegidos não podem receber dano letal roteirizado.
4. `voto_de_amparo`: concluir a cerimônia com Othmar e escolher o compromisso de serviço.

**Conclusão:** Hierofante é suporte, cura, proteção, bênçãos e sustentação de grupo. A cura não pode trivializar encontros nem afetar a regra inviolável dos pets — pets nunca recebem dano ou efeitos nocivos.

**Requisitos sugeridos:** Clérigo; nível 13; `ecos_da_corrupcao`; domínio de Essência/Aura Adepto; `abrigo_dos_feridos` concluída.

**Sprite brief:** clérigo de vestes de viagem sobre armadura leve, símbolo sagrado e bastão cerimonial; retrato compassivo e determinado; idle em prece; caminhada com vestes em movimento; animações de bênção, escudo e cura. Paleta marfim, dourado envelhecido e azul profundo. Não usar o sprite de Celene como se fosse Othmar.

### 3B. Exorcista — quest `o_nome_sob_as_cinzas`

**Instrutora proposta:** Maelis Dorn, exorcista itinerante que estuda manifestações da corrupção. Nova NPC.

**Local:** Pântano das Cinzas Frias, em uma capela parcialmente submersa.

**Premissa:** Maelis distingue corrupção ambiental, criaturas contaminadas e ecos espirituais. Ela não ensina a destruir indiscriminadamente; o candidato deve identificar a origem da manifestação e purificar o foco correto.

**Etapas**
1. `vozes_na_nevoa`: localizar três focos de manifestação seguindo pistas sonoras/visuais, sem atacar alvos falsos.
2. `cinzas_com_nome`: recuperar três relíquias pessoais que identificam a origem da assombração.
3. `purificar_o_foco`: enfraquecer a manifestação e purificar o núcleo correto; atacar o núcleo errado prolonga o encontro, não mata NPCs inocentes.
4. `silencio_restaurado`: selar a capela e retornar a Maelis.

**Conclusão:** Exorcista foca purificação, interrupção de efeitos corruptores, dano contra entidades corrompidas e proteção contra aflições. Não conceder controle absoluto de inimigos ou imunidade geral.

**Requisitos sugeridos:** Clérigo; nível 13; `ecos_da_corrupcao`; domínio de Essência/Aura Adepto; `silencio_restaurado` concluída.

**Sprite brief:** clériga de viagem com manto escuro, estola ritual, sinos/selos e foco sagrado; retrato firme, sem aparência de arcanista; idle segurando um selo; caminhada cautelosa; animações de traçar símbolo, purificar e erguer proteção. Paleta carvão, vinho escuro e prata. Personagem original, distinta de Celene.

## 4. Guardião — classe híbrida Guerreiro + Clérigo

**Conceito:** Guardião não é uma classe inicial independente nem uma simples variante do Guerreiro. É uma vocação cruzada conquistada ao demonstrar competência nas disciplinas marcial e clerical. A classe reúne combate de linha de frente, proteção e poder sagrado.

### Quest de desbloqueio `juramento_das_duas_vigilias`

**NPCs envolvidos:** Rurik Vhal (disciplina marcial) e Irmão Othmar Vale (disciplina clerical), ambos novos NPCs e instrutores das respectivas linhas. Celene pode introduzir a dimensão espiritual e encaminhar o jogador, sem substituir Othmar.

**Pré-requisitos sugeridos:**
- Ter concluído a iniciação de Guerreiro e a iniciação de Clérigo em personagens de progressão compatível ou ter registrado domínio comprovado das duas disciplinas.
- Nível mínimo 10 antes da prova cruzada.
- Ter concluído `ecos_da_corrupcao`.
- Ter concluído `prova_da_lamina` e `voto_de_amparo` (provas fundamentais compartilhadas, sem exigir escolher Berserker/Cavaleiro de Guerra nem Hierofante/Exorcista).
- A classe Guardião só é oferecida depois de ambas as provas. Não permitir cumprir somente metade e receber a classe.

**Etapas**
1. `a_lamina_que_protege`: Rurik entrega uma arma de treino e exige proteger um aliado durante um combate, sem abandonar a posição.
2. `a_mao_que_resguarda`: Othmar pede que o jogador mantenha um selo protetor ativo enquanto interrompe uma ameaça. O foco é proteger e lutar, não apenas curar.
3. `duas_vigílias`: cumprir dois encontros em sequência: primeiro defender uma passagem contra inimigos físicos; depois purificar um foco corrompido mantendo o selo intacto.
4. `juramento_do_guardiao`: retornar ao santuário, declarar o juramento e receber a classe Guardião.

**Resultado:** desbloqueia Guardião como classe híbrida. Habilidades iniciais combinam mitigação/defesa marcial e proteção sagrada, com custo e recarga balanceados. O jogador não recebe automaticamente todas as habilidades de Guerreiro e Clérigo.

### Evolução Guardião → Paladino

Preservar a linha já estabelecida:
- Instrutor: Faelen Paladino, permanentemente na cidade avançada, nunca no Bastião inicial.
- Requisitos existentes: nível 13 e `prova_do_limiar`.
- A quest `prova_do_limiar` deve ser revisada para verificar se pressupõe a conclusão de `juramento_das_duas_vigilias`; se sim, acrescentar Guardião como requisito sem alterar o nome/ID da quest sem migração.
- Paladino representa a síntese avançada das duas disciplinas, não uma terceira classe independente.

**Sprite:** manter os sprites existentes do Faelen Paladino se forem realmente correspondentes à versão avançada; não criar substituto nem alterar sua exclusividade de zona. Se faltarem ações/quadros, registrar complemento de animação em vez de inventar outro NPC.

## 5. Integração com o gatilho Ecos da Corrupção

Quando `ecos_da_corrupcao` for concluída:
- Revelar no diário as trilhas compatíveis com as classes do jogador.
- Adicionar marcadores de instrutores somente nas regiões que já estejam desbloqueadas.
- As quests podem ser descobertas por pistas, mapas e diálogos; não teletransportar NPCs nem povoar regiões ainda inacessíveis.
- O jogador pode aceitar provas em qualquer ordem, mas só pode concluir a evolução quando seus requisitos forem satisfeitos.
- Cada quest deve ter estado persistente: `locked`, `available`, `active`, `completed`; controlar etapas e recompensas para evitar duplicação.
- Uma falha em objetivo pode permitir nova tentativa; não punir permanentemente nem bloquear a campanha.
- O estado de evolução deve persistir no perfil e ser validado pelo sistema autoritativo quando multiplayer/server for integrado.

## 6. Brief de produção de sprites — novos NPCs

Criar seis NPCs originais para as seis ramificações:
1. Rurik Vhal — Berserker.
2. Dame Ysoria Kest — Cavaleiro de Guerra.
3. Nym Ardel — Caçadora.
4. Taren Voss — Sentinela.
5. Irmão Othmar Vale — Hierofante.
6. Maelis Dorn — Exorcista.

Para cada NPC produzir:
- folha de referência e retrato;
- idle com variações sutis;
- caminhada e corrida;
- oito direções se o design e a prancha permitirem;
- pelo menos uma animação temática ligada à sua classe;
- escala física, pivô dos pés e sombra coerentes com os demais NPCs;
- PNGs finais com alpha real, sem fundo, margens de apresentação, rótulos ou numeração;
- manifesto com dimensões, limites dos quadros, FPS e sequência de animação.

Não inventar arquivos existentes. Os seis conjuntos são **novas necessidades de arte** e devem ser criados e adicionados ao inventário geral do GitHub. Preservar todos os assets originais.

## 7. Pendências de coerência a resolver antes da implementação

1. README atual registra Guardião, Guerreiro, Patrulheiro, Arcanista e Clérigo como presets, mas a missão inicial só oferece Guardião, Patrulheiro e Arcanista. Atualizar o fluxo de criação para que Guerreiro e Clérigo sejam opções-base coerentes, ou documentar como são obtidos.
2. O mesmo README apresenta Guardião como escolha inicial, enquanto esta proposta o define como classe híbrida desbloqueada por duas disciplinas. **Recomendação:** remover Guardião da seleção inicial e torná-lo uma vocação desbloqueável por `juramento_das_duas_vigilias`; manter os cinco caminhos iniciais coerentes: Guerreiro, Patrulheiro, Arcanista e Clérigo (quatro, não cinco). A quinta classe-base atual não existe além de Guardião e deve ser tratada como classe híbrida.
3. Confirmar se o jogador pode trocar a classe-base antes do Guardião. Recomenda-se não permitir troca livre; o Guardião deve ser desbloqueado como uma vocação adicional elegível somente após as duas provas.
4. Rever o nível 13 para as evoluções individuais e nível 10 para o Guardião híbrido; ajustar após balanceamento geral.
5. Não criar instrutores avançados dentro da cidade inicial nem quebrar as regras de exclusividade de Faelen e Camile.

## 8. Critérios de aceite

- As seis quests possuem etapas persistentes, marcadores, diálogos e recompensa única.
- Cada uma das seis ramificações possui NPC original e sprites próprios.
- A classe Guardião exige as duas disciplinas, não apenas Guerreiro ou Clérigo.
- Paladino permanece ligado a Faelen e à `prova_do_limiar`.
- As classes avançadas não bloqueiam o progresso regional.
- Pets e animais adotáveis permanecem invioláveis em todas as quests e encontros.
- Todos os assets originais são preservados; novos sprites são adicionados ao catálogo completo.
- Nenhuma dessas propostas é marcada como implementada antes de existir no runtime Three.js e passar validação funcional.
