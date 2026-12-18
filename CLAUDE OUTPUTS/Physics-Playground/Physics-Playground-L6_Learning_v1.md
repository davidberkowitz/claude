# Learning: building Level 6, where the physics moves inside the wires

David Berkowitz · research from Anthropic Claude · images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech · 16 December 2026 · v1

---

## Step 1 — What approach I took, and why

First thing I did was check whether Level 6 already existed. That sounds paranoid, but on Level 3 I built a whole duplicate page because I never looked at the git log, and I lost an afternoon to it. So now the first move is always `git log`, `git status`, and a listing of published artifacts. Nothing there. Clean slate.

Then the real decision: what *is* Level 6?

Levels 1 through 5 all had something you could watch. A ball rolls, a spring stretches, a pendulum swings. Level 5 added messy data but the underlying thing was still visible. Circuits break that pattern, and that is exactly why I picked them. **Electricity is the first topic in this ladder where the learner cannot see the thing they are reasoning about, so the whole level had to be built around instruments instead of eyes.** That constraint turned out to be the design, not an obstacle to it. Every scene is a schematic with meters on it, and the meters are the only way you learn anything.

The second decision was to reuse everything. Level 5 already had a shell: sticky lesson strip, picture plus big idea, a two-pane panel with a scene on the left and a graph on the right, three numbered steps below, narration wired to every text on the page. That shell works on a phone and I have screenshots proving it. Rebuilding it would have been vanity. So Level 6's build script takes the Level 5 page, lifts its stylesheet, its helper functions and its narration code out of it, and splices in six new lesson makers.

## Step 2 — What I considered and threw away

**More mechanics.** Momentum, collisions, friction. It would have been easier — I already had the drawing vocabulary for rolling balls. I threw it out because the ladder was starting to repeat itself. Five levels of things-that-roll is a rut.

**Live meters on every lesson.** My first instinct was to make every reading update as you drag a slider. It makes a lovely toy. It also makes a thoughtless one: you stop calculating and start hunting, sliding the control back and forth until the number goes green. So I split the six lessons in two. Lessons 1 and 5 are *measurement* lessons with live meters, because measuring is the skill being taught. Lessons 2, 3, 4 and 6 are *plan-first*: the meters read `- -` until you close the switch. You have to commit to an answer before the circuit tells you anything.

**A slider for the hidden resistance in lesson 1.** I had it as a slider for about ten minutes. The problem is arithmetic: at 10 ohms, a one-ohm slider step is a 10% jump, so the tolerance I wanted was smaller than the control could reach. I could have made the step finer, but dragging a 700-step slider on a phone is miserable. I switched to a number box. That turned out better pedagogically too — you divide a voltage by a current and type the answer, which is the actual move I want the learner making.

**Grading the battery lesson by total miss, the way Level 5's best-fit lesson does.** This is the one I want to flag because the reasoning is subtle and I got it wrong twice. More on it in Step 6.

## Step 3 — How the pieces fit, and why in that order

Think of it like a printing press where the type has to be set before anything else can happen.

The lesson content — titles, big ideas, task text, the "what you saw" paragraphs — lives in one file, `lessons6.js`. The six interactive behaviours live in `makers6a.js` and `makers6b.js`. The shared runner lives in `runner6.js`. A Python script staples them to the Level 5 shell and emits one self-contained HTML file.

The order matters and it is not arbitrary. **The narration is generated from the built page, not from my notes, so the voice can never drift from the words on screen.** A script opens the finished page in a browser, reads `LESSONS` out of the live JavaScript, and writes out all 51 texts. Those go to the text-to-speech model, come back as MP3s, and get transcribed back to text and compared against the original. Anything scoring below 0.93 similarity is regenerated. Lowest score in the final set was 0.935.

So: fragments → page → extracted texts → audio → test → publish. If I had recorded narration from a draft script, every wording change afterwards would have silently desynced the voice from the page.

## Step 4 — Tools, and why these

**Canvas with seeded random numbers.** Every measurement in the level is noisy, but the noise is deterministic — the same seed gives the same readings to every learner and to the test suite. That is what makes the whole thing testable. Real randomness would mean a test that passes on Tuesday and fails on Wednesday.

**Playwright driving a real browser.** The test does not check that functions return the right values. It clicks the buttons a child would click: set the dial to 3 volts, tap Measure, type a number, tap Check, read what the page says. It plays all 24 jobs, and for each one it plays the *wrong* paths too. 80 verdicts checked in total, all correct.

