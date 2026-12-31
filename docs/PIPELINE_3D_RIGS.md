# Pipeline de modelos 3D — Blender CLI → GLB → Three.js

Este pipeline exporta somente modelos 3D autorais criados e aprovados no Blender. Não fabrica personagens provisórios, cubos, bonecos genéricos ou malhas substitutas.

## Regras comuns

- Os arquivos .blend são fontes de autoria e permanecem preservados.
- Cada modelo precisa conter malha final, materiais, armature, grupos de vértices compatíveis e modificador Armature.
- O exportador verifica se as ações obrigatórias estão realmente vinculadas à armature (ação ativa ou strips NLA); existir apenas como datablock não basta.
- A origem da armature deve ficar entre os pés em X/Y, e o ponto mais baixo da malha deformável deve tocar Z=0 no Blender.
- A exportação converte Z-up do Blender para Y-up do glTF.
- As skins PNG canônicas continuam como referência visual; não são deformadas nem substituídas.
- A altura final é aplicada por instância no Three.js através de `heightScale`; o exportador não redimensiona nem altera o .blend original.
- Famílias diferentes mantêm contratos de ossos próprios. Não renomeie ossos humanoides para coincidir com animais, montarias ou monstros.

## Contratos por família

| Diretório | Armature | Família CLI |
|---|---|---|
| `assets/models/blender/humanoids/` | `HumanoidRig_3D` | `humanoid` |
| `assets/models/blender/animals/` | `AnimalRig_3D` | `animal` |
| `assets/models/blender/mounts/` | `MountRig_3D` | `mount` |
| `assets/models/blender/monsters/` | `MonsterRig_3D` | `monster` |

A lista exata de ossos e ações obrigatórias de cada família está em `assets/specs/rigs.json`. O contrato humanoide requer Idle, Walk, Run, Attack, Hurt e Death. Os contratos iniciais de animais, montarias e monstros exigem Idle; suas bibliotecas de movimento serão ampliadas quando as animações autorais forem definidas.

## Como adicionar um modelo

1. Crie o modelo 3D final no Blender; não use cubos nem malhas de teste como personagem.
2. Use a armature e os nomes de ossos do contrato da família escolhida.
3. Vincule as malhas à armature com pesos de deformação reais.
4. Crie as ações obrigatórias e vincule-as à armature como ação ativa ou strips NLA.
5. Posicione a origem da armature entre os pés e o ponto mais baixo da malha em Z=0.
6. Salve o .blend no diretório da família correspondente.
7. Faça commit. O GitHub Actions valida e exporta o GLB como artifact, sem modificar o arquivo-fonte.

## Exportação manual

```bash
blender --background --python tools/blender/export_rig_glb.py -- \
  --input assets/models/blender/humanoids/saelen_veyrath.blend \
  --output assets/glb/saelen_veyrath.glb \
  --armature HumanoidRig_3D --family humanoid \
  --spec assets/specs/rigs.json
```

Sem uma fonte .blend criada, o pipeline não exporta arquivos. Isso é intencional: nenhum placeholder será promovido a personagem. O workflow limpa GLBs antigos antes de exportar para impedir que um artifact obsoleto seja confundido com a saída da execução atual.
