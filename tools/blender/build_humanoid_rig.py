#!/usr/bin/env python3
"""Create the canonical HumanoidRig_3D armature-only authoring template.

Blender Z-up, meters; origin at ground center between the feet. This creates
an armature template only: no placeholder body mesh and no fabricated clips.
The authored character mesh must later be bound with real vertex weights.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_template_common import create_armature_template, parse_common_args


def definitions():
    bones = []

    def add(name, parent, head, tail, deform=True):
        bones.append((name, parent, head, tail, deform))

    # Root and axial chain; canonical standing height is approximately 1.8 m.
    add("root", None, (0.0, 0.0, 0.06), (0.0, 0.0, 0.20), False)
    add("pelvis", "root", (0.0, 0.0, 0.88), (0.0, 0.0, 1.02))
    add("spine", "pelvis", (0.0, 0.0, 1.02), (0.0, 0.0, 1.30))
    add("chest", "spine", (0.0, 0.0, 1.30), (0.0, 0.0, 1.52))
    add("neck", "chest", (0.0, 0.0, 1.52), (0.0, 0.0, 1.64))
    add("head", "neck", (0.0, 0.0, 1.64), (0.0, 0.0, 1.82))
    add("jaw", "head", (0.0, 0.025, 1.70), (0.0, 0.12, 1.67))
    add("eye.L", "head", (0.045, 0.075, 1.755), (0.045, 0.12, 1.755))
    add("eye.R", "head", (-0.045, 0.075, 1.755), (-0.045, 0.12, 1.755))
    add("brow.L", "head", (0.045, 0.055, 1.79), (0.045, 0.11, 1.80))
    add("brow.R", "head", (-0.045, 0.055, 1.79), (-0.045, 0.11, 1.80))

    # Limbs use L/R suffixes exactly as assets/specs/rigs.json requires.
    for side, x, sign in (("L", 0.18, 1.0), ("R", -0.18, -1.0)):
        add("clavicle." + side, "chest",
            (sign * 0.035, 0.0, 1.49), (sign * 0.16, 0.0, 1.49))
        add("shoulder." + side, "clavicle." + side,
            (sign * 0.16, 0.0, 1.49), (sign * 0.22, 0.0, 1.43))
        add("upperArm." + side, "shoulder." + side,
            (sign * 0.22, 0.0, 1.43), (sign * 0.25, 0.0, 1.17))
        add("forearm." + side, "upperArm." + side,
            (sign * 0.25, 0.0, 1.17), (sign * 0.25, 0.0, 0.94))
        add("hand." + side, "forearm." + side,
            (sign * 0.25, 0.0, 0.94), (sign * 0.25, 0.12, 0.88))

        add("thigh." + side, "pelvis",
            (sign * 0.105, 0.0, 0.88), (sign * 0.12, 0.0, 0.48))
        add("shin." + side, "thigh." + side,
            (sign * 0.12, 0.0, 0.48), (sign * 0.12, 0.0, 0.13))
        add("foot." + side, "shin." + side,
            (sign * 0.12, 0.0, 0.13), (sign * 0.12, 0.15, 0.055))
        add("toe." + side, "foot." + side,
            (sign * 0.12, 0.15, 0.055), (sign * 0.12, 0.23, 0.035))

    return bones


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    args = parse_common_args(__doc__).parse_args(argv)
    output = args.output or "assets/models/blender/_templates/HumanoidRig_3D_template.blend"
    create_armature_template(
        "HumanoidRig_3D", "humanoid", definitions(), output, args.force
    )


if __name__ == "__main__":
    main()
