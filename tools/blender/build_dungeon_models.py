#!/usr/bin/env python3
"""Build authored, deformable Project Aether dungeon character meshes on the canonical rigs.

The mesh is volumetric and weighted to the existing armatures. This script does
not turn PNGs into planes and never changes the source rig templates or skins.
"""
import argparse, os, sys, math
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
TEMPLATES = os.path.join(ROOT, "assets", "models", "blender", "_templates")

def material(name, color, metallic=0.0, roughness=0.72):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1.0)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1.0)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = roughness
    return m

def clear_meshes():
    for obj in list(bpy.context.scene.objects):
        if obj.type == "MESH":
            bpy.data.objects.remove(obj, do_unlink=True)

def bind(obj, armature, bone, mat):
    obj.name = bone + "_" + obj.name
    obj.data.materials.append(mat)
    group = obj.vertex_groups.new(name=bone)
    group.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    mod = obj.modifiers.new("Skin_" + armature.name, "ARMATURE")
    mod.object = armature
    mod.use_vertex_groups = True
    return obj

def ellipsoid(name, loc, scale, armature, bone, mat, segments=20, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for face in obj.data.polygons: face.use_smooth = True
    return bind(obj, armature, bone, mat)

def tapered(name, a, b, radius_a, radius_b, armature, bone, mat, vertices=14):
    a, b = Vector(a), Vector(b)
    delta = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius_a, radius2=radius_b,
        depth=delta.length, location=(a+b)*0.5)
    obj = bpy.context.object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = delta.to_track_quat("Z", "Y")
    bevel = obj.modifiers.new("Soft_edges", "BEVEL")
    bevel.width = min(radius_a, radius_b) * 0.18
    bevel.segments = 2
    obj.modifiers.new("Weighted_normals", "WEIGHTED_NORMAL")
    return bind(obj, armature, bone, mat)

def actions(armature, names, bone_names):
    armature.animation_data_create()
    for action_name in names:
        action = bpy.data.actions.new(action_name)
        armature.animation_data.action = action
        for bone_name in bone_names:
            pose = armature.pose.bones.get(bone_name)
            if pose is None: continue
            pose.rotation_mode = "XYZ"
            frames = (1, 20, 40) if action_name == "Idle" else (1, 8, 16, 24)
            for frame in frames:
                pose.rotation_euler = (0,0,0)
                if action_name == "Idle" and frame == 20 and bone_name in ("spine","Torso"):
                    pose.rotation_euler.x = 0.025
                elif action_name == "Walk":
                    swing = 0.38 if frame in (1,16) else -0.38
                    if bone_name in ("Thigh_L","thigh.L"): pose.rotation_euler.x = swing
                    if bone_name in ("Thigh_R","thigh.R"): pose.rotation_euler.x = -swing
                    if bone_name in ("UpperArm_L","upperArm.L"): pose.rotation_euler.x = -swing*.7
                    if bone_name in ("UpperArm_R","upperArm.R"): pose.rotation_euler.x = swing*.7
                    if bone_name in ("UpperLeg_Front_L","UpperLeg_Back_R"): pose.rotation_euler.x = swing*.65
                    if bone_name in ("UpperLeg_Front_R","UpperLeg_Back_L"): pose.rotation_euler.x = -swing*.65
                elif action_name == "Attack":
                    if bone_name in ("UpperArm_R","upperArm.R"): pose.rotation_euler.x = -1.0 if frame == 8 else (0.45 if frame == 16 else 0)
                    if bone_name in ("Forearm_R","forearm.R"): pose.rotation_euler.x = -0.65 if frame == 8 else 0
                    if bone_name in ("Torso","chest"): pose.rotation_euler.x = -0.15 if frame == 8 else 0
                elif action_name == "Hurt":
                    if bone_name in ("Torso","spine"): pose.rotation_euler.x = 0.35 if frame == 8 else 0
                    if bone_name in ("Head","head"): pose.rotation_euler.x = 0.18 if frame == 8 else 0
                elif action_name == "Death":
                    if bone_name in ("Torso","spine"): pose.rotation_euler.x = 0.9 if frame >= 16 else 0.3
                    if bone_name in ("Head","head"): pose.rotation_euler.x = 0.35 if frame >= 16 else 0
                pose.keyframe_insert(data_path="rotation_euler", frame=frame, group=bone_name)
        armature.animation_data.action = None
        track = armature.animation_data.nla_tracks.new()
        track.name = action_name
        track.strips.new(action_name, 1, action)

