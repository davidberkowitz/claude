# Learning: Level 4, where the rules get a job

David Berkowitz · research from Anthropic Claude · images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech · 14 December 2026 · v1

Over coffee, here is what happened and why.

## Step 1: What approach, and why

Level 3 taught one move: measure dots, fit a number, predict, test. Every lesson ran the same loop, forwards. Level 4 runs it backwards. **You get the goal, and you have to find the setting.**

That one flip does more than it sounds like. A forward prediction asks "what will happen at 1.5 seconds?" A goal asks "what must I do so that it lands at 1.5 metres?" You cannot answer that with a single rule. The cup distance needs a fall time, and the fall time needs a table height, and the launch speed needs both. So each of the six lessons hands the learner two or three Level 3 rules and asks for one number that uses them together: a launch speed, a thrust, a string length, a ramp height, a block distance, a driving speed.

I started by checking what already existed. Last time I built a Level 3 that was already in the repo, so this time the first three calls were a git log, a look at the other remote branch, and a scan of the published artifacts. Nothing. The only other branch was an unrelated personal site.

The loop for a learner: read the goal, read the rules, plan, type one number, tap Run once, compare. A "Show the steps" button reveals the worked arithmetic, and the result line says whether the answer needed it.

## Step 2: What was considered and abandoned

- **Draw the true curve on the graph.** Rejected first. If the graph shows distance against speed as a finished line, the learner slides the number until the dot touches the goal line and never reads a formula. The graph shows only the goal line and the learner's own tries. A wrong try still teaches, because the dot lands above or below the line and the message says which way.
- **A stopping-distance goal that needs the quadratic formula.** My first idea was "stop exactly 2 metres short of the wall", which means solving speed squared over 12 plus 0.8 times speed equals a number. That is algebra Level 4 should not demand. I changed the goal to "the fastest speed that still stops before the wall". Now the learner evaluates the two formulas at a few speeds and picks the largest that fits, which uses the same rules without inverting a quadratic. The test for success is exact: the speed must stop in time, and one metre per second faster must not.
- **Random goals.** Rejected. Four fixed goals per lesson, cycled by a New goal button, make every goal testable and let each one have its own recorded voice clip. Random goals would have needed live speech.
- **A free-form sandbox where the learner picks the goal.** Same reason Level 1 rejected a sandbox: beginners need one obvious problem.
- **Slider only for the setting.** Rejected. A slider's step is coarser than the tolerance on some goals. The page has a number box and a slider linked together, so a calculated answer can be typed exactly.

## Step 3: How the pieces connect, and why in that order

The six lessons are ordered by how many rules they chain and how much algebra the inverse needs.

1. **Hit the cup** — speed and fall. Two rules, solved with one division.
2. **Stop before the wall** — a straight line and a square. No inversion, just evaluate and compare.
3. **Lift off** — weight and speed-up. Addition, then division.
4. **Keep time on any world** — the swing formula with gravity inside it. The first lesson where the answer has to be squared.
5. **Ramp, then flight** — three rules in a row. The longest chain.
6. **Balance mixed blocks** — density, then the lever. Four small steps.

Under that sits one runner and six data objects. Each lesson is a goal list, a set of rule cards, the physics as a function, a worked solution and a drawing function. The six scenes are pure: each draws from the goal, the setting and the seconds since Run, with no stored animation state. That made them cheap to test, since any moment can be reproduced by passing a number.

## Step 4: Tools and methods, and why those

- **A browser test that plays the learner.** It sets the intended answer for all 24 goals, runs, and reads the verdict. Then it runs wrong answers on goal one of every lesson and checks the advice points the right way. 24 of 24 solved on the first try; 12 wrong runs were rejected with the correct direction.
- **Screenshots at phone width and in dark mode.** The tests cannot see overlapping text. Screenshots found five collisions (Step 6).
- **Speech made once, checked by transcription.** Gemini text-to-speech (model `gemini-3.8-flash-tts`, voice Sulafat) made 51 clips, about 1,870 words and 4.0 MB. Each clip was transcribed by a second Gemini model and compared word by word with the script.
- **Images by Nano Banana 2** (`gemini-3.1-flash-image`, 16:9), seven of them, one shared style sentence appended to every prompt so they read as a set. [IMAGE 1–7 — hero and six lessons, NB2]
- **The house-style skill** for this document, which the earlier debriefs in this folder predate. The byline and the nine steps follow it.

