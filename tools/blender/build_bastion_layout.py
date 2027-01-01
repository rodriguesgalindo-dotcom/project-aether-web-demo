"""Builds the non-rendering Blender layout scaffold for the canonical Bastion map.

Run from the repository root:
  blender --background --python tools/blender/build_bastion_layout.py

This creates named collections, snap sockets, layer anchors and simplified collision
proxies. It deliberately does NOT invent final art meshes or replace approved RGBA assets.
"""
import json
import math
import os
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MAP_PATH = os.path.join(ROOT, "assets", "sprites", "world", "maps", "bastion_of_aether.json")
OUTPUT_PATH = os.path.join(ROOT, "assets", "models", "blender", "Bastiao_Aether_layout_scaffold.blend")

with open(MAP_PATH, "r", encoding="utf-8") as handle:
    DATA = json.load(handle)

ARCH = DATA["architecture"]
if DATA.get("map_id") != "bastion_of_aether" or ARCH.get("layout_model") != "concentric_stepped_cube":
    raise RuntimeError("Canonical stepped-cube Bastion layout is missing.")

COLLECTION_NAMES = [
    "00_PRACA_ANCHORS",
    "01_TIJOLO_MODULAR",
    "02_TERRA_MODULAR",
    "03_PROPS_CAMPFIRE",
    "04_COLLIDERS",
]
for collection in list(bpy.data.collections):
    if collection.name in COLLECTION_NAMES or collection.name == "BASTIAO_AETHER_LAYOUT":
        bpy.data.collections.remove(collection)

root = bpy.data.collections.new("BASTIAO_AETHER_LAYOUT")
bpy.context.scene.collection.children.link(root)
COLLECTIONS = {}
for name in COLLECTION_NAMES:
    collection = bpy.data.collections.new(name)
    root.children.link(collection)
    COLLECTIONS[name] = collection

def link_object(obj, collection_name):
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    COLLECTIONS[collection_name].objects.link(obj)
    return obj

def empty(name, location, collection_name, display="PLAIN_AXES", size=0.65):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = display
    obj.empty_display_size = size
    obj.location = (float(location[0]), float(location[1]), float(location[2]) if len(location) > 2 else 0.0)
    link_object(obj, collection_name)
    return obj

def box_proxy(name, center, length, width, height, angle, collection_name="04_COLLIDERS"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(center[0], center[1], height * 0.5))
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = (length, width, height)
    obj.rotation_euler[2] = angle
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.display_type = "WIRE"
    obj.hide_render = True
    obj["aether_collision_proxy"] = True
    obj["source_map"] = DATA["map_id"]
    link_object(obj, collection_name)
    return obj

# Layer boundaries and fixed camera/navigation anchors.
plaza = ARCH["central_plaza"]
empty("ANCHOR_BRAZIER_PLAZA", [0, 0, 0], "00_PRACA_ANCHORS", "CIRCLE", plaza["radius_m"])
empty("ANCHOR_PLAZA_CLEARANCE_14M", [0, 0, 0.03], "00_PRACA_ANCHORS", "CIRCLE", plaza["clear_radius_m"])
for layer in ARCH["layers"]:
    empty("LAYER_" + layer["id"].upper(), [0, 0, layer["elevation_m"]], "00_PRACA_ANCHORS", "CUBE", layer["outer_radius_m"])
    empty("RING_INNER_" + layer["id"].upper(), [0, 0, layer["elevation_m"]], "00_PRACA_ANCHORS", "CIRCLE", layer["inner_radius_m"])
    empty("RING_OUTER_" + layer["id"].upper(), [0, 0, layer["elevation_m"]], "00_PRACA_ANCHORS", "CIRCLE", layer["outer_radius_m"])

