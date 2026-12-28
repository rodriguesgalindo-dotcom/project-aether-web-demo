## Build 0.48 — bloqueio de prancha de apresentação no runtime

- A revisão visual confirmou que `city_guard_base_idle.png` é uma prancha composta: contém numeração de quadros e fundo de apresentação incorporados. O recorte de uma célula não produz um sprite limpo.
- A prancha foi retirada do carregamento e da renderização da cidade. O PNG original permanece preservado; nenhum chroma key, apagamento de fundo ou recorte destrutivo foi aplicado.
- Foi adicionado `tools/asset_pipeline/audit-png-alpha.mjs`, que decodifica PNG RGBA8 e mede transparência real por pixel para as folhas-fonte prioritárias. A validação automática agora executa essa auditoria.
- **Próximo bloqueio visual:** medir regiões reais das folhas, excluir títulos/numeração/fundos, validar alpha e pivôs e só então publicar frames individuais. Nenhuma prancha de apresentação deve ser tratada como sprite pronto.
- Esta correção não declara a arte final integrada. A demo continua com elementos provisórios onde ainda não há frames artísticos limpos e aprovados.

# Project Aether — Web Demo

## Build 0.47 — primeiro guarda artístico ligado ao runtime

- A folha `city_guard_base_idle.png` agora é carregada pelo boot com verificação de dimensão 756×1344.
- Um guarda-base aparece na praça usando a primeira célula da folha, com sombra de contato e ordenação de profundidade isométrica.
- O personagem de cabelo escuro permanece separado de Saelen. O guarda é identificado apenas pelo posto, pois as quatro variantes recoloridas ainda não existem.
- A folha idle é a única deste pacote pré-carregada nesta build; as quatro folhas de ação permanecem fora do boot até o mapeamento de quadros e sua integração.
- As quatro páginas-fonte originais do Adventurer (masculino e feminino) foram copiadas intactas para `assets/sprites/characters/adventurer/source/`, junto do manifesto e instruções de extração. Elas não são carregadas no boot nem usadas como sprites de jogo até que os quadros sejam recortados e validados.
- A inspeção visual da folha idle confirmou uma grade aparente de 4×3 (células de 189×448); o runtime usa apenas a primeira célula em pose estática. A sequência das demais folhas, a transparência pixel a pixel e os pivôs ainda precisam ser validados antes de animar o elenco.


## Build 0.46 — auditoria de sprites e diagnóstico de carregamento

- Os caminhos referenciados no runtime, no `sw.js` e nos manifestos foram comparados com a árvore versionada. Nenhuma referência local de sprite verificada apresenta divergência de caminho ou capitalização.
- As seis folhas carregadas pelo runtime validam `naturalWidth` e `naturalHeight`; falhas informam nome, URL, dimensões e erro no console. A lista de recursos com `naturalWidth === 0` é separada.
- Nenhum arquivo foi renomeado porque não foi encontrada divergência de nome. `assets/sprites/animals/` contém somente README, sem imagens de animais nesta branch.
- Relatório completo: `docs/art/SPRITE_PATH_AUDIT_2026-12-28.md`.

## Plataforma principal de navegador — 0.21

A versão web passa a ser a plataforma principal de desenvolvimento e execução do Project Aether. O jogo deve abrir e ser jogável diretamente nesta página, com controles de toque e sem exigir computador, editor Godot ou instalação de arquivos no celular.

- A entrada no jogo não aguarda a resposta do áudio nem o pedido de tela cheia/orientação; permissões recusadas não bloqueiam a partida.
- O site registra um Service Worker para oferecer abertura posterior mais resiliente e cache local de imagens/recursos estáticos já visitados.
- A primeira visita ainda exige conexão para baixar a página e os recursos; a disponibilidade offline depende do que já foi armazenado pelo navegador.
- A versão continua usando Canvas 2D e o ajuste móvel da build 0.20.
- **Validação pendente:** abrir, iniciar e jogar no Chrome real do Samsung Galaxy A15. Deploy bem-sucedido e verificação sintática não substituem esse teste.

## Correção de inicialização móvel — 0.20

