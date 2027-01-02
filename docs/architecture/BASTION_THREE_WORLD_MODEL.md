# Bastião — modelo espacial Three.js

Este módulo é a primeira camada de dados da migração do mundo de campanha: transforma a planta JSON aprovada em coordenadas Three.js (X/Z), preservando a unidade em metros e expondo perímetro, portão, torres, instalações e residentes.

## O que já está coberto

- Portão sudoeste de 12 m e os cinco segmentos de paliçada.
- Quatro torres nas posições canônicas.
- Praça central, 19 instalações e 11 residentes.
- Anchors de interação e chave de profundidade para ordenação isométrica.
- Validação de coordenadas, limites e identificadores duplicados.

## O que esta camada não faz

Não cria geometria, não desenha sprites e não substitui o renderer Canvas 2D. Isso é intencional: os atlas de mundo ainda não têm recortes RGBA individuais aprovados. O modelo espacial pode ser usado pelo renderer Three.js assim que os módulos visuais reais passarem pela revisão de bounds, alpha, pivô e footprint.

## Próximo portão

Aprovar recortes individuais dos atlas de terreno, estruturas, vegetação e props; montar os módulos visuais em Three.js; depois ligar navegação, colisões, protagonista e NPCs ao mesmo scene graph. A remoção do Canvas só será declarada depois de a campanha iniciar e funcionar sem qualquer desenho 2D legado.
