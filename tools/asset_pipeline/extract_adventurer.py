#!/usr/bin/env python3
"""Non-destructive Adventurer sheet extraction for Project Aether."""
from __future__ import annotations
import argparse, json, math
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

SOURCE_FILES = {
    "portraits": "1798334710551.png",
    "idle": "1798334714929.png",
    "actions": "1798334718085.png",
    "directional": "1798334722265.png",
}
IDLE_ROWS = [
    (198, 383, 380, "male_idle"),
    (475, 685, 677, "male_stretch_rest"),
    (800, 990, 987, "female_idle"),
    (1075, 1290, 1285, "female_stretch_rest"),
]
ACTION_ROWS = [
    (174, 382, 379, "male_weapon_ready"),
    (477, 663, 660, "male_run"),
    (768, 975, 972, "female_weapon_ready"),
    (1070, 1260, 1257, "female_run"),
]
DIRECTION_ROWS = [
    (130, 265, 256, "male_north"),
    (285, 415, 400, "male_northeast_east"),
    (430, 560, 552, "male_south_southeast"),
    (580, 710, 697, "male_west_northwest"),
    (745, 875, 869, "female_north"),
    (895, 1025, 1014, "female_northeast_east"),
    (1040, 1175, 1167, "female_south_southeast"),
    (1195, 1344, 1311, "female_west_northwest"),
]

def read_rgba(path: Path) -> np.ndarray:
    im = Image.open(path).convert("RGBA")
    if im.size != (756, 1344):
        raise ValueError(f"{path.name}: expected 756x1344, got {im.size}")
    return np.array(im, dtype=np.uint8)

def clean_region(region: np.ndarray) -> np.ndarray:
    rgba = region.copy()
    alpha = rgba[:, :, 3]
    core = (alpha >= 128).astype(np.uint8)
    if not core.any():
        raise ValueError("empty frame region")
    support = cv2.dilate(core, np.ones((5, 5), np.uint8), iterations=1).astype(bool)
    rgba[:, :, 3] = np.where(support, alpha, 0).astype(np.uint8)
    rgb = rgba[:, :, :3].astype(np.int16)
    saturation = rgb.max(axis=2) - rgb.min(axis=2)
    value = rgb.mean(axis=2)
    h, _ = alpha.shape
    warm_seed = ((saturation >= 24) & (alpha >= 128)).astype(np.uint8)
    near_body = cv2.dilate(warm_seed, np.ones((11, 11), np.uint8), iterations=1).astype(bool)
    yy = np.arange(h)[:, None]
    shadow = (yy >= int(h * 0.78)) & (saturation < 22) & (value < 105) & (alpha > 0) & (~near_body)
    rgba[shadow, 3] = 0
    return rgba

def trim_with_pivot(region: np.ndarray, pivot: tuple[float, float], margin: int = 2):
    clean = clean_region(region)
    ys, xs = np.where(clean[:, :, 3] > 0)
    if len(xs) == 0:
        raise ValueError("frame became empty after cleanup")
    x0=max(0,int(xs.min())-margin); y0=max(0,int(ys.min())-margin)
    x1=min(clean.shape[1],int(xs.max())+1+margin); y1=min(clean.shape[0],int(ys.max())+1+margin)
    return clean[y0:y1,x0:x1].copy(), (pivot[0]-x0,pivot[1]-y0)

def component_boxes(region: np.ndarray, min_area: int = 1400):
    core = (region[:, :, 3] >= 128).astype(np.uint8)
    count, _, stats, _ = cv2.connectedComponentsWithStats(core, 8)
    boxes=[]
    for i in range(1,count):
        x,y,w,h,area=map(int,stats[i])
        if area>=min_area: boxes.append((x,y,x+w,y+h,area))
    return sorted(boxes,key=lambda b:(b[1],b[0]))

