"""Text to speech with Gemini, converted to a small, loudness-matched mono MP3.

Send the bare text only. A style instruction in the prompt gets read aloud as part of the clip.
Set GEMINI_API_KEY outside the cloud sandbox; inside it, a proxy injects the real key.
"""
import json, base64, os, re, subprocess, urllib.request
KEY=os.environ.get("GEMINI_API_KEY","dummy")
def tts(text, out, model="gemini-3.8-flash-tts", voice="Sulafat"):
    body={"contents":[{"parts":[{"text":text}]}],
          "generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voice}}}}}
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(), headers={"Content-Type":"application/json","x-goog-api-key":KEY})
    r=json.load(urllib.request.urlopen(req, timeout=180))
    part=[p for p in r["candidates"][0]["content"]["parts"] if "inlineData" in p][0]["inlineData"]
    mime=part.get("mimeType","");m=re.search(r"rate=(\d+)",mime);rate=int(m.group(1)) if m else 24000
    pcm=base64.b64decode(part["data"])
    raw=["-f","s16le","-ar",str(rate),"-ac","1"] if ("L16" in mime or "pcm" in mime) else []
    subprocess.run(["ffmpeg","-y","-loglevel","error",*raw,"-i","pipe:0","-af","loudnorm=I=-18:TP=-2","-ac","1","-ar","24000","-codec:a","libmp3lame","-b:a","48k",out],input=pcm,check=True)
