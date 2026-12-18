# Level 7: heat and energy — how it got built

David Berkowitz · research from Anthropic Claude · images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech · 17 December 2026 · v1

---

## Step 1 — The approach, and why

You said "Level 7" and nothing else, so the first real decision was what Level 7 *is*. **I picked heat because it was the only candidate that was a rung rather than a branch.**

Here is what that means. The first five levels climb a single staircase: Level 1 is feel with no numbers, Level 2 is measuring and graphing, Level 3 turns the graphs into formulas, Level 4 makes you combine formulas to hit a goal, Level 5 makes the data messy so you learn what a measurement is actually worth. Level 6 broke pattern — it opened a new domain, circuits, and used the Level 5 skills inside it. So Level 7 had two honest shapes available: another new domain, or a continuation.

Heat is both, which is why it won. It is a new domain with its own invisible quantity, exactly as circuits were. But it also plugs straight into the back of Level 6. Lesson 4 of Level 6 is "How hot will it get?", which computes the watts in a resistor and then — this is the part that bothered me when I built it — stops. It never says how hot. It idealises the heating away. Level 7's third lesson picks up that exact dangling wire: a coil of known resistance, a dial, a beaker of water, and a target temperature rise. The chain runs *power = V²/R* (Level 6) → *energy = power × time* → *energy = mass × heat number × rise*. Three rules from three different places, one answer.

The starting point was therefore not "what's a good physics topic" but "where does the existing thing have a loose end I can tie". That is a much better question, and it gave the lesson order almost for free:

1. **Hot plus cold** — temperature is not heat. Pour two lots of water together and land where the masses say.
2. **Not everything heats the same** — different substances have different prices per degree.
3. **From watts to degrees** — the Level 6 bridge.
4. **Where the temperature stops** — melting ice, and the thermometer refusing to move.
5. **Losing it to the room** — cooling that halves, which is where Level 5's straightening skill comes back.
6. **Slow the leak** — insulation, where you size a wall so a heater can hold a temperature.

Lesson 1 is the hinge for the whole level. If you walk away believing that temperature tells you how hot something is and never how much heat is in it, the other five lessons are elaborations. If you don't, none of them land.

## Step 2 — The roads not taken

**Momentum and collisions** was the strong alternative, and I expect it will be Level 8. It is visual, it is interactive, it has a genuinely new conserved quantity, and the ball-bounce simulations almost write themselves. I rejected it because it is a *parallel branch* of the mechanics already covered in Levels 1 through 5, not a step up from them. Building it now would have made the ladder wider instead of taller, and you asked for the next level, not another one at the same height.

**Optics and waves** lost for a duller reason: Level 3 already has a wave lesson, and the interactions that make optics teachable — ray tracing, refraction, lenses — are much harder to make *honestly* interactive at phone size than a thermometer and a beaker. I would have ended up with pretty pictures and thin physics.

**Thermodynamics proper** — entropy, the second law, heat engines — was tempting and wrong. It is the genuinely deep version of this topic, and it is almost impossible to make something you can *do* in a canvas that teaches it rather than illustrating it. Entropy belongs at Level 9 or 10, after the groundwork this level lays.

The other abandoned road was technical. I could have written Level 7 as a new page from scratch rather than lifting Level 6's shell. **I didn't, and that is the single biggest reason the build was fast.** The shell carries the sticky lesson strip, the dark-mode token system, the canvas fitting with device-pixel scaling, the whole narration machine, the progress saving, the hash routing. Six levels of accumulated fixes live in there. Starting fresh would have meant rediscovering every one of them.

## Step 3 — How the pieces fit together

The build is a small assembly line, and each station exists because the one before it can lie to you.

```
tools/level7/*.js  →  build.py  →  the page  →  extract_texts.js  →  build_narration.py  →  audio7/
                                        ↓
                                  test_level7.js  +  shots7.js
```