def humanoid(path, female=False):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(TEMPLATES, "HumanoidRig_3D_AnimationLibrary.blend"))
    clear_meshes()
    rig = bpy.data.objects.get("HumanoidRig_3D")
    if rig is None: raise RuntimeError("HumanoidRig_3D missing from animation library")
    skin = material("Skin_Base", (0.48,0.29,0.19) if not female else (0.66,0.43,0.31))
    cloth = material("Cloth_Base", (0.16,0.24,0.20) if not female else (0.22,0.20,0.31))
    leather = material("Leather_Base", (0.20,0.12,0.07))
    metal = material("Armor_Metal", (0.30,0.34,0.31), .62, .38)
    hair = material("Hair_Base", (0.12,0.075,0.045) if not female else (0.23,0.10,0.055))
    eye = material("Eye_Base", (0.045,0.035,0.025), .05, .3)
    # Tailored torso, tunic, belt and layered shoulder/forearm guards.
    ellipsoid("Pelvis_Core",(0,0,0.94),(0.25 if female else 0.23,0.145,0.19),rig,"pelvis",cloth)
    ellipsoid("Tunic_Torso",(0,0,1.28),(0.28 if female else 0.30,0.17,0.34),rig,"spine",cloth)
    ellipsoid("Chest_Garment",(0,0,1.47),(0.31 if female else 0.34,0.19,0.23),rig,"chest",cloth)
    ellipsoid("Chest_Armor_Plate",(0,.035,1.46),(.23,.205,.15),rig,"chest",metal)
    ellipsoid("Belt",(0,0,1.02),(0.25,0.18,0.055),rig,"pelvis",leather)
    ellipsoid("Neck",(0,0,1.59),(0.095,0.095,0.12),rig,"neck",skin)
    ellipsoid("Head",(0,0.012,1.74),(0.145,0.135,0.19 if not female else 0.18),rig,"head",skin,24,16)
    ellipsoid("Hair_Cap",(0,-0.012,1.86),(0.151,0.14,0.095),rig,"head",hair,20,12)
    for side, x in (("L",.18),("R",-.18)):
        ellipsoid("Shoulder_"+side,(x,0,1.48),(.095 if female else .105,.14,.12),rig,"shoulder."+side,cloth)
        ellipsoid("Shoulder_Armor_"+side,(x,.015,1.51),(.11,.15,.095),rig,"shoulder."+side,metal)
        tapered("UpperSleeve_"+side,(x,0,1.44),(x*1.22,0,1.18),.105,.078,rig,"upperArm."+side,cloth)
        tapered("Forearm_"+side,(x*1.22,0,1.18),(x*1.25,.01,.96),.078,.06,rig,"forearm."+side,leather)
        ellipsoid("Forearm_Guard_"+side,(x*1.24,.045,1.08),(.065,.085,.15),rig,"forearm."+side,metal)
        ellipsoid("Glove_"+side,(x*1.25,.02,.93),(.07,.075,.075),rig,"hand."+side,leather)
        tapered("Thigh_"+side,(x*.58,0,.88),(x*.68,0,.49),.105,.075,rig,"thigh."+side,cloth)
        tapered("Shin_Greave_"+side,(x*.68,0,.48),(x*.68,.01,.14),.075,.055,rig,"shin."+side,leather)
        ellipsoid("Boot_"+side,(x*.68,.07,.09),(.09,.17,.075),rig,"foot."+side,leather)
        ellipsoid("Eye_"+side,(x*.43,.135,1.77),(.018,.012,.022),rig,"eye."+side,eye,12,8)
        ellipsoid("Brow_"+side,(x*.43,.13,1.805),(.035,.018,.012),rig,"brow."+side,hair,12,8)
    # All hairstyle variants are separate head-weighted meshes; runtime selects one.
    ellipsoid("HairStyle_short",(0,-.105,1.78),(.145,.085,.15),rig,"head",hair)
    ellipsoid("HairStyle_medium",(0,-.115,1.70),(.15,.095,.22),rig,"head",hair)
    ellipsoid("HairStyle_long",(0,-.12,1.58),(.15,.10,.34),rig,"head",hair)
    ellipsoid("HairStyle_tied",(0,-.22,1.76),(.085,.13,.085),rig,"head",hair)
    for braid_index in range(4):
        ellipsoid("HairStyle_braid_"+str(braid_index),(0,-.18,1.72-braid_index*.075),(.055,.07,.07),rig,"head",hair,12,8)
    ellipsoid("Accessory_Headband",(0,.005,1.83),(.155,.145,.025),rig,"head",leather,20,10)
    ellipsoid("Accessory_Hood",(0,-.11,1.77),(.19,.15,.18),rig,"head",cloth,20,12)
    bpy.context.scene.frame_set(1)
    os.makedirs(os.path.dirname(path),exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=path)

