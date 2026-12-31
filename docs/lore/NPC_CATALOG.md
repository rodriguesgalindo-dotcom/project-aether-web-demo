# Project Aether — Cadastro consolidado de NPCs

Este documento reúne os 13 NPCs conhecidos. Nomes completos e funções explicitamente definidos são tratados como identificadores narrativos; características não fornecidas permanecem **a definir**. Pastas e arquivos técnicos podem usar somente o primeiro nome sem alterar o nome completo do personagem.

## Cânone visual dos NPCs

As 13 skins definidas em `assets/sprites/skins/humanoids/npcs/` são as referências visuais canônicas e obrigatórias dos NPCs. Toda representação jogável, animação, retrato derivado ou equipamento separado deve preservar a identidade visual dessas fontes. Sprites antigas com aparência diferente não são variantes canônicas e devem permanecer exclusivamente em uma galeria histórica, sem uso no jogo ou no pipeline ativo.

## Padrão comum de skin

- PNG RGBA8, transparência real, grade 4×2 de oito vistas estáticas em pose neutra.
- Sem animação, efeitos, textos, molduras ou fundo incorporados.
- Âncora Bottom-Center nos pés; escala de altura somente no contêiner visual do HumanoidRig.
- Preservar referências e originais; não presumir que atlas antigos obedecem à grade 4×2.
- Caminho canônico: `assets/sprites/skins/`.

## 01 — Faelen Aegisvale

- **Raça:** a definir.
- **Gênero visual:** masculino.
- **Altura:** 1,93 m.
- **Classe/função:** Guardião; caminho híbrido Guerreiro + Clérigo.
- **Progressão:** Guardião; Paladino é evolução avançada proposta para outra região.
- **Identidade:** proteção, defesa e combate sagrado.
- **Equipamento/paleta:** definidos em referência do usuário; consultar a referência original antes de produzir a skin.
- **Local narrativo:** Bastião de Aether.
- **PNG:** `faelen_skin_humanoidrig.png`.

## 02 — Rurik Vhal

- **Raça:** a definir.
- **Gênero visual:** masculino.
- **Altura:** 1,90 m.
- **Classe:** Berserker.
- **Progressão proposta:** Guerreiro → Combatente → Berserker.
- **Paleta:** marrom, vermelho e ferro.
- **Equipamento:** machado de duas mãos.
- **Identidade:** força, fúria e combate físico agressivo.
- **PNG:** `rurik_vhal_skin_humanoidrig.png`.

## 03 — Saelen Veyrath

- **Raça:** a definir.
- **Gênero visual:** masculino.
- **Altura:** aproximadamente 1,80 m.
- **Classe:** Patrulheiro.
- **Progressão proposta:** Patrulheiro → Batedor; Caçador e Sentinela como especializações.
- **Aparência canônica:** cabelos brancos; capa verde e equipamento de explorador.
- **Identidade:** exploração, rastreamento, mobilidade e combate à distância.
- **Local narrativo:** Bastião de Aether.
- **Regra crítica:** versões antigas de cabelos escuros estão excluídas do pipeline. Não mapear, validar nem integrar.
- **PNG:** `saelen_skin_humanoidrig.png`.

## 04 — Dame Ysoria Kest

- **Raça:** a definir.
- **Gênero visual:** feminino.
- **Altura:** 1,78 m.
- **Classe:** Cavaleira de Guerra.
- **Progressão proposta:** Guerreiro → Combatente → Cavaleira de Guerra.
- **Paleta:** azul, prata e aço.
- **Equipamento:** espada e escudo.
- **Identidade:** disciplina, técnica, defesa e combate armado.
- **PNG:** `ysoria_kest_skin_humanoidrig.png`.

## 05 — Othmar Vale

- **Raça:** a definir.
- **Gênero visual:** masculino.
- **Altura:** 1,75 m.
- **Classe:** Hierofante.
- **Progressão proposta:** Clérigo → Sacerdote → Hierofante.
- **Paleta:** marfim, branco e dourado.
- **Equipamento:** cajado e livro.
- **Identidade:** poder divino, bênçãos e proteção.
- **Nome oficial:** Othmar Vale; nunca usar “Irmão Othmar Vale” como nome atual.
- **PNG:** `othmar_vale_skin_humanoidrig.png`.

## 06 — Taren Voss

- **Raça:** a definir.
- **Gênero visual:** feminino.
- **Altura:** 1,75 m.
- **Classe:** Sentinela.
- **Progressão proposta:** Patrulheiro → Batedor → Sentinela.
- **Paleta:** cinza e verde-escuro.
- **Equipamento:** lança ou besta.
- **Identidade:** vigilância, defesa territorial e combate à distância.
- **PNG:** `taren_voss_skin_humanoidrig.png`.

