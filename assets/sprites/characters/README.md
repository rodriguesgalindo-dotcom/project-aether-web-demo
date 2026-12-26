# Personagens e NPCs

Esta pasta contém os sprites ativos do jogador e os pacotes-fonte dos NPCs do Bastião de Aether.

## Estrutura dos NPCs

- `saelen/` — Patrulheiro das Sombras; pacote-fonte em `saelen/source/`.
- `ilyria/` — Guerreira da Vanguarda; pacote-fonte em `ilyria/source/`.
- `celene/` — Clériga do Éter; pacote-fonte em `celene/source/`.

Os arquivos PNG de Saelen que já estavam na raiz foram mantidos nos caminhos originais para não quebrar referências existentes da demo. O ZIP de Saelen foi arquivado separadamente em `saelen/source/`.

## Pacotes-fonte recebidos

Os ZIPs são originais de trabalho, não são carregados diretamente pelo jogo. Antes de ativar qualquer sprite, inspecionar os arquivos internos, confirmar transparência RGBA, dimensões, pivôs e sequências reais de animação. Não aplicar chroma key nem substituir arte existente sem validação.

## Requisitos para integração

Para cada NPC, identificar e mapear separadamente:
- folha de animação (idle, walk, run, ataques, hit e demais ações disponíveis);
- retrato;
- equipamento/armas, se fornecidos;
- grade, limites dos quadros, pivô e direções;
- licença e créditos do autor, quando aplicável.

Não presumir que as pranchas sejam grades uniformes. A integração só deve ocorrer depois da revisão dos quadros e de testes de renderização.
