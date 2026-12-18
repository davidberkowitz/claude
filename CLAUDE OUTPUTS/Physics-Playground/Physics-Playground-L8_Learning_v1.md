# What I learned building Level 8

David Berkowitz · research from Anthropic Claude · images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech · 17 December 2026 · v1

---

## Step 1 — The approach, and why

**Level 8 teaches one idea six times: mass times speed, summed across everything involved, is the same after a collision as before.** That is the whole level. Everything else is scaffolding to make you believe it.

The starting point was not the topic. It was the shape of the ladder. Level 7 ended on heat, and heat is where energy goes to stop being countable. Momentum is the opposite: it never goes anywhere, it never degrades, and you can audit it from outside the system. Putting those two next to each other is the point, and the last lesson says so out loud.

So the first design decision was the first lesson. Lesson 1 is deliberately the Level 7 water-mixing sum wearing different clothes:

- Level 7: `final temperature = (m1·T1 + m2·T2) ÷ (m1 + m2)`
- Level 8: `combined speed = (m1·u1 + m2·u2) ÷ (m1 + m2)`

Identical arithmetic. Different quantity. If you did Level 7 you can do Level 8 Lesson 1 in your head, and that free win buys attention for the five harder lessons. Teaching a new topic by handing someone a sum they already own is cheap and it works.

The second decision was the last lesson. A capstone should make you do something the earlier lessons only promised. So the ledger lesson hides a number: two carts collide, light gates read the speeds going in and the first cart's speed coming out, and the struck cart rolls off the end of the track where nothing measures it. You compute that speed from conservation alone. **Momentum stops being a formula the moment it tells you something no instrument on the bench could.**

The four lessons in between were picked to vary the shape of the answer rather than the shape of the physics: stick (type a number), bounce (choose a mass), recoil (choose a mass, inverse relationship), crumple (choose a time, 1/t curve), sail (choose a mode *and* a number). Six type-ins in a row would be a worksheet.

## Step 2 — What I considered and threw away

**Rockets.** The obvious momentum showpiece. Thrown out because a rocket is continuous mass flow, which needs calculus or a lie, and the lie (treat the exhaust as one lump) is exactly the recoil lesson with worse scenery. Recoil does the job with two carts and a spring, and you can see both ends of it at once.

**Two-dimensional collisions.** Momentum as a vector is the genuinely new idea, and snooker is the perfect motivating example. Rejected on the phone constraint: a 2D collision needs angles, components, and a scene the reader must rotate mentally, on a 358-pixel-wide canvas. One dimension with signs already carries the conservation idea. The sign convention — leftward is negative — is the smallest possible dose of vector thinking and it appears in two lessons.

**Impulse as its own lesson.** Force × time deserves a lesson. It got folded into crumple instead, because crumple is impulse with a reason to care. A lesson called "impulse" teaches a definition; a lesson called "make the crash softer" teaches the same definition and also why airbags exist.

**Grading the bounce lesson on the mass.** The learner sets the struck cart's mass, so the obvious check is "is the mass right?" I grade the *outcome* instead — does your cart actually leave at the target speed? The numbers say why. For the job where you want the struck cart to leave at 2 m/s, masses from 2.9 to 3.2 kg all land inside tolerance, and that range is asymmetric around the exact answer of 3.0 because the relationship is nonlinear. Grading the mass would mean inventing a tolerance on the wrong variable. Grading the outcome needs no invention: the outcome is what the job asked for.

**Giving the sail lesson both modes as valid.** Each sail job is built so only one of stick/bounce can reach the target at any whole number of balls. That was a choice with a cost — it makes the lesson a puzzle rather than an exploration — but the payoff is that the learner must reason about the factor of two before touching the slider, instead of discovering it by scrubbing.

## Step 3 — How the pieces fit

The level is six fragments and a build script, and the order matters:

```
data8.js      the physics: stickV, elA, elB, collide, gateRead
lessons8.js   the words and the numbers, one object per lesson
makers8a.js   controls, drawing helpers, lessons 1 to 3
makers8b.js   lessons 4 to 6
runner8.js    the page: tabs, routing, narration wiring, progress
build.py      lifts the shell out of the Level 7 page and staples these in
```

