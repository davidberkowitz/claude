# What I learned building Level 10

*David Berkowitz · research from Anthropic Claude · images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech · 19 December 2026 · v1*

Pull up a chair. Level 10 is the one where momentum stops being a number on a line and becomes an arrow on a table. Eight levels of this ladder lived in one dimension: carts on a straight track, everything either left or right, a single signed number. Level 10 adds a second direction, and that one change rewrites almost every part under the hood. Here is how it actually went — the plan, the roads I didn't take, and the two wiring bugs that would have shipped a broken page if I'd trusted a green checkmark too early.

---

## Step 1 — The approach, and why

The whole ladder has a spine: a shared HTML "shell" (the strip of lesson chips, the two side-by-side canvases, the three-step bench of job / ideas / your-turn, the narration engine) that every level reuses, plus a handful of per-level fragment files that get stapled into that shell by a `build.py` script. So the starting question for Level 10 was never "how do I build a physics page" — it was **"what is the smallest set of fragments that teaches momentum as a vector, and what in the shell has to bend to carry a second dimension?"**

I settled the design before writing a line of lesson code. Six lessons, climbing: (1) a velocity is an arrow with an across-part and an up-part; (2) two pucks stick and glide off along the diagonal; (3) the showpiece — two equal pucks always part at exactly 90°; (4) a burst into three pieces whose arrows close a loop to zero; (5) a bounce off a cushion that flips one component; (6) a capstone that hands you an arrow no gate on the table ever measured. The scene became a **top-down air-hockey table** instead of a side-on track, because the moment the learner looks *down* at the table, the second dimension is obvious without a word of explanation.

The single most consequential decision was how the learner inputs a 2D answer. I chose **two dials — an angle and a length — with the arrow drawn live in the scene.** That is the weakest-looking choice and the most important one, so it gets its own step below.

## Step 2 — The roads not taken

**Drag the arrow with your finger.** The obvious, sexy way to enter a vector is to let the learner grab the arrowhead and pull. I rejected it, and both earlier debriefs on Level 8 had already told me why: a draggable arrow is miserable to test and fragile on a phone. My whole verification story is a Playwright robot that *sets a slider value and clicks Check*. A drag target has no value to set — you'd simulate pointer paths, fight canvas hit-testing, and still not know if a real thumb could hit it. Two sliders are boring, reliable, and a robot can drive them exactly like a person. Boring-and-testable beat slick-and-unverifiable.

**Reuse the shell's `graph()` for the second pane.** Every level so far draws its right-hand pane with a shared `graph()` helper built for x-versus-y plots. I wrote a *new* drawer, `vdiag`, instead. The reason is geometric honesty: in lesson 3 the entire point is that two arrows meet at a right angle, and if the pane stretched x and y by different amounts, a true 90° would render as some other angle and the showpiece would be a lie. `vdiag` forces **equal aspect** — one metre across is the same pixels as one metre up — so a right angle looks like a right angle. A shared tool that distorts the thing you're teaching is worse than a small purpose-built one.

**Make the ledger grade the learner's own noisy readings.** Tempting, and more "authentic," but it punishes a correct method for unlucky noise. I kept the Level 8 compromise: the capstone grades against the hidden truth with a *wide* tolerance (8% on size, 6° on angle), while still making you take and average several jittering readings to find it. You practise the averaging; you don't get failed by variance.

## Step 3 — How the parts connect

Think of it as a short assembly line, and order matters.

`data9.js` holds the vector arithmetic — add, subtract, scale, magnitude, angle, polar-to-cartesian, the stick-together formula, the equal-mass elastic split. `lessons9.js` holds the six lesson definitions: each one's pictures, words, the datasets (the actual numbers), and a pointer to its "maker." The makers — `makers9a.js` and `makers9b.js` — are the interactive guts: each returns a `scene` drawer, a `graph` drawer, a `reset`, and a `hint`. `runner9.js` wires a lesson into the shell and runs the animation loop. Then `build.py` lifts the shell out of the *Level 8 published page* by slicing it at marker comments, swaps `audio8` for `audio9`, replaces the title and footer, and staples my six fragments in. The output is a single 76 KB HTML file.

The connection that matters most: **the makers and the datasets have to agree on field names**, and nothing in the language forces them to. A maker reads `d.speed`; the dataset had better define `speed`. That handshake is invisible to a syntax checker, and it is exactly where this build drew blood. (Step 6.)

## Step 4 — Tools and why these

