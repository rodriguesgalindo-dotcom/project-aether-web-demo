# Visuais das quatro classes primárias

Pasta exclusiva para organizar os recursos visuais das quatro classes primárias disponíveis ao Adventurer. As classes representam especializações do mesmo personagem jogável; não são novos personagens nem skins cosméticas.

## Classes primárias

1. **Guerreiro** — identidade visual marcial, combate próximo e uso de armas/armaduras.
2. **Patrulheiro** — identidade visual de explorador, mobilidade, sobrevivência e combate à distância.
3. **Clérigo** — identidade visual de fé, proteção, cura e poderes sagrados.
4. **Arcanista** — identidade visual de magia arcana, conjuração e manipulação de essência.

## Organização

Cada classe terá uma área própria para manter seus recursos identificados e evitar misturar visuais:

```text
primary-classes/
├── warrior/
├── ranger/
├── cleric/
├── arcanist/
└── README.md
```

As subpastas serão criadas conforme a entrada e o inventário dos respectivos arquivos. Não adicionar sprites fictícios nem declarar recursos como integrados antes da inspeção.

## Regras de compatibilidade

- As quatro classes pertencem ao Adventurer masculino e feminino.
- Preservar os sprites-base, proporções, dimensões relativas, transparência RGBA, enquadramento, pivôs, alinhamento dos pés, direções e continuidade das animações.
- A identidade de classe pode acrescentar equipamentos, vestimentas, acessórios, armas e efeitos visuais compatíveis, sem deformar ou substituir indevidamente o personagem-base.
- Distinguir recursos visuais de classe de skins puramente cosméticas. Skins permanecem na pasta `../visuals-and-skins/`.
- Folhas gerais de movimento e combate permanecem em `../movement-combat/`; não duplicar nem reclassificar esses originais como sprites exclusivos de classe.
- Não duplicar armas ou efeitos que já estejam incorporados aos quadros.
- Manter originais intactos; validar alpha, quadros, direções, pivôs, escala e sobreposições antes de preparar manifestos ou integrar ao runtime.
- Classes avançadas/evoluções devem permanecer separadas das quatro classes primárias e só receber pastas próprias quando forem aprovadas e seus recursos estiverem disponíveis.

## Estado

Estrutura de organização documentada. Nenhum sprite de classe foi adicionado, processado ou integrado nesta etapa.
