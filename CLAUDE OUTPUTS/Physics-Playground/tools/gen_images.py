"""Generate the Level 4 illustrations with Gemini's Nano Banana 2 image model (16:9).

usage: python3 gen_images.py [--prompts file.json] out_dir [name ...]
  Writes out_dir/<name>.jpg (longest side 1200 px, quality 78) and skips files that already exist.
  Pass names to make only those, for example: python3 gen_images.py ../img4 hero
  Without --prompts it makes the Level 4 set. A prompts file is {"style": "...", "prompts": {"name": "scene sentence"}},
  for example prompts_level5.json.
Set GEMINI_API_KEY outside the cloud sandbox; inside it, a proxy injects the real key.
"""
import io, json, base64, os, sys, time, urllib.request
from PIL import Image
KEY=os.environ.get("GEMINI_API_KEY","dummy")
args=sys.argv[1:];PROMPTS=None
if "--prompts" in args:
    i=args.index("--prompts");PROMPTS=args[i+1];del args[i:i+2]
OUT=os.path.abspath(args[0]);ONLY=args[1:]
STYLE=("Rendered in a warm flat-vector children's science picture-book style with soft paper texture, "
       "bold simple shapes, thick clean outlines, no text, no letters, no numbers, no equations. "
       "Soft diffused daylight. Color palette emphasizes deep teal, warm amber, cream and coral. The mood is curious and playful.")
P={
"hero":"A child and a small round robot stand at a workbench, the child holding up a slip of paper with a drawn bullseye while pointing at a toy launcher aimed at a paper cup on the floor, with a toy rocket, a pendulum and a small seesaw on the shelves behind them. The composition is a wide view at eye level, child slightly left of center.",
"launch":"A small red ball rolling off the edge of a wooden table and flying in a curved arc toward a paper cup on the floor, a faint dotted trail marking the arc, a robot crouched beside the cup holding a ruler. The composition is a wide side view.",
"stopping":"A small toy car braking hard and leaving skid marks as it approaches a brick wall, the road behind it painted in two zones, an amber one for reaction and a coral one for braking, with a robot holding a stopwatch at the curb. The composition is a wide side view along the road.",
"rocket":"A small toy rocket lifting off a launch pad with a bright flame and puffs of smoke, a spring gauge hanging from a stand beside it, a child watching with both arms raised. The composition is a tall side view cropped to a wide frame.",
"clock":"Three pendulum clocks side by side, one in a cozy wooden room on Earth, one on the grey surface of the Moon with Earth in the black sky, one on a rusty red Mars landscape, each pendulum a different length, with a robot timing them on a stopwatch. The composition is a wide view split into three panels.",
"ramp":"A red ball rolling down a tall smooth curved ramp, leaving the end of a table and flying through the air into a paper cup on the floor, a second shorter ramp drawn faintly behind it for comparison. The composition is a wide side view.",
"balance":"A seesaw balanced perfectly level, a large pale wooden block sitting close to the pivot on the left and a small shiny aluminium block sitting far from the pivot on the right, a kitchen scale on the table beside it. The composition is a straight-on side view.",
}
if PROMPTS:
    _cfg=json.load(open(PROMPTS));STYLE=_cfg["style"];P=_cfg["prompts"]
MODEL="gemini-3.1-flash-image"
os.makedirs(OUT,exist_ok=True)
for key,prompt in P.items():
    if ONLY and key not in ONLY: continue
    out=os.path.join(OUT,f"{key}.jpg")
    if os.path.exists(out): continue
    body={"contents":[{"parts":[{"text":prompt+" "+STYLE}]}],"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"16:9"}}}
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":KEY})
    r=None
    for attempt in range(3):
        try: r=json.load(urllib.request.urlopen(req,timeout=180)); break
        except Exception as e: print(key,"attempt",attempt,"err",e,flush=True); time.sleep(5)
    if not r: continue
    parts=r.get("candidates",[{}])[0].get("content",{}).get("parts",[]); img=[p for p in parts if "inlineData" in p]
    if not img: print(key,"NO IMAGE",json.dumps(r)[:300],flush=True); continue
    im=Image.open(io.BytesIO(base64.b64decode(img[0]["inlineData"]["data"]))).convert("RGB"); im.thumbnail((1200,1200)); im.save(out,"JPEG",quality=78,optimize=True)
    print(key,"ok",os.path.getsize(out),flush=True)
print("DONE",flush=True)
