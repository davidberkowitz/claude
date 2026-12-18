# Learning: Physics Playground Level 9 (spin)

By David Berkowitz, with research from Anthropic Claude. Images from Google Gemini Nano Banana.

Level 9 is built and passing its checks, so here is the debrief the way a friend would give it over coffee.

## Step 1: The approach, and why

The brief said: pick the topic from what the repo already points at. So I did not start from physics, I started from the two debriefs. Level 7 says entropy "belongs at Level 9 or 10". Level 8 says angular momentum "should be Level 9 or 10, after the linear version is load-bearing". Two documents, same slot, different topics.

I picked **angular momentum**. Level 8 is the level immediately before this one, and it ends by naming the condition (linear version solid) that is now true. Entropy's own debrief calls it "almost impossible to make something you can *do* in a canvas". Every level in this series asks for a number and checks it, so a topic you cannot do is a topic you cannot build.

The Level 8 debrief also named the objection to angular momentum: it needs moment of inertia, which looks like a second hard idea. My answer was to refuse every shape formula. Only point masses on a light frame. Then moment of inertia is just "mass times distance squared, added up", one idea instead of two, and the series' usual sums still apply.

Six lessons, same skeleton as Level 8:

1. **Hard to spin**: moment of inertia of two weights on a bar. Distance counts twice.
2. **Pull your arms in**: the skater. Angular momentum fixed, spin rate changes.
3. **Spin it up**: torque times time. Distance counts once this time.
4. **Drop clay on a turntable**: the sticking collision from Level 8, now on a turn.
5. **Closer means faster**: an orbit. Speed times distance stays fixed.
6. **The spin ledger**: weigh a disc nobody put on a scale, from noisy tachometer readings.

## Step 2: Roads not taken

- **Entropy.** Rejected above. It is the better physics and the worse game.
- **Rigid-body shapes** (a solid disc, a hoop, a sphere, each with its own formula). That would have been the "second idea" problem the Level 8 debrief warned about. Left out on purpose. A later level could add it.
- **Gyroscopes and precession.** Beautiful, but the answer is a vector direction, and the series already ruled out vector answers on a 390 px phone.
- **A free sandbox.** Same rejection as Level 8: nothing to refuse, so nothing to check.
- **Starting from `main`.** There is no `main`. The branch is cut from the Level 8 branch, since Level 9's build script needs the Level 8 page as its shell and that page is not on the default branch yet.

## Step 3: How the pieces connect

Same assembly line as Levels 5 to 8. `tools/level9/build.py` opens the Level 8 page as a shell, keeps the helpers and the narration engine, swaps `audio8` for `audio9`, rewrites the title and footer, then joins six fragments in a fixed order:

```
data9.js      pure physics, no DOM: barI, skaterW, pushW, clayW, orbitV, clutchW
lessons9.js   six lessons, 24 jobs, every sentence that gets narrated
makers9a.js   controls, spin drawing, lessons 1 to 3
makers9b.js   lessons 4 to 6
runner9.js    the page logic, copied from Level 8 with the names changed
```

The lessons also lean on each other in the text. Lesson 4 literally says "this is the sticking collision again". Lesson 6 reuses Level 5's lesson: readings wobble, so average. Lesson 6's last line points back at Level 8's finding that energy is the unreliable number.

Before building anything I rebuilt Level 8 with its own script and compared bytes with `cmp`. It matched, which proves the shell is sound before I stand on it.

## Step 4: Tools and why

- **Python for the build, JavaScript for the page, Playwright for the test.** Copied from Level 8 because the next person who reads this should find one pattern, not two.
- **Gemini Nano Banana 2 for images, Gemini text to speech for 51 clips, transcribe-and-diff to check them.** Same as every level since 4.
- **No new libraries.** I considered a physics engine for the orbit and chose not to: the orbit is two lines of maths (`dθ/dt = 2πab / (T r²)`) and it draws the equal-area wedge for free.