**Gemini for images and voice.** Seven images from the same style sentence used on Levels 1 to 5, so the ladder looks like one thing. One voice, loudness-normalised, across all six levels.

**Deriving the shell from the previous level's published page** rather than keeping a separate template. This has a real cost — Level 6 cannot be built if the Level 5 file is missing — but it guarantees the two levels never drift apart visually.

## Step 5 — Tradeoffs

**Breadth of circuit ideas over variety of interaction.** Four of the six lessons have the same shape: read a target, work out a number, set a control, close the switch. I know that. I chose it because the six *physical* ideas underneath are genuinely different — Ohm's law, series addition, parallel addition, power going as voltage squared, internal resistance, the divider ratio — and inventing six different interaction styles would have meant six different things for a learner to figure out before they could think about any physics. **The repetition is a feature for the learner and a weakness of the design, and I am not certain I weighted that correctly.** It is the thing I would most want a real child's reaction to.

**Determinism over realism.** The ammeter gives a slightly different reading each time you measure at the same voltage, which is realistic. But it comes from a counter-seeded generator, so the hundredth reading is the same hundredth reading for everyone.

**Tolerances wide enough to be reachable.** Every tolerance in this level — 4%, 5%, 15% — had to clear two separate bars: wider than the measurement noise, and wider than one notch of whatever control sets it. Fail either and you build a puzzle with no solution.

## Step 6 — The mess

Plenty.

**The image prompts file crashed on the first call.** I wrote it as a flat object of name-to-prompt. The generator wanted `{style, prompts}`. Immediate `KeyError`. Thirty seconds to fix, but it is the kind of thing that happens when you write a config file from memory instead of looking at the one that works.

**Two of the seven images silently went missing.** The first run reported six images generated and exited cleanly, but only five were on disk and the seventh had never been attempted. I never did work out why. I just regenerated the two and checked the directory listing rather than the log. Lesson: trust `ls`, not the program's own account of itself.

**The battery scene printed the answer.** Lesson 5 asks you to work out a battery's internal resistance from how its voltage sags. I drew the battery with a label inside it reading `2.00 Ω?` — I had meant the question mark to make it a question, but I was formatting the real hidden value into the string. The answer was sitting in the middle of the picture. Caught it only because I captured the raw scene canvas and actually looked at it.

**Two labels ran off the edge of a phone screen**, and in the divider lesson the two stacked resistors were drawn seven pixels apart, which reads as one long squiggle rather than two components. The heater's glow rendered as a flat grey disc instead of heat. All four are things that look fine at desktop width in my head and wrong on a 390px screen in reality.

**And the real one.** The battery lesson originally graded your answer against the hidden true values — within 3% on the voltage, 15% on the resistance. Reasonable-sounding numbers. Then the test printed this: on the third battery, the true internal resistance is 1.2 Ω, but the best straight line through the eight noisy readings says 1.41 Ω. **A learner who did the exercise perfectly — who drew the genuinely best line through the dots in front of them — would have been told they were wrong.** The noise on that particular seed happens to tilt the line 17% high, and eight hand-read voltages simply cannot tell 1.2 from 1.4 apart.

This is the lesson Level 5 spent six lessons teaching, and I broke it in Level 6. So I rewrote the grading: the page now fits a line to *your* readings, computes the standard error of that fit from your own scatter, and accepts anything within 2.5 standard errors — or one notch of the dial, whichever is wider. Take five readings and the band is wide. Take eight and it tightens. Both the true values and the best-fit values now pass on all four batteries, and the test checks both explicitly.

## Step 7 — Pitfalls I would warn you about

**Your drawing code can leak the answer.** Not just through labels. In lesson 1 the current axis had to be scaled from the readings the learner has actually taken, because scaling it from the true resistance would have let a sharp child read the answer off the axis numbers. Any number that touches the screen is a potential side channel.

**Check that your tolerance is reachable before you ship it.** The arithmetic is: can the control's step size land inside the tolerance, *and* is the tolerance bigger than the noise? I nearly shipped a slider whose smallest move was five times the window I was grading against.

**Element screenshots include sticky headers.** I spent a confused few minutes thinking a circuit was clipped when the lesson strip was simply floating over it. Screenshot the canvas itself.

**The thing you are most sure about is the thing to test hardest.** I was confident about the battery grading. It was the only genuinely broken thing in the build.

