"""Make and check narration clips for Level 4.

usage: python3 build_narration.py texts.json audio_dir manifest.json
  texts.json    written by extract_texts.js from the published page
  audio_dir     where the MP3s go, for example ../audio4
  manifest.json written here: clip path -> exact text it speaks

Each clip is transcribed back and compared with its script. Differences in spelling, numerals and
unit abbreviations are expected; the check retries a clip that scores under 0.93.
"""
import json, re, os, sys, time, difflib
from concurrent.futures import ThreadPoolExecutor
import speech, transcribe
TEXTS,AUDIO,MANIFEST=sys.argv[1:4]
AUDIO=os.path.abspath(AUDIO);ROOT=os.path.dirname(AUDIO);FOLDER=os.path.basename(AUDIO)
T=json.load(open(TEXTS))
def speakable(t):
    return t.replace("×"," times ").replace("÷"," divided by ").replace("√","square root of ").replace("²"," squared")
M={f"{FOLDER}/welcome.mp3":T["welcome"],f"{FOLDER}/nope.mp3":T["nope"],f"{FOLDER}/right.mp3":T["right"]}
for L in T["lessons"]:
    for k in ("hero","try","rule","saw"): M[f"{FOLDER}/{L['id']}-{k}.mp3"]=L[k]
    for i,g in enumerate(L["goals"]): M[f"{FOLDER}/{L['id']}-goal{i}.mp3"]=g
M={k:speakable(v) for k,v in M.items()}
json.dump(M,open(MANIFEST,"w"),indent=1)
NUM={"zero":"0","one":"1","two":"2","three":"3","four":"4","five":"5","six":"6","seven":"7","eight":"8","nine":"9","ten":"10"}
def words(s):
    s=s.lower().replace("metres","meters").replace("metre","meter").replace("aluminium","aluminum").replace("millilitres","milliliters").replace("millilitre","milliliter").replace("centimetres","centimeters").replace("kilograms","kilograms")
    return [NUM.get(w,w) for w in re.findall(r"[a-z0-9']+",s)]
def job(item):
    k,text=item; out=os.path.join(ROOT,k); os.makedirs(os.path.dirname(out),exist_ok=True); err=""
    for attempt in range(4):
        try:
            if not os.path.exists(out): speech.tts(text,out)
            tr=transcribe.transcribe(out); a,b=words(text),words(tr)
            sim=difflib.SequenceMatcher(None,a,b).ratio()
            if sim<0.93 and attempt<3: os.remove(out); continue
            ops=[(t,' '.join(a[i1:i2]),' '.join(b[j1:j2])) for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b).get_opcodes() if t!='equal']
            return k,round(sim,3),ops
        except Exception as e: err=str(e)[:120]; time.sleep(4*(attempt+1))
    return k,-1,err
if __name__=="__main__":
    print(len(M),"clips",sum(len(v.split()) for v in M.values()),"words",flush=True)
    with ThreadPoolExecutor(4) as ex:
        for k,sim,ops in ex.map(job,M.items()): print(k,sim,ops,flush=True)
    print("DONE",flush=True)