## 07 — Ilyria Aethervale

- **Raça:** a definir.
- **Gênero visual:** feminino.
- **Altura:** aproximadamente 1,74 m.
- **Classe:** Guerreira; instrutora da classe inicial Guerreiro.
- **Progressão proposta:** Guerreiro → Combatente → especialização.
- **Aparência/equipamento:** armadura pesada e escudo.
- **Função narrativa:** orientar a missão de Guerreiro no Bastião.
- **PNG:** `ilyria_skin_humanoidrig.png`.

## 08 — Maelis Dorn

- **Raça:** a definir.
- **Gênero visual:** feminino.
- **Altura:** aproximadamente 1,72 m.
- **Classe:** Exorcista.
- **Progressão proposta:** Clérigo → Sacerdote → Exorcista.
- **Paleta:** preto, prata e marfim.
- **Equipamento:** cajado ritualístico.
- **Identidade:** purificação, combate à corrupção e enfrentamento de entidades hostis.
- **PNG:** `maelis_dorn_skin_humanoidrig.png`.

## 09 — Nym Ardel

- **Raça:** a definir.
- **Gênero visual:** feminino.
- **Altura:** 1,68 m.
- **Classe:** Caçadora.
- **Progressão proposta:** Patrulheiro → Batedor → Caçador.
- **Paleta:** verde-musgo e marrom.
- **Equipamento:** arco longo.
- **Identidade:** caça, rastreamento e sobrevivência.
- **PNG:** `nym_ardel_skin_humanoidrig.png`.

## 10 — Celene Lumenvyr

- **Raça:** a definir.
- **Gênero visual:** feminino.
- **Altura:** aproximadamente 1,68 m.
- **Classe:** Clériga; freira e instrutora da classe inicial Clérigo.
- **Progressão proposta:** Clérigo → Sacerdote → especialização.
- **Aparência:** roupas clericais e manto.
- **Identidade:** cura, suporte, proteção e orientação espiritual.
- **Regra:** Celene é clériga, nunca arcanista.
- **PNG:** `celene_skin_humanoidrig.png`.

## 11 — Camile Pyraeth

- **Raça:** a definir.
- **Gênero visual:** feminino.
- **Altura:** 1,56 m.
- **Título/função:** Maga; mentora inicial do caminho mágico.
- **Progressão do jogador:** Arcanista → Mago → Arquimago ou Elementalista.
- **Afinidade:** fogo.
- **Identidade:** conhecimento mágico e orientação inicial para a classe Arcanista.
- **Restrição:** Camile é Maga, não Arquimaga.
- **PNG:** `camile_skin_humanoidrig.png`.

## 12 — Eryndor Veylith

- **Raça:** Elfo.
- **Gênero:** masculino.
- **Altura:** 1,80 m.
- **Classe/função:** Arquimago; mentor da especialização.
- **Progressão:** Arcanista → Mago → Arquimago.
- **Especialidade:** energia arcana, feitiços complexos, encantamentos, Éter e domínio/combinação de Auras.
- **Personalidade proposta:** estudioso, disciplinado e metódico.
- **Local narrativo:** região avançada.
- **PNG:** `eryndor_veylith_skin.png`.

## 13 — Maerith Thalvyr

- **Raça:** Tiefling.
- **Gênero:** feminino.
- **Altura:** 1,50 m.
- **Classe/função:** Elementalista; mentora da especialização.
- **Progressão:** Arcanista → Mago → Elementalista.
- **Especialidade:** fogo, gelo, raio, afinidades e combinações elementais.
- **Personalidade proposta:** determinada, intuitiva e experimental.
- **Identidade visual canônica:** tiefling com chifres e sem cauda. A ausência de cauda é intencional; não criar nem solicitar cauda.
- **Local narrativo:** região avançada.
- **PNG:** `maerith_thalvyr_skin.png`.

## Progressões de classe — nomes intermediários ainda sujeitos a aprovação

- Guerreiro → Combatente → Berserker / Cavaleira de Guerra.
- Clérigo → Sacerdote → Hierofante / Exorcista.
- Patrulheiro → Batedor → Caçador / Sentinela.
- Arcanista → Mago → Arquimago / Elementalista.
- Caminho híbrido: Guerreiro + Clérigo → Guardião → Paladino (evolução avançada proposta).

## Campos ainda não definidos

Raça dos NPCs antigos, alturas quando indicadas como aproximadas, detalhes visuais completos quando dependentes de referências, atributos, idades, datas de nascimento, armas secundárias e requisitos de progressão não devem ser inventados. A presença de cada NPC no Bastião pode ser temporária ou permanente conforme a narrativa.