- A inicialização não depende mais do download do atlas de monstros para liberar a entrada no jogo.
- Os atlas de criaturas, humanoides e Celene são carregados em segundo plano; se algum falhar, a demonstração continua com os desenhos de compatibilidade já existentes.
- A apresentação foi simplificada para Canvas 2D direto, evitando falhas de criação de contexto WebGL e compilação de shaders em navegadores móveis/GPU de entrada.
- O JavaScript inline foi validado por compilação sintática após a alteração.
- **Validação pendente:** ainda é necessário abrir e jogar no Chrome real do Samsung Galaxy A15. O sucesso do deploy do GitHub Pages não equivale a teste de execução no aparelho.

## Criação e progressão do Adventurer — 0.19

- O jogador cria o Adventurer por nome e aparência, mas começa **sem classe**. A classe não aparece como escolha durante a criação.
- A primeira missão é aceita com Saelen, Ilyria ou Celene na cidade. Derrotar uma criatura na fronteira e retornar ao NPC libera a escolha entre Guardião, Patrulheiro ou Arcanista.
- A ficha agora apresenta uma árvore passiva ampliada em três trilhas (Combate, Sobrevivência e Essência), com pré-requisitos, pontos por nível e progresso salvo no navegador.
- O domínio de ataque é separado por estilo: corpo a corpo, à distância e arcano. Acertos válidos aumentam a maestria; ao alcançar Adepto, o jogador escolhe uma de duas evoluções funcionais por estilo.
- Criaturas que derrotam o jogador registram uma evolução persistente, até três estágios por tipo. Ganham vida, dano e velocidade de forma limitada, recebem traço identificável e reaparecem com a adaptação.
- A criação, a missão introdutória, as escolhas de classe, a árvore passiva, o domínio por estilo e a evolução dos monstros são persistidos localmente no navegador.
- **Limite visual:** o protagonista e NPCs continuam com renderização Canvas provisória. Os sprites artísticos originais não foram integrados nesta atualização.
- A demo recebeu validação estática de sintaxe JavaScript; não houve teste em navegador real, Godot ou Galaxy A15. O combate da demo continua separado do runtime Godot do projeto principal.


**Build atual: Cidade Inicial 0.21**

A versão web é a plataforma principal de execução e validação do Project Aether. O renderer atual é Canvas 2D; sistemas e recursos devem ser desenvolvidos e testados primeiro neste runtime, sem depender de PC ou do editor Godot.

## Cidade inicial 0.17 — remoção da arena

- A arena e o campo de ruínas deixaram de ser o cenário inicial da demonstração.
- A nova entrada é o **Bastião de Aether**, com praça central, árvore, caminhos de saída e construções identificadas: Forja, Peixaria, Loja de Armas e Equipamentos, Tenda dos Mercenários e Casa da Praça.
- O jogador começa na cidade; construções têm colisão simplificada para evitar atravessá-las.
- Os inimigos iniciais foram reduzidos e deslocados para a fronteira. Não há mais chamada de ondas de arena; a reposição ecológica é mais espaçada e só ocorre em pontos distantes do jogador.
- O protagonista é identificado como **Adventurer**, não Saelen. Saelen, Ilyria e Celene são NPCs não jogáveis. A silhueta Canvas ainda é provisória e não substitui os sprites finais.
- Esta atualização cria cenário e estrutura de exploração em Canvas 2D. Os sprites novos de Adventurer, NPCs, monstros, construções, armas e armaduras ainda exigem extração, validação de transparência, pivôs e animações antes da integração. Não declarar os sprites finais como implementados.
- A publicação do GitHub Pages depende da configuração já existente do repositório (main / root); não foi criado workflow de Actions nem serviço pago.

## Histórico anterior — Field Test 0.10



- Revisada a silhueta do personagem jogável a partir da referência de Saelen mantida no repositório principal (`docs/referencias/saelen/1798218846104.jpg`).
- A leitura visual enfatiza capuz, manto verde-musgo, roupas de viagem, peças de couro, aljava e arco.
- A arte vetorial é um fallback temporário; os novos sprites artísticos de Saelen estão organizados em `assets/sprites/characters/`.
- Nenhum asset pago ou pacote externo foi adicionado nesta atualização.

## Cidade segura — correção