def monster(path, boss=False):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(TEMPLATES, "MonsterRig_3D_template.blend"))
    clear_meshes()
    rig = bpy.data.objects.get("MonsterRig_3D")
    green = material("Goblin_Skin", (0.20,0.36,0.13) if not boss else (0.34,0.16,0.11))
    hide = material("Goblin_Leather", (0.18,0.12,0.07))
    armor = material("Goblin_Iron", (0.24,0.27,0.24), .58, .42)
    amber = material("Goblin_Eyes", (0.95,0.48,0.06), .1, .25)
    scale = 1.0 if not boss else 1.18
    ellipsoid("Hips",(0,0,.98),(.27,.17,.22),rig,"Hips",hide)
    ellipsoid("Torso",(0,0,1.42),(.31*scale,.19,.43*scale),rig,"Torso",green,24,16)
    ellipsoid("Chest_Armor",(0,-.015,1.48),(.33*scale,.205,.25),rig,"Torso",armor)
    ellipsoid("Head",(0,.02,1.88*scale),(.22*scale,.18,.23*scale),rig,"Head",green,24,16)
    ellipsoid("Jaw",(0,.13,1.77*scale),(.17,.12,.10),rig,"Jaw",green)
    for side,x in (("L",.24),("R",-.24)):
        ellipsoid("Eye_"+side,(x*.48,.178,1.93*scale),(.035,.018,.026),rig,"Head",amber,12,8)
        tapered("Ear_"+side,(x*.55,0,1.90*scale),(x*1.55,.015,2.0*scale),.07,.008,rig,"Head",green,12)
        tapered("Arm_"+side,(x*1.35,0,1.60*scale),(x*1.62,.015,1.20*scale),.12,.09,rig,"UpperArm_"+side,green)
        tapered("Forearm_"+side,(x*1.62,.015,1.20*scale),(x*1.68,.09,0.94*scale),.09,.07,rig,"Forearm_"+side,green)
        ellipsoid("Claw_"+side,(x*1.68,.12,.90*scale),(.09,.10,.08),rig,"Claw_"+side,hide)
        tapered("Leg_"+side,(x*.8,0,1.0*scale),(x*.9,.02,.48*scale),.13,.09,rig,"Thigh_"+side,green)
        tapered("Shin_"+side,(x*.9,.02,.48*scale),(x*.9,.10,.12),.09,.07,rig,"Shin_"+side,green)
        ellipsoid("Foot_"+side,(x*.9,.16,.08),(.13,.22,.08),rig,"Foot_"+side,hide)
    ellipsoid("Shoulder_Plate_L",(.36,0,1.58),(.15,.18,.14),rig,"UpperArm_L",armor)
    ellipsoid("Shoulder_Plate_R",(-.36,0,1.58),(.15,.18,.14),rig,"UpperArm_R",armor)
    actions(rig,["Idle","Walk","Attack","Hurt","Death"],["Root","Hips","Torso","Head","UpperArm_L","UpperArm_R","Forearm_L","Forearm_R","Thigh_L","Thigh_R","Shin_L","Shin_R"])
    bpy.context.scene.frame_set(1)
    os.makedirs(os.path.dirname(path),exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=path)

