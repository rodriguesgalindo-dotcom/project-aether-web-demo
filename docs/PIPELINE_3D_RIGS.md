# Pipeline de modelos 3D — Blender CLI → GLB → Three.js

Este pipeline exporta somente modelos 3D autorais criados e aprovados no Blender. Não fabrica personagens provisórios, cubos, bonecos genéricos ou malhas substitutas.

## Regras

- Os arquivos .blend são fontes de autoria e permanecem preservados.
- Cada modelo precisa conter malha final, materiais, armature, grupos de vértices e modificador Armature.
- Humanoides seguem o contrato de ossos em assets/specs/rigs.json, compatível com HumanoidSkeleton do runtime.
- A altura é uma propriedade da instância no Three.js. O arquivo usa metros e os pés devem tocar Z=0 no Blender.
- O exportador verifica as ações humanoides Idle, Walk, Run, Attack, Hurt e Death.
- A exportação glTF converte Z-up do Blender para Y-up do glTF.
- As skins PNG canônicas continuam como referência visual; não são deformadas nem substituídas.

## Como adicionar um modelo

1. Crie o modelo 3D final no Blender.
2. Nomeie a armature HumanoidRig_3D e use os nomes de ossos especificados.
3. Vincule as malhas à armature com pesos válidos.
4. Crie as seis ações obrigatórias com os nomes exatos.
5. Posicione o ponto mais baixo da malha deformável em Z=0.
6. Salve o .blend em assets/models/blender/humanoids/.
7. Faça commit. O GitHub Actions valida e exporta o GLB como artifact.

## Exportação manual

    blender --background --python tools/blender/export_rig_glb.py -- --input assets/models/blender/humanoids/saelen_veyrath.blend --output assets/glb/saelen_veyrath.glb --armature HumanoidRig_3D --family humanoid --height 1.80

Sem uma fonte .blend criada, o pipeline não exporta arquivos. Isso é intencional: nenhum placeholder será promovido a personagem.
