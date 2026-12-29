# Project Aether — Registro de demos e gerações do motor

Este registro preserva a história das demonstrações do Project Aether. Uma nova geração de motor inicia uma série própria de demos; isso não apaga, substitui, renumera nem reescreve as séries anteriores.

## Série anterior — runtime legado

As builds e demos anteriores permanecem no histórico do repositório, nos commits e nas versões publicadas. Incluem experimentos e resultados que não atingiram a direção visual ou técnica pretendida. São registros históricos, não a base visual aprovada para a nova geração.

- Última linha de build registrada antes da nova geração: Build 0.48.
- Motor/renderizador legado: runtime web anterior, incluindo Canvas 2D.
- Estado: preservado como histórico; não é promovido a demo Three.js.

## Nova série — Three.js

### Demo Three.js 01 — primeira demonstração do novo motor

**Estado: planejada / ainda não publicada.**

Esta será oficialmente a primeira demo da série Three.js do Project Aether. Sua numeração começa em Three.js Demo 01, independente da numeração das builds antigas. A primeira demo só deve ser marcada como publicada depois que existir uma cena jogável real no novo motor e a versão correspondente estiver registrada no repositório.

Critérios mínimos para registrar a Demo 01 como publicada:

1. Cena renderizada com Three.js/WebGL 2, sem Canvas 2D como fallback visual.
2. Apresentação isométrica 2.5D com profundidade e oclusão coerentes.
3. Integração de sprites artísticos reais, preservando proporções, transparência, enquadramento e pivôs; não substituir por placeholders ou formas procedurais.
4. Primeira cidade e personagens implementados conforme as regras narrativas e de exclusividade de zona.
5. Assets e recortes verificados, com animações/direções mapeadas sem exibir cabeçalhos ou fundos de prancha.
6. Verificação automatizada do repositório e instruções para teste real no Chrome do Samsung Galaxy A15. O teste no aparelho só pode ser marcado como concluído quando houver confirmação efetiva.

## Convenção de versionamento

- Builds antigas mantêm seus números e registros históricos.
- A série Three.js começa em Three.js Demo 01, seguida por Three.js Demo 02, etc.
- Não converter retrospectivamente uma build antiga em demo Three.js.
- Não chamar uma implementação parcial, módulo isolado ou página de teste sem os critérios acima de demo publicada.
- Cada lançamento novo deve registrar data, commit, escopo implementado, limitações conhecidas, resultado de validação e estado do teste em dispositivo.