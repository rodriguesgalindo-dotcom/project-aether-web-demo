#!/usr/bin/env python3
"""Validate and export authored Blender scenes. Never creates geometry or placeholder meshes."""
import argparse
import json
import os
import sys
import bpy
from mathutils import Vector

FAMILY_KEYS = {
    "humanoid": "HumanoidRig_3D",
    "animal": "AnimalRig_3D",
    "mount": "MountRig_3D",
    "monster": "MonsterRig_3D",
}

def args_from_cli():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--armature", required=True)
    parser.add_argument("--family", choices=sorted(FAMILY_KEYS), required=True)
    parser.add_argument("--spec", default="assets/specs/rigs.json")
    return parser.parse_args(argv)

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def main():
    args = args_from_cli()
    require(os.path.isfile(args.input), "Authored .blend source is missing: " + args.input)
    require(os.path.isfile(args.spec), "Rig specification is missing: " + args.spec)

    with open(args.spec, "r", encoding="utf-8") as stream:
        spec = json.load(stream)
    family_key = FAMILY_KEYS[args.family]
    family_spec = spec.get("rigFamilies", {}).get(family_key)
    require(isinstance(family_spec, dict), "Rig family is not defined in the specification: " + family_key)

    bpy.ops.wm.open_mainfile(filepath=args.input)
    armature = bpy.data.objects.get(args.armature)
    require(armature is not None and armature.type == "ARMATURE",
            "Expected armature not found: " + args.armature)

    required_bones = set(family_spec.get("requiredBones", []))
    require(bool(required_bones), "Rig family has no required bone contract: " + family_key)
    missing_bones = sorted(required_bones - set(armature.data.bones.keys()))
    require(not missing_bones, "Missing required bones for {}: {}".format(
        family_key, ", ".join(missing_bones)))

    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    require(bool(meshes), "No authored meshes found; placeholder geometry is forbidden.")
    bound_meshes = []
    for mesh in meshes:
        armature_modifiers = [
            modifier for modifier in mesh.modifiers
            if modifier.type == "ARMATURE" and modifier.object == armature
        ]
        if armature_modifiers:
            require(bool(mesh.vertex_groups), "Skinned mesh has no vertex groups: " + mesh.name)
            require(len(mesh.data.vertices) > 8,
                    "Mesh is too simple to be accepted as an authored character: " + mesh.name)
            group_names = {group.name for group in mesh.vertex_groups}
            unknown_groups = sorted(group_names - set(armature.data.bones.keys()))
            require(not unknown_groups, "Vertex groups do not map to armature bones on {}: {}".format(
                mesh.name, ", ".join(unknown_groups)))
            for vertex in mesh.data.vertices:
                total_weight = sum(item.weight for item in vertex.groups)
                require(total_weight > 0.0,
                        "Unweighted vertex {} on mesh {}".format(vertex.index, mesh.name))
                require(abs(total_weight - 1.0) <= 0.01,
                        "Vertex weights must sum to 1.0 ± 0.01 (mesh {}, vertex {}, sum {:.4f})".format(
                            mesh.name, vertex.index, total_weight))
            bound_meshes.append(mesh)
    require(bool(bound_meshes), "No mesh is bound to the selected armature.")

    required_actions = set(family_spec.get("requiredActions", []))
    available_actions = {action.name for action in bpy.data.actions}
    missing_actions = sorted(required_actions - available_actions)
    require(not missing_actions, "Missing required actions for {}: {}".format(
        family_key, ", ".join(missing_actions)))

    # Blender's glTF exporter reliably exports named actions through the active
    # action or NLA strips. Merely having an Action datablock is not sufficient.
    animation_data = armature.animation_data
    exported_action_names = set()
    if animation_data and animation_data.action:
        exported_action_names.add(animation_data.action.name)
    if animation_data:
        for track in animation_data.nla_tracks:
            for strip in track.strips:
                if strip.action:
                    exported_action_names.add(strip.action.name)
    unbound_actions = sorted(required_actions - exported_action_names)
    require(not unbound_actions,
            "Required actions are not assigned to the armature active action/NLA: " +
            ", ".join(unbound_actions))

    # Every deform mesh must actually reference this rig's required bone groups.
    required_group_names = required_bones
    for mesh in bound_meshes:
        group_names = {group.name for group in mesh.vertex_groups}
        linked_groups = group_names & required_group_names
        require(bool(linked_groups),
                "Mesh has no vertex groups matching the rig contract: " + mesh.name)

    bpy.context.view_layer.update()
    min_z = None
    max_z = None
    for mesh in bound_meshes:
        for corner in mesh.bound_box:
            point = mesh.matrix_world @ Vector(corner)
            min_z = point.z if min_z is None else min(min_z, point.z)
            max_z = point.z if max_z is None else max(max_z, point.z)
    require(min_z is not None and abs(min_z) <= 0.025,
            "Ground origin invalid: lowest skinned mesh point Z={:.4f}m; expected 0 +/- 0.025m.".format(min_z or 0))
    origin_x = armature.matrix_world.translation.x
    origin_y = armature.matrix_world.translation.y
    require(abs(origin_x) <= 0.025 and abs(origin_y) <= 0.025,
            "Armature origin must be centered between the feet on Blender X/Y; got ({:.4f}, {:.4f}).".format(origin_x, origin_y))
    require(max_z is not None and max_z > min_z + 0.25,
            "Skinned mesh has invalid vertical extent.")

    output_dir = os.path.dirname(os.path.abspath(args.output))
    os.makedirs(output_dir, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    armature.select_set(True)
    for mesh in bound_meshes:
        mesh.select_set(True)
    bpy.context.view_layer.objects.active = armature
    bpy.ops.export_scene.gltf(
        filepath=args.output,
        export_format="GLB",
        export_yup=True,
        export_skins=True,
        export_animations=True,
        export_nla_strips=True,
        export_force_sampling=True,
        export_apply=False,
        export_selected=True,
        export_materials="EXPORT",
        export_texcoords=True,
        export_normals=True,
    )
    require(os.path.isfile(args.output) and os.path.getsize(args.output) >= 1024,
            "GLB export missing or unexpectedly small.")
    print("GLB_EXPORT_OK " + json.dumps({
        "file": args.output,
        "armature": armature.name,
        "family": family_key,
        "meshCount": len(bound_meshes),
    }, sort_keys=True))

if __name__ == "__main__":
    main()