- **Plain canvas and vanilla JS, no framework.** The page has to be one self-contained file an artifact viewer can host. A framework buys nothing here and costs bytes.
- **`node --check` on every fragment** — catches typos and bracket mistakes in a tenth of a second. Necessary but, crucially, *not sufficient*: it reads syntax, never meaning.
- **A concatenate-then-run verifier for the math.** JavaScript's `eval` of a file of `const`s doesn't leak those constants into the surrounding scope, a trap I'd already hit on Level 8. So instead of eval, I glue `data9.js` and a checking script into one file and run it with `node`. That proved every Pythagorean triple gives an exact integer magnitude, the right-angle rule holds to machine precision, the three burst pieces sum to zero, and the ledger's hidden arrow recovers inside tolerance over four noisy runs.
- **Playwright driving a real headless Chromium** for the behaviour test — it plays the learner on all 23 jobs, accepting the right answer and rejecting wrong ones, and it fails on *any* page error, missing image, or sideways scroll.
- **Gemini for the seven images and the 52 narration clips**, the latter transcribed back and re-recorded until they match the script.

The one I'd flag: the layout guard script that earlier levels mention does not exist in this container. So "the layout is fine" rests entirely on the Playwright overflow check (zero sideways scroll at 980 px and 390 px) and on me reading screenshots by eye. No separate automated layout gate ran. I say that plainly because it's a real gap, not a formality.

## Step 5 — The tradeoffs

**Sliders over dragging** bought testability and phone-reliability; it cost a little bit of the tactile delight of flinging an arrow around. Worth it — a lesson that silently breaks on a phone teaches nothing.

**Grading against hidden truth** in the capstone bought fairness and determinism; it cost a sliver of realism, since a purist would say "grade what the gates actually read." I chose not to fail a right method on bad luck.

**Lifting the shell from the previous published page** keeps every level provably consistent and means one 76 KB file, not a pile of linked assets. The cost is a hard rule I must never break: *never hand-edit a built page.* Every change goes in a fragment and comes through `build.py`, or the file on disk quietly stops matching its sources. When I added the Level 8 → Level 10 forward link, I did it by editing Level 8's `build.py` footer string and rebuilding, not by touching the HTML — even though hand-editing would have been thirty seconds faster.

## Step 6 — The mess

This is where the learning lives, so I'm not going to tidy it.

**The two bugs a green checkmark hid.** I wrote all six makers, ran `node --check` on both maker files, and both said `ok`. I almost moved straight to publishing. Then, before writing the test, I did one more pass: I grepped the datasets for the exact field names each maker reads. Two mismatches fell out.

The *cushion* dataset defined an incoming angle called `ang` and an outgoing one called `outAng`. The cushion maker read `d.ang0` and `d.out`. Neither name existed on the object, so every reference would have come back `undefined`, and the lesson would have thrown the instant you opened it. The *ledger* was worse: its maker reads `d.speed`, `d.pIn`, and calls `d.read()` — a precomputed momentum total and a function that returns a fresh noisy reading — and the dataset defined *none* of them. It had `mag` where the maker wanted `speed`, and no `pIn` and no `read` at all. `node --check` is blind to all of this, because reading a property that doesn't exist is perfectly legal JavaScript; it just hands you `undefined` and lets you faceplant later. I fixed the dataset side to expose exactly what the makers expect, and only then wrote the test. Lesson, underlined: **a syntax checker tells you the code is grammatical, never that two pieces of it agree.** The cheap grep saved a broken launch.

**The puck that fell through the floor.** With the field names fixed and all 23 jobs grading correctly, I looked at the cushion screenshot and the scene was *empty* — just the dark cushion bar at the bottom and nothing above it. The physics was backwards. The story is "a puck comes *down* to the bottom rail and bounces *up*," but my dataset gave the incoming arrow a positive (upward) angle and the outgoing one a negative (downward) angle, so the puck exited *through* the floor and off-screen. The grading still passed, because the grader only checks "does your answer match the stored answer" — and a self-consistent wrong model grades itself just fine. The fix was one sign flip: incoming angle negative (heading down to the bottom rail), outgoing positive (heading up away from it), which also finally matched the lesson's own written explanation that you "leave at 35 degrees above." Caught by eye, invisible to the test. This is the same shape of lesson as Level 8, where a caption called an *average* force a *peak* force and the tests I'd written against my own wrong model sailed past it.

**The smaller dents.** The narration probe in my first test draft reached for a `window.NARR` object that doesn't exist — clips are built as `new Audio('audio10/key.mp3')` on the fly, with no manifest on the page — so I rewrote the probe to read the audio folder from disk and load each file. Playwright's `evaluate` takes exactly one argument; I passed two and it threw `Too many arguments`, fixed by wrapping them in an object. And the test tried to click a `#run` button on the ledger, which has no such button — a correct check animates on its own — so it hung for 30 seconds before I removed the stray click.

## Step 7 — Pitfalls for next time

