# Learning: Level 5, where the dots stop behaving

David Berkowitz · research from Anthropic Claude · images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech · 15 December 2026 · v1

Over coffee, here is what happened and why.

## Step 1: What approach, and why

Every dataset in Levels 1 to 4 was clean. The dots sat exactly on the rule, to the decimal. I had flagged that gap in two earlier debriefs ("real measurements scatter, and that is a second idea") and then kept shipping tidy data. **Level 5 is where the dots stop behaving**: six lessons on what you do with measurements that are wrong by a little, and sometimes wrong by a lot.

Before building I did the repo check I should have done last time: git log, branches, the artifact list. No Level 5 anywhere. Then the design question, which was how a beginner meets mess without drowning in statistics. Each lesson gets one job and one honest feeling:

1. **Time it again** — one reading lies; the average of many lies less, by a computable amount.
2. **Draw the best line** — dots never sit on a line, so "best" has to mean something you can measure.
3. **The odd dot** — one bad point tilts the whole fit, and the lab book decides whether it goes.
4. **How sure are you?** — a prediction is a line plus a range.
5. **Where the rule breaks** — air slows a falling ball, so the Level 3 rule has a shelf life.
6. **Which rule is hiding?** — stretch the x axis until the curve straightens and the rule names itself.

The ladder reads: feel it, measure it, write the rule, use the rules, then **doubt the data**. Each lesson still ends in a check the page can grade, because a lesson about uncertainty that cannot tell right from wrong would be a lecture.

## Step 2: What was considered and abandoned

- **A new physics topic instead, such as circuits.** Tempting, because the whole ladder has no electricity in it. Rejected for this level because the gap that kept nagging was a skill, not a topic: no learner has yet seen a dot that is wrong. Circuits stay on the list for Level 6.
- **Fresh random noise on every page load.** The obvious way to fake a real lab. It makes every test flaky and means two learners cannot compare notes. The noise is seeded instead, so a data set is always the same data set.
- **Drag the line on the graph with a finger.** The best fit by direct manipulation is lovely on a laptop and fiddly on a phone, and it cannot be operated from a keyboard. Two sliders and a live "total miss" meter do the same job and are testable.
- **Let the learner delete any dot they dislike.** Rejected hard for the odd-dot lesson. If deleting is free, the lesson teaches that bad data is whatever spoils the picture. Every run has a lab book note, and a dot may go only when its note names a problem with the measurement.
- **Grade the best-fit lesson against the true line.** The page knows the true slope and start value that generated the data. Grading against them would be wrong, because the data cannot support them exactly. For the first spring the true line misses the dots by a total of 2.31, and the best-fit line by 1.06. The best line fits the data better than the truth does, which is the point of the lesson. The grader uses least squares, within 15 percent of the smallest possible miss.

## Step 3: How the pieces connect, and why in that order

Lessons 1 to 4 build one idea in four moves: a single reading is unreliable (1), a pile of readings needs a line (2), a line can be wrecked by one reading (3), and a line comes with a range (4). Lessons 5 and 6 turn outward. Lesson 5 asks where a rule stops being true. Lesson 6 asks which rule fits when you do not know. That order puts the discipline (averaging, fitting, cleaning, ranging) before the two skills that need it (judging a model, choosing one).

Under the page sits one shared shell and six small "makers", one per lesson. Each maker owns its controls, its scene and its graph, and reports a verdict through one function. The data comes from seeded generators, and the seeds were not guessed. A search script tried thousands of seeds against stated constraints: the first reading in lesson 1 must be off by more than 0.045 s while the average of sixteen is within 0.012 s; the bad dot in lesson 3 must tilt the slope by at least 8 percent while the honest dots stay within 2.5 percent; the hidden reading in lesson 4 must land between 0.9 and 1.4 typical gaps from the line. **The data sets are designed objects, not lucky draws.**

## Step 4: Tools and methods, and why those

- **A seeded random generator** (mulberry32 with a Box-Muller step), so every learner and every test sees the same measurements.
- **Least squares** for the fit, because its answer is exact and checkable. The grader's threshold works because a slider with a 0.05 step can reach within 1.6 percent of the true minimum on every data set (measured: ratios 1.001 to 1.016).
- **A browser test that plays the learner on all 24 data sets.** It takes the intended path and checks the page agrees, then takes wrong paths and checks the page refuses. 68 expected verdicts, all as expected.
- **The committed tools from Level 4**, reused: the image generator now takes a prompts file, the page wrapper takes a level number, and the text extractor reads either level's data. Reuse paid for itself on the first run.
- **Desktop and phone-width dark-mode screenshots**, which found every layout bug listed in Step 6.
- **Narration made once with Gemini text to speech, checked by transcription**, the same pipeline as Level 4. Images by Nano Banana 2.

## Step 5: Tradeoffs