## Step 8 — What an expert notices here

Three things a beginner would miss.

The grading band in lesson 5 scales with the learner's own effort — more readings, tighter band — which is not a nicety, it is the correct statistical statement about what their data supports.

The graph reveals its curve only *after* you commit. Before you press the switch, the graph shows your target as a dashed line and a vertical mark where your answer sits. After, it draws the whole relationship and plants your point on it. The moment of checking is also the moment of explanation.

And the build is reproducible from fragments. Running the committed build script regenerates the published page byte for byte. If you have ever inherited a project where the deployed artifact and the source had quietly diverged, you know why that check is worth running.

## Step 9 — What carries elsewhere

**Grade against the evidence, not the ground truth.** This generalises far past physics lessons. Any time you score someone's work against an answer you have privileged access to, you risk punishing correct reasoning for the crime of being handed noisy inputs. Score what their inputs support.

**Make the deliverable rebuildable, then verify the rebuild matches.** Two minutes of checking buys you the confidence to edit fragments instead of the generated file.

**Test the failure paths, not just the success path.** More than half my test assertions are about wrong answers being rejected for the right reason. A grader that accepts correct work is half a grader.

**Look at the output at the size the reader will see it.** Every single layout bug in this build was invisible at desktop width.

---

## Image prompts

All seven generated with Nano Banana 2, each appended to a shared style sentence held in `tools/prompts_level6.json`. Hero:

```
A curious child and a friendly rounded robot stand at a workbench covered in batteries, coiled wires and round dial meters, watching a big loop of thick wire between them in which glowing amber dots race around like traffic. Wide three-quarter view of the whole bench. Rendered in a warm flat-vector children's science picture-book style with soft paper texture, bold simple shapes, thick clean outlines, no text, no letters, no numbers, no equations. Soft diffused daylight. Color palette emphasizes deep teal, warm amber, cream and coral. The mood is curious and playful.
```

Midjourney equivalent, if you want the same scene from a different model:

```
warm flat-vector children's science picture-book illustration, a child and a rounded friendly robot at a workbench of batteries coiled wires and round dial meters, a large loop of thick wire between them with glowing amber dots racing around it, soft paper texture, bold simple shapes, thick clean outlines, soft diffused daylight, deep teal warm amber cream and coral palette, no text --ar 16:9 --style raw
```

The other six prompts are in `tools/prompts_level6.json`.

## Artifacts

- Page: `CLAUDE OUTPUTS/Physics-Playground/Physics-Playground-L6_Interactive_v1.html` — published at https://claude.ai/artifact/BBJHEjocEZ2Tq42VpfxEiF
- Images: `img6/` (7 files) · Narration: `audio6/` (51 clips) · Manifest: `Physics-Playground-L6_Narration-Manifest_v1.json`
- Build fragments: `tools/level6/` — `python3 tools/level6/build.py` reproduces the page byte for byte
- Test: `tools/test_level6.js` — 80 verdicts, 51 clips, no page errors, no sideways scroll at 980px or 390px
- Scene screenshots: `tools/shots6.js`
- Level 5 updated to link forward: https://claude.ai/artifact/CPzig3NtRsPXRapHHS8u3Q

The house-style layout guard at `/mnt/project-files/CLAUDE OUTPUTS/Layout-Guard/html_layout_guard.mjs` does not exist in this container, so it was not run. The deliverable is an interactive page rather than a report, and it was checked instead by the browser test above.

## What is not done

Nobody has listened to the 51 narration clips with their ears. They were checked by transcribing each one and comparing it to the source text, which catches a wrong word but would not catch an odd emphasis or a mangled "ohm". No child, or adult, has used this page — every claim about whether the lessons teach anything is my judgement, not evidence. The physics is deliberately idealised: wires have no resistance, resistors do not heat up and change value, and the battery's internal resistance is treated as a constant, which it is not. The four plan-first lessons share an interaction shape that I flagged in Step 5 and did not resolve. The right-hand graph margin worry from Level 5 turned out to be unfounded: a detector that sweeps every control through its range on Levels 2, 3 and 4 at 390px found no clipped axis label anywhere, so the old 12px margin is fine and only Level 5's own wider labels ever needed 20px. That same sweep did find a real bug one layer over, in Level 4's balance scene, where block names like "aluminium 40 mL" were cut off by up to 27px on a tilted beam; that is fixed and republished, but it means the detector was worth writing and should have been written three levels ago.