- A cidade contém somente os três NPCs nomeados: Saelen, Ilyria e Celene. A interação aproxima o jogador e apresenta a fala de cada um.
- Não são criados monstros nem animais na praça ou nas ruas. A população hostil permanece na fronteira, com limite de segurança de 300 unidades em torno do centro; a renderização também oculta qualquer inimigo que tente entrar nessa área.
- O antigo sinal de resgate e a companheira não aparecem na cidade.
- Os três modelos visuais dos NPCs nesta build são representações provisórias em Canvas, não os sprites finais enviados. A integração artística está incompleta e não deve ser confundida com os arquivos-fonte existentes.

## Auditoria dos visuais enviados

Os recursos estão armazenados, mas nem todos estão ligados ao renderer:
- No repositório principal, os quatro PNGs-fonte do Adventurer estão em `assets/sprites/characters/adventurer/source/`; ainda não há recortes aprovados para o personagem jogável.
- Neste repositório da demo, os oito atlas de cenário estão em `assets/sprites/world/`; são pranchas compostas e ainda aguardam extração semântica, validação de transparência, pivôs e colisões. Não foram usados como textura de mapa porque recortes automáticos poderiam incluir títulos, fundos ou objetos vizinhos.
- Os pacotes-fonte ZIP de Ilyria e Celene estão em `assets/sprites/characters/ilyria/source/` e `assets/sprites/characters/celene/source/`; ainda não foram extraídos e mapeados.
- O atlas de Saelen e os sprites de monstros/humanoides existem no repositório. Os atlas de monstros e inimigos humanoides são usados na fronteira, não na cidade.
- Os PNGs originais permanecem preservados. Não foi aplicado chroma key nem remoção automática de fundo.

## Sprites artísticos e organização

- `assets/sprites/characters/`: arquivos de Saelen (`saelen_sheet_v2.png`, `saelen_portrait.png`, `saelen_equipment.png`), além dos arquivos anteriores preservados.
- `assets/sprites/monsters/`: criaturas não humanas; o atlas legado mantém uma linha de humanoide bandido apenas por compatibilidade.
- `assets/sprites/enemies/humanoids/`: inimigos humanos separados dos monstros e do personagem jogável.
  - `bandit_mercenary/`: `bandit_mercenary_sheet.png`, `bandit_mercenary_portrait.png`, `bandit_mercenary_equipment.png`.
  - `bandit_archer/`: `bandit_archer_sheet.png`, `bandit_archer_portrait.png`, `bandit_archer_equipment.png`.
  - `bandit_mage/`: `bandit_mage_sheet.png`, `bandit_mage_portrait.png`, `bandit_mage_equipment.png`.
- Cada variante de inimigo humanoide tem sua própria pasta e exatamente três recursos: folha de sprites, retrato e equipamentos.
- Os PNGs originais devem ser mantidos intactos. Preservar transparência real; não aplicar chroma key.
- Para locomoção fluida, preferir 8–12 quadros distintos por ciclo, com sequência contínua, escala e pivô dos pés consistentes. Não duplicar ou interpolar quadros como se fossem novas poses.
- Os três arquétipos já participam do combate com IA e projéteis próprios. Os retratos estão no arquivo visual; as folhas de animação aguardam mapeamento dos quadros reais antes de substituir o atlas legado.

## Mochila e organização de sprites

- A mochila da demo possui 12 espaços e registra moedas, poções e pergaminhos coletados durante a expedição. O inventário é temporário por sessão de teste; persistência entre sessões ainda não está implementada.
- Pastas de arte: `characters/`, `monsters/`, `enemies/humanoids/`, `weapons/`, `armor/`, `equipment/`, `ores/`, `animals/` e `companions/`.
- A pasta `companions/` contém a clériga/freira resgatável; após o resgate, ela acompanha o jogador, cura automaticamente e pode conceder uma bênção temporária.

## Referências de design e licença

As formas de criaturas podem usar descrições de alto nível e categorias do System Reference Document 5.1 como referência textual. Os desenhos e animações da demo devem respeitar as licenças dos respectivos autores; não incorporar arte proprietária sem autorização.

## Controles

- **Desktop:** WASD ou setas para mover; Espaço para atacar; E para resgatar/interagir; Q para ativar a Bênção após o resgate.
- **Celular:** joystick virtual inferior esquerdo; botões de ataque e interação; Bênção no painel da companheira após o resgate.

## Publicação

GitHub Pages: **main** e **/(root)** em **Settings → Pages → Deploy from a branch**.