def rat(path):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(TEMPLATES, "AnimalRig_3D_template.blend"))
    clear_meshes()
    rig = bpy.data.objects.get("AnimalRig_3D")
    fur = material("Dungeon_Rat_Fur",(0.24,0.20,0.16))
    belly = material("Dungeon_Rat_Belly",(0.43,0.34,0.25))
    pink = material("Dungeon_Rat_Ears",(0.48,0.22,0.19))
    eyes = material("Dungeon_Rat_Eyes",(0.025,0.015,0.01),.1,.25)
    ellipsoid("Body",(0,-.01,.78),(.24,.42,.24),rig,"Spine",fur)
    ellipsoid("Belly",(0,.03,.65),(.18,.32,.14),rig,"Spine",belly)
    ellipsoid("Head",(0,.30,1.12),(.18,.20,.17),rig,"Head",fur)
    ellipsoid("Snout",(0,.48,1.06),(.09,.13,.07),rig,"Head",belly)
    ellipsoid("Tail",(0,-.43,.69),(.045,.34,.045),rig,"Tail_01",pink)
    for side,x in (("L",.13),("R",-.13)):
        ellipsoid("Ear_"+side,(x,.28,1.26),(.07,.045,.09),rig,"Head",pink)
        ellipsoid("Eye_"+side,(x*.7,.46,1.16),(.022,.018,.022),rig,"Head",eyes,12,8)
        for front in ("Front","Back"):
            bone=("UpperLeg_"+front+"_"+side)
            lower=("LowerLeg_"+front+"_"+side)
            paw=("Paw_"+front+"_"+side)
            z= .245
            y= .20 if front=="Front" else -.28
            ellipsoid("Leg_"+front+"_"+side,(x,y,z),(.055,.10,.10),rig,bone,fur)
            ellipsoid("Paw_"+front+"_"+side,(x,y+.06,z-.14),(.07,.12,.05),rig,paw,belly)
    actions(rig,["Idle","Walk"],["Root","Pelvis","Spine","Neck","Head","Tail_01","UpperLeg_Front_L","UpperLeg_Front_R","UpperLeg_Back_L","UpperLeg_Back_R"])
    bpy.context.scene.frame_set(1)
    os.makedirs(os.path.dirname(path),exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=path)


def static_lootables(out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    wood = material("Loot_Wood",(0.20,0.105,0.045),0.0,.82)
    iron = material("Loot_Iron",(0.25,0.29,0.28),.72,.35)
    def cube(name,loc,scale,mat,bevel=.025):
        bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
        o=bpy.context.object;o.name=name;o.dimensions=scale
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        o.data.materials.append(mat)
        if bevel:
            b=o.modifiers.new("Worn_edges","BEVEL");b.width=bevel;b.segments=2
            o.modifiers.new("Weighted_normals","WEIGHTED_NORMAL")
        return o
    def export(path):
        os.makedirs(os.path.dirname(path),exist_ok=True)
        bpy.ops.object.select_all(action="SELECT")
        bpy.ops.export_scene.gltf(filepath=path,export_format="GLB",use_selection=True,export_apply=True)
        if not os.path.isfile(path) or os.path.getsize(path) < 1024:
            raise RuntimeError("Static dungeon GLB export failed: " + path)
    cube("Chest_Body",(0,0,.28),(.95,.62,.50),wood,.07)
    cube("Chest_Lid",(0,0,.59),(.99,.66,.20),wood,.08)
    cube("Chest_Front_Band",(0,.316,.30),(.11,.025,.56),iron,.012)
    cube("Chest_Left_Band",(-.34,0,.30),(.045,.64,.55),iron,.01)
    cube("Chest_Right_Band",(.34,0,.30),(.045,.64,.55),iron,.01)
    cube("Chest_Latch",(0,.345,.46),(.16,.035,.13),iron,.012)
    export(os.path.join(out,"lootables","wooden_chest.glb"))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bone = material("Remains_Bone",(0.57,0.49,0.34),0.0,.9)
    cloth = material("Remains_Cloth",(0.13,0.16,0.12),0.0,.95)
    def bone_piece(name,a,b,r):
        a,b=Vector(a),Vector(b);d=b-a
        bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=r,radius2=r*.78,depth=d.length,location=(a+b)*.5)
        o=bpy.context.object;o.name=name;o.rotation_mode="QUATERNION";o.rotation_quaternion=d.to_track_quat("Z","Y");o.data.materials.append(bone)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=1,location=(0,.18,.22))
    skull=bpy.context.object;skull.name="Adventurer_Skull";skull.scale=(.15,.18,.13);skull.data.materials.append(bone)
    bone_piece("Spine",(0,-.05,.18),(0,.14,.18),.055)
    bone_piece("Femur_L",(-.06,-.02,.15),(-.22,-.35,.08),.045)
    bone_piece("Femur_R",(.06,-.02,.15),(.24,-.32,.08),.045)
    bone_piece("Arm_L",(-.10,.10,.18),(-.32,.28,.07),.03)
    bone_piece("Arm_R",(.10,.10,.18),(.32,.26,.07),.03)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=1,location=(0,-.05,.08))
    cloak=bpy.context.object;cloak.name="Torn_Travel_Cloak";cloak.scale=(.38,.28,.08);cloak.data.materials.append(cloth)
    export(os.path.join(out,"lootables","adventurer_remains.glb"))