- **Curated data over honest luck.** **The weakest claim in this level is in "How sure are you?".** The first reading the page takes at the target weight was chosen, by seed search, to land about 1.1 typical gaps from the line, so that "a range of about two typical gaps" works on the first try. Later readings come from the same random stream and can land outside a good range roughly one time in twenty. The page says so when it happens, but the first test is friendlier than reality.
- **Invented constants.** Hand-timing wobble of 0.06 s is a plausible round number, not a measurement of people. The four balls in the air-resistance lesson have top speeds of 6, 9, 18 and 24 metres per second, and the names are labels, not claims about real foam, beach, tennis or golf balls. The 5 percent line that defines "the rule still works" is a convention, and the lesson does not pretend otherwise.
- **Simplified uncertainty.** The shaded funnel in lesson 1 shrinks like one over the square root of n but uses the spread of all readings so far. With two or three readings it is narrower than an honest estimate would be.
- **Six lessons, not ten.** Each lesson has its own controls, scene and graph, so each one costs a full build. A seventh would have repeated a skill.
- **Grading thresholds are round numbers:** within 0.03 s, within 15 percent, within 5 percent, at most 3.5 typical gaps wide. They are tuned so that careful work passes and a guess does not, which I checked by running both.

## Step 6: Mistakes, dead ends, the mess

1. **My test lied first.** The first full run showed failures on data sets 3 and 4 of nearly every lesson, and for a few minutes it looked as if five lessons were broken. They were not. The test opened each lesson at the same address as the run before, the browser did not reload, and the data-set counter carried over from the previous run. The fix was one line (go to a blank page first), and the second run passed everything. The lesson is old and cheap: when half the failures cluster on the later cases, suspect the harness before the code.
2. **The first seed search made the point too gently.** I had asked only for "some outlier". The result tilted the slope by 3.5, 7.0 and 4.9 percent, too small for a learner to care about, and one air-drag set crossed the 5 percent line at 5.02 against 5.00, a coin flip when read to one decimal. I rewrote the constraints (slope error of at least 8 percent, margins of 0.3 percentage points either side of the line) and searched again. The shipped sets tilt by 17.3, 8.8 and 21.4 percent.
3. **The idea cards were cut off on a phone.** I had inherited Level 4's card style, which never wraps because its formulas were short. Level 5's ideas are sentences, and "average = add up the readings ÷ ho" was all a phone could show. Only the phone screenshot caught it.
4. **The right-most axis labels were clipped.** "1000" and "1400" lost half their last digit because the inherited graph leaves 12 pixels on the right. Level 5 now leaves 20. **Levels 3 and 4 use the same 12 pixels.** Their labels are shorter, and I did not check whether any of them clip.
5. **One sentence in the welcome clip was ambiguous aloud.** The script said "where the rule said". Two transcriptions of the same clip came back as "rules said" and "rules set", and they disagreed with each other, which meant the audio itself was unclear. Rewriting it as "every dot landed exactly on its rule" scored 1.0.
6. **Two smaller overlaps:** the "smallest possible" label ran off the left edge when the best miss was small, and the list of latest readings in lesson 1 crowded the ground. Both fixed after a screenshot.
7. **This debrief was interrupted once** by a safety filter partway through, before the later steps were written. I do not know what triggered it. I kept the finished part and wrote the rest in smaller pieces.

## Step 7: Pitfalls for next time

- **Pick datasets by constraint, not by taste.** If the lesson says "one bad dot matters", write down how much and search until it is true.
- **Test the grader on the wrong answers too.** All 24 data sets are checked for the intended path and for at least one wrong path.
- **Make hidden truths unfair to grade against.** Grade against what the data supports, not against the generator's secret parameters.
- **Check an inherited style against new content.** Style that suits short formulas can silently break sentences.
- **Read the script aloud before you record it.** A phrase that is clear on the page can blur when spoken.
- **Look at the phone before you believe the desktop.** The cut-off idea cards showed up only there, and the clipped axis labels were worse there.

## Step 8: What an expert notices that a beginner misses

A beginner sees a fitting game. An expert sees three things the lessons are quietly built around.

**The true line is not the best line.** For the first spring the generator's own slope and start value miss the dots by more than the fitted line does, because the noise is real. Fitting recovers the best summary of the data, not the hidden truth.

**The square root is back.** In Level 3 it governed how a pendulum's time depends on its length. In lesson 1 it governs how much work a better measurement costs: four times the readings halves the uncertainty. The same function appears wherever things are averaged, and it is why precision gets expensive.

**Deleting a dot is a claim.** The lab book turns "this looks wrong" into "this was recorded as wrong", and the clean data set is there to catch the learner who removes a dot anyway. In the third train, run 7 sits furthest from the line and its note is about a tea break. It stays.

## Step 9: Transferable lessons for unrelated projects