- **When one object produces values and another consumes them, verify the field names agree before you write any test.** A one-line grep is the cheapest insurance you will ever buy. Syntax-clean is not wired-correct.
- **A passing grader proves the answer matches the stored answer, not that either is right.** If you build the test against the same mental model as the feature, you will confirm your own mistake in both. The antidote is cheap and dumb: *look at the picture.* Both real physics bugs on this level were invisible to green tests and obvious in a screenshot.
- **Respect the "never hand-edit the built file" rule even when it's annoying.** The payoff is that the file on disk always equals its sources, so you can rebuild from scratch and get the same bytes. Break it once and you lose that guarantee silently.
- **Know what your tools *don't* see.** `node --check` is blind to undefined properties. The grader is blind to self-consistent wrong physics. The overflow check is blind to anything that fits the viewport but looks wrong. Name those blind spots out loud so a human knows where to actually look.

## Step 8 — What an expert notices

A beginner ships when the tests go green. An expert asks *what a green test is actually asserting* and goes hunting in the gaps. The whole character of this build was distrust of the checkmark: the syntax check passes, so grep the field names; the grader passes, so read every scene; the transcriber scores a clip low, so check whether it's a real misread or just the robot hearing "(5,0)" as "fifty." Three of the four worst things that could have shipped — the two undefined-field crashes and the floor-diving puck — were things *no automated gate on this level would have failed.* An expert also builds the honesty in on purpose: the debrief says, in plain words, that no layout guard ran and that nobody has listened to a single narration clip by ear. Average thinking hides the gaps; good thinking labels them so the next person knows the map's edges.

## Step 9 — Lessons that travel

- **The interface between two components is where bugs hide, in any system.** Function signatures, API payloads, database columns, a form field and the handler that reads it — the compiler or the linter checks each side alone and almost never checks that they *match*. Write the contract down, or grep it, before you trust it.
- **Every automated check asserts something narrow; the skill is knowing exactly what.** "Tests pass" is a sentence with a hidden subject. Pass *what*? Build a second check that fails for a different reason than the first — a robot grader *and* a human eyeball — and you cover each one's blind spot.
- **Reproducibility beats convenience, quietly and forever.** A build you can run from scratch to get the identical result is a build you can trust a year later. The discipline that enforces it will feel like friction in the moment and feel like a gift every time after.

---

### Artifacts this produced

- **Level 10 interactive page** — `Physics-Playground-L10_Interactive_v1.html` (76 KB, build-reproducible), published at https://claude.ai/artifact/1LZUgEQwXrE71juJczzE7s
- **Build fragments** — `tools/level10/{data10.js, lessons10.js, makers10a.js, makers10b.js, runner10.js, build.py}`
- **Image prompts and the test** — `tools/prompts_level10.json`, `tools/test_level10.js`
- **Seven images** (`img10/`), **52 narration clips** (`audio10/`, 5.6 MB), and the **narration manifest** — `Physics-Playground-L10_Narration-Manifest_v1.json`

### The number on the door changed at the last minute

Here's the part that belongs in Step 6 but happened after the debrief was first written. I built this whole thing as Level 9. When I went to merge, the branch wouldn't — a parallel thread, running at the same time, had already built *its own* Level 9 about **spin** (angular momentum) and merged it to the default branch. Two different lessons, both parked in the Level 9 slot, colliding on every file named `L9`. Nothing was lost — a merge that conflicts just stops, it doesn't overwrite — but it's a sharp reminder that when two people (or two threads) work in parallel toward "the next one," they will both reach for the same number, and git finds out before either of them does. The call was the owner's to make, and he made it: spin keeps Level 9, this momentum lesson becomes **Level 10**. So everything got renumbered — files, folders, the progress key, the title, the footer chain — and the lesson you're reading about now lives one floor up from where it was built. The lesson that travels: in any shared workspace, the *name* of a thing is itself a resource two workers can contend for, and the cheapest fix is to find out whose it is before you pour concrete, not after.

### What is not done

Nobody has listened to a single Level 10 narration clip by ear — they are verified only by transcribing each one back and matching the script, and four burst clips scored 0.81–0.87 because the transcriber reads coordinates like "(5,0)" as "fifty," which is a transcription artifact, not a known-good listen. No automated layout guard ran in this container; layout rests on the Playwright zero-overflow check at 980 px and 390 px and on my reading of the scene screenshots. The behaviour test proves every job accepts the right answer and refuses wrong ones, but it does not prove the physics is the physics a teacher would want — only that the page is self-consistent, which, as the cushion bug showed, is a weaker claim than it sounds. The spin Level 9 shipped by the other thread was never published as an artifact that I could find a link to, so Level 10's footer names it but cannot link to it. There is no Level 11.