URL: https://rodriguesgalindo-dotcom.github.io/project-aether-web-demo/

## Limitações e validação

Esta é uma prévia Canvas 2D, não uma exportação Godot nem a versão visual final. A organização das pastas e os arquivos de referência não comprovam, por si só, a integração funcional. A lógica, o equilíbrio e a renderização ainda precisam de validação em navegador real e no Galaxy A15.

## Field Test 0.12 — humanoides e companheira resgatável

- O arquivo visual **PERSONAGENS** reúne os retratos carregados de Saelen, Mercenário/Bandido, Arqueiro Bandido, Mago Bandido e Clériga.
- Os nove arquivos dos três arquétipos humanoides estão no repositório em `assets/sprites/enemies/humanoids/`; a demo passa a distinguir os três papéis em combate:
  - **Mercenário/Bandido:** aproximação e ataque corpo a corpo com aviso de golpe.
  - **Arqueiro Bandido:** procura distância, recua quando pressionado e dispara flechas com telegraph.
  - **Mago Bandido:** mantém maior distância e conjura projéteis arcanos com aviso visual.
- A primeira leva de inimigos agora inclui os três arquétipos; goblins, esqueletos e lobos continuam presentes. Os humanoides ainda usam a linha legada de bandit do atlas de monstros como fallback de campo.
- **Resgate da Clériga:** aproxime-se do sinal nas ruínas e pressione **E** (desktop) ou **INTERAGIR** (celular). Depois do resgate, ela acompanha o jogador e não pode ser atacada.
- **Cura automática:** quando a vida do jogador cai abaixo de 78%, a clériga restaura até 12 pontos, com recarga de 14 segundos.
- **Bênção:** pressione **Q** (desktop) ou o botão no painel da companheira para aumentar o dano em 15% por 8 segundos; recarga de 30 segundos.
- A companheira volta ao estado não resgatado ao reiniciar a expedição; persistência de progresso ainda não foi implementada.

### Mapeamento de animações — pendente de validação

Os PNGs recebidos estão preservados e os retratos já aparecem no arquivo visual. **As folhas de animação não foram conectadas a ciclos de movimento ainda**: a documentação das próprias pastas proíbe presumir grade uniforme/quantidade de colunas sem inspecionar os quadros. O próximo passo é mapear as células reais de cada folha e só então substituir os placeholders de campo. Os arquivos de equipamentos também permanecem como referência visual, sem sistema de equipar esses itens.

## Field Test 0.13 — Saelen jogável e progressão de personagem

- `saelen_sheet_v2.png` agora é carregada no campo como atlas do jogador. O mapeamento inicial separa Idle (4 quadros), Walk (5), Run (6), Attack (6) e Hit (5); o jogador usa Walk ao se mover, Run ao segurar Shift no desktop, Attack ao atacar e Hit ao receber dano. A orientação é espelhada horizontalmente para o lado oposto.
- A prancha de Saelen não oferece oito direções completas; a demo usa a orientação lateral e espelhamento.
- O painel **SAELEN · FICHA** reúne três abas:
  - **Ficha:** nível, vida, XP, arma, domínio e eliminações.
  - **Atlas:** mapa de regiões conhecidas; apenas Ruínas do Crepúsculo está disponível nesta demo.
  - **Árvore de Skills:** seis passivas em três ramos (Combate, Sobrevivência e Essência), com pré-requisitos entre o primeiro e o segundo nó de cada ramo.
- Cada nível concede 1 ponto de skill. As passivas alteram dano, cadência, vida máxima, movimento, efeitos de Aura e mitigação. Mãos Ligeiras exige Lâmina Precisa; Passo do Batedor exige Vigor; Guarda Natural exige Sintonização.
- A árvore e pontos são temporários e reiniciam ao iniciar nova expedição.
- O mapa do Atlas é uma visualização de progressão, não representa novas regiões jogáveis ainda.

**Validação pendente:** JavaScript e estrutura da interface podem ser verificados no repositório; ainda não houve teste de renderização no navegador real nem no Galaxy A15. O mapeamento é inicial e requer ajuste visual de recortes/escala após teste no jogo.


## Field Test 0.16 — revisão de sprites, habilidades e equipamento

