# Level 8: momentum and collisions — how it got built

David Berkowitz · research from Anthropic Claude · images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech · 18 December 2026 · v1

---

## Step 1 — The approach, and why

This level's topic was decided before it was built, and not by me. The Level 7 debrief says, in writing, "**Momentum and collisions** was the strong alternative, and I expect it will be Level 8." So the first decision was already made and the honest job was to keep the promise rather than re-litigate it.

That freed the real question, which was not *what* but *where does it attach*. Level 7's complaint about momentum was that it is a parallel branch of the mechanics in Levels 1 to 5, not a rung above them. That is true if you teach momentum as another formula to plug numbers into. It stops being true the moment you teach it as a **conservation law** and put it next to energy, which the learner has just spent a whole level watching leak away into warm water and cold rooms.

So the spine of Level 8 is one sentence: *one number survives every crash, and it is not the one you just spent Level 7 on.* Everything is built to make that gap visible.

The lesson order falls out of that spine almost mechanically:

1. **Stick together** — two carts couple. The arithmetic is deliberately the *same sum* the learner did in Level 7 lesson 1, pouring hot water into cold. Mass stands in for mass, speed stands in for temperature, the heavier side drags the answer toward it. Starting with a sum they have already done once means the new idea is the quantity, not the algebra.
2. **Bounce apart** — swap magnets for springs. Now the mass you hit decides whether you carry on, stop dead, or come back. This breaks the assumption lesson 1 quietly installed, that colliding things end up travelling together.
3. **Push apart** — nothing is moving, a spring lets go, and the total is still zero. This is the cleanest possible demonstration that the law is about the *total*, not about any object.
4. **Make the crash softer** — the crumple zone. The only lesson in the level with a body stake in it.
5. **Catch it or bounce it** — a sail hit by balls. Bouncing pushes twice as hard as catching. A genuine design decision with a right answer.
6. **The momentum ledger** — two light gates, a cart that rolls off the end before anything can measure it, and arithmetic that recovers a speed no instrument read.

Lesson 6 is the one the level exists for. It is also where Level 5's skill — every reading carries a wobble, so average several runs — comes back and is *required*, not merely available.

## Step 2 — The roads not taken

**Two-dimensional collisions** were the obvious expansion and the first thing I cut. Momentum in 2D is where the subject gets beautiful: glancing blows, the right angle between two equal masses after an elastic hit, the vector triangle that closes. It loses because every lesson in the series has to be solvable with a slider and a number box on a 390 px phone. In 2D, the learner's answer is a vector, and typing one in is either two boxes (clumsy) or a drag on a canvas (unreliable at phone size, which the phonics prototype already taught the hard way). You would also need a vector-addition primer that belongs in its own level.

**Angular momentum** — the spinning-skater level — was rejected for a sharper reason. It needs moment of inertia, which is a second mass-like quantity with a different formula for every shape. That is not one new idea, it is two, and the second one is bookkeeping. If angular momentum ever gets built it should be Level 9 or 10, after the linear version is load-bearing.

**A free sandbox**, a pool table where you set masses and velocities and watch, was the tempting one, and it is the shape most physics demos take. It loses because the entire series is built on a **checkable verdict**. Every level asks for a number, accepts it or refuses it, and explains the refusal. A sandbox has nothing to refuse. You can watch a sandbox for twenty minutes and leave with a feeling rather than a result. The simulation in each lesson here only ever runs *after* the learner has committed to an answer, which is why Run and Crash are separate from Check.

**Energy-first framing** — teach the elastic case as "energy is conserved too" and derive everything from the pair of equations. Rejected because it inverts the point. The level's claim is that energy is the unreliable one. Lesson 6 measures it: across four collisions the kinetic energy kept runs 33, 61, 72 and 90 percent, and no learner could have predicted any of those. Putting energy in the driver's seat for five lessons and then demoting it in the sixth would be a bait and switch.

The pattern is the same one that runs through this whole project: each rejection is "good idea, wrong level," not "bad idea."

## Step 3 — How the pieces connect

The page is not written. It is **assembled**, and that is the most important structural fact about it.

`tools/level8/build.py` opens the *Level 7 page* and uses it as a shell. It slices out the helper functions and the narration engine, swaps `audio7` for `audio8` in one string, rewrites the title, the layout comment and the footer, then concatenates five fragments in a fixed order:

