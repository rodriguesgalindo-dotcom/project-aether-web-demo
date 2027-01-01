# Prólogo canônico — O resgate dos irmãos

Este prólogo é o início obrigatório da campanha de Project Aether. Não é uma arena opcional nem uma derrota alternativa.

## Escolha de personagem e vínculo

Os personagens jogáveis masculino e feminino são irmãos. A aparência escolhida na criação define quem o jogador controla e, por consequência, qual irmão precisa ser resgatado:

- Personagem masculino: o irmão é controlado pelo jogador; a irmã está presa.
- Personagem feminino: a irmã é controlada pelo jogador; o irmão está preso.

O irmão que não foi escolhido permanece como personagem canônico da história. Não existe uma segunda pessoa aleatória ocupando esse papel.

## Sequência da história

1. **Entrada nas Catacumbas:** o personagem entra na masmorra perigosa para encontrar e resgatar o irmão desaparecido.
2. **Cativeiro goblin:** o irmão está preso por goblins. Goblins são escolhidos para este primeiro encontro por serem a ameaça mais fraca em comparação aos kobolds.
3. **Libertação:** o jogador derrota os goblins que guardam o cativeiro e liberta o irmão. Os dois se reencontram.
4. **Hobgoblin:** surge um Hobgoblin muito mais poderoso do que os irmãos conseguem enfrentar naquele estágio. A derrota dos jogadores é obrigatória na narrativa e não pode ser tratada como morte permanente, falha do jogador ou reinício de arena.
5. **Resgate:** antes do golpe fatal, Saelen, Ilyria, Celene e Camile chegam juntos. Os quatro derrotam o Hobgoblin e todo o bando que o serve.
6. **Tenda médica do Bastião:** os irmãos são levados vivos ao Bastião de Aether. Acordam na tenda médica, onde outros cidadãos e aventureiros feridos também recebem cuidados.
7. **Continuidade:** após acordar, o jogador pode levantar-se, encontrar os NPCs e seguir para o Bastião e o mundo aberto. O tutorial de origem está concluído.

## Estado persistido

O runtime `src/gameplay/canonical-prologue.mjs` guarda a fase da sequência, a relação entre os irmãos, o cativeiro goblin, a derrota canônica, os quatro responsáveis pelo resgate e a chegada à tenda médica. Eventos fora de ordem não avançam a história.

Fases: `dungeon_infiltration` → `sibling_freed` → `hobgoblin_encounter` → `defeat` → `npc_rescue` → `medical_tent` → `complete`.

## Regras de continuidade

- Os dois irmãos sobrevivem e permanecem juntos após o resgate.
- A derrota para o Hobgoblin é parte do cânone e encerra este trecho do tutorial.
- Os quatro NPCs citados são os únicos responsáveis pelo resgate canônico.
- O Bastião é o destino imediato após a masmorra; o jogador não começa a campanha na praça.
- A introdução não escolhe classe pelo jogador. A escolha de classe continua vinculada às missões dos instrutores no Bastião.
- Os modelos 3D finais de goblins, Hobgoblin e dos quatro NPCs devem usar os assets canônicos aprovados; formas provisórias não devem ser tratadas como arte final.