def static_dungeon_fauna(out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    fur = material("Bat_Fur",(0.10,0.085,0.075),0.0,.9)
    wing = material("Bat_Wing",(0.19,0.12,0.11),0.0,.88)
    def sphere(name,loc,scale,mat):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=1,location=loc)
        o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(mat)
        for f in o.data.polygons:f.use_smooth=True
        return o
    def wing_mesh(name,side):
        x=1 if side=="L" else -1
        verts=[(x*.10,0,.30),(x*.48,-.02,.68),(x*.92,-.02,.52),(x*.78,-.02,.12),(x*.42,-.02,.02)]
        faces=[(0,1,2,3,4)]
        mesh=bpy.data.meshes.new(name+"_Mesh");mesh.from_pydata(verts,[],faces);mesh.materials.append(wing)
        obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
        solid=obj.modifiers.new("Wing_membrane","SOLIDIFY");solid.thickness=.018
        return obj
    sphere("Bat_Body",(0,0,.30),(.16,.25,.17),fur)
    sphere("Bat_Head",(0,.18,.39),(.12,.12,.12),fur)
    for side,x in (("L",.07),("R",-.07)):
        sphere("Bat_Ear_"+side,(x,.18,.50),(.045,.04,.10),fur)
        wing_mesh("Bat_Wing_"+side,side)
    os.makedirs(os.path.join(out,"animals"),exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bat_path=os.path.join(out,"animals","dungeon_bat.glb")
    bpy.ops.export_scene.gltf(filepath=bat_path,export_format="GLB",use_selection=True,export_apply=True)
    if not os.path.isfile(bat_path) or os.path.getsize(bat_path)<1024: raise RuntimeError("Bat GLB export failed.")

    bpy.ops.wm.read_factory_settings(use_empty=True)
    shell=material("Spider_Chitin",(0.10,0.12,0.11),.22,.48)
    eyes=material("Spider_Eyes",(0.75,0.20,0.08),.12,.25)
    sphere("Spider_Cephalothorax",(0,.12,.34),(.20,.24,.18),shell)
    sphere("Spider_Abdomen",(0,-.24,.35),(.28,.34,.22),shell)
    for side,x in (("L",.06),("R",-.06)):
        for j in range(4):
            y=.18-j*.16
            outer=x*(.45+.07*(j%2))
            knee=(x*.34,y-.05,.24)
            foot=(outer,y-.20,.045)
            a=Vector((x*.13,y,.34));b=Vector(knee);d=b-a
            bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.035,radius2=.025,depth=d.length,location=(a+b)*.5)
            seg=bpy.context.object;seg.name="Spider_Leg_"+side+str(j)+"_Upper";seg.rotation_mode="QUATERNION";seg.rotation_quaternion=d.to_track_quat("Z","Y");seg.data.materials.append(shell)
            a=b;d=Vector(foot)-a
            bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.026,radius2=.012,depth=d.length,location=(a+Vector(foot))*.5)
            seg=bpy.context.object;seg.name="Spider_Leg_"+side+str(j)+"_Lower";seg.rotation_mode="QUATERNION";seg.rotation_quaternion=d.to_track_quat("Z","Y");seg.data.materials.append(shell)
    for i in range(4):
        x=(i-1.5)*.07
        sphere("Spider_Eye_"+str(i),(x,.31,.43),(.025,.025,.025),eyes)
    bpy.ops.object.select_all(action="SELECT")
    spider_path=os.path.join(out,"animals","dungeon_spider.glb")
    bpy.ops.export_scene.gltf(filepath=spider_path,export_format="GLB",use_selection=True,export_apply=True)
    if not os.path.isfile(spider_path) or os.path.getsize(spider_path)<1024: raise RuntimeError("Spider GLB export failed.")

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--output-root",default="assets/models/blender")
    args=parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    out=os.path.abspath(args.output_root)
    humanoid(os.path.join(out,"humanoids","player_male.blend"),False)
    humanoid(os.path.join(out,"humanoids","player_female.blend"),True)
    monster(os.path.join(out,"monsters","goblin.blend"),False)
    monster(os.path.join(out,"monsters","hobgoblin.blend"),True)
    rat(os.path.join(out,"animals","dungeon_rat.blend"))
    static_lootables(os.path.join(ROOT,"assets","glb"))
    static_dungeon_fauna(os.path.join(ROOT,"assets","glb"))

if __name__=="__main__": main()
