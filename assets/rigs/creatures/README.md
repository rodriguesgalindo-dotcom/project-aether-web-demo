# Esqueletos-base de movimento para criaturas

Este diretório reserva a arquitetura compartilhada de rigs de criaturas terrestres e aladas. A implementação deverá ser validada antes de conectar skins ao runtime.

## Estrutura prevista

- `terrestrial/`: base para quadrúpedes e bípedes não humanoides terrestres, com perfis anatômicos derivados por espécie.
- `aerial/`: base para criaturas voadoras, com asas articuladas, corpo, cauda e perfis de voo.
- `contracts/`: contratos comuns de estados, âncoras, escalas, temporização e eventos.

## Requisitos arquiteturais

- Separar raiz lógica, esqueleto, contêiner visual, colisões e navegação.
- Estados-base previstos: idle, locomotion, run/gallop quando aplicável, attack, hurt, death; voo deve acrescentar takeoff, fly, glide e landing quando a espécie exigir.
- Não impor um esqueleto universal rígido a anatomias incompatíveis. Compartilhar contratos e bases por morfologia; perfis específicos podem acrescentar/remapear articulações.
- A escala visual não pode alterar automaticamente colisão, velocidade ou navegação.
- Terrestres e alados devem compartilhar convenções de nomes, temporização e eventos, mas não precisam compartilhar a mesma hierarquia de ossos.
- Não gerar animações por duplicação de quadros nem assumir grade uniforme em atlas antigos.

## Estado

Somente estrutura documental reservada. Nenhum rig, esqueleto animado ou integração de runtime foi implementado por este arquivo.
