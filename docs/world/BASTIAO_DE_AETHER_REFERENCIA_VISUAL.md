# Bastião de Aether — referência visual

> **Substituída pela arquitetura cúbica escalonada v2.** A especificação vigente está em [BASTIAO_ARQUITETURA_CUBICA_V2.md](./BASTIAO_ARQUITETURA_CUBICA_V2.md) e na planta executável [bastion_of_aether.json](../../assets/sprites/world/maps/bastion_of_aether.json).

A referência anterior do acampamento de sobreviventes continua arquivada como material histórico de atmosfera e como fonte de assets compatíveis, mas não define mais a planta, a silhueta, a escala ou a distribuição funcional do Bastião.

A direção atual é um hub cúbico escalonado em quatro camadas concêntricas, com praça central de lajes e campfire médio, anel interno de tijolo para economia/serviços, anel intermediário de pedra e madeira para suporte, e periferia de terra batida/paliçada com a entrada da Masmorra da Ruptura.

Regras permanentes de produção:
- isométrico 2.5D, câmera ortográfica fixa;
- ativos RGBA originais preservados e integrados como arte final;
- módulos independentes com pivô/footprint/escala documentados;
- cutaway para telhados e parapeitos que obstruam a leitura;
- sem Canvas 2D como renderização do mundo;
- sem geometrias procedurais ou sprites provisórios apresentados como arte final;
- revisão visual manual dos recortes e integração;
- meta de desempenho: 30 FPS sustentados no Galaxy A15, a validar no aparelho.
