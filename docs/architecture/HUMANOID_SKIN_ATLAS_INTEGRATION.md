# Contrato de integração das skins 4×2 com o HumanoidRig

## Problema identificado

As 13 pranchas novas em `assets/sprites/skins/humanoids/npcs/` são folhas estáticas de oito vistas em grade 4×2. O `HumanoidSkin` atual usa o contrato de animação `SPRITE_CONTRACT` de 8×6, e o `HumanoidRig.applyCurrentFrame()` seleciona colunas/linhas de acordo com os estados idle, walk, run, attack, hurt e death.

Esses contratos não são intercambiáveis. Passar uma prancha 4×2 diretamente ao rig atual faria a máquina de estados selecionar células erradas ou fora dos limites. A auditoria visual 4×2 não é uma aprovação de runtime.

## Separação obrigatória

1. **Aparência direcional estática (4×2):** oito vistas neutras do NPC, uma por direção. Deve usar um atlas/layout próprio, com retângulos por célula, bounds visíveis, pivô de contato dos pés e metadados de adereços.
2. **Animação (folhas específicas por estado/ação):** movimento e combate continuam vindo das folhas animadas mapeadas individualmente. Não presumir que uma prancha 4×2 contenha quadros de idle/walk/attack.
3. **HumanoidRig:** mantém root no chão em y=0, Bottom-Center, estados centralizados, escala visual isolada e âncora da cabeça. A seleção de direção da aparência e a seleção temporal da animação precisam ser resolvidas por um adaptador explícito, não por reinterpretar as dimensões da textura.
4. **Adereços:** cajados, espadas, escudos, arcos e peças que ultrapassem o corpo precisam de recorte/oclusão e pivôs coerentes; não usar o bounding box total como pivô quando o adereço toca o chão.
5. **Altura:** a altura visual do NPC deve ser aplicada no contêiner visual. Não alterar root, colisão ou plano do chão.

## Próxima implementação permitida

- Criar um manifesto explícito para as 8 células de cada prancha, preservando os arquivos originais.
- Revisar manualmente os bounds e marcar o pivô Bottom-Center de cada vista.
- Criar um adaptador de aparência 4×2 separado do atlas animado 8×6.
- Integrar o adaptador ao HumanoidRig somente depois de testes de direção, pivô, escala, alpha, oclusão e troca para as folhas animadas.

## Bloqueios atuais

- Pivôs manuais: pendentes para as 13 skins.
- Cauda canônica de Maerith: não identificável na prancha atual; confirmar/corrigir antes de aprovar.
- Adereços e profundidade: revisão individual pendente.
- Integração no runtime: bloqueada até manifesto e adaptador testados.

## Regra de segurança

Não converter, cortar, renomear ou sobrescrever os PNGs originais durante a preparação. Toda normalização deve ocorrer em cópias derivadas e ser rastreável por manifesto/hash.