def pack_sequence(frames, out_path: Path, fps: int = 8, loop: bool = True) -> dict:
    left=max(p[0] for _,p in frames)
    right=max(max(0,im.shape[1]-p[0]) for im,p in frames)
    up=max(p[1] for _,p in frames)
    down=max(max(0,im.shape[0]-p[1]) for im,p in frames)
    half_width=max(left,right)
    cell_w=int(math.ceil(2*half_width+4))
    if cell_w % 2: cell_w += 1
    cell_h=int(math.ceil(up+down+4))
    pivot=(cell_w//2,int(math.ceil(up))+2)
    visible_width=max(im.shape[1] for im,_ in frames)
    visible_height=max(im.shape[0] for im,_ in frames)
    atlas=Image.new("RGBA",(cell_w*len(frames),cell_h),(0,0,0,0))
    records=[]
    for i,(frame,p) in enumerate(frames):
        x=int(round(pivot[0]-p[0])); y=int(round(pivot[1]-p[1]))
        canvas=Image.new("RGBA",(cell_w,cell_h),(0,0,0,0))
        canvas.alpha_composite(Image.fromarray(frame),(x,y))
        atlas.alpha_composite(canvas,(i*cell_w,0))
        records.append({"frame":i,"rect":[i*cell_w,0,cell_w,cell_h],
                        "content_rect":[i*cell_w+x,y,frame.shape[1],frame.shape[0]],
                        "pivot_px":list(pivot)})
    atlas.save(out_path,format="PNG",optimize=True)
    return {"file":out_path.name,"cols":len(frames),"rows":1,"frame_width":cell_w,
            "frame_height":cell_h,"visible_width":visible_width,"visible_height":visible_height,
            "width":cell_w*len(frames),"height":cell_h,"fps":fps,"loop":loop,
            "pivot":list(pivot),"frames":records}

def variant_family(sequence: str) -> tuple[str,str]:
    variant="female" if sequence.startswith("female_") else "male"
    if any(k in sequence for k in ("north","northeast_east","south_southeast","west_northwest")):
        family="directional"
    elif "idle" in sequence or "stretch" in sequence:
        family="idle"
    else:
        family="actions"
    return variant,family

def extract_directional(sheet: np.ndarray, output_dir: Path) -> list[dict]:
    results=[]
    for y0,y1,anchor_y,sequence in DIRECTION_ROWS:
        row=sheet[y0:y1]
        boxes=component_boxes(row,min_area=1400)
        if len(boxes)!=12:
            raise ValueError(f"{sequence}: expected 12 frame cores, found {len(boxes)}")
        frames=[]; source_boxes=[]
        for i,(bx0,by0,bx1,by1,_area) in enumerate(sorted(boxes,key=lambda b:b[0])):
            sx0=max(0,bx0-2); sx1=min(sheet.shape[1],bx1+2)
            sy0=max(0,y0+by0-2); sy1=anchor_y
            if sy1<=sy0: raise ValueError(f"invalid baseline for {sequence} frame {i+1}")
            region=sheet[sy0:sy1,sx0:sx1]
            center_x=52.0+i*59.1
            frame,pivot=trim_with_pivot(region,(center_x-sx0,anchor_y-sy0),margin=0)
            frames.append((frame,pivot)); source_boxes.append([sx0,sy0,sx1,sy1])
        variant,family=variant_family(sequence)
        folder=output_dir/variant/family; folder.mkdir(parents=True,exist_ok=True)
        name=sequence.replace(variant+"_","")+".png"
        meta=pack_sequence(frames,folder/name,fps=8,loop=True)
        meta.update({"sequence":sequence,"appearance":variant,"source_row_y":[y0,y1],
                     "source_anchor_y":anchor_y,"source_frame_bounds_xyxy":source_boxes})
        results.append(meta)
    return results

def extract_cell_sequence(sheet: np.ndarray, y0: int, y1: int, anchor_y: int,
                          sequence: str, x_centers: list[float], half_width: float,
                          output_dir: Path, fps: int, loop: bool) -> dict:
    frames=[]
    for center in x_centers:
        x0=max(0,int(math.floor(center-half_width))); x1=min(sheet.shape[1],int(math.ceil(center+half_width)))
        region=sheet[y0:anchor_y,x0:x1]
        frame,pivot=trim_with_pivot(region,(center-x0,anchor_y-y0),margin=0)
        frames.append((frame,pivot))
    variant,family=variant_family(sequence)
    folder=output_dir/variant/family; folder.mkdir(parents=True,exist_ok=True)
    name=sequence.replace(variant+"_","")+".png"
    meta=pack_sequence(frames,folder/name,fps=fps,loop=loop)
    meta.update({"sequence":sequence,"appearance":variant,"source_row_y":[y0,y1],
                 "source_anchor_y":anchor_y})
    return meta

def extract_portraits(sheet: np.ndarray, output_dir: Path) -> list[dict]:
    results=[]
    xs=[267,426,585]; ys=[181,443,795,1057]
    labels=["neutral","confident","determined","injured","shocked","exhausted"]
    for variant,row_start in [("male",0),("female",2)]:
        folder=output_dir/variant/"portrait"; folder.mkdir(parents=True,exist_ok=True)
        for i,label in enumerate(labels):
            row=row_start+(i//3); col=i%3
            x0=xs[col]; y0=ys[row]
            region=sheet[y0+6:y0+209,x0+6:x0+140]
            clean=clean_region(region)
            ys0,xs0=np.where(clean[:,:,3]>0)
            if len(xs0)==0: raise ValueError(f"portrait {variant}/{label} empty")
            bx0=max(0,int(xs0.min())-2); by0=max(0,int(ys0.min())-2)
            bx1=min(clean.shape[1],int(xs0.max())+3); by1=min(clean.shape[0],int(ys0.max())+3)
            frame=clean[by0:by1,bx0:bx1]
            path=folder/f"{label}.png"; Image.fromarray(frame).save(path,optimize=True)
            results.append({"appearance":variant,"expression":label,
                            "file":str(path.relative_to(output_dir)).replace("\\","/"),
                            "width":frame.shape[1],"height":frame.shape[0],
                            "source_bbox_xyxy":[x0+6+bx0,y0+6+by0,x0+6+bx1,y0+6+by1]})
    return results

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--source",type=Path,required=True)
    ap.add_argument("--output",type=Path,required=True)
    args=ap.parse_args()
    sheets={k:read_rgba(args.source/v) for k,v in SOURCE_FILES.items()}
    out=args.output; out.mkdir(parents=True,exist_ok=True)
    sequences=extract_directional(sheets["directional"],out)
    idle_centers=[55.5+i*59.1 for i in range(12)]
    for y0,y1,anchor,name in IDLE_ROWS:
        sequences.append(extract_cell_sequence(sheets["idle"],y0,y1,anchor,name,
                          idle_centers,29.5,out,fps=6,loop=("stretch" not in name)))
    action_centers=[56+i*59.1 for i in range(12)]
    for y0,y1,anchor,name in ACTION_ROWS:
        sequences.append(extract_cell_sequence(sheets["actions"],y0,y1,anchor,name,
                          action_centers,35.5,out,fps=8,loop=("run" in name)))
    portraits=extract_portraits(sheets["portraits"],out)
    manifest={"schema_version":1,"asset_set":"adventurer","source_dimensions":[756,1344],
      "source_directory":"../source","source_preserved":True,
      "extraction":"alpha-core support masks with measured row/cell bounds and stable source-space pivots",
      "cleanup":"preserve original antialiasing; remove neutral presentation shadows and labels outside measured frame bounds",
      "pivot_convention":"stable feet-center per sequence; all frames share a source-space ground baseline",
      "appearances":["male","female"],"sequences":sequences,"portraits":portraits,
      "limitations":["Hair-style and accessory variants are not present in source art and are not synthesized.",
      "Skin/hair/eye/outfit recoloring is renderer-level and requires visual QA before production.",
      "Directional rows retain the source's four grouped direction labels per appearance; do not invent eight independent cycles."]}
    (out/"adventurer_manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    source_manifest=out/"asset_manifest.json"
    if source_manifest.exists():
        data=json.loads(source_manifest.read_text(encoding="utf-8"))
        data["status"]="threejs_preview_integrated_pending_browser_and_device_qa"
        data["derived_manifest"]="adventurer_manifest.json"
        data["integration"]["note"]="The RGBA sprite and palette controls are connected in a standalone Three.js preview. The campaign world is not yet migrated; do not claim the live in-game renderer has been replaced."
        data["integration"]["visual_preview"]="three-adventurer-preview.html"
        source_manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    total=0
    for meta in sequences:
        variant,family=variant_family(meta["sequence"])
        path=out/variant/family/meta["file"]
        check=Image.open(path)
        if check.mode!="RGBA" or check.size!=(meta["width"],meta["height"]):
            raise ValueError(f"invalid output {path}")
        if check.getchannel("A").getbbox() is None:
            raise ValueError(f"transparent output {path}")
        total+=meta["cols"]
    for item in portraits:
        check=Image.open(out/item["file"])
        if check.mode!="RGBA" or check.getchannel("A").getbbox() is None:
            raise ValueError(f"invalid portrait {item['file']}")
    print(f"Extracted {len(sequences)} sequences / {total} frames and {len(portraits)} portraits.")

if __name__=="__main__":
    main()