`build.py` is the load-bearing piece. It opens the published Level 7 file, cuts out two slices by marker — the helpers from `'use strict';` to `// ---- data`, and the narration block from `// ---- narration` to `// ---- small controls ----` — swaps `audio7` for `audio8`, replaces five strings in the head, and writes the result. **The Level 8 page has never been hand-edited.** Every change in this session went into a fragment and came through the builder, which is how I can say the file on disk matches its sources: I rebuilt and compared, twice.

Inside a lesson, the contract is four functions:

```js
make(env) → { reset, scene(ctx,w,h,dt), graph(ctx,w,h), hint() }
```

`env` hands you `ds()` (the current dataset), `controls` (a DOM node to hang inputs on), `st.setCaption`, and `msg(text, ok)`. That is the whole interface. It has survived four levels unchanged, which is the strongest evidence I have that it was cut in the right place.

The scene and the graph are deliberately not the same picture. The scene shows one run. The graph shows the whole space the run lives in — every mass you could have picked, every crumple time, every number of balls. The scene tells you what happened; the graph tells you why that was the answer and what the other answers would have been. In the bounce lesson the graph is the lesson: one curve crosses zero at exactly equal mass, and once you have seen that crossing you cannot unsee it.

## Step 4 — Tools, and why these

**Canvas, not SVG or a chart library.** Six scenes, six graphs, all animating at 60 frames a second in one page, no external resources. Canvas redraws the world each frame from plain numbers; SVG would mean reconciling a DOM tree per frame, and a chart library would add a dependency the artifact format cannot fetch anyway.

**Playwright for grading, not unit tests.** A unit test on `stickV(2,3,1,0) === 2` proves the arithmetic and nothing about the lesson. The suite I actually run drives the real page: it types answers, moves sliders, clicks the segmented control, reads what the page says back, and checks the verdict. That is the only way to catch the class of bug where the physics is right and the page refuses it anyway.

**Seeded noise, not live randomness.** `rng(seed)` is a mulberry32, so job 1 of the ledger lesson shows the same gate readings to every learner and to the test. Without that, a flaky tolerance would fail one run in twenty and I would never reproduce it.

**Gemini for images and narration, with the words extracted from the running page.** `extract_texts.js` opens the built page in a browser and reads `LESSONS` out of it. The narration cannot drift from the screen because it is generated *from* the screen. Then every clip is transcribed back and compared with its script.

## Step 5 — The trades

**Six lessons, not ten.** Level 1 had ten because each was a single idea with no arithmetic. Level 8 lessons each carry a conservation argument plus a calculation plus a graph to read. Six is already a long sitting. What got cut: two-dimensional collisions, the centre of mass, and rocket thrust. The level is narrower than the topic.

**Idealised bouncing in the sail lesson.** The balls bounce straight back at the same speed, so the sail collects exactly twice the momentum. In reality a ball bouncing off a cart that is already moving comes back slower, and the factor is less than two. I chose the clean version because the factor of two is the entire point and the correction would bury it. The lesson text says the balls "bounce straight back", which is true of the model and is the only hedge I give.

**Live hints.** Tap Show a hint in the bounce lesson and the first two lines describe *your current slider setting*, not the answer — only the last line gives the answer away. That is more useful and also more confusing: a learner who taps the hint, changes the slider, and taps again sees different numbers. I kept it because a hint that ignores what you just did is not a hint.

**Eight runs maximum in the ledger lesson.** Averaging more runs tightens your estimate, and the honest limit is "as many as you like". I capped it at eight because past that the lesson becomes a clicking exercise and the gate wobble is already down to about 2 percent.

## Step 6 — The mess

This is where the real learning lives, so I am not hiding any of it.

