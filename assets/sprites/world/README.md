# Mundo e ecossistema — preparação de atlas

Os seis atlas-fonte foram auditados: todos medem **756 × 1344 px**, são PNG **RGBA de 8 bits** (canal alfa presente) e permanecem preservados em seus caminhos de categoria.

## Estado da preparação

1. Organização dos atlas por categoria: concluída.
2. Verificação estrutural PNG/RGBA e dimensões: concluída.
3. Mapeamento individual das regiões e limites em pixels: pendente.
4. Extração dos sprites e tiles individuais: pendente.
5. Validação de recortes, transparência, pivôs, escala, colisões e autotiles: pendente.
6. Integração e renderização no mapa: bloqueada até concluir as etapas anteriores.

Os atlas são pranchas compostas, com elementos irregulares e títulos de seção; **não** são uma grade uniforme. Portanto, não se deve assumir células 6×N ou recortar por grade. Os limites de cada elemento precisam ser medidos individualmente para não cortar folhas, sombras, pontes, água ou outros detalhes.

## Arquivos de preparação

- `atlas_manifest.json` — dimensões, formato, categorias e lista de regiões a medir.
- `../../tools/asset_pipeline/extract_world_atlases.py` — extrator determinístico que preserva RGBA e valida limites. Ele se recusa a executar enquanto não houver regiões medidas.

## Regras de preservação

- Não remover fundo, não aplicar chroma key e não alterar as imagens originais.
- Não redimensionar nem recomprimir os atlas-fonte.
- Preservar sombras e brilhos que façam parte do sprite.
- Separar overlays ambientais (névoa, chuva, luz, sombra) dos elementos de cenário.
- Não renderizar ou substituir o mapa até todos os recortes e validações estarem prontos.
