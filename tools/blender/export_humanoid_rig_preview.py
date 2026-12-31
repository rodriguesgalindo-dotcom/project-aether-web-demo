#!/usr/bin/env python3
"""Export the validated Blender humanoid armature and Actions as a GLB rig preview.

This deliberately exports no mesh. The browser renders the actual Blender bone
hierarchy with Three.js SkeletonHelper, making the Blender rig visible without
inventing a character body or substituting the canonical skin atlas.
"""
import argparse
import os
import bpy

def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args(argv)
    if not os.path.isfile(args.input):
        raise RuntimeError("Input Blender animation library is missing.")
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath(args.input))
    arm = bpy.data.objects.get("HumanoidRig_3D")
    if arm is None:
        arm = next((o for o in bpy.data.objects if o.type == "ARMATURE"), None)
    if arm is None or arm.type != "ARMATURE":
        raise RuntimeError("No humanoid armature found for GLB export.")
    if any(o.type == "MESH" for o in bpy.context.scene.objects):
        raise RuntimeError("Rig preview export must remain mesh-free.")
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(args.output),
        export_format="GLB",
        use_selection=True,
        export_apply=False,
        export_animations=True,
        export_skins=False,
        export_morph=False,
    )
    if not os.path.isfile(args.output) or os.path.getsize(args.output) < 1024:
        raise RuntimeError("GLB export is missing or unexpectedly small.")
    print("AETHER_BLENDER_RIG_GLB_OK mesh_count=0 armature=" + arm.name +
          " actions=" + str(len(bpy.data.actions)))

if __name__ == "__main__":
    import sys
    main()