**The ledger lesson was nearly graded against the truth.** My first instinct was the obvious one: the learner computes the hidden speed, I compare it to the number the physics engine actually used, pass within 10 percent. I built a throwaway script to check what a *correct* learner would experience, and it bit me. With 2 percent noise on each gate reading, a single run of the hardest job recovers the hidden speed to within about 15 percent of the real value — worse than the tolerance. A learner who did everything right would be told they were wrong, one time in several, for noise they could not see. The fix was to grade against the learner's *own averaged readings*, not the hidden truth: the lesson now checks that your arithmetic on your data is right, and a camera at the far end tells you afterwards how close your data got you to reality. This is exactly the mistake I made in Level 6 with the battery lesson, caught the same way, fixed the same way. **Grade the learner on what they can observe, never on what you hid from them.**

**The velocity arrows drew on top of the cart labels.** First pass, the "2.00 m/s" speed labels and the mass caption "2 kg" both sat above the rail, and when two carts coupled they overlapped into "2/00 m/s" — you can see it in the first screenshot I took. The fix was structural: mass captions go above the carts, velocity arrows and their numbers go below the rail. Nothing competes for the same strip of pixels.

**Every cart scene walked off the edge of the canvas.** The scenes were drawn with a fixed pixels-per-metre scale and a fixed centre. That is fine until the recoil lesson fires a light cart off at 6 m/s and it leaves the frame before the animation ends, or the ledger's struck cart needs to be visible *and* then roll off-screen on cue. I wrote a little `camera(w, lo, hi)` helper that maps the whole span of a run — its leftmost and rightmost reach — onto the canvas with a margin, so the scale adapts to the run. The ledger lesson is the exception that proves it: there the struck cart is *supposed* to leave, so its end point is left out of the camera's span deliberately.

**The sail read as a dark post, not a sail.** I drew it as a thin bar to the left of the cart. On the phone it looked like a flagpole with no flag. Twice-widened and re-centred over the cart, with horizontal batten lines, before it read as a sail. The ball machine had the same problem — a plain rounded rectangle looked like a second cart — so it got a hopper of waiting balls on top and a stubby barrel, which is the smallest set of marks that says "this thing fires things".

**The crumple nose folded invisibly.** The concertina fold was five tiny segments that, at the speed the animation runs, looked like a flat line twitching. I cut it to four larger folds with a growing amplitude, and moved the car's own "1200 kg at 10 m/s" caption up into the readout column because it was colliding with the force meter along the bottom.

**A silent `reduced is not a function`.** The Level 7 shell defines `reduced` as a *constant* — `matchMedia(...).matches` — but I had written `reduced()` as a call in all six scenes, copying a pattern from somewhere that no longer existed. The page threw on every animation frame. It did not crash the page because the throw was inside a `requestAnimationFrame` callback, so the scenes simply never animated and the console filled with the same line forty times. One `sed` fixed all six. The lesson: a function-vs-value mismatch fails loudly only if you read the console, which is why the test suite now counts page errors and fails on any.

**Doubled `=` in the stick hint.** A hint line read `Total = = 6.00 kg m/s` because the template already had an `=` and the shell's hint renderer adds its own. Small, cosmetic, caught only by actually reading the rendered hint in a screenshot rather than trusting the test's "5 hint lines present" count. A test that counts things is not a test that reads them.

## Step 7 — Pitfalls for next time

- **The test page is a copy, not a symlink to the source.** `make_test_page.py` writes a fresh `index.html`. If you edit a fragment, rebuild the page, but forget to rebuild the *test* page, you test the old bytes and get identical screenshots that fool you into thinking your fix did nothing. Rebuild the test page after every single build. I have now been caught by this on two separate levels.
- **Assert on every string replacement.** Every `rep(a, b)` in the build and patch scripts asserts the pattern appears exactly once. The one time I skipped it on an earlier level, a `sed` silently matched zero times and I debugged a "broken" page for three screenshots. An assertion that fires on 0 or 2 matches is three characters of insurance against an hour of confusion.
- **A passing test suite is necessary, not sufficient.** All 88 verdicts were green while the sail still looked like a flagpole and the arrows still overlapped. The suite checks that the physics grades correctly; it cannot check that the picture is legible. Look at the 390-pixel dark screenshots with your own eyes before you believe you are done.
- **Set tolerances from what the measurement can support, never from what looks tidy.** 10 percent looked like a reasonable round number for the ledger lesson. The noise analysis said a correct learner needs 8 runs to reliably beat it on one run. Every tolerance in this level was set by simulating a correct learner first and reading the worst case off the result.

