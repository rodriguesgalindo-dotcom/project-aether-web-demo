#!/usr/bin/env python3
"""Create the canonical quadruped MountRig_3D armature template (no mesh)."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_template_common import create_armature_template, parse_common_args

def definitions():
    # Blender Z-up, meters. Hooves touch Z=0; saddle socket is non-deforming.
    b = []
    def add(n, p, h, t, deform=True): b.append((n, p, h, t, deform))
    add("Root", None, (0,0,0.08), (0,0,0.22), False)
    add("Pelvis", "Root", (0,0,0.92), (0,0,1.12))
    add("Spine", "Pelvis", (0,0,1.12), (0,0,1.58))
    add("Saddle_Socket", "Spine", (0,0.0,1.58), (0,0.12,1.62), False)
    add("Neck", "Spine", (0,0,1.58), (0,0.22,1.92))
    add("Head", "Neck", (0,0.22,1.92), (0,0.38,2.16))
    add("Tail_Base", "Pelvis", (0,-0.04,1.02), (0,-0.38,0.88))
    for side, x in (("L",0.25),("R",-0.25)):
        add("UpperLeg_Front_"+side, "Spine", (x,0,1.38), (x,0,0.86))
        add("LowerLeg_Front_"+side, "UpperLeg_Front_"+side, (x,0,0.86), (x,0,0.36))
        add("Hoof_Front_"+side, "LowerLeg_Front_"+side, (x,0,0.36), (x,0.16,0.06))
        add("UpperLeg_Back_"+side, "Pelvis", (x,-0.04,0.98), (x,-0.04,0.58))
        add("LowerLeg_Back_"+side, "UpperLeg_Back_"+side, (x,-0.04,0.58), (x,-0.04,0.30))
        add("Hoof_Back_"+side, "LowerLeg_Back_"+side, (x,-0.04,0.30), (x,0.12,0.06))
    return b

def main():
    argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    args = parse_common_args(__doc__).parse_args(argv)
    output = args.output or "assets/models/blender/_templates/MountRig_3D_template.blend"
    create_armature_template("MountRig_3D", "mount", definitions(), output, args.force)

if __name__ == "__main__": main()