```
data8.js      pure physics, no DOM: stickV, elA, elB, collide, gateRead, KE
lessons8.js   the words: titles, big ideas, what each lesson uses, the four datasets, the hint ladder, the payoff
(narration)   lifted whole from Level 7, one string changed
makers8a.js   the scene builders for lessons 1 to 3
makers8b.js   the scene builders for lessons 4 to 6
runner8.js    the page shell, routing, controls, verdict plumbing
```

The ordering is a dependency chain, not a filing preference. `lessons8.js` calls `stickV` and `collide` at module scope to compute its own targets, so `data8.js` must come first. `makers8*.js` read the dataset objects `lessons8.js` built. `runner8.js` reads everything.

The thing worth copying from this arrangement is that **the answer and the question come from the same line of code**. A dataset in `lessons8.js` is written as the physical setup only — two masses, two speeds — and the target is computed by `.map()` calling the same function the page's simulation calls. There is no second copy of the right answer to drift out of date. Change a mass and the prose, the target, the hint ladder and the animation all move together.

The other connective tissue is the `uses` array on each lesson, which shows on screen as a list of the facts this job needs and where each came from: `Idea`, `Lesson 1`, `Lesson 2`, `Level 5`, `Level 7`. That array is the ladder made visible. Lesson 6 names Lesson 1 and Level 5 in the same breath, which is the whole pedagogical claim of the level sitting in four lines of data.

## Step 4 — Tools and why those

**Playwright, driving a real Chromium, playing the learner.** Not unit tests. `tools/test_level8.js` opens the page, walks all 24 jobs, and for each one types the right answer, the half-sum, the sign-flipped answer, something far too light and something far too heavy, and records what the page said to each. That is roughly 75 verdicts. Unit-testing `stickV` would prove arithmetic nobody doubted. Testing the *refusals* proves the thing that actually breaks, which is a tolerance so loose that a wrong answer passes or so tight that the slider cannot land on the right one.

**A seeded RNG, not `Math.random`.** `data8.js` implements a small mulberry-style generator and derives each light-gate reading from `(seed × 769 + k × 6151)`. The learner and the test therefore see the *same* 2 percent wobble on the same run number. Without that, lesson 6 would be untestable, because the correct answer would differ every page load.

**Gemini Nano Banana 2 for the seven illustrations**, driven from `tools/gen_images.py` with the prompts and a shared style clause in `tools/prompts_level8.json`. The style clause is one string reused across all seven, which is why the set looks like a set. It also says "no text, no letters, no numbers, no equations" — image models put garbled pseudo-equations into anything that looks like a physics scene unless you forbid it explicitly.

**Gemini TTS with a transcription round-trip** for the 51 narration clips: speak it, transcribe it back, compare the transcript to the script. This catches a wrong word. It does not catch a flat or mangled reading, and the limits of that check are in the "not done" section below, where they belong.

**Python for the build, JavaScript for the page, Playwright for the test.** The build is string surgery on an existing HTML file, which Python does without ceremony. Had I made the build a Node script it would have been the same work; had I made it a templating system it would have been more work and a new thing to learn for whoever reads it next.

## Step 5 — The tradeoffs

**One dimension, no friction.** The word "friction" appears nowhere in the Level 8 source. Every cart rolls forever. This is the single biggest simplification and it is the right one: friction would make every answer approximate and would hide the exact conservation the level is about. The cost is that the learner is being shown an idealisation without being told, which Level 5 spent a whole level teaching them to distrust.

**Perfect sticking and perfect bouncing as the two endpoints, with the messy middle quarantined in lesson 6.** `collide(m1,u1,m2,u2,e)` takes a coefficient of restitution and handles every case, so the engine could have used real restitution everywhere. It does not, because five lessons with a third free parameter would be five lessons about tuning a parameter. Lesson 6 introduces `e` as 0.4, 0, 0.7 and 0.9 and never names it, which is deliberate: the point is that you *cannot tell* from the outside, so giving the quantity a name would spoil it.

**Per-lesson tolerances, chosen by hand, not globally.** Lesson 1 takes 0.05 absolute, because the answers are small numbers around 1 or 2. Lessons 3 and 5 take 4 percent, lesson 4 takes 5 percent, lesson 6 takes 8 percent. Lesson 6 is loosest because the learner's answer comes from averaging four noisy gate readings, and a tight tolerance would punish them for the noise the lesson is teaching them to expect. The cost of hand-tuning is that there is no single rule to point at, and a new lesson needs a judgement call.