Alternative I did not take: a physics engine library. Each scene is one function over time, so a library would have added a dependency to solve a problem the page does not have.

## Step 5: Tradeoffs

- **Plan first over explore freely.** The graph hides the true curve, so a learner who wants to find the answer by trial must make several runs, and the result line counts the tries. Cost: a learner who likes tinkering gets less help from the picture.
- **Exact numbers, no scatter.** Same call as Level 3. Cleaner, and it leaves scatter for a later level.
- **Constants that are mine.** **The weakest claim in this level is the stopping lesson.** It uses a 0.8 second reaction time and braking of 6 metres per second every second. Both are round numbers I picked to be plausible, not measurements. The rules are right; the constants are not sourced.
- **Densities are one value per material.** Pine 0.5, rubber 1.2 and aluminium 2.7 grams per millilitre. Pine and rubber vary a lot in real life. The lesson prints the values it uses.
- **Six lessons, not ten.** Each scene is bespoke, and a seventh would have repeated a chain I had already used.

## Step 6: Mistakes, dead ends, the mess

1. **A new container wiped my tools.** Partway through, the session moved to a fresh container. The pushed repo survived; the scripts I had written for images, speech, transcription and testing did not. I rebuilt them from memory in about a dozen lines each. Nothing the user owns was lost, but the next change to any narration clip needs those scripts again, so a follow-up commit put them in `tools/`, made portable, with a README.
2. **Five label collisions the tests could not see.**
   - On the launch and ramp scenes the word "cup" collided with "landed 1.50 m".
   - On the clock the world name and gravity sat on top of the ruler.
   - On the rocket the weight label landed on the flame.
   - The rocket also printed thrust twice, and the two collided once it climbed.
   - After my first fix, "landed" still brushed the cup rim, and needed a second nudge.
   Every one passed all the tests. A test of "does it solve" says nothing about "can you read it".
3. **The speech check looked worse than it was.** Seventeen clips scored below 0.96 because the transcriber writes "m", "ml" and "kg" where the script says the words. I suspected the voice might be wrong in a way the check could not see, so I re-transcribed the three worst clips (scores 0.873, 0.80 and 0.881) with an instruction to spell every unit out. All three came back with the full words. **I checked three of the seventeen, not all.** Reading the diffs for the other fourteen: twelve differ only by unit abbreviations, one (the balance rules clip) drops "equals" and "times" where the transcriber wrote symbols, and one (the ramp rules clip) joins "fall time" into one word. That is a plausible reading of the diffs, not a second listen.
4. **A first draft of the stopping steps read badly.** The worked solution gave "…would be = 30.8 m", a sentence that could not hold an equals sign. I rewrote every step as "label = formula" so the page can always append "= value".
5. **One reply was cut off by a safety filter before any work started.** I do not know what triggered it. I re-checked the repo state and carried on.

## Step 7: Pitfalls for next time

- **Look before you build.** A git log and an artifact scan are cheap. The duplicate I built last time was not.
- **Put the tooling in the repo.** Scripts that live in a scratch folder die with the container.
- **Screenshot every state, not just the end.** Labels collide mid-run, when the rocket is high, and when a world changes background.
- **A transcript is a noisy proof.** It tells you the words were roughly right, not that the unit was spoken in full.
- **Test the wrong answer, not just the right one.** The advice "start it lower" is half of what the learner reads.
- **Name the constants you invented.** Level 4 has two in the stopping lesson. A learner will take them as physics.

## Step 8: What an expert notices that a beginner misses

A beginner sees six toys. An expert sees that three of them cancel something. In the ramp lesson, speed is the square root of 2 g H and fall time is the square root of 2 h over g, so distance is 2 times the square root of H times h, and **gravity drops out of the answer entirely**. A ball on a 1 metre table lands 2 metres away from a 1 metre ramp whether you are on Earth or the Moon. The lesson's "what you saw" says so.

An expert also sees that the clock and the rocket are the same trick. In both, gravity is a number hiding inside another rule: inside the swing number, and inside the weight. Level 3 introduced g as a result; Level 4 uses it as an ingredient.

## Step 9: Transferable lessons for unrelated projects

- **Invert the task.** Any teaching, onboarding or documentation can ask "here is the outcome, find the input" after "here is the input, find the outcome". The inverse needs the rules combined, and it shows whether the learner can combine them.
- **Hide the answer-shaped thing.** The true curve would have answered every question in the lesson. Decide what the learner must produce, then take away whatever would produce it for them.
- **Make an exact checker.** "Fastest safe speed" has a precise test: safe at v, unsafe at v plus one. A vague goal needs a vague grader, and a vague grader teaches nothing.
- **Test legibility as a separate gate.** Passing is one property. Being readable is another.

