#!/usr/bin/env python3
"""Safe Blender helpers for armature-only Project Aether rig templates.

These templates contain no mesh and no animation. They are authoring guides,
not exportable characters. The production exporter intentionally rejects them
until an artist adds real weighted geometry and required animation clips.
"""
import os
import bpy


def reset_scene():
    # Start from an empty scene; never modify an existing user .blend.
    bpy.ops.wm.read_factory_settings(use_empty=True)


def create_armature_template(name, family, definitions, output, force=False):
    if os.path.exists(output) and not force:
        raise FileExistsError(
            "Refusing to overwrite existing Blender file: {}. Use --force only "
            "when you intentionally want to replace this template.".format(output)
        )

    expected = {item[0] for item in definitions}
    if len(expected) != len(definitions):
        raise ValueError("Duplicate bone names in {} template.".format(family))

    for bone_name, parent_name, head, tail, deform in definitions:
        if parent_name is not None and parent_name not in expected:
            raise ValueError("Unknown parent {} for bone {}.".format(parent_name, bone_name))
        if tuple(head) == tuple(tail):
            raise ValueError("Bone {} has zero length.".format(bone_name))

    reset_scene()
    arm_data = bpy.data.armatures.new(name + "_Data")
    arm_obj = bpy.data.objects.new(name, arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")

    edit_bones = {}
    for bone_name, parent_name, head, tail, deform in definitions:
        bone = arm_data.edit_bones.new(bone_name)
        bone.head = head
        bone.tail = tail
        bone.use_deform = deform
        if parent_name:
            bone.parent = edit_bones[parent_name]
            bone.use_connect = False
        edit_bones[bone_name] = bone

    bpy.ops.object.mode_set(mode="OBJECT")
    arm_obj.show_in_front = True
    arm_obj.display_type = "WIRE"
    arm_obj["project_aether_template_only"] = True
    arm_obj["rig_family"] = family
    arm_obj["production_ready"] = False
    arm_obj["notes"] = (
        "Armature template only. Add authored meshes, real vertex weights, "
        "Armature modifiers and required actions before production export."
    )

    os.makedirs(os.path.dirname(os.path.abspath(output)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(output))
    print("RIG_TEMPLATE_CREATED {}".format(os.path.abspath(output)))
    print("RIG_TEMPLATE_BONES {} {}".format(family, len(definitions)))


def parse_common_args(description):
    import argparse
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument(
        "--output",
        default=None,
        help="Output .blend path. Defaults to assets/models/blender/_templates/."
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Allow overwriting the exact output file."
    )
    return parser
