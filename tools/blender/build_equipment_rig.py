#!/usr/bin/env python3
"""Create an armature-only reusable equipment attachment rig template."""
import argparse, os, sys
import bpy
from mathutils import Vector

BONES = {
    "root": ((0,0,0),(0,0,0.12),None),
    "grip": ((0,0,0.12),(0,0,0.42),"root"),
    "pommel": ((0,0,0.02),(0,0,0.10),"grip"),
    "guard": ((0,0,0.40),(0,0,0.48),"grip"),
    "blade_base": ((0,0,0.46),(0,0,0.72),"grip"),
    "blade_mid": ((0,0,0.72),(0,0,1.05),"blade_base"),
    "blade_tip": ((0,0,1.05),(0,0,1.18),"blade_mid"),
    "staff_core": ((0,0,0.12),(0,0,1.35),"root"),
    "staff_tip": ((0,0,1.35),(0,0,1.48),"staff_core"),
    "bow_limb_upper": ((0,0,0.45),(0,0,0.95),"grip"),
    "bow_limb_lower": ((0,0,0.45),(0,0,-0.05),"grip"),
    "bow_string_top": ((0,0,0.95),(0,0,0.90),"bow_limb_upper"),
    "bow_string_mid": ((0,0,0.90),(0,0,0.45),"grip"),
    "bow_string_bottom": ((0,0,-0.05),(0,0,0.00),"bow_limb_lower"),
    "projectile_socket": ((0,0,0.90),(0,0,1.02),"bow_string_mid"),
    "shield_center": ((0,0,0.45),(0,0,0.65),"root"),
    "shield_grip": ((0,0,0.30),(0,0,0.55),"shield_center"),
    "strap.L": ((0,0.3,0.30),(0,0.3,0.55),"shield_center"),
    "strap.R": ((0,-0.3,0.30),(0,-0.3,0.55),"shield_center"),
    "socket.hand.L": ((0.08,0,0.12),(0.08,0,0.24),"root"),
    "socket.hand.R": ((-0.08,0,0.12),(-0.08,0,0.24),"root"),
    "socket.back": ((0,0.18,0.30),(0,0.18,0.42),"root"),
    "socket.waist": ((0,0,0.12),(0,0,0.22),"root"),
    "socket.mount": ((0,0,0.20),(0,0,0.32),"root")
}

def main():
    argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    p=argparse.ArgumentParser()
    p.add_argument("--output",required=True)
    a=p.parse_args(argv)
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)
    arm_data=bpy.data.armatures.new("EquipmentAttachmentRig_3D")
    arm=bpy.data.objects.new("EquipmentAttachmentRig_3D",arm_data)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm; arm.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name,(head,tail,parent) in BONES.items():
        b=arm_data.edit_bones.new(name); b.head=Vector(head); b.tail=Vector(tail)
        if parent: b.parent=arm_data.edit_bones.get(parent)
        b.use_deform=False
    bpy.ops.object.mode_set(mode="OBJECT")
    arm["project_aether_template_only"]=True
    arm["purpose"]="reusable sockets and articulated equipment controls; no mesh"
    arm["bone_count"]=len(BONES)
    scene=bpy.context.scene; scene.unit_settings.system="METRIC"; scene.unit_settings.scale_length=1.0
    os.makedirs(os.path.dirname(os.path.abspath(a.output)),exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.output))
    print("AETHER_EQUIPMENT_RIG_OK bones={}".format(len(BONES)))

if __name__=="__main__": main()
