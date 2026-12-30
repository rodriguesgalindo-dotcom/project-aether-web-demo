#!/usr/bin/env python3
"""Read-only technical audit of the 13 uploaded HumanoidRig NPC skin sheets.

Measures real per-pixel alpha and tests a 4x2 cell hypothesis without
assuming that equal cells or the grid itself are correct. Never modifies sources.
"""
from __future__ import annotations
import io, json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(".")
SKIN_ROOT = ROOT / "assets/sprites/skins/humanoids/npcs"
OUT = ROOT / "artifacts/npc-frame-review/humanoid-skins"
EXPECTED = {
    "camile_pyraeth/camile_skin_humanoidrig.png": "camile",
    "celene_lumenvyr/celene_skin_humanoidrig.png": "celene",
    "dame_ysoria_kest/ysoria_kest_skin_humanoidrig.png": "ysoria",
    "eryndor_veylith/eryndor_veylith_skin.png": "eryndor",
    "faelen_aegisvale/faelen_skin_humanoidrig.png": "faelen",
    "ilyria_aethervale/ilyria_skin_humanoidrig.png": "ilyria",
    "maelis_dorn/maelis_dorn_skin_humanoidrig.png": "maelis",
    "maerith_thalvyr/maerith_thalvyr_skin.png": "maerith",
    "nym_ardel/nym_ardel_skin_humanoidrig.png": "nym",
    "othmar_vale/othmar_vale_skin_humanoidrig.png": "othmar",
    "rurik_vhal/rurik_vhal_skin_humanoidrig.png": "rurik",
    "saelen_veyrath/saelen_skin_humanoidrig.png": "saelen",
    "taren_voss/taren_voss_skin_humanoidrig.png": "taren",
}
BG1=(48,51,60,255); BG2=(70,73,82,255)

def checker(size):
    w,h=size; im=Image.new("RGBA",size,BG1); d=ImageDraw.Draw(im)
    step=16
    for y in range(0,h,step):
        for x in range(0,w,step):
            if (x//step+y//step)%2: d.rectangle((x,y,x+step-1,y+step-1),fill=BG2)
    return im

def cell_report(alpha, box):
    crop=alpha.crop(box)
    hist=crop.histogram()
    total=crop.width*crop.height
    zero=hist[0]; full=hist[255]; partial=total-zero-full
    bbox=crop.getbbox()
    if bbox:
        bbox=[bbox[0]+box[0],bbox[1]+box[1],bbox[2]+box[0],bbox[3]+box[1]]
    return {"rect":[box[0],box[1],box[2]-box[0],box[3]-box[1]],
            "transparent_pixels":zero,"partial_alpha_pixels":partial,
            "opaque_pixels":full,"transparent_ratio":round(zero/total,6),
            "visible_bounds":bbox}

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    reports=[]
    actual={str(p.relative_to(SKIN_ROOT)).replace("\\","/") for p in SKIN_ROOT.rglob("*.png")}
    missing=sorted(set(EXPECTED)-actual)
    extra=sorted(actual-set(EXPECTED))
    if missing: raise RuntimeError("Expected NPC skin files missing: "+", ".join(missing))
    if extra: raise RuntimeError("Unregistered NPC skin PNGs found: "+", ".join(extra))
    for rel, npc in EXPECTED.items():
        path=SKIN_ROOT/rel
        payload=path.read_bytes()
        im=Image.open(io.BytesIO(payload))
        im.load()
        if im.format!="PNG": raise RuntimeError(f"Not a PNG: {path}")
        rgba=im.convert("RGBA")
        alpha=rgba.getchannel("A")
        hist=alpha.histogram(); total=rgba.width*rgba.height
        zero,full=hist[0],hist[255]; partial=total-zero-full
        w,h=rgba.size
        cells=[]
        if w%4==0 and h%2==0:
            cw,ch=w//4,h//2
            for row in range(2):
                for col in range(4):
                    box=(col*cw,row*ch,(col+1)*cw,(row+1)*ch)
                    cells.append({"row":row+1,"column":col+1,**cell_report(alpha,box)})
        else:
            cells=[{"status":"4x2_equal_grid_not_divisible","rect":None}]
        corners={name:alpha.getpixel(pt) for name,pt in {
            "top_left":(0,0),"top_right":(w-1,0),
            "bottom_left":(0,h-1),"bottom_right":(w-1,h-1)}.items()}
        report={"npc":npc,"file":rel,"bytes":len(payload),"format":im.format,
                "dimensions":[w,h],"mode":im.mode,"has_alpha_channel":"A" in im.getbands(),
                "alpha_min":min(i for i,v in enumerate(hist) if v),
                "alpha_max":max(i for i,v in enumerate(hist) if v),
                "transparent_pixels":zero,"partial_alpha_pixels":partial,
                "opaque_pixels":full,"transparent_ratio":round(zero/total,6),
                "corner_alpha":corners,"whole_image_visible_bounds":alpha.getbbox(),
                "equal_4x2_grid_candidate":len(cells)==8,"cells_4x2":cells,
                "status":"pixel_alpha_measured_visual_review_required"}
        reports.append(report)
        # Original-size review copy with checkerboard and candidate grid.
        preview=checker((w,h)); preview.alpha_composite(rgba)
        draw=ImageDraw.Draw(preview,"RGBA")
        if len(cells)==8:
            for x in range(1,4): draw.line((x*w//4,0,x*w//4,h),fill=(255,210,40,220),width=2)
            draw.line((0,h//2,w,h//2),fill=(40,220,255,220),width=2)
        preview.convert("RGB").save(OUT/f"{npc}__4x2-review.jpg",quality=94)
    (OUT/"npc-humanoid-skin-audit.json").write_text(
        json.dumps({"schema_version":1,"purpose":"read-only pixel-alpha and candidate-cell audit",
                    "skin_count":len(reports),"missing":missing,"extra":extra,
                    "sources_modified":False,"skins":reports},ensure_ascii=False,indent=2)+"\n",
        encoding="utf-8")
    print(json.dumps({"status":"success","skin_count":len(reports),
                      "transparent_pixel_audits":len(reports),
                      "four_by_two_candidates":sum(x["equal_4x2_grid_candidate"] for x in reports),
                      "output":str(OUT),"originals_modified":False}))

if __name__=="__main__":
    main()
