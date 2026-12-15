# Level 4 build tools

Scripts that made and checked the Level 4 images and narration, and that test the finished page. They write to paths you pass in, so nothing here touches the project unless you point it there.

## What you need

- Python 3 with Pillow, and `ffmpeg` on the path.
- Node 22 with Playwright and a Chromium it can launch.
- A Gemini key in `GEMINI_API_KEY` for images, speech and transcription. In the Claude Code cloud sandbox a proxy injects the key, so the scripts send a placeholder and work without one.

## The scripts

| Script | What it does |
|---|---|
| `gen_images.py out_dir [name ...]` | Makes the seven Level 4 illustrations with Nano Banana 2 (`gemini-3.1-flash-image`), 16:9, from the prompts in the file. Skips images that already exist. |
| `make_test_page.py out_dir` | Wraps the Level 4 page in the skeleton the artifact viewer adds and links `img4/` and `audio4/` beside it, so the page can be opened and tested from disk. |
| `extract_texts.js page_dir texts.json` | Reads every narrated text out of the running page, so the voice cannot drift from the words on screen. |
| `build_narration.py texts.json audio_dir manifest.json` | Makes the 51 clips with Gemini text to speech (`gemini-3.8-flash-tts`, voice Sulafat), then transcribes each one and compares it with its script. Writes the manifest of clip to text. |
| `test_level4.js page_dir shots_dir` | Plays the learner: solves all 24 goals, runs wrong answers, checks Listen and Read to me, loads all 51 clips, and checks for sideways scroll at 980 and 390 px. |
| `shots_level4.js page_dir shots_dir` | Screenshots four scenes mid-run and finished, on desktop and a dark 390 px phone, for checking overlapping labels. |
| `speech.py`, `transcribe.py` | The two Gemini calls the narration builder uses. |

## Regenerating narration after a wording change

```
python3 make_test_page.py /tmp/l4page
node extract_texts.js /tmp/l4page /tmp/texts.json
python3 build_narration.py /tmp/texts.json ../audio4 ../Physics-Playground-L4_Narration-Manifest_v1.json
```

Delete a clip first if its text changed, because the builder keeps clips that already exist. Then run `test_level4.js` and republish with the new files.

## Things to know

- **The transcript check is noisy.** The same clip scored 0.88 on one run and 0.98 on another, mostly because the transcriber writes "m", "ml" and "kg" where the script says the words. A low score is a reason to listen, not proof of a bad clip. Nobody has listened to the shipped clips.
- **Speech takes bare text only.** A style instruction in the prompt is read aloud as part of the clip.

## What is not here

- **Scripts for Levels 1 to 3.** They were made in an earlier session on a container that no longer exists, and were never saved. Those levels' clips and images are in the repo, but regenerating them needs new scripts.
- **The Level 4 assembly sources.** The page was assembled from a set of fragments, then patched directly to fix overlapping labels. The published page is the source of truth, and the old fragments would undo those fixes, so they are deliberately left out. Edit `Physics-Playground-L4_Interactive_v1.html` itself.