## Step 5: Tradeoffs

- **Rigour over breadth.** Only point masses. The cost is that "moment of inertia of a disc" never appears. A physics teacher would notice.
- **Rotation is drawn slower than it is.** The spin angle is capped at 14 rad/s and scaled so a learner can see direction. The numbers on screen are true, the picture is calm. The cost is that the picture of lesson 1 at 89 rad/s looks like 14.
- **Orbit speed is hidden until you solve it.** Otherwise Run would hand over the answer. The cost is that the animation is less informative on a first run.
- **Look-alike physics.** Lesson 3 (distance counts once) is there partly to stop learners generalising "distance counts twice" from Lesson 1. A neighbouring lesson as a vaccine.

## Step 6: Mistakes and dead ends

- **The wheels were too big.** First screenshots had the spin label clipped off the bottom, and on a phone the clay lesson's target label sat on top of the disc. Fixed by shrinking the wheel and moving it down (`R = min(h*0.3, w*0.28)`).
- **The test used physics functions the test did not have.** `barI` lives in the page, not in Node. First run died on a `ReferenceError`. I copied the four formulas into the test header.
- **A sloppy patch.** My Python edit script produced a stray `\)` string that Python warned about. It still did the right thing, but I only knew because I looked at the output, which is why the script asserts "exactly one match" everywhere else.
- **The ledger image has a "<?>" on the mystery disc.** The prompt said a question mark, the model drew code brackets around it. Kept, since the picture still reads as "unknown", and flagged here.

## Step 7: Pitfalls for next time

- Do the `cmp` check on the previous level's rebuild first. It takes two seconds and tells you the shell is trustworthy.
- Every refusal message should name the likely mistake (forgot to square, one weight instead of two, speed upside down). The test checks these paths, so write the trap into the test when you write it into the lesson.
- Ranges matter. Several traps only exist if the slider can reach them, so the test checks reachability before it expects a refusal.
- Nobody has listened to any narration clip in this series, this level included. The transcribe-and-diff scores run 0.87 to 1.0, and the low ones are "kilogram" read back as "kg". A human listen is still owed.

## Step 8: What an expert notices

- The three distance dependencies are deliberately different: squared (Lesson 1), once (Lesson 3), inverse (Lesson 5). A learner who leaves with only "distance matters" has learned nothing; one who can tell the three apart has.
- Pulling the arms in **raises** the kinetic energy (Lesson 2 shows it). Energy is not conserved there, angular momentum is. This is the cleanest demonstration yet of Level 8's point.
- The clutch lesson's energy kept is simply `I1 / (I1 + I2)`. That is why the four discs read 40, 60, 67 and 25 percent, and why it matches the carts in Level 8.

## Step 9: Take it elsewhere

When a new topic looks like two ideas, ask whether you can fix one of them in place. Fixing the shape of the object turned "moment of inertia" from a catalogue into a sum. That trick works anywhere a subject has a heavy bookkeeping part: hold the bookkeeping still and teach the idea.

And when you plan a series, write the "if ever built" notes in each debrief. This level took ten minutes to choose because two earlier debriefs had already done the thinking.

---

## What was made

| File | What it is |
|---|---|
| `Physics-Playground-L9_Interactive_v1.html` | The level, 78 KB, self-contained, assembled not written |
| `Physics-Playground-L9_Narration-Manifest_v1.json` | All 51 clips and the exact words each one speaks |
| `tools/level9/` | Five fragments and `build.py`, which takes the Level 8 page as its shell and reproduces this page byte for byte |
| `tools/test_level9.js` | 24 jobs, the named wrong paths refused, narration and overflow checks at 980 and 390 px |
| `tools/shots9.js` | Scene screenshots in light and dark at any width, each one in its solved state |
| `tools/prompts_level9.json` | The seven image prompts and the shared style clause |
| `img9/`, `audio9/` | Seven illustrations, fifty-one narration clips |

