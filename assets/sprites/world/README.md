# Mundo e ecossistema — atlas e fontes

Os oito atlas-fonte estão organizados por categoria. Os PNGs originais permanecem preservados, sem chroma key, remoção de fundo ou redimensionamento.

## Categorias

- `terrain/` — terrenos, superfícies e transições.
- `vegetation/` — árvores, arbustos e flora.
- `structures/` — casas, ruínas, pontes e fortificações.
- `props/` — objetos, acessórios, armadilhas e detritos.
- `water/` — rios, lagos, quedas d'água e margens.
- `environment/` — névoa, clima, iluminação, biomas e cenários.
- `tilesets/` — preparação futura de tilesets.

## Arquivos-fonte ZIP

Os pacotes originais foram movidos para `source_archives/`:
- `sprites_cenario.zip`
- `sprites_traps_debris_scenery.zip`

## Estado da preparação

1. Organização dos oito atlas por categoria: concluída.
2. Verificação estrutural PNG/RGBA e dimensões: concluída anteriormente.
3. Recortes candidatos por componentes do canal alfa: gerados em pacote de revisão fora do repositório; ainda não são sprites aprovados.
4. Revisão semântica e união de partes de objetos compostos: pendente.
5. Medição de pivôs, colisões, escala e tilesets: pendente.
6. Integração e renderização no mapa: pendente.

As pranchas são compostas e irregulares; não assumir grade uniforme. Medir limites individualmente. Preservar sombras e brilhos. Separar overlays ambientais dos elementos sólidos. Não integrar recortes automáticos sem revisão.
