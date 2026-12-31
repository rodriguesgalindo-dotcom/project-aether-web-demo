#!/usr/bin/env python3
"""Validate an armature-only authoring template against assets/specs/rigs.json.

This validator is used by CI and never promotes a template to production GLB.\nIt validates humanoid, animal, mount, and monster armature-only authoring templates.
"""
import argparse
import json
import os
import sys
import bpy

FAMILY_KEYS = {
    "humanoid": "HumanoidRig_3D",
    "animal": "AnimalRig_3D",
    "mount": "MountRig_3D",
    "monster": "MonsterRig_3D",
}

def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--family", choices=sorted(FAMILY_KEYS), required=True)
    parser.add_argument("--spec", default="assets/specs/rigs.json")
    parser.add_argument("--allow-actions", action="store_true",
                        help="Validate the reusable humanoid animation library instead of an armature-only template.")
    args = parser.parse_args(argv)
    if not os.path.isfile(args.input) or not os.path.isfile(args.spec):
        raise RuntimeError("Template input or rig specification is missing.")
    with open(args.spec, "r", encoding="utf-8") as stream:
        spec = json.load(stream)
    family_key = FAMILY_KEYS[args.family]
    family = spec["rigFamilies"][family_key]
    bpy.ops.wm.open_mainfile(filepath=args.input)
    armatures = [obj for obj in bpy.context.scene.objects if obj.type == "ARMATURE"]
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if len(armatures) != 1:
        raise RuntimeError("Template must contain exactly one armature.")
    if meshes:
        raise RuntimeError("Armature template must not contain placeholder or production meshes.")
    armature = armatures[0]
    if not armature.get("project_aether_template_only", False):
        raise RuntimeError("Template safety marker is missing.")
    actual = set(armature.data.bones.keys())
    required = set(family["requiredBones"])
    missing = sorted(required - actual)
    if missing:
        raise RuntimeError("Template missing contract bones: " + ", ".join(missing))
    if args.allow_actions:
        if args.family != "humanoid":
            raise RuntimeError("Animation libraries are supported only for HumanoidRig_3D.")
        expected_actions = set(family.get("supportedActions", []))
        actual_actions = {action.name for action in bpy.data.actions}
        missing_actions = sorted(expected_actions - actual_actions)
        extra_actions = sorted(actual_actions - expected_actions)
        if missing_actions or extra_actions:
            raise RuntimeError("Animation library action mismatch; missing={}, extra={}".format(
                missing_actions, extra_actions))
        if len(armature.animation_data.nla_tracks) != len(expected_actions):
            raise RuntimeError("Animation library must contain one NLA track per supported action.")
        track_names = {track.name for track in armature.animation_data.nla_tracks}
        if track_names != expected_actions:
            raise RuntimeError("Animation library NLA tracks do not match the supported action names.")
        for track in armature.animation_data.nla_tracks:
            if len(track.strips) != 1 or track.strips[0].action is None:
                raise RuntimeError("Every animation NLA track must contain exactly one Action strip.")
    elif bpy.data.actions:
        raise RuntimeError("Armature-only template must not contain fabricated animation actions.")
    if abs(armature.matrix_world.translation.x) > 0.025 or abs(armature.matrix_world.translation.y) > 0.025:
        raise RuntimeError("Template armature origin must be centered on ground X/Y.")
    print("RIG_TEMPLATE_VALID {} bones={}".format(family_key, len(actual)))

if __name__ == "__main__":
    main()