Published at `claude.ai/artifact/YNNwu9FFr1PgKcFJHoWJwA`, as the page plus its seven illustrations and fifty-one clips. Level 8 was rebuilt with a forward link to it, which keeps the chain from Level 1 unbroken.

Verified on the branch: `python3 tools/level9/build.py` and the shipped page have the same md5 at 77,871 bytes; `test_level9.js` passes all 24 jobs with no errors; and there is no horizontal overflow, no element escaping the scene canvas, no console error and no failed request at 360, 390, 414, 540, 699, 700, 720, 759, 760, 820, 980 and 1280 px in both colour schemes.

### Fixed after the first review

- **`shots9.js` was screenshotting two of the six scenes in a failing state.** It drove the slider to a hard-coded 1.2 for `inertia` and 1.4 for `push`, but job 1's answers are 0.5 and 0.5, so the evidence images read "I now 5.76" against "target I 1.00" and "8.40 rad/s" against "target 3.00". It now reads each lesson's own answer out of the page's `LESSONS` data, and counts any scene the page has not marked right, printing `NOT SOLVED` and exiting non-zero. A screenshot of a refused answer is not evidence of anything, and the only reliable guard is to make the script check rather than to remember.
- **The skater scene was drawn at a fixed metres-to-pixels scale** set by the slider's maximum, so the arms-in state — the one the lesson exists to show — drew at under a quarter of the frame. It now scales to each job's own span, which roughly doubles the settled figure and lets the start fill the frame, so the scene reads as big-then-small the way the physics does.
- **The `orbit` hint ladder had three lines** where the other five lessons have five or six. It now has five, with the conservation step named explicitly instead of assumed.

## What is not done

**Nobody has listened to a single one of the fifty-one narration clips.** They were checked by transcribing each one and comparing it to the script, which catches a wrong word and will not catch a flat reading. No child, and no adult, has used this page. Every claim about whether the lessons teach anything is judgement, not evidence.

**The artifact and the repository can drift apart.** Level 9 lives at `claude.ai/artifact/YNNwu9FFr1PgKcFJHoWJwA` as 59 files — the page plus `img9/` and `audio9/` — and the Level 8 page now carries a forward link to it. Nothing keeps the two copies in step: a change to a fragment here needs a rebuild *and* a re-upload, and only the repository will tell you which is stale.

**Nothing here has a shape.** Every object is point masses on a light frame, which is what keeps moment of inertia a single sum. The price is that a learner finishing Level 9 still cannot work out the moment of inertia of a disc, a hoop or a sphere, and those are the objects the world is actually made of. Rolling — where a body's moment of inertia decides a race down a ramp — is the obvious Level 10 and needs those formulas.

**The pictures spin slower than the numbers say.** `turn()` clamps the drawn spin to ±14 rad/s and then scales it by 0.55, so a wheel labelled 89 rad/s turns at the same visible rate as one labelled 20. The readouts are true; the animation is a cartoon of them.

**The skater is still the smallest of the six scenes**, even after the fix, because its job is to end up small. That is the physics, but it means the lesson is the hardest to read at phone width, and it is the one most worth redrawing if anyone revisits this level.

**The orbit lesson never says "torque-free".** It teaches that speed × distance holds because nothing twists the orbit, which is true, and it quietly treats the sun as nailed in place. It also works in speed × distance rather than angular momentum per kilogram, so the connection to the other five lessons is made in words and not in the arithmetic on screen.

**The tachometer noise is a pure 2 percent Gaussian with no bias.** Real instruments have systematic error as well as random error, and averaging does nothing about the systematic part. The ledger lesson teaches "average several runs and the wobble shrinks", which is true of the model and half true of the instrument.

**The layout guard (`html_layout_guard.mjs`) does not exist in this container and has not been run.** Its job is partly covered by the browser checks listed above and partly not covered at all.
