#!/usr/bin/env python3
"""Create the canonical winged/tail biped MonsterRig_3D armature template (no mesh).

This is one monster archetype only. Serpentine, arachnid, cephalopod, aquatic,
amorphous, gelatinous-cube, hydra and mimic anatomies keep their specialized
runtime contracts in src/engine/creatures/rigFactory.js.
"""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_template_common import create_armature_template, parse_common_args

def definitions():
    # Blender Z-up, meters. Root at ground center; sockets/wing bones are
    # explicit rig controls, not substitutes for a final creature mesh.
    b = []
    def add(n, p, h, t, deform=True): b.append((n, p, h, t, deform))
    add("Root", None, (0,0,0.08), (0,0,0.24), False)
    add("Hips", "Root", (0,0,0.92), (0,0,1.12))
    add("Torso", "Hips", (0,0,1.12), (0,0,1.72))
    add("Head", "Torso", (0,0,1.72), (0,0,2.02))
    add("Jaw", "Head", (0,0,1.78), (0,0.16,1.72))
    add("Tail_01", "Hips", (0,-0.02,1.08), (0,-0.42,0.94))
    for side, x in (("L",0.24),("R",-0.24)):
        add("Thigh_"+side, "Hips", (x,0,1.04), (x,0,0.58))
        add("Shin_"+side, "Thigh_"+side, (x,0,0.58), (x,0,0.18))
        add("Foot_"+side, "Shin_"+side, (x,0,0.18), (x,0.18,0.06))
        add("UpperArm_"+side, "Torso", (x*1.6,0,1.62), (x*2.0,0,1.22))
        add("Forearm_"+side, "UpperArm_"+side, (x*2.0,0,1.22), (x*2.15,0.02,0.92))
        add("Claw_"+side, "Forearm_"+side, (x*2.15,0.02,0.92), (x*2.18,0.16,0.82))
    add("Wing_L_01", "Torso", (0.12,-0.02,1.66), (0.78,-0.02,1.92))
    add("Wing_R_01", "Torso", (-0.12,-0.02,1.66), (-0.78,-0.02,1.92))
    return b

def main():
    argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    args = parse_common_args(__doc__).parse_args(argv)
    output = args.output or "assets/models/blender/_templates/MonsterRig_3D_template.blend"
    create_armature_template("MonsterRig_3D", "monster-biped-winged", definitions(), output, args.force)

if __name__ == "__main__": main()
