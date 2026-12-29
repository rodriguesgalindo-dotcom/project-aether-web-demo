# Quests iniciais de classe — Bastião de Aether

**Estado:** Saelen, Ilyria e Celene estão implementadas no runtime legado da demo web, com persistência local por navegador. A prova de Camile está especificada para integração no runtime Three.js e ainda não deve ser marcada como implementada. A autoridade multiplayer/server ainda não foi integrada.

## Relação NPC → quest → classe

| NPC | Quest | Classe concedida |
|---|---|---|
| Saelen | \`prova_da_bussola_de_eter\` — A Bússola de Éter | Patrulheiro |
| Ilyria | \`defesa_do_portao\` — Defesa do Portão | Guerreiro |
| Celene | \`fragmentos_de_aether_puro\` — Os Três Fragmentos Puros | Clérigo |

As três quests são independentes. Só uma prova pode ficar ativa por vez. O jogador precisa aceitar a missão, cumprir seu objetivo e retornar ao mesmo instrutor. Não é possível concluir a missão de um NPC falando com outro.

## Objetivos implementados

### Saelen — Patrulheiro

- Aceitar a prova de reconhecimento.
- Derrotar uma ameaça da fronteira.
- A Bússola de Éter aparece como item de missão no local da ameaça.
- Recolher a bússola e retornar a Saelen.
- Recompensa: desbloqueio da escolha Patrulheiro.

O diálogo narrativo de Saelen continua separado e pode iniciar a mesma quest, sem duplicá-la.

### Ilyria — Guerreiro

- Aceitar a defesa do Portão.
- Derrotar dois invasores.
- Retornar a Ilyria.
- Recompensa: desbloqueio da escolha Guerreiro.

A missão não usa o contador genérico da prova de Saelen.

### Celene — Clérigo

- Aceitar a purificação dos fragmentos.
- Derrotar manifestações corrompidas; elas deixam fragmentos de Aether Puro.
- Recolher três fragmentos.
- Retornar a Celene.
- Recompensa: desbloqueio da escolha Clérigo.

Celene permanece freira/clériga. Esta quest não a transforma em arcanista nem reutiliza a linha arcana.

### Camile — Arcanista (especificação; integração pendente)

- Camile Maga permanece no Bastião inicial, junto à Tenda de Pesquisa Arcana.
- A prova planejada chama-se **Vestígios Arcanos do Bastião**.
- O jogador investiga três vestígios arcanos nas proximidades da fronteira e retorna a Camile para interpretar os registros.
- Recompensa planejada: desbloqueio da escolha Arcanista.
- Camile Arquimaga continua exclusiva da região avançada; não aparece no acampamento inicial.
- Não reutilizar a folha do bandido mago como arte de Camile. A prancha-fonte de Camile possui títulos, numeração e fundo ilustrado; seus quadros precisam ser extraídos e validados antes de colocar a NPC no mapa.

## Persistência e proteção

- Estado salvo em \`aether.classQuests\`: \`available\`, \`active\`, \`ready\`, \`completed\`.
- Progresso e item especial da bússola persistem localmente.
- A recompensa de classe é concedida uma vez e vinculada ao instrutor correto.
- A seleção da classe só apresenta a classe correspondente à prova concluída.
- As quests usam apenas inimigos hostis; pets e animais adotáveis não são alvos nem recebem efeitos nocivos.
- O perfil de personagem continua salvo em \`aether.playerProfile\`.

## Personalização visual do aventureiro

A criação agora salva e aplica:
- aparência masculina/feminina;
- tom de pele;
- cor do cabelo;
- comprimento/estilo: médio, curto, longo, preso ou trançado;
- cor dos olhos;
- paleta da roupa principal;
- acessório: nenhum, faixa ou capuz.

Os controles atualizam a prévia de seleção (paleta/estilo) e salvam os parâmetros no perfil. A aplicação desses parâmetros ao sprite do aventureiro em mundo ainda depende da extração das pranchas originais e da integração do renderer 2.5D; não foi usado o renderizador Canvas 2D legado como solução visual nova. Esses parâmetros são cosméticos e não alteram classe, atributos ou progressão.

## Limites técnicos conhecidos

- A implementação das quests está no cliente da demo e usa \`localStorage\`; não é ainda uma validação autoritativa multiplayer.
- A prévia de seleção mostra a paleta e as opções escolhidas, não um sprite final. As quatro pranchas originais do aventureiro estão preservadas, mas exigem recorte manual dos quadros, remoção de fundos/legendas, manifesto e integração do sprite real. Não marcar a personalização visual em mundo nem a substituição por arte final como concluída.
- O roteiro de Ilyria nesta versão implementa a defesa por eliminação de dois invasores; o evento narrativo separado de resgate do soldado ferido ainda precisa ser ligado a um ator/interação próprios.
- A conclusão das quests deve ser testada no navegador e no aparelho móvel; Actions valida sintaxe e arquivos, não substitui teste de jogo.