- **Design the data, then audit it.** Any demo, tutorial or test fixture that has to teach one thing should be built to a written constraint and checked against it. "A bad dot that matters" became a number, and the number could fail.
- **Grade against what the evidence supports.** Whoever owns the answer key usually knows more than the data can show. A grader that rewards the hidden truth punishes honest analysis.
- **Make every deletion carry a reason.** In a spreadsheet, a log or a survey, "I removed the outliers" is a claim that needs a note beside it. The lab book is that note.
- **Report a range with every number you predict.** A single figure invites false confidence. A range of about two typical gaps is a good default when you have scatter and no better model.
- **Treat the test harness as a suspect.** When the failures cluster on the later cases, check the thing that moves between cases before you check the product.
- **Say it aloud before it ships.** A transcript that disagrees with itself on the same audio is evidence that the sentence is ambiguous to a listener.

## Image prompts

Shared style sentence appended to every Nano Banana prompt (NB2, `gemini-3.1-flash-image`, 16:9):

```
Rendered in a warm flat-vector children's science picture-book style with soft paper texture, bold simple shapes, thick clean outlines, no text, no letters, no numbers, no equations. Soft diffused daylight. Color palette emphasizes deep teal, warm amber, cream and coral. The mood is curious and playful.
```

[IMAGE 1 — hero, NB2]

```
A child and a small round robot at a lab bench covered in paper graphs, the child peering through a magnifying glass at dots scattered loosely around a drawn line while the robot holds a stopwatch and a spring with weights. The composition is a wide view at eye level, child slightly left of center.
```

[IMAGE 2 — Time it again, NB2]

```
A child timing a ball dropped from a tall wooden tower with a hand stopwatch, a shelf behind them holding eight stopwatches that each show a slightly different time, and a robot writing numbers in a notebook. The composition is a wide view with the tower at the left.
```

[IMAGE 3 — Draw the best line, NB2]

```
A child laying a long transparent ruler across a scatter of dots on a large paper graph pinned to a board, trying to balance it through the middle of the dots, while a robot holds a spring with small weights. The composition is a wide view at eye level.
```

[IMAGE 4 — The odd dot, NB2]

```
A graph pinned to a board with seven dots in a neat row and one dot far away from the rest, a child leaning in with a magnifying glass, and a robot pointing at the lonely dot beside an open notebook with scribbled lines that have no readable words. The composition is a wide view at eye level.
```

[IMAGE 5 — How sure are you?, NB2]

```
A spring with a small bag of weights hanging beside a tall ruler that has a translucent amber band painted across a section of it, the lower end of the bag sitting inside the band, with a robot nodding and a child holding a pencil. The composition is a tall view cropped to a wide frame.
```

[IMAGE 6 — Where the rule breaks, NB2]

```
A heavy dark ball and a light foam ball dropped side by side from the top of a tall tower, the heavy ball far ahead and the foam ball lagging behind with swirls of air lines around it, a robot at the bottom holding a stopwatch. The composition is a tall view cropped to a wide frame.
```

[IMAGE 7 — Which rule is hiding?, NB2]

```
Four small graphs on a wall, three showing curved patterns of dots and one showing a straight line, and a child gently pulling on the edge of a stretchy sheet of graph paper to straighten a curve, with a robot holding a pencil. The composition is a wide view at eye level.
```

Midjourney, any lesson (swap the scene clause; no `/imagine`):

```
[scene], flat vector children's science picture book illustration, paper texture, bold simple shapes, thick clean outlines, no text, deep teal warm amber cream coral palette, soft diffused daylight, playful curious mood --ar 16:9 --stylize 150 --v 7
```

## Artifacts

- Level 5 page: `CLAUDE OUTPUTS/Physics-Playground/Physics-Playground-L5_Interactive_v1.html`, published at https://claude.ai/artifact/CPzig3NtRsPXRapHHS8u3Q
- Images: `CLAUDE OUTPUTS/Physics-Playground/img5/` (7 files)
- Narration: `CLAUDE OUTPUTS/Physics-Playground/audio5/` (51 clips) and `Physics-Playground-L5_Narration-Manifest_v1.json`, which maps each clip to its exact text
- Build and test tools: `CLAUDE OUTPUTS/Physics-Playground/tools/`, including `level5/` (the page's fragments, a build script that reproduces the page byte for byte, and the seed search) and `test_level5.js`
- Level 4 now links forward to Level 5 (republished at https://claude.ai/artifact/XXSKoLkbQExYWobE9tpnDH)

## What was not done

I did not run the house-style layout guard, because it lives at a path that does not exist in this container and the deliverable is an interactive page, not a report. The page was checked instead by a browser test at desktop and 390 pixel widths, with no sideways scroll. I did not listen to the clips: they were checked by transcription, and the one clip I doubted was fixed by rewording, not by ear. The Level 3 and Level 4 graphs still have the narrower right margin, and I did not check them for clipped labels. Circuits are untouched. The Level 1 to 3 build scripts are still gone. Every constant in the lessons, the hand-timing wobble, the four top speeds and the 5 percent line, is chosen for teaching and not measured. And I did not triangulate with another vendor's model, because every verdict is arithmetic that the browser test recomputes.
