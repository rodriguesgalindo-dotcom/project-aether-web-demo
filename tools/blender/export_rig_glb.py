#!/usr/bin/env python3
"""Validate/export authored Blender scenes. Never generates placeholder geometry."""
import argparse, json, os, sys
import bpy
from mathutils import Vector

HUMANOID_BONES = {"root","pelvis","spine","chest","neck","head","shoulder.L","upperArm.L","forearm.L","hand.L","shoulder.R","upperArm.R","forearm.R","hand.R","thigh.L","shin.L","foot.L","thigh.R","shin.R","foot.R"}
ACTIONS = {"Idle","Walk","Run","Attack","Hurt","Death"}

def args_from_cli():
    argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    p=argparse.ArgumentParser()
    p.add_argument("--input",required=True); p.add_argument("--output",required=True)
    p.add_argument("--armature",default="HumanoidRig_3D")
    p.add_argument("--family",choices=["humanoid","animal","mount","monster"],default="humanoid")
    p.add_argument("--height",type=float,default=1.8)
    return p.parse_args(argv)

def require(condition,message):
    if not condition: raise RuntimeError(message)

def main():
    a=args_from_cli()
    require(a.height>0,"Character height must be positive.")
    require(os.path.isfile(a.input),"Authored .blend source is missing: "+a.input)
    bpy.ops.wm.open_mainfile(filepath=a.input)
    arm=bpy.data.objects.get(a.armature)
    require(arm is not None and arm.type=="ARMATURE","Expected armature not found: "+a.armature)
    required=HUMANOID_BONES if a.family=="humanoid" else {"root"}
    missing=sorted(required-set(arm.data.bones.keys()))
    require(not missing,"Missing required bones: "+", ".join(missing))
    meshes=[o for o in bpy.context.scene.objects if o.type=="MESH"]
    require(bool(meshes),"No authored meshes found; placeholders are forbidden.")
    bound=[]
    for mesh in meshes:
        if any(m.type=="ARMATURE" and m.object==arm for m in mesh.modifiers):
            require(bool(mesh.vertex_groups),"Skinned mesh has no vertex groups: "+mesh.name)
            bound.append(mesh)
    require(bool(bound),"No mesh is bound to the selected armature.")
    if a.family=="humanoid":
        missing_actions=sorted(ACTIONS-{x.name for x in bpy.data.actions})
        require(not missing_actions,"Missing actions: "+", ".join(missing_actions))
    bpy.context.view_layer.update()
    min_z=None
    for mesh in bound:
        for corner in mesh.bound_box:
            z=(mesh.matrix_world @ Vector(corner)).z
            min_z=z if min_z is None else min(min_z,z)
    require(min_z is not None and abs(min_z)<=0.025,"Feet/origin invalid: lowest skinned mesh point Z={:.4f}m; expected 0 +/- 0.025m.".format(min_z or 0))
    os.makedirs(os.path.dirname(os.path.abspath(a.output)),exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    for mesh in bound: mesh.select_set(True)
    bpy.context.view_layer.objects.active=arm
    bpy.ops.export_scene.gltf(filepath=a.output,export_format="GLB",export_yup=True,export_skins=True,export_animations=True,export_apply=False,export_selected=True,export_materials="EXPORT",export_texcoords=True,export_normals=True)
    require(os.path.isfile(a.output) and os.path.getsize(a.output)>=1024,"GLB export missing or unexpectedly small.")
    print("GLB_EXPORT_OK "+json.dumps({"file":a.output,"armature":arm.name,"meshes":[m.name for m in bound],"heightMeters":a.height}))

if __name__=="__main__": main()
