#!/usr/bin/env python3
"""Create the canonical quadruped AnimalRig_3D armature template (no mesh)."""
import os
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_template_common import create_armature_template, parse_common_args

def definitions():
    # Blender Z-up, meters. Root/origin at ground center; paws touch Z=0.
    b = []
    def add(n, p, h, t, deform=True): b.append((n, p, h, t, deform))
    add("Root", None, (0,0,0.08), (0,0,0.22), False)
    add("Pelvis", "Root", (0,0,0.72), (0,0,0.90))
    add("Spine", "Pelvis", (0,0,0.90), (0,0,1.22))
    add("Neck", "Spine", (0,0,1.22), (0,0,1.42))
    add("Head", "Neck", (0,0,1.42), (0,0,1.62))
    add("Tail_01", "Pelvis", (0,-0.02,0.82), (0,-0.42,0.72))
    for side, x in (("L",0.20),("R",-0.20)):
        add("UpperLeg_Front_"+side, "Spine", (x,0,0.98), (x,0,0.52))
        add("LowerLeg_Front_"+side, "UpperLeg_Front_"+side, (x,0,0.52), (x,0,0.18))
        add("Paw_Front_"+side, "LowerLeg_Front_"+side, (x,0,0.18), (x,0.16,0.06))
        add("UpperLeg_Back_"+side, "Pelvis", (x,-0.02,0.78), (x,-0.02,0.42))
        add("LowerLeg_Back_"+side, "UpperLeg_Back_"+side, (x,-0.02,0.42), (x,-0.02,0.16))
        add("Paw_Back_"+side, "LowerLeg_Back_"+side, (x,-0.02,0.16), (x,0.14,0.05))
    return b

def main():
    argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    args = parse_common_args(__doc__).parse_args(argv)
    output = args.output or "assets/models/blender/_templates/AnimalRig_3D_template.blend"
    create_armature_template("AnimalRig_3D", "animal", definitions(), output, args.force)

if __name__ == "__main__": main()