**"Only one of the two choices can hit the target."** In the sail lesson the prose says this outright, and the test verifies it by sweeping every ball count from 1 to 12 in the other mode and checking that none lands inside tolerance. That sentence costs the learner the pleasure of discovering it. It buys a lesson that cannot be passed by fiddling, which matters more.

**The ledger is checked against the learner's own readings, not against the hidden truth.** This is the subtlest decision in the level and the one I would defend hardest. The struck cart's real speed is sitting right there in the dataset. Checking against it would be easy and would be wrong, because it would mark a learner down for noise in the gates rather than for an error in their reasoning. So `check` recomputes the answer from the readings that were actually shown and compares against that. Across the four datasets the gap between the two comes to 0.4, 0.5, 1.0 and 1.9 percent, which is exactly the wobble, which is the lesson.

## Step 6 — The mess

**This debrief is late, and that is the mess.** Level 8's page, images, audio, build script and test harness all went in with commit `ba5e971`. The pattern from Levels 4 through 7 is that the level lands and the debrief follows in the next commit — `58e1c4c`, "Add the Level 7 learning debrief", is right there in the log. Level 8 never got that second commit, because the session building it hit an API error and stopped. The level shipped. The explanation of it did not, and for three weeks Level 8 was the only level in the project with no account of itself.

Two things made that recoverable rather than fatal:

1. **The build is byte-reproducible.** `python3 tools/level8/build.py /tmp/out.html` and `cmp` against the published file gives a byte-for-byte match. That one fact means the fragments in `tools/level8/` are the truth, not a stale copy, and anything this document says about how the page was made can be checked against running code.
2. **The test harness survived with the level.** Re-running `test_level8.js` reproduces all 24 jobs and 75 verdicts in about a minute, so "does it still work" is a question with an answer, not an opinion.

The project has form for the opposite case, and it is worth putting next to this one. Level 4's page was hand-patched after assembly to fix clipped block labels (commit `477037f`). Its fragments were therefore deliberately *not* committed, because replaying them would silently undo the fix. Level 4 is the level you cannot rebuild. Levels 5 through 8 are the ones you can, and the difference is entirely whether anyone ever edited the output instead of the input.

The other recorded dead ends in this project are the two "Remove the superseded draft" commits around Level 3, where an alternative version was built, judged worse, and deleted rather than left in the tree to confuse the next reader. Deleting your own work is underrated.

## Step 7 — Pitfalls, if you build something like this

- **Find the wrong answer your learner will actually give, and make the page refuse it by name.** The two predictable wrong answers in lesson 1 are the plain average of the two speeds, and the right magnitude with the wrong sign when one cart comes the other way. The test has a named check for each (`halfwayTrap`, `signTrap`) because a page that only knows "right" and "not right" teaches nothing on the second attempt.
- **Sign conventions will eat you.** Leftward is negative, and it has to be negative in the prose, in the dataset, in the arrow the canvas draws and in the caption after the run. One of those disagreeing is a bug you will chase for an hour and the learner will never report, because they will just assume they are bad at physics.
- **Never hand-edit the output.** Level 4 is the cautionary tale. The moment you patch the built file, the build script becomes a weapon pointed at your own work.
- **A tolerance is a pedagogical decision, not a constant.** Ask what noise the learner is being asked to tolerate, and set it to just outside that.
- **Transcribing speech back is a word check, not a quality check.** It will not hear a flat reading, a wrong emphasis, or "kg" read as "kay gee". Budget time for a human to actually listen, and if nobody has, say so.
- **Average force wearing the word "peak".** See below. It is the kind of error that passes every test you wrote because you wrote the tests.

## Step 8 — What an expert notices

**A beginner teaches momentum. An expert teaches the gap between momentum and energy.** Lesson 6 computes the kinetic energy kept in each collision — 33 to 90 percent across four cases — purely so the learner can see that the number is real, is measurable, and predicts nothing. Momentum balances every time. That contrast is not a footnote to the level, it is the level, and it is why momentum had to come *after* heat rather than before.

**A beginner tests that the right answer passes. An expert tests that the wrong ones fail.** Of the roughly 75 verdicts the harness collects, the large majority are deliberate wrong answers. The right-answer tests confirm arithmetic. The wrong-answer tests are the ones that have ever caught anything.

**A beginner computes the answer twice.** Once in the prose and once in the simulation, and swears to keep them in sync. An expert makes the prose read the simulation's own function, so drift is structurally impossible.

