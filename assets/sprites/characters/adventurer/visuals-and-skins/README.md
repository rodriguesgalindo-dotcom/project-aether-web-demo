# Visuais e skins — Adventurer

Pasta exclusiva para recursos cosméticos e camadas visuais aplicáveis aos dois Adventurers jogáveis (masculino e feminino).

## Objetivo

Organizar aparências alternativas sem substituir a identidade visual-base, os ciclos de movimento ou as animações funcionais do personagem. Uma skin altera a apresentação do Adventurer; não cria outro personagem jogável nem troca seu conjunto de movimentos.

## Regras de integração

- Manter os sprites-base e suas animações como referência canônica.
- Aplicar roupas, armaduras visuais, acessórios, cabelos, detalhes e variações cosméticas como camadas ou conjuntos compatíveis com o personagem-base.
- Preservar proporções, escala, transparência RGBA, enquadramento, pivôs, alinhamento dos pés e orientação direcional.
- Uma skin deve acompanhar os quadros e direções do Adventurer sem alterar sua movimentação, colisão, atributos, hitboxes ou progressão.
- Não deformar, redesenhar automaticamente, espelhar de modo que quebre assimetrias, nem misturar ciclos incompatíveis.
- Não duplicar armas, partículas ou efeitos já incorporados aos quadros-base.
- Manter arquivos originais intactos em `source/`; colocar derivados validados em `processed/` e documentação/manifestos em `metadata/`.
- Não ligar novos recursos ao runtime antes de conferir cobertura de direções, continuidade de animação, pivôs, alpha e sobreposição em movimento.

## Separação obrigatória

- `../source/`: folhas originais do Adventurer e material-base já preservado.
- `../movement-combat/`: folhas de locomoção e combate. Esses recursos pertencem aos dois Adventurers, mas **não são skins** e não devem ser arquivados aqui.
- Esta pasta: somente aparências cosméticas, peças visuais e skins.

## Estrutura sugerida

```text
visuals-and-skins/
├── source/       # originais cosméticos, sem alterações
├── processed/    # camadas/skins preparadas e validadas
├── metadata/     # manifestos, pivôs, compatibilidade e notas
└── README.md
```

A estrutura interna pode ser criada conforme os arquivos forem recebidos e inventariados. Não criar arquivos de arte fictícios nem presumir que uma skin já está implementada.

## Estado

Pasta de entrada e padrão de organização criados. Nenhuma skin foi adicionada, processada ou integrada nesta etapa.