### Clériga — correção do ciclo de locomoção
- A folha principal é uma grade de 6 colunas × 8 linhas, células de 126 × 168 px.
- Idle usa 6 quadros da linha 0.
- Walk concatena 6 quadros da linha 2 e 5 da linha 3 (11 quadros).
- Run concatena 5 quadros da linha 4 e 4 da linha 5 (9 quadros).
- O código agora respeita o número de células preenchidas em cada linha. O recorte não pode avançar para a linha seguinte.
- Mapeamento atualizado em `assets/sprites/companions/animation_map.json`.

### Humanoides — correção dos atlas
- Inspecionadas visualmente as folhas de Mercenário, Arqueiro e Mago.
- As três usam células de 126 × 168 px em uma grade de 6 colunas × 8 linhas.
- Linhas de campo: Idle (linha 0, 4 quadros), Walk (linha 1, 5), Run (linha 2, 6), Attack (linha 3, 6).
- A origem do recorte agora usa a largura fixa da célula (126 px), não divide a largura total pela quantidade de quadros preenchidos. Isso evita células maiores que invadiam quadros vizinhos.
- Linhas inferiores continuam reservadas até mapeamento explícito de hit/queda/derrota.
- Mapeamento atualizado em `assets/sprites/enemies/humanoids/animation_map.json`.

### Habilidades — feedback visual
- Lâmina Precisa: arco de corte dourado durante ataque.
- Mãos Ligeiras: rastro curto de movimento durante ataque.
- Vigor: pulso protetor quando a vida está baixa.
- Passo do Batedor: poeira nos passos durante movimento.
- Sintonização: anel de ressonância quando uma Aura está equipada.
- Guarda Natural: selo/escudo durante esquiva ou aparagem.
- A árvore permanece com seis passivas nesta etapa. A expansão da árvore maior fica para uma fase posterior; os efeitos visuais não substituem os modificadores numéricos já ligados ao combate.

### Ficha e equipamento
- A ficha agora mostra a arma equipada e uma lista de armas obtidas.
- Armas encontradas passam a ser guardadas como opções; não substituem automaticamente a arma ativa.
- É possível equipar/trocar a arma diretamente na ficha.
- Reiniciar a expedição volta ao Graveto e limpa as armas obtidas.
- Armaduras e acessórios ainda não possuem sistema funcional; são explicitamente identificados como desenvolvimento futuro.

### Auditoria dos inimigos e registros
- Corrigida a geração ecológica de novos animais/inimigos: goblins e lobos adicionais permanecem na facção de criaturas, sem serem classificados aleatoriamente como humanoides.
- Mantidos os papéis de combate: mercenário corpo a corpo, arqueiro de distância e mago conjurador.
- O repositório não possui Issues abertas no momento da consulta.
- GitHub Pages: as execuções 94 e 88 constavam como sucesso; as execuções 95 e 87 foram canceladas por novas publicações subsequentes; a execução 96 estava pendente durante a auditoria. Isso é histórico de deploy, não log de erros JavaScript do jogo.
- Não há telemetria/console de runtime enviada pela demo. Erros em navegador ou dispositivo precisam ser reproduzidos com console ou relato de teste.

### Validação e limitações
- JavaScript validado por compilação sintática com `new Function`; IDs HTML sem duplicação.
- Atlas dos humanoides e clériga inspecionados visualmente e mapeamentos documentados.
- Ainda não foi executado teste interativo real em navegador nem no Samsung Galaxy A15.
- Saelen continua usando o fallback vetorial até a chegada das novas sprites do jogador. Ao recebê-las, mapear a folha real sem reutilizar coordenadas das folhas de NPCs.


## Padrão global de limpeza dos sprites

O procedimento obrigatório para todas as folhas já carregadas e futuras está em [SPRITE_EXTRACTION_STANDARD.md](docs/art/SPRITE_EXTRACTION_STANDARD.md). Textos, títulos, números, setas, grades, molduras e fundos de apresentação são apenas guias e não podem aparecer nos recursos finais. Os originais devem permanecer intactos em `source/`; nenhum recorte ou ciclo deve ser considerado aprovado antes da conferência de transparência real, limites de quadros, pivôs e animação.

**Estado desta etapa:** o padrão está documentado. A limpeza física e a integração das folhas antigas ainda dependem de extração e validação individual. Não houve substituição dos sprites atualmente usados pela demo.
