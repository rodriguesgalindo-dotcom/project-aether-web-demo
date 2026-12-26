# Project Aether Web Demo — QA / Auditoria Build 0.16

Data: 2026-12-26  
Branch: main  
Build: Field Test 0.16

## Resumo

Esta revisão corrigiu dois defeitos de recorte de animação, melhorou a apresentação das passivas, adicionou troca de armas pela ficha e corrigiu a classificação de inimigos criados pela ecologia.

## Correções realizadas

### 1. Clériga
Arquivo: `assets/sprites/companions/cleric_nun_sheet.png`

A grade visual é de 6 colunas e 8 linhas, com células de 126 × 168 px. Nem todas as células das linhas estão preenchidas:
- Idle: linha 0, 6 quadros.
- Walk: linhas 2 e 3, 6 + 5 quadros.
- Run: linhas 4 e 5, 5 + 4 quadros.

A implementação anterior calculava seis quadros em cada linha de corrida e caminhada. Ao avançar além das células existentes, o recorte invadia a linha seguinte, produzindo cortes e repetição. O código agora concatena somente as células preenchidas (11 quadros de walk e 9 de run).

### 2. Humanoides
Arquivos:
- `assets/sprites/enemies/humanoids/bandit_mercenary/bandit_mercenary_sheet.png`
- `assets/sprites/enemies/humanoids/bandit_archer/bandit_archer_sheet.png`
- `assets/sprites/enemies/humanoids/bandit_mage/bandit_mage_sheet.png`

As três folhas foram inspecionadas. A implementação anterior reutilizava os limites de linha de Saelen e dividia a largura total pelo número de quadros preenchidos. As folhas humanoides têm células de 126 × 168 px em uma grade de seis colunas:
- linha 0: 4 quadros de repouso;
- linha 1: 5 quadros de caminhada;
- linha 2: 6 quadros de corrida;
- linha 3: 6 quadros de ataque.

O recorte agora usa a largura real de uma célula (126 px) e limita o índice à quantidade preenchida da linha. As linhas inferiores estão reservadas e não são usadas para ações ainda não identificadas.

### 3. Inimigos e ecologia
A criação periódica de novos inimigos atribuía aleatoriamente a facção `bone` ou `raider` a goblins e lobos. Um lobo/goblin classificado como `raider` podia ser desenhado pela rotina humanoide sem possuir arquétipo. A facção dos novos monstros foi fixada como `bone`; humanoides iniciais continuam na facção `raider`.

Papéis preservados:
- Mercenário: combate corpo a corpo.
- Arqueiro: mantém distância e dispara projéteis.
- Mago: mantém distância e conjura projéteis arcanos.
- Goblin, esqueleto e lobo: continuam usando atlas/fallback de criatura.

### 4. Habilidades e efeitos
Os seis nós existentes continuam sendo passivas. A expansão de uma árvore maior foi deixada para uma etapa futura.
- Lâmina Precisa: arco de corte dourado durante ataque.
- Mãos Ligeiras: rastro curto durante ataque.
- Vigor: pulso protetor quando a vida fica abaixo de 40%.
- Passo do Batedor: partículas de poeira durante movimento.
- Sintonização: anel de ressonância quando uma Aura está equipada.
- Guarda Natural: selo de proteção durante esquiva/aparagem.

Os efeitos são feedback visual dos estados e não substituem os modificadores numéricos já conectados.

### 5. Ficha / equipamento
A ficha agora apresenta a arma ativa, dano, alcance e a lista de armas obtidas. Armas coletadas não equipam automaticamente; ficam disponíveis para troca na ficha. Reiniciar a expedição restaura o Graveto e limpa as armas coletadas.

Armaduras e acessórios ainda não têm dados de item, atributos, drops ou lógica de equipar. A interface declara isso explicitamente em vez de simular funcionalidade inexistente.

### 6. Saelen
O atlas `saelen_sheet_v2.png` continua desativado no campo por ter fundo inadequado e limites de faixa não confiáveis. Saelen usa o fallback vetorial único até a entrega das novas sprites do jogador. A integração futura deve usar o atlas novo e não copiar as coordenadas de clériga ou humanoides.

## Revisão de logs e repositório

- Consulta de Issues: nenhuma Issue aberta foi encontrada.
- GitHub Pages: execuções 94 e 88 tinham conclusão de sucesso antes desta série; 95, 96, 97, 98 e 99 foram canceladas por publicações mais recentes. Na última consulta, execução 100 estava em andamento e 101 na fila, ambas para commits desta atualização.
- Esses registros são deploys do GitHub Pages, não logs de exceção do JavaScript em runtime.
- A demo não envia telemetria de erros do navegador; não há console de jogo centralizado para inspecionar.

## Validação executada

- Sintaxe JavaScript verificada com compilação sintática (`new Function`).
- IDs HTML verificados sem duplicações.
- Imagens fonte dos humanoides e da clériga inspecionadas visualmente.
- Mapas de animação atualizados em `assets/sprites/companions/animation_map.json` e `assets/sprites/enemies/humanoids/animation_map.json`.

## Testes ainda necessários

- Testar corrida e caminhada da clériga no navegador em movimento contínuo e mudanças bruscas de direção.
- Verificar pivô dos pés e alinhamento de sombra de cada humanoide.
- Testar drops, troca de armas, dano, alcance e bônus de guarda de cada arma.
- Testar todas as passivas com e sem Auras equipadas.
- Testar no Samsung Galaxy A15 em orientação paisagem, observando FPS, recortes e HUD.
- Validar a próxima folha de Saelen quando for enviada.

Nenhum teste interativo de navegador ou dispositivo foi declarado nesta revisão.