**An expert notices what a lesson quietly installs.** Lesson 1 teaches the coupling sum, and in doing so teaches the false belief that things that collide travel on together. Lesson 2 exists as much to remove that belief as to teach bouncing. Every lesson leaves a residue; the next one's first job is to clean it up.

**An expert recognises the same sum in new clothes.** The whole reason lesson 1 is the mixing-water sum is that transfer is the hardest thing to teach and the cheapest thing to engineer, if you are willing to pick your examples for structural similarity instead of topical variety.

## Step 9 — What carries to other work

- **Make the artefact rebuildable, and prove it with `cmp`.** A build that reproduces the shipped file byte for byte converts "I think this is how it was made" into a fact. It is also the only defence against the slow drift that killed Level 4's reproducibility.
- **Derive the expected result from the same code that produces it.** Two copies of a number in a system are one copy and one future bug. This applies to pricing pages, report headlines and test fixtures as much as to physics lessons.
- **Build on the previous deliverable rather than a template.** Level 8's shell *is* Level 7's page. There is no abstraction layer, no shared component library, no versioned design system — and consequently no gap between what the system can express and what the last thing actually looked like.
- **Test the refusals.** In any system that judges user input — a form, a quiz, a linter, a credit check — the behaviour that matters is what it does when the input is wrong. That is also the behaviour nobody writes tests for.
- **When a session dies mid-task, the recoverable part is whatever you committed and whatever can be re-run.** This debrief exists because the fragments and the test harness were both in the tree. Everything that lived only in a conversation is gone.
- **Say the simplification out loud.** A frictionless track is the right choice and an unmentioned frictionless track is a small lie.

---

## What was made

| File | What it is |
|---|---|
| `Physics-Playground-L8_Interactive_v1.html` | The level, 82 KB, self-contained, assembled not written |
| `Physics-Playground-L8_Narration-Manifest_v1.json` | Every clip and the exact words it speaks |
| `tools/level8/` | Five fragments and `build.py`, which reproduces the page byte for byte |
| `tools/test_level8.js` | 24 jobs, ~75 verdicts, narration checks, overflow checks at 980 and 390 px |
| `tools/shots8.js` | Scene-canvas screenshots in light and dark at any width |
| `tools/prompts_level8.json` | The seven image prompts and the shared style clause |
| `img8/`, `audio8/` | Seven illustrations, fifty-one narration clips |

Published at `claude.ai/artifact/N463SnozdnDcpWpHPRxChD`. Level 7 was republished with a forward link to it.

## What is not done

**Nobody has listened to a single one of the fifty-one narration clips.** They were checked by transcribing each one and comparing it to the script, which catches a wrong word and would not catch a flat reading. No child, and no adult, has used this page. Every claim here about whether the lessons teach anything is my judgement.

**The crumple lesson still treats the force as flat.** `forceN()` is `mass × speed ÷ crumple time`, which is the *average* force over the stop. The caption after a crash used to call that a "Peak force", which was wrong: in a real crumple the peak is substantially higher than the average, and the shape of the force curve is most of what crash engineering is about. That one string in `makers8b.js` now reads "Average force" and the page was rebuilt. The deeper simplification stands — the lesson models a constant-force stop, and a learner who takes the number as the worst thing the cabin felt will be under-estimating it.

**The published artifact has not been updated.** The repository and `claude.ai/artifact/N463SnozdnDcpWpHPRxChD` now differ by that one caption. Republishing is a manual step.

**The track has no friction, nothing is said about that, and nothing rotates.** Carts roll forever, coupling is instantaneous, the sail's balls arrive as discrete lumps of momentum with no spin, and every collision is head-on. Level 5 exists to teach the learner to distrust exactly this kind of idealisation, and Level 8 does not flag its own.

**The gate noise is a pure 2 percent Gaussian with no bias.** Real light gates have systematic error as well as random error, and averaging does nothing about the systematic part. The lesson teaches "average several runs and the wobble shrinks", which is true of the model and only half true of the instrument.

**The layout guard (`html_layout_guard.mjs`) does not exist in this container and has not been run on Level 8.** Its job is partly covered by the browser checks — no horizontal overflow and no element escaping the scene canvas at 360, 390, 414, 540, 699, 700, 720, 759, 760, 820, 980 and 1280 px in both colour schemes, no console errors, no failed requests — and partly not covered at all.
