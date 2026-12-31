# Skins dos NPCs humanoides

## Cânone visual obrigatório

Os PNGs de skin definidos nesta pasta são a referência visual canônica de todos os NPCs. A identidade, silhueta, vestimenta, paleta e características visuais devem partir destas skins; qualquer variação futura precisa ser explicitamente aprovada e derivada do cânone. Sprites antigas divergentes não são alternativas válidas para o jogo, para manifestos, para validação ou para integração. Devem permanecer exclusivamente na galeria histórica de imagens, preservadas como registro visual.

Cada NPC mantém uma pasta identificada por ID estável, com skin canônica, metadados e eventuais derivados aprovados. Nomes completos ficam nos metadados/narrativa; o ID técnico pode usar o primeiro nome.

Arquivos previstos para o elenco atual:
- faelen_aegisvale/faelen_skin_humanoidrig.png
- rurik_vhal/rurik_vhal_skin_humanoidrig.png
- saelen_veyrath/saelen_skin_humanoidrig.png
- dame_ysoria_kest/ysoria_kest_skin_humanoidrig.png
- othmar_vale/othmar_vale_skin_humanoidrig.png
- taren_voss/taren_voss_skin_humanoidrig.png
- ilyria_aethervale/ilyria_skin_humanoidrig.png
- maelis_dorn/maelis_dorn_skin_humanoidrig.png
- nym_ardel/nym_ardel_skin_humanoidrig.png
- celene_lumenvyr/celene_skin_humanoidrig.png
- camile_pyraeth/camile_skin_humanoidrig.png
- eryndor_veylith/eryndor_veylith_skin.png
- maerith_thalvyr/maerith_thalvyr_skin.png

Os 13 PNGs canônicos já estão presentes no repositório. A auditoria integral de pixels e a revisão visual dos contact sheets 4×2 estão registradas em `docs/art/NPC_SKIN_AUDIT_2026-12-30.md`: RGBA e transparência real confirmados em 13/13; oito vistas legíveis identificadas em 13/13. Pivôs Bottom-Center e integração no HumanoidRig continuam pendentes. A skin de Maerith possui chifres e não possui cauda, conforme o cânone; não há pendência relacionada a cauda. Os nomes de arquivos reais podem diferir dos nomes originalmente previstos acima; não renomear os originais sem atualizar manifestos e referências. Toda sprite antiga divergente deve ser mantida apenas em `assets/sprites/archive/historical-gallery/`, sem referências no runtime.


## Etapa de ajuste: corpo-base e armas separadas

Durante ajustes de silhueta, células, bounds e pivôs, a preferência é usar skins-base sem armas equipadas. Cajados, espadas, escudos, arcos e demais armas devem ser tratados como adereços independentes, com pivôs e camadas de profundidade próprios, e integrados à versão animada final. Atenção especial: Eryndor Veylith (cajado e oclusão) e Ilyria Aethervale (espada e escudo próximos aos limites de algumas células). Não apagar nem sobrescrever os PNGs originais; se ainda não houver variante desarmada, manter a prancha original preservada e marcar a integração como pendente, sem forçar seu uso como skin-base final.