## Step 8 — What an expert notices

A beginner builds the six lessons. An expert notices they are the **same lesson's skeleton six times** and builds the skeleton once. The `make(env)` contract, the seeded RNG, the camera helper, the shared graph — none of these are physics, they are the machine that lets six physics lessons share one page without six copies of the plumbing. The expert spends the first hour on the machine and the next five filling it, and the machine is why Level 8 took a session instead of a week.

An expert also notices the **grading philosophy is the real curriculum**. A collisions page that grades "did you get the engine's number" teaches the student to reverse-engineer the engine. A page that grades "is your arithmetic on your data correct, and here is how reality compares" teaches the student what a conservation law actually buys you: a prediction you can check against an instrument you did not have. The physics is in the formulas; the *pedagogy* is in what you choose to compare the answer to.

And an expert notices the **ladder has a spine**. Lesson 1 is Level 7's sum. The crumple curve is Level 7's insulation curve. The ledger's "average several noisy runs" is Level 5's whole subject. The last lesson's closing line hands off to the heat where the energy went — back to Level 7. The levels are not a stack of topics; they are one argument, and each rung quotes the one below it on purpose.

## Step 9 — Portable lessons

- **Teach the new thing with a sum they already own.** The single best move in this level was making Lesson 1 arithmetically identical to a lesson they had already passed. It costs you nothing and it converts a scary topic into "oh, I can already do this". This generalises to any explanation: find the thing the audience already knows that has the same shape, and start there.
- **Build the jig before the parts.** Whenever you are about to make six (or three, or twenty) of something that vary along one axis, the cost of the shared harness is paid back by the second copy. The temptation is to build the first one fully and then copy-paste; the discipline is to build the first one *as* the harness.
- **Grade on the observable.** Far beyond physics: any evaluation that scores against hidden ground truth punishes correct process for noise the subject cannot control. Score the process on the inputs the subject actually had, and reveal the truth as feedback, not as the gate.
- **Your green checkmark covers the axis you tested and no other.** The test proved the physics. It said nothing about legibility, and legibility was where every remaining bug lived. Know which axis your automated check covers, and put human eyes on the axes it does not.

---

**Artifacts shipped this session**

- `Physics-Playground-L8_Interactive_v1.html` — the Level 8 page (momentum and collisions, six lessons with narration). Published at https://claude.ai/artifact/N463SnozdnDcpWpHPRxChD
- `Physics-Playground-L8_Learning_v1.md` — this debrief
- `Physics-Playground-L8_Narration-Manifest_v1.json` — the 51 clip scripts
- `img8/` (7 illustrations), `audio8/` (51 narration clips)
- `tools/level8/` (the six fragments and `build.py`), `tools/prompts_level8.json`, `tools/test_level8.js`, `tools/shots8.js`
- The Level 7 page gained a forward link to Level 8 (republished as Version 2)

**What is not done, honestly**

The layout guard script the house style names (`html_layout_guard.mjs`) still does not exist in this container, so it has never run on any level; the four gates were checked by the browser test suite and by eye instead, as on every level before this. **Nobody has listened to a single Level 8 narration clip by ear** — all 51 were verified only by transcribing them back and comparing text, and the lowest-scoring clip (`sail-goal1`, 0.835) differs from its script only in unit abbreviations the transcriber invents, not in anything misread, but a machine checked that, not an ear. The idealised bounce in the sail lesson (balls return at full speed) is a model, not reality, and the page does not flag it as one. And the collisions are all one-dimensional: a learner who finishes Level 8 can audit a head-on crash but has never seen momentum behave as a vector in a plane, which is the next real rung and is not built.
