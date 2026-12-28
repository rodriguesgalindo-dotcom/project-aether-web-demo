# Ecossistema da fronteira e montarias

## Regras de ecologia
- A faixa natural entre a muralha e as pontes é segura para o jogador, mas não é um ecossistema artificialmente congelado: predadores naturais continuam caçando presas.
- Raposas caçam coelhos e ratos; corujas caçam ratos e coelhos.
- Lobos hostis nas regiões além das pontes podem perseguir cervos. Predadores não atacam pets nem animais adotados.
- A caça é comportamento ecológico, não uma autorização para o jogador ferir fauna protegida. Pets e animais adotáveis permanecem invulneráveis.
- A população de presas se recompõe gradualmente, sem ondas de arena.

## Montarias
- O estábulo fica dentro da área pacífica da cidade/cinturão seguro.
- Cavalos podem ser adquiridos com moeda do personagem; preço inicial de protótipo: 120 moedas.
- A aquisição deve persistir entre sessões, ser refletida no inventário/registro de montarias e nunca gerar montaria duplicada.
- A aquisição/registro não deve ser considerada integração visual completa: a montaria precisa usar a folha artística original do cavalo, com animação, pivô e escala corretos, antes de ser marcada como montaria montável final.

## Estado honesto da implementação (v0.28)
- A lógica inicial de caça entre raposas/corujas e presas foi adicionada ao protótipo; lobos fora da zona segura podem provocar fuga de presas.
- Foi adicionado um ponto de interação de estábulo com compra de registro de cavalo por 120 moedas.
- Persistência do saldo e do registro, representação montada, recortes/animações artísticas e testes de comportamento ainda precisam de validação antes de marcar o sistema como concluído.
- As folhas animais originais existem no ZIP fornecido pelo usuário, mas possuem fundo/textos de apresentação e ainda precisam de recorte/remoção de fundo cuidadosamente validada; não foram declaradas como sprites transparentes prontos.
- O leilão público, estoques das lojas e circulação persistente de moeda continuam pendentes.