for location in DATA.get("locations", []):
    target = "00_PRACA_ANCHORS" if location.get("layer") == "layer_0" else ("01_TIJOLO_MODULAR" if location.get("layer") == "layer_1" else "02_TERRA_MODULAR")
    anchor = empty("LOCATION_" + location["id"].upper(), [*location["position"], 0], target, "CUBE", 1.0)
    anchor["service_id"] = location["id"]
    anchor["layer"] = location.get("layer", "unassigned")
    socket_offsets = {
        "socket_N": (0.0, -1.0, 0.0),
        "socket_S": (0.0, 1.0, 0.0),
        "socket_E": (1.0, 0.0, 0.0),
        "socket_W": (-1.0, 0.0, 0.0),
        "door_pivot": (0.0, 0.0, 0.0),
        "roof_cut_height": (0.0, 0.0, 3.0),
    }
    for socket in ARCH["modular_kit"]["sockets"]:
        offset = socket_offsets.get(socket, (0.0, 0.0, 0.0))
        socket_location = [location["position"][0] + offset[0], location["position"][1] + offset[1], offset[2]]
        socket_obj = empty("SOCKET_" + location["id"].upper() + "_" + socket.upper(), socket_location, target, "PLAIN_AXES", 0.25)
        socket_obj["snap_grid_m"] = ARCH["modular_kit"]["grid_m"]
        socket_obj["socket_type"] = socket

empty("PROP_MEDIUM_BRAZIER_ORIGIN", [0, 0, 0], "03_PROPS_CAMPFIRE", "SPHERE", 0.9)
empty("PROP_BRAZIER_LIGHT_ORIGIN", [0, 0, 1.8], "03_PROPS_CAMPFIRE", "SPHERE", 0.25)

# Gate/tower snap points and collision-only wall segments.
for tower in DATA["perimeter"]["watchtowers"]:
    empty("TOWER_" + tower["id"].upper(), [*tower["position"], 0], "02_TERRA_MODULAR", "CUBE", 2.5)
    x, y = tower["position"]
    box_proxy("COLLIDER_" + tower["id"].upper(), (x, y), 5.0, 5.0, 6.0, 0.0)
gate = DATA["perimeter"]["gate"]
empty("GATE_PIVOT_MAIN", [*gate["center"], 0], "02_TERRA_MODULAR", "CUBE", 1.0)
for segment in DATA["perimeter"].get("wall_segments", []):
    start, end = segment["from"], segment["to"]
    dx, dy = end[0] - start[0], end[1] - start[1]
    length = math.hypot(dx, dy)
    if length < 0.01:
        continue
    center = ((start[0] + end[0]) * 0.5, (start[1] + end[1]) * 0.5)
    box_proxy("COLLIDER_WALL_" + segment["id"].upper(), center, length, 1.8, 3.0, math.atan2(dy, dx))

for rig_name in ARCH.get("moving_rigs", []):
    empty("RIG_ANCHOR_" + rig_name.upper(), [0, 0, 0], "03_PROPS_CAMPFIRE" if rig_name == "articulated_brazier" else "02_TERRA_MODULAR", "ARROWS", 0.8)

scene = bpy.context.scene
scene["aether_map_id"] = DATA["map_id"]
scene["aether_layout_schema"] = DATA["schema_version"]
scene["aether_art_policy"] = "No placeholder render meshes; approved RGBA assets remain authoritative."
scene["aether_modular_grid_m"] = ARCH["modular_kit"]["grid_m"]
scene["aether_layout_source"] = "assets/sprites/world/maps/bastion_of_aether.json"
scene.render.engine = "BLENDER_EEVEE_NEXT"
bpy.ops.wm.save_as_mainfile(filepath=OUTPUT_PATH)
print("Bastiao Aether layout scaffold saved:", OUTPUT_PATH)
print("Collections:", ", ".join(COLLECTION_NAMES))
print("Locations:", len(DATA.get("locations", [])), "| NPC anchors:", len(DATA.get("npc_roster", [])))
print("Collision proxies:", sum(1 for obj in bpy.data.objects if obj.get("aether_collision_proxy")))
