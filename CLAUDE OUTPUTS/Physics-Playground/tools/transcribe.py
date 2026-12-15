"""Transcribe a clip with Gemini, to check that what was spoken matches the script."""
import json, base64, os, urllib.request
KEY=os.environ.get("GEMINI_API_KEY","dummy")
def transcribe(path, model="gemini-2.5-flash"):
    b=base64.b64encode(open(path,'rb').read()).decode()
    body={"contents":[{"parts":[{"text":"Transcribe this audio exactly, word for word. Output only the transcript."},{"inlineData":{"mimeType":"audio/mp3","data":b}}]}]}
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(), headers={"Content-Type":"application/json","x-goog-api-key":KEY})
    r=json.load(urllib.request.urlopen(req, timeout=180))
    return "".join(p.get("text","") for p in r["candidates"][0]["content"]["parts"]).strip()
