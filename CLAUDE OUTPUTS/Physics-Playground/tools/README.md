# Build tools for Levels 4 to 9

Scripts that made and checked the images and narration for Levels 4 through 8, and that test the finished pages. They write to paths you pass in, so nothing here touches the project unless you point it there.

## What you need

- Python 3 with Pillow, and `ffmpeg` on the path.
- Node 22 with Playwright and a Chromium it can launch.
- A Gemini key in `GEMINI_API_KEY` for images, speech and transcription. In the Claude Code cloud sandbox a proxy injects the key, so the scripts send a placeholder and work without one.

## The scripts

| Script | What it does |
|---|---|
| `gen_images.py [--prompts file.json] out_dir [name ...]` | Makes a level's seven illustrations with Nano Banana 2 (`gemini-3.1-flash-image`), 16:9. Without `--prompts` it makes the Level 4 set; Level 5 uses `prompts_level5.json`. Skips images that already exist. |
| `make_test_page.py out_dir [level]` | Wraps a level's page (4 by default, or 5) in the skeleton the artifact viewer adds and links its image and audio folders beside it, so the page can be opened and tested from disk. |
| `extract_texts.js page_dir texts.json` | Reads every narrated text out of the running page (Level 4 goals or Level 5 data sets), so the voice cannot drift from the words on screen. |
| `build_narration.py texts.json audio_dir manifest.json` | Makes a level's 51 clips with Gemini text to speech (`gemini-3.8-flash-tts`, voice Sulafat), then transcribes each one and compares it with its script. Writes the manifest of clip to text. |
| `test_level4.js page_dir shots_dir` | Plays the learner: solves all 24 goals, runs wrong answers, checks Listen and Read to me, loads all 51 clips, and checks for sideways scroll at 980 and 390 px. |
| `test_level5.js page_dir shots_dir` | The same for Level 5: takes the intended path on all 24 data sets and checks the page accepts it, tries the wrong paths and checks it refuses them (68 expected verdicts), then checks narration, all 51 clips and sideways scroll. |
| `level5/build.py [out_file]` | Rebuilds the Level 5 page from the fragments beside it (`data.js`, `lessons.js`, `makers_a.js`, `makers_b.js`, `runner5.js`). The rebuilt page is byte-identical to the published one. |
| `level5/find_seeds.js` | Finds the random seeds that make each Level 5 data set teach what its lesson intends, using the page's own generators. |
| `shots_level4.js page_dir shots_dir` | Screenshots four scenes mid-run and finished, on desktop and a dark 390 px phone, for checking overlapping labels. |
| `speech.py`, `transcribe.py` | The two Gemini calls the narration builder uses. |
| `level6/build.py`, `level7/build.py`, `level8/build.py` | Rebuild Levels 6, 7 and 8 from the fragments beside them. Each takes the previous level's page as its shell, so `level8/build.py` needs the Level 7 page on disk. Each rebuild is byte-identical to the published file. |
| `test_level6.js`, `test_level7.js`, `test_level8.js` | The same learner simulation as `test_level5.js`, for Levels 6, 7 and 8: every job's intended path accepted, the predictable wrong paths refused, narration and all 51 clips checked, and no sideways scroll at 980 or 390 px. |
| `level9/build.py`, `test_level9.js`, `shots9.js`, `prompts_level9.json` | Level 9 (spin): rebuilds the page from the Level 8 page plus `level9/` fragments, plays the learner over all 24 jobs, screenshots the scenes, and holds the seven image prompts. Rebuild is byte-identical to the published file. |
| `shots6.js`, `shots7.js`, `shots8.js` | Scene-canvas screenshots after the interaction that matters, in light and dark, at any width: `node shots8.js page_dir out_dir [width]`. |
| `prompts_level6.json`, `prompts_level7.json`, `prompts_level8.json` | The seven image prompts and the shared style clause for each level, fed to `gen_images.py --prompts`. |

## Regenerating narration after a wording change

```
python3 make_test_page.py /tmp/l4page 4
node extract_texts.js /tmp/l4page /tmp/texts.json
python3 build_narration.py /tmp/texts.json ../audio4 ../Physics-Playground-L4_Narration-Manifest_v1.json
```

For Level 5, edit the fragments in `level5/`, run `python3 level5/build.py`, then the same three steps with level 5 and `../audio5`.

Delete a clip first if its text changed, because the builder keeps clips that already exist. Then run `test_level4.js` and republish with the new files.

## Things to know

- **A spoken phrase can be ambiguous even when the text is not.** "where the rule said" came back from the transcriber as "rules said" and "rules set". The wording, not the voice, was the problem, and it was rewritten.
- **The transcript check is noisy.** The same clip scored 0.88 on one run and 0.98 on another, mostly because the transcriber writes "m", "ml" and "kg" where the script says the words. A low score is a reason to listen, not proof of a bad clip. Nobody has listened to the shipped clips.
- **Speech takes bare text only.** A style instruction in the prompt is read aloud as part of the clip.

## What is not here

- **Scripts for Levels 1 to 3.** They were made in an earlier session on a container that no longer exists, and were never saved. Those levels' clips and images are in the repo, but regenerating them needs new scripts.
- **The Level 4 assembly sources.** The page was assembled from a set of fragments, then patched directly to fix overlapping labels. The published page is the source of truth, and the old fragments would undo those fixes, so they are deliberately left out. Edit `Physics-Playground-L4_Interactive_v1.html` itself.
- **Level 5 is the other way round.** Its page was never patched by hand, so its fragments in `level5/` are the source of truth. It also takes its page shell, styles and helpers from the Level 4 page, so `build.py` needs that file. Levels 6, 7 and 8 follow the same rule, each building on the page before it. Never hand-edit a built page from Level 5 on: change the fragment and rebuild, or the next rebuild silently throws your fix away.
- **Scripts for Levels 1 to 3 are still missing**, for the reason below. Everything from Level 4 on is here.
