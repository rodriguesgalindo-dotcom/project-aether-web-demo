#!/usr/bin/env python3
"""Prepare a non-production Blender authoring stage for canonical Saelen.

The original 4x2 PNG is packed unchanged as a viewport image reference. It is
not cropped, mapped to geometry, or treated as an animation sheet. The stage
contains the validated humanoid armature and reusable Actions/NLA tracks only;
it deliberately creates no character mesh or placeholder geometry.
"""
import argparse
import os
import sys
import bpy

EXPECTED_ACTIONS = {
    "Idle", "Walk", "Run", "Attack", "Hurt", "Death", "Cast",
    "Sit", "Sleep", "Eat", "Evolve", "Victory", "Defeat",
}


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="Validated humanoid animation library .blend")
    parser.add_argument("--reference", required=True, help="Canonical Saelen skin PNG, unchanged")
    parser.add_argument("--output", required=True, help="Non-production authoring stage .blend")
    args = parser.parse_args(argv)

    if not os.path.isfile(args.input) or not os.path.isfile(args.reference):
        raise RuntimeError("Animation library or canonical Saelen reference PNG is missing.")

    bpy.ops.wm.open_mainfile(filepath=args.input)
    arm = bpy.data.objects.get("HumanoidRig_3D")
    if arm is None or arm.type != "ARMATURE":
        raise RuntimeError("Validated HumanoidRig_3D armature is missing.")

    actual_actions = {action.name for action in bpy.data.actions}
    if actual_actions != EXPECTED_ACTIONS:
        raise RuntimeError("Expected exactly 13 canonical humanoid Actions; got: " +
                           ", ".join(sorted(actual_actions)))

    if any(obj.type == "MESH" for obj in bpy.context.scene.objects):
        raise RuntimeError("Authoring stage must not contain placeholder or production meshes.")

    image = bpy.data.images.load(os.path.abspath(args.reference), check_existing=True)
    if image.size[0] != 1344 or image.size[1] != 756:
        raise RuntimeError("Saelen canonical skin dimensions changed; manual review required.")
    image.pack()

    collection = bpy.data.collections.get("AETHER_REFERENCE_ONLY")
    if collection is None:
        collection = bpy.data.collections.new("AETHER_REFERENCE_ONLY")
        bpy.context.scene.collection.children.link(collection)

    reference = bpy.data.objects.new("REF_Saelen_CanonicalSkin_4x2_UNCROPPED", None)
    reference.empty_display_type = "IMAGE"
    reference.data = image
    reference.empty_display_size = 2.0
    reference.location = (2.2, 0.0, 1.0)
    reference.show_in_front = True
    reference["aether_role"] = "visual_reference_only"
    reference["canonical_npc_id"] = "saelen-veyrath"
    reference["source_path"] = "assets/sprites/skins/humanoids/npcs/saelen_veyrath/saelen_skin_humanoidrig.png"
    reference["source_preservation"] = "packed byte-for-byte; no crop, recolor, retouch, or mesh projection"
    reference["atlas_layout"] = "4x2 candidate grid; cell directions and pivots are NOT approved"
    collection.objects.link(reference)

    arm.name = "HumanoidRig_3D_Saelen_Authoring"
    arm.show_in_front = True
    arm.data.display_type = "OCTAHEDRAL"
    arm["aether_stage"] = "authoring_reference_only"
    arm["canonical_npc_id"] = "saelen-veyrath"
    arm["production_mesh_present"] = False
    arm["animation_actions"] = 13

    scene = bpy.context.scene
    scene["aether_stage"] = "Saelen 3D authoring stage — NOT a production NPC"
    scene["canonical_reference"] = reference["source_path"]
    scene["reference_policy"] = "Original skin atlas shown whole and unchanged; do not infer a single view from cell order."
    scene.frame_set(1)

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.output))
    print("AETHER_SAELEN_AUTHORING_STAGE_OK actions=13 mesh_count=0 reference=unchanged_4x2")


if __name__ == "__main__":
    main()
