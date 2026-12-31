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

## Templates de armature para animais, montarias e monstros

Os scripts abaixo recriam os três templates de rig a partir dos contratos atuais:

- `tools/blender/build_animal_rig.py` → `AnimalRig_3D`, quadrúpede.
- `tools/blender/build_mount_rig.py` → `MountRig_3D`, quadrúpede com `Saddle_Socket`.
- `tools/blender/build_monster_rig.py` → `MonsterRig_3D`, arquétipo bípede alado com cauda.

Eles geram **somente armatures**, sem cubos, malhas genéricas ou animações inventadas. Por padrão, salvam em `assets/models/blender/_templates/`, diretório que não é lido pelo exportador de produção. O arquivo de destino não é sobrescrito sem `--force`.

Exemplo:

```bash
blender --background --python tools/blender/build_animal_rig.py -- \
  --output assets/models/blender/_templates/AnimalRig_3D_template.blend
```

O GitHub Actions executa os três builders em diretório temporário e valida seus ossos contra `assets/specs/rigs.json`. Isso testa os scripts sem adicionar templates ao jogo nem alterar modelos autorais.

**Limite importante:** esses três templates não representam todas as anatomias de monstros. Serpentes/vermes/centopeias, aracnídeos, cefalópodes, aquáticos, amorfos, cubos gelatinosos, hidras e mímicos continuam usando os contratos especializados já implementados em `src/engine/creatures/rigFactory.js`. O template MonsterRig_3D é apenas um arquétipo bípede alado.

Para liberar qualquer modelo para exportação GLB, ainda é obrigatório adicionar malha autoral, pesos de deformação reais, modificador Armature e ações exigidas pela família. Os templates são guias de autoria, não personagens prontos.


## Deformação anatômica e entrada de modelos humanoides (2026-12-31)

A camada provisória de skinning 2D agora usa até quatro influências por vértice, calculadas pela distância ao segmento completo pai→filho de cada osso. Isso melhora a transição entre articulações; não converte a superfície PNG em volume e não substitui pesos autorados nos modelos 3D.

Antes de exportar um modelo humanoide do Blender, `export_rig_glb.py` exige:
- malha real vinculada ao Armature Modifier;
- grupos de vértices com nomes existentes no armature;
- todos os vértices com peso atribuído e soma de influências igual a 1,0 ± 0,01;
- contrato completo de ossos e seis ações obrigatórias;
- origem inferior central e extensão vertical válida.

No runtime, `loadHumanoidGLB(url)` é a entrada estrita para modelos humanoides autorados. Ela exige um SkinnedMesh real, os 29 ossos do contrato, pesos normalizados e os clips Idle, Walk, Run, Attack, Hurt e Death. `validateRigScene` também pode ser usada isoladamente para auditar outros rigs.

A escala de altura é aplicada uma única vez no contêiner do esqueleto/modelo; a malha da skin não recebe uma segunda escala. Testes cobrem normalização, índices, hierarquia, escala única e deformação efetiva dos vértices durante caminhada.

**Ainda pendente:** importar um GLB de personagem realmente modelado e ponderado pelo usuário, validar deformação visual em ombros/cotovelos/punhos/quadris/joelhos/tornozelos e ajustar pesos no Blender conforme a malha e roupas reais. Nenhum GLB final foi fabricado ou declarado aprovado nesta etapa.