## Image prompts

Shared style sentence appended to every Nano Banana prompt:

```
Rendered in a warm flat-vector children's science picture-book style with soft paper texture, bold simple shapes, thick clean outlines, no text, no letters, no numbers, no equations. Soft diffused daylight. Color palette emphasizes deep teal, warm amber, cream and coral. The mood is curious and playful.
```

[IMAGE 1 — hero, NB2]

```
A child and a small round robot stand at a workbench, the child holding up a slip of paper with a drawn bullseye while pointing at a toy launcher aimed at a paper cup on the floor, with a toy rocket, a pendulum and a small seesaw on the shelves behind them. The composition is a wide view at eye level, child slightly left of center.
```

[IMAGE 2 — Hit the cup, NB2]

```
A small red ball rolling off the edge of a wooden table and flying in a curved arc toward a paper cup on the floor, a faint dotted trail marking the arc, a robot crouched beside the cup holding a ruler. The composition is a wide side view.
```

[IMAGE 3 — Stop before the wall, NB2]

```
A small toy car braking hard and leaving skid marks as it approaches a brick wall, the road behind it painted in two zones, an amber one for reaction and a coral one for braking, with a robot holding a stopwatch at the curb. The composition is a wide side view along the road.
```

[IMAGE 4 — Lift off, NB2]

```
A small toy rocket lifting off a launch pad with a bright flame and puffs of smoke, a spring gauge hanging from a stand beside it, a child watching with both arms raised. The composition is a tall side view cropped to a wide frame.
```

[IMAGE 5 — Keep time on any world, NB2]

```
Three pendulum clocks side by side, one in a cozy wooden room on Earth, one on the grey surface of the Moon with Earth in the black sky, one on a rusty red Mars landscape, each pendulum a different length, with a robot timing them on a stopwatch. The composition is a wide view split into three panels.
```

[IMAGE 6 — Ramp, then flight, NB2]

```
A red ball rolling down a tall smooth curved ramp, leaving the end of a table and flying through the air into a paper cup on the floor, a second shorter ramp drawn faintly behind it for comparison. The composition is a wide side view.
```

[IMAGE 7 — Balance mixed blocks, NB2]

```
A seesaw balanced perfectly level, a large pale wooden block sitting close to the pivot on the left and a small shiny aluminium block sitting far from the pivot on the right, a kitchen scale on the table beside it. The composition is a straight-on side view.
```

Midjourney, any lesson (swap the scene clause; no `/imagine`):

```
[scene], flat vector children's science picture book illustration, paper texture, bold simple shapes, thick clean outlines, no text, deep teal warm amber cream coral palette, soft diffused daylight, playful curious mood --ar 16:9 --stylize 150 --v 7
```

## Artifacts

- Level 4 page: `CLAUDE OUTPUTS/Physics-Playground/Physics-Playground-L4_Interactive_v1.html`, published at https://claude.ai/artifact/XXSKoLkbQExYWobE9tpnDH
- Images: `CLAUDE OUTPUTS/Physics-Playground/img4/` (7 files)
- Narration: `CLAUDE OUTPUTS/Physics-Playground/audio4/` (51 clips) and `Physics-Playground-L4_Narration-Manifest_v1.json`, which maps each clip to its exact text
- Level 3 now links forward to Level 4 (republished at https://claude.ai/artifact/5GMAYJEVCmdnFDZVP9f3Xp)
- Build and test scripts: `CLAUDE OUTPUTS/Physics-Playground/tools/` (images, speech, transcription check, browser tests, README). The Level 1 to 3 scripts are not in the repo; they were lost with an earlier container.

## What was not done

I did not run the layout guard from the house-style spec, because it lives at a path that does not exist in this container and the deliverable is an interactive page rather than a report. The page was checked instead by a browser test at desktop and 390 pixel widths and in dark mode, with no sideways scroll. I did not listen to the clips; they were checked by transcription only, and only three of the lowest-scoring ones were re-checked for spoken units. I did not triangulate with another vendor's model: every number is closed-form arithmetic that the browser test recomputes. The stopping lesson's reaction time and braking rate are invented constants, and the recorded narration will drift from the page if lesson wording changes without regenerating the matching clip.