The page is never edited by hand. It is assembled by `build.py` from six fragments — data helpers, lesson definitions, two files of lesson makers, the runner — glued onto the shell lifted out of the Level 6 page. There is a one-line check that proves this holds: rebuild into a temp file and `cmp` it against the published page. If they differ, the fragments and the page have drifted and anything I "fixed" in the fragments never reached a learner.

The narration station is the one worth explaining. `extract_texts.js` does not read the lesson text out of my source files. **It opens the built page in a browser and pulls the strings out of the running JavaScript.** That sounds like a pointless indirection until you realise what it prevents: if I change a number in a lesson and forget to regenerate the audio, the voice and the screen disagree, and a child hears "within 5 percent" while reading "within 4 percent". By sourcing the words from the thing that actually runs, that class of bug cannot happen.

Then `build_narration.py` generates each clip, transcribes it back with a second model, and compares the transcript to the script it was given. Anything scoring below 0.93 similarity gets regenerated, up to three tries. It is a cheap proofreader for a medium I can't read.

## Step 4 — Tools, and why those

**Canvas, not SVG or DOM.** Every scene is a function of state: given the goal, the setting and the clock, draw the frame. No retained objects, no diffing, nothing to get out of sync. Sixty times a second it throws the whole thing away and redraws. For simulations this is far simpler to reason about than any scene graph.

**Seeded noise, not `Math.random()`.** Every wobbly thermometer reading comes from a seeded generator keyed on the dataset and the reading number. Two consequences: every learner sees the same measurements, so a hint about "look at minute 16" is always true; and the test suite can compute what the readings *will* be and assert on them. Random noise would have made the whole thing untestable.

**Playwright for the tests, and for the screenshots.** The test harness plays the learner: it reads the real dataset out of the page, computes the intended answer, types it, clicks Check, and asserts the page said yes. Then it tries wrong answers and asserts the page said no. Twenty-four jobs, seventy-five verdicts. Nothing is mocked — it drives the real page the way a thumb would.

**`log2(gap₀ / gap)` instead of a log axis.** This is the choice I am happiest with. Lesson 5 wants to teach that a cooling curve straightens if you plot it the right way. The obvious move is a logarithmic y-axis, but the graph helper only draws linear ticks, so the axis would have read 0, 1, 2, 3 while meaning 1, 2, 4, 8 degrees — a lie dressed as a scale. Instead I plot *halvings of the gap so far*, which is a real quantity with honest integer ticks. A straight line on it has slope 1 ÷ halving-time, which is exactly the number the lesson asks for. The constraint of the tool pushed me somewhere better than I would have gone unconstrained.

**Gemini for images and voice**, with the same style clause reused across all seven levels so the illustrations look like one series.

## Step 5 — The tradeoffs

**Three lessons where you measure, three where you plan.** Level 6 ended up two and four, which made it feel like a worksheet. Here lessons 1, 2 and 5 give you live instruments and make you find a hidden number; lessons 3, 4 and 6 keep the instruments dark until you commit. The cost is that the level is less consistent — you have to notice which mode you are in. The gain is that it alternates, and the dead instrument in a plan-first lesson is a genuine teaching device: it stops you guessing your way to the answer.

**The physics is idealised, deliberately.** No water evaporates. No heat escapes the beaker while the coil is running. The ice floats without displacing anything. The box in lesson 6 leaks through its walls and nowhere else. Every one of those is false, and every one of them, if modelled, would bury the single relationship each lesson exists to teach. The Level 5 skill — knowing when a rule breaks — is where that honesty gets paid back, and it is explicitly a Level 5 lesson, not this one.

**Tolerances are generous where the instruments are noisy.** The specific-heat lesson accepts 8 percent, because the thermometer wobbles by ±0.3 °C and a learner working from a small rise genuinely cannot do better. The cooling lesson accepts 10 percent. The arithmetic lessons, where there is no noise at all, accept 4 or 5. The rule I settled on: never set a tolerance tighter than the measurements can support. That principle came straight out of the Level 6 battery disaster, which is in Step 6.

**Phone first, which costs desktop.** The scene canvas is sized for 390 px and the layouts are tuned there. At 980 px everything still works and nothing overflows, but the scenes have more empty space than they would if I had designed for a laptop.

