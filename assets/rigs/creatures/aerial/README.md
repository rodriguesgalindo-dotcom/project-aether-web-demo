# Rig-base alado/aéreo

Implementação em `src/engine/creatures/rigFactory.js`, função `createWingedRig(profile)`.

A hierarquia inclui coluna, pescoço, mandíbula, cauda, cintura escapular, ombro/cotovelo/pulso/ponta das asas, pernas e sockets de boca/costas/sela.

O rig fornece articulações para voo, planagem e ataque, mas não inventa animações nem malhas. Cada espécie precisa de SkinnedMesh e AnimationClips exportados para os nomes ósseos correspondentes.