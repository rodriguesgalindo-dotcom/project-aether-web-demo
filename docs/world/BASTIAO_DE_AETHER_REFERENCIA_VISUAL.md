# Bastião de Aether — referência visual aprovada

## Fonte e autoridade

A imagem enviada pelo usuário em 29/12/2026 (1536 × 1020) é a referência visual principal do Bastião. Ela deve orientar a composição, escala relativa, materiais, paleta, atmosfera e leitura espacial. Não reinterpretar o local como castelo, cidade medieval organizada ou fortaleza de pedra.

## Composição que deve ser preservada

- Acampamento de sobreviventes improvisado, em terreno irregular, poeirento e rochoso.
- Planta aproximadamente retangular, com paliçada alta de troncos escuros e quatro torres de vigia elevadas, uma em cada canto.
- Portão duplo reforçado no lado sudoeste/frente-esquerda da composição.
- Pátio central amplo, sem edifícios bloqueando a circulação.
- Caminho sinuoso de pedras irregulares saindo do portão e conduzindo ao braseiro/fogueira central.
- Construções baixas de madeira reaproveitada, telhados de tábuas/cobertura envelhecida e tendas de lona remendada.
- Coberturas abertas de serviço, caixas, barris, bancos, cercas internas, pequenos montes de pedras, mato ralo e árvores isoladas.
- Paleta desaturada sépia/cinza/marrom, com luz quente restrita ao fogo, brasa e algumas lanternas.
- Aparência pintada à mão, isométrica 2.5D, com leitura clara de altura e oclusão.

## Distribuição funcional proposta no mapa

A composição da imagem é mantida; as funções de jogo são distribuídas dentro dos volumes compatíveis, com ampliação proporcional de 20% aprovada em 30/12/2026, preservando a composição e o caráter improvisado:

- Longhouse de madeira na área noroeste: hospedaria simples e alojamento de sobreviventes.
- Abrigo menor junto à paliçada oeste: armazenamento/apoio de expedições.
- Cobertura de suprimentos no pátio: baú pessoal, caixas, barris e quadro de avisos.
- Tenda de lona no setor nordeste: pesquisa arcana de Camile e missão de desbloqueio de Arcanista.
- Abrigo de serviço no setor leste: loja simples de armas, com exposição em suportes e caixas.
- Oficina de madeira e pedra no setor leste/sudeste: forja simples, com brasa discreta.
- Cercado coberto no setor sudeste: estábulo simples.
- Barracão na área sul: enfermaria improvisada com camas, macas e lona adicional; NPCs se revezam nos cuidados e conversam com os aventureiros.
- Braseiro central e pátio aberto continuam sendo o principal ponto de encontro.

## Personagens e introdução

- Saelen, Ilyria, Celene e Camile permanecem presentes no acampamento.
- Saelen concede a missão de Patrulheiro; Ilyria a de Guerreiro; Celene a de Clérigo; Camile a de Arcanista.
- Camile Maga pertence ao acampamento; Camile Arquimaga continua exclusiva da região avançada.
- O jogador é resgatado desacordado e desperta na enfermaria.
- Sobreviventes feridos são NPCs persistentes, com falas sobre o resgate, expedições perdidas, rotas, ruínas e recuperação.
- A zona interna é segura. Inimigos aparecem fora da paliçada; não há arena nem ondas. Pets e animais adotáveis são invulneráveis.

## Regras de produção dos sprites

1. Criar ativos independentes em PNG RGBA com transparência real, não uma única imagem achatada.
2. Preservar os originais existentes e usar a imagem do usuário como referência composicional/estética, não como textura achatada do mapa.
3. Cada construção, segmento de paliçada, torre, portão, cobertura, prop e tile de caminho deve ter limites, footprint, pivô no solo e escala documentados.
4. A direção de luz, textura e paleta deve permanecer coerente entre todos os ativos.
5. Não usar formas geométricas procedurais, Canvas 2D, placeholders ou recortes automáticos sem inspeção visual.
6. Só marcar um ativo como pronto após verificar canal alfa, recorte, bordas, pivô, escala e integração em cena Three.js.

## Estado

A composição de referência e a distribuição funcional foram registradas em `assets/sprites/world/maps/bastion_of_aether.json`. Isto é uma especificação de produção, não uma alegação de que o mapa já esteja montado ou jogável em Three.js. A coleção de sprites individuais ainda precisa ser produzida e validada.


## Revisão de escala — 2026-12-30

A diretriz anterior de não aumentar a escala foi substituída pela solicitação de ampliação para acomodar os 11 NPCs residentes e a população sobrevivente. O mapa foi ampliado proporcionalmente em 20%; os quatro cantos de vigia, o portão sudoeste, o pátio central e o caminho sinuoso permanecem como elementos de composição obrigatórios. A expansão não autoriza transformar o acampamento em cidade organizada ou castelo.
