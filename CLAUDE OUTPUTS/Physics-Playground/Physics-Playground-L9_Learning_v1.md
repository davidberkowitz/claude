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
