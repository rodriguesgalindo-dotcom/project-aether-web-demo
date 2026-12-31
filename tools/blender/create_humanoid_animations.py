#!/usr/bin/env python3
"""Author reusable in-place humanoid animation actions on the canonical Blender rig.

Creates real Blender Actions and one NLA track per clip. No mesh or placeholder
character is generated. Clips are reusable by authored characters using the
same HumanoidRig_3D bone contract.
"""
import argparse
import os
import sys
import bpy
from math import radians

CLIPS = {
    "Idle": [
        (1, {"spine": (1, 0, 0), "chest": (-1, 0, 0), "head": (0, 0, 0), "upperArm.L": (2, 0, -2), "upperArm.R": (2, 0, 2)}),
        (13, {"spine": (2, 0, 0), "chest": (1, 0, 0), "head": (-1, 0, 0), "upperArm.L": (1, 0, -2), "upperArm.R": (1, 0, 2)}),
        (25, {"spine": (1, 0, 0), "chest": (-1, 0, 0), "head": (0, 0, 0), "upperArm.L": (2, 0, -2), "upperArm.R": (2, 0, 2)}),
        (37, {"spine": (0, 0, 0), "chest": (2, 0, 0), "head": (1, 0, 0), "upperArm.L": (3, 0, -2), "upperArm.R": (3, 0, 2)}),
        (49, {"spine": (1, 0, 0), "chest": (-1, 0, 0), "head": (0, 0, 0), "upperArm.L": (2, 0, -2), "upperArm.R": (2, 0, 2)}),
    ],
    "Walk": [
        (1, {"thigh.L": (22, 0, 0), "thigh.R": (-22, 0, 0), "upperArm.L": (-18, 0, 0), "upperArm.R": (18, 0, 0), "shin.L": (5, 0, 0), "shin.R": (28, 0, 0)}),
        (7, {"thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0), "upperArm.L": (0, 0, 0), "upperArm.R": (0, 0, 0), "shin.L": (8, 0, 0), "shin.R": (8, 0, 0)}),
        (13, {"thigh.L": (-22, 0, 0), "thigh.R": (22, 0, 0), "upperArm.L": (18, 0, 0), "upperArm.R": (-18, 0, 0), "shin.L": (28, 0, 0), "shin.R": (5, 0, 0)}),
        (19, {"thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0), "upperArm.L": (0, 0, 0), "upperArm.R": (0, 0, 0), "shin.L": (8, 0, 0), "shin.R": (8, 0, 0)}),
        (25, {"thigh.L": (22, 0, 0), "thigh.R": (-22, 0, 0), "upperArm.L": (-18, 0, 0), "upperArm.R": (18, 0, 0), "shin.L": (5, 0, 0), "shin.R": (28, 0, 0)}),
    ],
    "Run": [
        (1, {"thigh.L": (38, 0, 0), "thigh.R": (-38, 0, 0), "upperArm.L": (-35, 0, 0), "upperArm.R": (35, 0, 0), "spine": (12, 0, 0), "shin.R": (48, 0, 0)}),
        (5, {"thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0), "upperArm.L": (0, 0, 0), "upperArm.R": (0, 0, 0), "spine": (10, 0, 0), "root": (0, 0, 0)}),
        (11, {"thigh.L": (-38, 0, 0), "thigh.R": (38, 0, 0), "upperArm.L": (35, 0, 0), "upperArm.R": (-35, 0, 0), "spine": (12, 0, 0), "shin.L": (48, 0, 0)}),
        (15, {"thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0), "upperArm.L": (0, 0, 0), "upperArm.R": (0, 0, 0), "spine": (10, 0, 0)}),
        (21, {"thigh.L": (38, 0, 0), "thigh.R": (-38, 0, 0), "upperArm.L": (-35, 0, 0), "upperArm.R": (35, 0, 0), "spine": (12, 0, 0), "shin.R": (48, 0, 0)}),
    ],
    "Attack": [
        (1, {"upperArm.R": (-35, 0, 8), "forearm.R": (-20, 0, 0), "spine": (-8, 0, 0), "thigh.L": (-8, 0, 0)}),
        (8, {"upperArm.R": (-95, 0, 8), "forearm.R": (-65, 0, 0), "spine": (-18, 0, 0), "hand.R": (0, 0, 0)}),
        (13, {"upperArm.R": (48, 0, 8), "forearm.R": (15, 0, 0), "spine": (18, 0, 0), "thigh.R": (10, 0, 0)}),
        (18, {"upperArm.R": (15, 0, 8), "forearm.R": (-5, 0, 0), "spine": (4, 0, 0)}),
        (29, {}),
    ],
    "Hurt": [
        (1, {"spine": (8, 0, 0), "head": (8, 0, 0), "upperArm.L": (-35, 0, -20), "upperArm.R": (-35, 0, 20)}),
        (5, {"spine": (28, 0, 0), "head": (15, 0, 0), "upperArm.L": (-55, 0, -28), "upperArm.R": (-55, 0, 28), "thigh.L": (12, 0, 0), "thigh.R": (12, 0, 0)}),
        (11, {"spine": (12, 0, 0), "head": (6, 0, 0), "upperArm.L": (-25, 0, -15), "upperArm.R": (-25, 0, 15)}),
        (19, {}),
    ],
    "Death": [
        (1, {"spine": (0, 0, 0), "upperArm.L": (-12, 0, -12), "upperArm.R": (-12, 0, 12)}),
        (12, {"spine": (28, 0, 0), "head": (18, 0, 0), "upperArm.L": (-70, 0, -25), "upperArm.R": (-70, 0, 25), "thigh.L": (25, 0, 0), "thigh.R": (25, 0, 0)}),
        (25, {"spine": (55, 0, 0), "head": (25, 0, 0), "upperArm.L": (-95, 0, -35), "upperArm.R": (-95, 0, 35), "thigh.L": (65, 0, 0), "thigh.R": (65, 0, 0), "shin.L": (45, 0, 0), "shin.R": (45, 0, 0)}),
        (40, {"spine": (65, 0, 0), "head": (28, 0, 0), "upperArm.L": (-105, 0, -35), "upperArm.R": (-105, 0, 35), "thigh.L": (80, 0, 0), "thigh.R": (80, 0, 0), "shin.L": (65, 0, 0), "shin.R": (65, 0, 0)}),
    ],
    "Cast": [
        (1, {"upperArm.L": (-25, 0, -25), "upperArm.R": (-25, 0, 25), "forearm.L": (-35, 0, 0), "forearm.R": (-35, 0, 0)}),
        (10, {"upperArm.L": (-75, 0, -35), "upperArm.R": (-75, 0, 35), "forearm.L": (-55, 0, 0), "forearm.R": (-55, 0, 0), "spine": (-8, 0, 0)}),
        (19, {"upperArm.L": (-100, 0, -35), "upperArm.R": (-100, 0, 35), "forearm.L": (-25, 0, 0), "forearm.R": (-25, 0, 0), "head": (-8, 0, 0)}),
        (28, {"upperArm.L": (-65, 0, -30), "upperArm.R": (-65, 0, 30), "forearm.L": (-40, 0, 0), "forearm.R": (-40, 0, 0)}),
        (37, {}),
    ],
    "Sit": [
        (1, {}),
        (12, {"thigh.L": (75, 0, 0), "thigh.R": (75, 0, 0), "shin.L": (-85, 0, 0), "shin.R": (-85, 0, 0), "spine": (-5, 0, 0)}),
        (24, {"thigh.L": (88, 0, 0), "thigh.R": (88, 0, 0), "shin.L": (-95, 0, 0), "shin.R": (-95, 0, 0), "spine": (-3, 0, 0), "head": (-3, 0, 0)}),
        (37, {"thigh.L": (88, 0, 0), "thigh.R": (88, 0, 0), "shin.L": (-95, 0, 0), "shin.R": (-95, 0, 0), "spine": (-3, 0, 0)}),
    ],
    "Sleep": [
        (1, {"spine": (5, 0, 0), "head": (18, 0, 0), "upperArm.L": (-55, 0, -15), "upperArm.R": (-55, 0, 15), "thigh.L": (65, 0, 0), "thigh.R": (65, 0, 0), "shin.L": (-80, 0, 0), "shin.R": (-80, 0, 0)}),
        (16, {"spine": (8, 0, 0), "head": (20, 0, 0), "upperArm.L": (-58, 0, -15), "upperArm.R": (-58, 0, 15), "thigh.L": (65, 0, 0), "thigh.R": (65, 0, 0), "shin.L": (-80, 0, 0), "shin.R": (-80, 0, 0)}),
        (32, {"spine": (5, 0, 0), "head": (18, 0, 0), "upperArm.L": (-55, 0, -15), "upperArm.R": (-55, 0, 15), "thigh.L": (65, 0, 0), "thigh.R": (65, 0, 0), "shin.L": (-80, 0, 0), "shin.R": (-80, 0, 0)}),
        (49, {"spine": (8, 0, 0), "head": (20, 0, 0), "upperArm.L": (-58, 0, -15), "upperArm.R": (-58, 0, 15), "thigh.L": (65, 0, 0), "thigh.R": (65, 0, 0), "shin.L": (-80, 0, 0), "shin.R": (-80, 0, 0)}),
    ],
    "Eat": [
        (1, {"upperArm.R": (-35, 0, 10), "forearm.R": (-55, 0, 0), "head": (5, 0, 0)}),
        (9, {"upperArm.R": (-55, 0, 10), "forearm.R": (-75, 0, 0), "head": (-8, 0, 0)}),
        (17, {"upperArm.R": (-35, 0, 10), "forearm.R": (-55, 0, 0), "head": (5, 0, 0)}),
        (25, {"upperArm.R": (-55, 0, 10), "forearm.R": (-75, 0, 0), "head": (-8, 0, 0)}),
        (33, {"upperArm.R": (-35, 0, 10), "forearm.R": (-55, 0, 0), "head": (5, 0, 0)}),
        (41, {}),
    ],
    "Evolve": [
        (1, {"spine": (10, 0, 0), "upperArm.L": (-30, 0, -25), "upperArm.R": (-30, 0, 25)}),
        (14, {"spine": (-8, 0, 0), "upperArm.L": (-100, 0, -35), "upperArm.R": (-100, 0, 35), "head": (-12, 0, 0)}),
        (28, {"spine": (-15, 0, 0), "upperArm.L": (-145, 0, -45), "upperArm.R": (-145, 0, 45), "thigh.L": (-8, 0, 0), "thigh.R": (-8, 0, 0)}),
        (43, {"spine": (-5, 0, 0), "upperArm.L": (-95, 0, -35), "upperArm.R": (-95, 0, 35), "head": (-8, 0, 0)}),
        (61, {"spine": (0, 0, 0), "upperArm.L": (-25, 0, -15), "upperArm.R": (-25, 0, 15)}),
    ],
    "Victory": [
        (1, {}),
        (10, {"upperArm.L": (-125, 0, -18), "upperArm.R": (-125, 0, 18), "spine": (-8, 0, 0)}),
        (20, {"upperArm.L": (-145, 0, -18), "upperArm.R": (-145, 0, 18), "spine": (-12, 0, 0)}),
        (30, {"upperArm.L": (-125, 0, -18), "upperArm.R": (-125, 0, 18), "spine": (-8, 0, 0)}),
        (41, {"upperArm.L": (-145, 0, -18), "upperArm.R": (-145, 0, 18), "spine": (-12, 0, 0)}),
        (49, {"upperArm.L": (-125, 0, -18), "upperArm.R": (-125, 0, 18), "spine": (-8, 0, 0)}),
    ],
    "Defeat": [
        (1, {"spine": (8, 0, 0), "head": (8, 0, 0), "upperArm.L": (-10, 0, -10), "upperArm.R": (-10, 0, 10)}),
        (12, {"spine": (25, 0, 0), "head": (22, 0, 0), "upperArm.L": (5, 0, -20), "upperArm.R": (5, 0, 20), "thigh.L": (18, 0, 0), "thigh.R": (18, 0, 0)}),
        (25, {"spine": (48, 0, 0), "head": (30, 0, 0), "upperArm.L": (35, 0, -30), "upperArm.R": (35, 0, 30), "thigh.L": (48, 0, 0), "thigh.R": (48, 0, 0), "shin.L": (35, 0, 0), "shin.R": (35, 0, 0)}),
        (41, {"spine": (55, 0, 0), "head": (32, 0, 0), "upperArm.L": (40, 0, -35), "upperArm.R": (40, 0, 35), "thigh.L": (55, 0, 0), "thigh.R": (55, 0, 0), "shin.L": (45, 0, 0), "shin.R": (45, 0, 0)}),
    ],
}

def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    return parser.parse_args(argv)

def main():
    args = parse_args()
    if not os.path.isfile(args.input):
        raise RuntimeError("Rig template not found: " + args.input)
    bpy.ops.wm.open_mainfile(filepath=args.input)
    arm = bpy.data.objects.get("HumanoidRig_3D")
    if not arm or arm.type != "ARMATURE":
        raise RuntimeError("Canonical HumanoidRig_3D armature is missing.")
    expected = {"root", "pelvis", "spine", "chest", "neck", "head",
                "upperArm.L", "forearm.L", "hand.L", "upperArm.R",
                "forearm.R", "hand.R", "thigh.L", "shin.L", "foot.L",
                "thigh.R", "shin.R", "foot.R"}
    missing = sorted(expected - set(arm.data.bones.keys()))
    if missing:
        raise RuntimeError("Animation rig is missing bones: " + ", ".join(missing))
    arm.animation_data_clear()
    arm.animation_data_create()
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = 61
    for clip_name, keys in CLIPS.items():
        action = bpy.data.actions.new(name=clip_name)
        arm.animation_data.action = action
        for frame, pose in keys:
            scene.frame_set(frame)
            for bone in arm.pose.bones:
                bone.rotation_mode = "XYZ"
                bone.rotation_euler = (0.0, 0.0, 0.0)
                bone.location = (0.0, 0.0, 0.0)
            for bone_name, degrees in pose.items():
                if bone_name == "root":
                    pb = arm.pose.bones.get("root")
                    pb.location = (0.0, 0.0, 0.025 if frame % 2 else 0.0)
                    pb.keyframe_insert(data_path="location", frame=frame, group="Root")
                    continue
                pb = arm.pose.bones.get(bone_name)
                if pb is None:
                    raise RuntimeError("Clip {} references missing bone {}".format(clip_name, bone_name))
                pb.rotation_euler = tuple(radians(v) for v in degrees)
            for bone in arm.pose.bones:
                bone.keyframe_insert(data_path="rotation_euler", frame=frame, group=bone.name)
        for fcurve in action.fcurves:
            for point in fcurve.keyframe_points:
                point.interpolation = "BEZIER"
                point.handle_left_type = "AUTO_CLAMPED"
                point.handle_right_type = "AUTO_CLAMPED"
        action["aether_clip"] = clip_name
        action["in_place"] = True
        action["fps"] = 24
        track = arm.animation_data.nla_tracks.new()
        track.name = clip_name
        strip = track.strips.new(clip_name, 1, action)
        strip.name = clip_name
        strip.blend_type = "REPLACE"
        strip.extrapolation = "NOTHING"
        strip.action_frame_start = action.frame_range[0]
        strip.action_frame_end = action.frame_range[1]
        strip.frame_end = strip.frame_start + (strip.action_frame_end - strip.action_frame_start)
        arm.animation_data.action = None
    scene.frame_set(1)
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=args.output)
    names = sorted(a.name for a in bpy.data.actions)
    if len(names) != len(CLIPS) or set(names) != set(CLIPS):
        raise RuntimeError("Animation library action verification failed.")
    print("AETHER_ANIMATION_LIBRARY_OK clips={} names={}".format(len(names), ",".join(names)))

if __name__ == "__main__":
    main()
