# NPCs instrutores — evoluções avançadas

**Estado:** diretórios preparados para receber arte. Nenhum sprite novo foi criado ou incluído neste commit.

Esta pasta reúne exclusivamente os seis novos instrutores propostos para as ramificações de Guerreiro, Patrulheiro e Clérigo. Os diretórios existentes de Saelen, Ilyria, Celene, Faelen e Camile permanecem separados e não devem ser reutilizados como substitutos.

## Personagens

| Diretório | NPC | Especialização |
|---|---|---|
| `rurik_vhal/` | Rurik Vhal | Berserker |
| `dame_ysoria_kest/` | Dame Ysoria Kest | Cavaleira de Guerra |
| `nym_ardel/` | Nym Ardel | Caçadora |
| `taren_voss/` | Taren Voss | Sentinela |
| `brother_othmar_vale/` | Irmão Othmar Vale | Hierofante |
| `maelis_dorn/` | Maelis Dorn | Exorcista |

Cada subpasta contém um briefing individual com aparência, paleta, equipamentos e animações desejadas.

## Entrega esperada por NPC

- Arte-fonte original e folhas de sprites exportadas em PNG RGBA com transparência real.
- Retratos e expressões separados quando possível.
- Idle, caminhada, corrida, interação e animação temática.
- Movimento em oito direções quando produzido pela plataforma.
- Quadros sem sobreposição, pivô dos pés consistente e proporções preservadas.
- Manifesto próprio documentando dimensões, limites dos quadros, ordem, FPS, direções e nomes das animações.
- README atualizado com arquivos efetivamente recebidos e validações realizadas.

## Convenções

- Preservar os arquivos originais recebidos; não sobrescrever fontes.
- Preferir nomes em `snake_case`, com prefixo do NPC.
- Separar `source/`, `portraits/` e `animations/` quando houver arquivos para essas categorias.
- Não presumir grade uniforme, quantidade de quadros, FPS ou transparência sem inspecionar os PNGs.
- Não aplicar chroma key grosseiro.
- Não declarar assets integrados ao jogo até validar recorte, alfa, pivôs, atlas e renderização.

Os seis NPCs e suas especializações ainda são conteúdo proposto. Esta organização de arquivos não implementa quests, classes ou spawns no runtime.