## Step 6 — The mess

Plenty, and two of them were my own process failing rather than the code.

**The silent replace.** I built the screenshot script by running `sed 's/6/7/g'` over the Level 6 version, then running a Python script to swap in Level 7's interaction steps. The sed had already turned `k<6` into `k<7` inside the block I was about to match, so the Python match missed. I had written the replacement without an assertion, so it printed nothing and changed nothing. I then spent three screenshots convinced the *page* was broken — clicks not registering, sliders not moving — before a one-off debug script proved the clicks worked fine. Every replacement I wrote afterwards asserts the match count is exactly one, and that assertion caught a real ambiguity twenty minutes later when I tried to patch a label that appears in two different lessons.

**The stale test page.** `make_test_page.py` writes a *copy* of the page into a test directory, it does not link to it. I fixed six layout bugs, rebuilt, re-screenshotted, and got back pixel-identical images. The fixes were real; the test page was ten minutes old. Rebuild the test page after every build, always.

**The mauve water.** Three attempts. The scenes colour the water by temperature — cold blue, hot coral — and I interpolated between the two in RGB. Straight-line RGB from blue to coral passes through mauve, so 44 °C water looked like a glass of lavender. Attempt two put a warm straw colour at the midpoint, which made lukewarm water look like weak tea. Attempt three put a *neutral* at the midpoint and bent the mapping with an exponent so water stays blue until it is genuinely hot. The lesson generalises: a two-colour blend needs a neutral waypoint, and the waypoint needs to sit where the thing it represents is actually neutral.

**The coil under the hot plate.** I drew the heating element below the plate, where it collided with the "200 g sample" label in two different lessons. The fix was to stop treating them as separate symbols — the plate now draws its own coil inside itself, so there is nothing below it to collide with and both lessons got the fix at once.

**The jug that looked like a bent paperclip.** The mix lesson pours from a tilted jug, and I drew the handle with an arc whose angles made it bulge *into* the jug body rather than away from it. Combined with the spout stub and the tilt, it read as a wire sculpture. Then the pour stream stopped in mid-air above an already-full bowl, because I had hard-coded the stream's endpoint to the bowl's rim instead of its water surface.

**The assertion that wasn't testing anything.** The narration test clicks Check with a wrong answer and asserts that the refusal clip plays. Except it clicked Check with *nothing typed*, which triggers the gentler "type a temperature first" nudge, which deliberately does not speak. The test passed while testing nothing. Typing an actually-wrong number first made it a real assertion.

**And one inherited from Level 6, which shaped this level's grading.** On Level 6's battery lesson I originally graded the learner against the hidden truth. The test found a dataset where the genuinely best line through the noisy dots sat 17 percent off the truth — meaning a learner who did everything right would have been refused. The fix was to grade against what their own readings can support. Every tolerance in Level 7 was set with that in mind, and the specific-heat test now reports both the true value *and* what the learner's readings imply, so I can see the gap.

## Step 7 — What I'd tell you before you did this

**Assert on every text replacement.** Not "it probably matched". A replace that silently does nothing is the most expensive bug in this kind of work, because it looks exactly like a bug somewhere else.

**Rebuild the test fixture before testing.** Anything that copies rather than links will go stale and lie to you.

**Look at the pixels.** The logic suite passed 75 of 75 on the first run. The scenes had six visible layout bugs at the same moment. Automated tests tell you the page is *correct*; only your eyes tell you it is *legible*. Screenshot the element you care about, not the page — element screenshots that include a sticky header make floating chrome look like a rendering bug.

**Don't trust a generation log.** On Level 6 the image generator logged six successes and exited clean while only five files existed. `ls` the directory.

**Decide what the tolerance is measuring.** "Within 5 percent" of what? The truth, or what the instruments can show? If your instruments are noisy and you grade against truth, you will eventually refuse a correct answer, and the learner has no way to know you were wrong.

## Step 8 — What an expert notices

