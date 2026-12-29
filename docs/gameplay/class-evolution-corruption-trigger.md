# Progressão de classes — gatilho narrativo do Tier II: Corrupção

**Status:** proposta de design registrada para integração; não representa implementação funcional no runtime.

## Objetivo

A transição do Tier I — Fronteira para o Tier II — Corrupção deve iniciar a progressão de especializações avançadas. O desbloqueio das regiões e a evolução de classe são relacionados pela narrativa, mas não devem ser o mesmo requisito: o jogador não pode ficar impedido de explorar o Tier II por não ter escolhido ou concluído uma especialização.

## Quest trigger principal

- **ID:** `ecos_da_corrupcao`
- **Título:** Ecos da Corrupção
- **Tipo:** quest de história / gatilho de especializações
- **Disparo:** uma única vez, quando o jogador derrota a ameaça-chefe das Ruínas do Norte, conclui o marco de desbloqueio do Tier II e retorna ao Bastião de Aether.
- **Condição de segurança:** validar o evento de progressão no servidor/estado autoritativo; persistir `triggered` e `completed` para impedir duplicação em reload, reconexão ou troca de zona.
- **Efeito:** registrar que as rotas de especialização avançada foram descobertas e disponibilizar os respectivos diálogos, pistas e provas de classe.
- **Não faz:** escolher automaticamente uma classe, mudar a classe do jogador, conceder níveis ou liberar todas as especializações sem cumprir suas provas.

### Etapas narrativas sugeridas

1. **Retorno ao Bastião:** os aliados percebem que a corrupção nas proximidades das Ruínas não era um incidente isolado.
2. **Conselho dos três:** Saelen apresenta rotas e sinais de atividade hostil; Ilyria avalia as defesas e os registros militares; Celene identifica a alteração nos cristais e a necessidade de compreender sua origem. Preservar as personalidades e funções já estabelecidas para cada NPC.
3. **Investigação do cristal:** o jogador examina um fragmento recuperado nas Ruínas do Norte. O fragmento reage ao estilo de combate e à afinidade do aventureiro, sem determinar sozinho sua classe.
4. **Abertura das provas:** são reveladas as trilhas de especialização. Cada prova permanece opcional e individual, com requisitos próprios de nível, domínio e missão.
5. **Conclusão:** ao concluir uma prova, o jogador retorna ao instrutor correspondente para confirmar a evolução.

## Classes e lacunas identificadas no repositório

O README da demo registra cinco presets de classe: **Guardião, Guerreiro, Patrulheiro, Arcanista e Clérigo**. Porém, a missão introdutória descrita no mesmo README oferece somente **Guardião, Patrulheiro ou Arcanista**. Essa divergência precisa ser resolvida antes de fechar a árvore de classes.

O runtime Three.js atual registra apenas duas evoluções avançadas com NPCs e requisitos explícitos:

| Linha | Evolução já registrada | Instrutor / requisito existente |
|---|---|---|
| Guardião | Paladino | Faelen Paladino; nível 13 + `prova_do_limiar`; zona avançada |
| Arcanista | Mago → Arquimago | Camile Arquimaga; nível 13 + `eco_da_cinza_antiga`; zona avançada |

A linha arcana tem três estágios indicados pelo manifesto de sprites (Arcanista → Mago → Arquimago), mas o runtime registra apenas o desbloqueio final de Arquimago. A progressão intermediária de Mago precisa ser representada explicitamente.

## Trilhas que precisam de definição e implementação

As seguintes são **propostas de design**, não classes já existentes nem canon confirmado:

| Classe-base/preset | Possíveis especializações avançadas | Observação |
|---|---|---|
| Guerreiro | Berserker; Cavaleiro de Guerra | Duas identidades de combate distintas: agressão/risco e defesa/controle. |
| Patrulheiro | Caçador; Sentinela | Rastreamento e caça de alvos versus proteção de rotas e combate à distância. |
| Clérigo | Hierofante; Exorcista | Proteção/restauração versus purificação e combate à corrupção. |
| Guardião | Paladino | Linha já estabelecida; manter Faelen como instrutor. |
| Arcanista | Mago → Arquimago | Linha já estabelecida; manter Camile como referência da evolução arcana. |

Não implementar nomes, NPCs, sprites, habilidades ou requisitos das propostas sem revisão do design geral. Em particular, Celene é freira/clériga, não arcanista; ela não deve ser convertida em instrutora de magia arcana.

## Requisitos e regras de progressão

- Manter o requisito já registrado para Paladino: nível 13 e `prova_do_limiar`.
- Manter o requisito já registrado para Arquimago: nível 13 e `eco_da_cinza_antiga`.
- O gatilho `ecos_da_corrupcao` abre o arco de especializações, mas não substitui essas provas individuais.
- Definir requisitos equivalentes para Guerreiro, Patrulheiro e Clérigo somente depois de aprovar as ramificações.
- Não obrigar o jogador a evoluir para continuar a campanha principal.
- Não colocar NPCs de tier avançado no Bastião inicial. As regras de exclusividade por zona continuam valendo.
- A escolha deve persistir na ficha do Adventurer e ser refletida em habilidades, equipamento permitido, retrato e sprite ativo.
- A progressão deve ser compatível com a faixa de níveis e com o sistema de domínio por estilo já existente, sem transformar domínio de arma em classe automaticamente.

## Critérios de aceite para implementação

1. O evento de entrada no Tier II dispara `ecos_da_corrupcao` uma única vez.
2. Recarregar ou trocar de mapa não repete a quest nem duplica recompensas.
3. A conclusão do gatilho revela somente as trilhas compatíveis com a classe-base do jogador.
4. Paladino e Arquimago continuam obedecendo aos seus requisitos já registrados.
5. As linhas de Guerreiro, Patrulheiro e Clérigo aparecem como pendentes até que classes, instrutores, provas, habilidades e assets sejam definidos.
6. O jogador pode seguir explorando a Corrupção sem concluir uma evolução de classe.
7. Nenhuma alteração remove ou sobrescreve sprites originais.

## Limite de implementação

Este registro documenta a decisão de design e a auditoria das lacunas. A quest, o estado persistente, as provas e as novas classes ainda precisam ser implementados e testados no runtime Three.js. Não marcar como concluído até haver comportamento funcional verificável.
