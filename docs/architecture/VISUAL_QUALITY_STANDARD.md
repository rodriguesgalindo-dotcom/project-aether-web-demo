# Padrão visual de produção — Project Aether

**Vigência:** 2026-12-30  
**Status:** diretriz ativa para novas cenas e migrações.

## Direção artística obrigatória

Low-poly é permitido somente em arquivos históricos, capturas antigas, protótipos arquivados e documentação de comparação. Não é a estética de produção do Project Aether e não deve ser introduzido em novas cenas, personagens, terrenos, vegetação, edifícios, criaturas ou objetos.

A direção de produção é um mundo 3D 2.5D isométrico com leitura clara, mas visualmente rico: materiais com resposta física coerente, silhuetas orgânicas, variação de forma, texturas e microdetalhes, iluminação quente/fria, sombras integradas, profundidade atmosférica e movimento ambiental sutil.

## Requisitos para assets e cena

- Priorizar arte final RGBA aprovada e assets reais do repositório. Preservar arquivos originais.
- Não substituir arte final por sprites procedurais, primitivas geométricas simples, cones, cubos ou blockouts.
- Geometria procedural pode complementar a cena (terreno, folhagem secundária, partículas e efeitos), mas não pode servir como substituto de personagens, arquitetura ou props artísticos finais.
- Materiais devem usar iluminação do mundo, mapas de cor no espaço correto, roughness/normal quando disponíveis e transparência sem halos.
- Terrenos precisam de variação de relevo, material e vegetação; evitar planos/círculos lisos monocromáticos.
- Árvores e plantas precisam de silhuetas em camadas orgânicas e variação entre instâncias; não usar cones empilhados como aparência final.
- Rochas, troncos e construções precisam de silhuetas e superfícies irregulares coerentes com seus materiais.
- NPCs e protagonista devem compartilhar o HumanoidRig e sua âncora nos pés. A luz do cenário deve integrar visualmente os billboards sem destruir as cores ou a legibilidade da arte 2D.
- Fogo, magia, água, clima, partículas e vegetação devem ter movimento não repetitivo, com custo medido e limites de segurança.

## Iluminação e atmosfera

- Construir contraste de temperatura de cor e hierarquia de luzes, com luz ambiente, luz direcional e fontes locais justificadas.
- Usar sombras dinâmicas onde contribuam para leitura e integração; controlar resolução, distância e quantidade de fontes por medição, não por suposição.
- Neblina, tone mapping e exposição devem preservar detalhe em altas luzes e sombras.
- Evitar emissivos excessivos, halos, pretos esmagados e fogo branco chapado.
- Efeitos de pós-processamento devem ser sutis e opcionais quando o custo não justificar o ganho.

## Galaxy A15 como plataforma de referência

O Galaxy A15 é a plataforma física de referência e não deve ser tratado antecipadamente como dispositivo de baixa capacidade. A meta é a melhor qualidade visual estável que o navegador Android/WebGL sustentar.

Não reduzir qualidade preventivamente. Medir no dispositivo real:
- FPS médio e estabilidade de frame time (P50/P95);
- resolução efetiva e custo de fill-rate;
- tempo de renderização e custo de sombras/partículas;
- memória GPU, perda de contexto WebGL e estabilidade em sessões prolongadas;
- temperatura e throttling após sessões contínuas.

Usar níveis de qualidade adaptativos apenas como resposta a medições. O perfil de qualidade alto é a referência inicial; fallback não deve ser a aparência padrão.

Desempenho de jogos nativos é uma indicação de capacidade do aparelho, mas não substitui testes no Chrome Android, pois navegador, driver e WebGL têm custos próprios.

## Estado atual do Bastião

A página da fogueira é uma cena de apresentação Three.js, não o runtime completo do mundo jogável. Sua composição aprovada deve ser preservada: fogueira central, troncos, pedras, clareira e pinheiros ao redor.

A implementação atual ainda contém geometria procedural simples para parte do cenário. Os ajustes recentes aumentam qualidade de tesselação, sombras e resolução de renderização, mas **não equivalem à substituição da arte low-poly por assets finais**. Essa substituição depende da auditoria e integração dos assets artísticos do Bastião. Não declarar a cena finalizada antes dessa revisão e de um teste no Galaxy A15.

## Portões de validação

1. Auditar assets existentes e identificar quais já atendem à direção artística; não pedir reenvio de arquivos que já estão no repositório.
2. Corrigir alpha, recortes, pivôs e materiais sem alterar os originais.
3. Substituir cada elemento visual provisório por asset aprovado, mantendo posições e composição do Bastião.
4. Validar iluminação e sombras em conjunto com os sprites humanoides.
5. Executar CI para sintaxe, integridade e regressões.
6. Testar no Galaxy A15 em Chrome Android, registrando métricas reais antes de aprovar o perfil de qualidade.
7. Só depois considerar a cena pronta para reutilização no runtime principal.

## Compatibilidade com as regras existentes

- Não remover Canvas 2D do runtime principal antes da validação completa da migração Three.js.
- Não usar Canvas 2D para gerar texturas finais do mundo.
- Não introduzir serviços pagos, assets pagos ou dependências de infraestrutura paga.
- Não mostrar NPC cuja skin/animação/pivô ainda não tenha sido validado.
- Não confundir aprovação de CI com aprovação visual ou teste físico no aparelho.