**The plateau is the lesson, not a feature of it.** A beginner building the melting lesson draws ice shrinking and a thermometer. An expert notices that the *flat part* is the entire teaching object and sizes everything around it. Warming a gram of ice from −20 °C costs 42 joules; melting that same gram costs 334. The flat section is eight times longer than the climb, and because that ratio is real, the graph makes the point before any text does. Every number in those four datasets was chosen so the plateau dominates the picture.

**Measure from the learner's own first reading.** In the specific-heat lesson I could have told you the starting temperature and let you subtract. Instead the lesson takes a reading *before* any heating and puts it in your table as row zero. Now your rise is the difference between two of your own measurements, both carrying the same instrument wobble — which is what a real experiment does, and it quietly teaches that you measure the start as carefully as the end.

**The dead instrument is a design decision.** In the plan-first lessons the thermometer reads `- -` until you commit. That is not decoration. It removes the strategy of nudging the slider and watching the number, which is how a learner avoids doing the physics.

**Noise sizing.** ±0.3 °C on a thermometer sounds arbitrary. It is chosen so that, across all four samples, a learner heating for a sensible time recovers the specific heat to within about 2 percent — comfortably inside the 8 percent tolerance, but visibly imperfect. Noise that is too small teaches that measurement is exact; too large and the lesson becomes luck.

## Step 9 — What carries elsewhere

**Find the loose end before you pick the topic.** The best argument for heat over momentum was not that heat is more important. It was that Level 6 had an unfinished sentence and heat finished it. Whatever you are extending, look for the place where the existing work stops short and promises something.

**Make the artifact the source of truth, not your notes about it.** Pulling narration text out of the *running page* rather than the source files kills an entire category of drift. The same move works anywhere two representations of the same content can disagree: generate the second from the first, at build time, every time.

**Reproducibility is a one-line test.** "Rebuild and `cmp`" costs nothing and tells you instantly whether your source and your output have separated. Any pipeline that produces an artifact should have that check.

**Seed your randomness.** The moment something is random, it is untestable and un-hintable. Seeding it costs four lines and buys you a test suite.

**Constraints often point somewhere better.** The graph helper's lack of log axes forced the "halvings so far" formulation, which is more honest and more teachable than the log axis I originally wanted.

---

## What was made

| File | What it is |
|---|---|
| `Physics-Playground-L7_Interactive_v1.html` | The level, 82 KB, self-contained |
| `Physics-Playground-L7_Narration-Manifest_v1.json` | Every clip and the exact words it speaks |
| `tools/level7/` | The six fragments and `build.py` that reproduce the page |
| `tools/test_level7.js` | 24 jobs, 75 verdicts, narration and overflow checks |
| `tools/shots7.js` | Scene-canvas screenshots at any width |
| `tools/prompts_level7.json` | The seven image prompts and the shared style clause |
| `img7/`, `audio7/` | Seven illustrations, fifty-one narration clips |

Published at `claude.ai/artifact/EWpg1D1f8dg9JyaLadfERM`. Level 6 was republished with a forward link to it.

## What is not done

**Nobody has listened to a single one of the fifty-one narration clips.** They were checked by transcribing each one and comparing it to the script, which catches a wrong word and would not catch a flat reading or a mangled "joules per gram per degree". Three clips scored below the 0.93 retry threshold even after three attempts — all three because the transcriber abbreviated units rather than because the voice said anything wrong, as far as I can tell from the diffs. That is an inference, not a verification.

No child, and no adult, has used this page. Every claim about whether the lessons teach anything is my judgement.

The layout guard that normally checks these pages (`html_layout_guard.mjs`) does not exist in this container, so it has not been run on Level 7. Its job is partly covered by the browser tests, which check for horizontal overflow at 980 and 390 px and for failed requests, and partly not covered at all.

The specific-heat lesson lets a copper sample reach 225 °C in a beaker, which no beaker would survive. The cooling lesson assumes the room never warms. And lesson 6's box leaks only through the wall you are sizing, which is the sort of simplification Level 5 exists to teach you to distrust.
