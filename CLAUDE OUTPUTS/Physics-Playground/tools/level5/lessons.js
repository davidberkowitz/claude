// ---- lessons ----
// Every lesson hands you messy data and one job to do with it. Do the job, press Check, and read what the page says.
const LESSONS=[
{id:'repeat',title:'Time it again',big:'One stopwatch reading wobbles. The average of many wobbles much less, and you can say by how much.',
 img:'img5/repeat.jpg',alt:'A child timing a ball dropped from a tower while a robot writes down numbers, and a shelf of stopwatches that each show a slightly different time',
 uses:[{from:'Idea',f:'average = add up the readings ÷ how many'},{from:'Idea',f:'wobble of the average ≈ wobble of one reading ÷ √(how many)'}],
 say:'The average equals the sum of the readings divided by how many there are. The wobble of the average is the wobble of one reading divided by the square root of how many.',
 datasets:[{h:1.8,seed:1},{h:3.2,seed:8},{h:5.0,seed:8},{h:7.5,seed:1}].map((d,i)=>({...d,text:`Tower ${i+1}: a ball is dropped from a hidden height. Time the fall again and again with a hand stopwatch, then give your best estimate of the true fall time, within 0.03 seconds.`})),
 make:makeRepeat,
 tryList:['Tap Time it once and look at the reading. Then tap it a few more times and watch the dots scatter.','Watch the average line settle as the readings pile up.','Take at least eight readings, then type your best estimate and tap Check.','Start a new tower. How many readings did you need this time?'],
 saw:'One hand-timed reading can be off by a tenth of a second or more, and the first reading you took was often off by more than 0.04. The average of many readings sits much closer to the truth, because the high wobbles and the low wobbles cancel. The uncertainty of the average is the wobble of one reading divided by the square root of how many you took, so four times as many readings halves it. The square root from the pendulum is back, this time telling you what a better measurement costs.'},
{id:'bestfit',title:'Draw the best line',big:'Real dots never sit on a line. The best line is the one that misses them by the least, and you can measure how much it misses.',
 img:'img5/bestfit.jpg',alt:'A child laying a long ruler across a scatter of dots on a paper graph while a robot holds a spring with weights',
 uses:[{from:'Level 3 · A spring you can trust',f:'stretch = slope × weight + start value'},{from:'Idea',f:'miss = how far a dot sits above or below the line'},{from:'Idea',f:'total miss = (miss × miss) added up for every dot'}],
 say:'Stretch equals slope times weight plus a start value. A dot misses the line by how far it sits above or below it. The total miss adds up every miss times itself.',
 datasets:[{k:0.020,a:0.8,sd:0.5,seed:11},{k:0.015,a:-0.6,sd:0.6,seed:18},{k:0.025,a:1.2,sd:0.5,seed:25},{k:0.012,a:0.4,sd:0.4,seed:32}].map((d,i)=>({...d,text:`Spring ${i+1}: nine weights, nine stretches, and every reading a little off. Set the slope and the start value so the line misses the dots by as little as you can. Get within 15 percent of the smallest possible total miss.`})),
 make:makeBestfit,
 tryList:['Slide the slope and the start value, and watch the gaps shrink.','The total miss adds up each gap times itself. Squaring makes one big gap count far more than a small one.','Tap Check my line. If you are not close, tap Show the best line for a hint.','Try a new spring. The best line is different every time.'],
 saw:'The best line does not go through the dots, it goes through the middle of them. Each dot misses by a different amount, some above and some below, and the best line makes the squared misses add up to the smallest total. It always passes through the point made of the average weight and the average stretch. The start value is not zero because the ruler was not perfectly zeroed, which is a real error that a line like this can find.'},
{id:'outlier',title:'The odd dot',big:'One bad dot can tilt a whole line. Remove a dot only when the lab book gives a reason, never because it spoils the look.',
 img:'img5/outlier.jpg',alt:'A graph on a board with a neat row of dots and one dot far away from the rest, while a child with a magnifying glass reads a lab notebook',
 uses:[{from:'Idea',f:'remove a dot only if the lab book names a problem with that measurement'},{from:'Idea',f:'a fitted line tilts toward a bad dot, and the slope is the speed'}],
 say:'Remove a dot only if the lab book names a problem with that measurement. A fitted line tilts toward a bad dot, and its slope is the speed.',
 datasets:[
  {v:1.5,sd:0.12,bad:7,shift:3.0,seed:26,notes:['','cloudy afternoon','','','','','','cart was nudged by a hand']},
  {v:2.0,sd:0.12,bad:6,shift:-3.5,seed:122,notes:['','','the radio was on','','','','ruler slipped while reading','']},
  {v:1.0,sd:0.10,bad:-1,shift:0,seed:222,notes:['','','','','','cloudy afternoon','tea break before this run','']},
  {v:0.8,sd:0.08,bad:7,shift:2.0,seed:322,notes:['','','lunch break before this run','','','the radio was on','','weight dropped on the track']}
 ].map((d,i)=>({...d,text:`Train ${i+1}: eight timed runs of a toy train, with the lab book notes. Find out whether any dot should be removed, then tap Done. Remove a dot only if its note names a problem with the measurement.`})),
 make:makeOutlier,
 tryList:['Read the lab book notes beside each run.','Tap a run to remove it, and watch the fitted line and the speed change.','Remove a dot only if its note names a problem with the measurement. Tap Done when you are sure.','Try the other trains. One of them has nothing wrong at all.'],
 saw:'A dot that sits far from the line is a question, not a verdict. The answer is in the lab book. If the note says the cart was nudged, that measurement was spoiled and the dot goes. If the note says it was cloudy, the dot stays, however far off it looks. Throwing away honest dots just to get a tidier line is a common way for bad results to happen. Keep the evidence, and say what you removed and why.'},
{id:'range',title:'How sure are you?',big:'A prediction without a range is a guess. Say how far off you might be, then see whether reality agrees.',
 img:'img5/range.jpg',alt:'A spring with a bag of weights hanging beside a ruler that has a shaded band marked on it, while a robot nods',
 uses:[{from:'Idea',f:'typical gap = how far the dots usually sit from the line'},{from:'Idea',f:'a range of about 2 × the typical gap holds most readings'},{from:'Idea',f:'too wide says nothing, too narrow misses the reading'}],
 say:'The typical gap is how far the dots usually sit from the line. A range of about two typical gaps holds most readings. Too wide says nothing, and too narrow misses the reading.',
 datasets:[{k:0.020,a:0.6,sd:0.5,W:1000,seed:108},{k:0.015,a:-0.4,sd:0.45,W:1100,seed:1105},{k:0.025,a:0.8,sd:0.6,W:900,seed:2123},{k:0.012,a:0.3,sd:0.35,W:1200,seed:3118}].map((d,i)=>({...d,text:`Spring ${i+1}: the line is fitted for you. Predict the stretch with a ${d.W} gram bag, choose a plus or minus range, then test it. Your range must hold the real reading without being so wide that it says nothing.`})),
 make:makeRange,
 tryList:['Read the typical gap: how far the dots usually sit from the line.','Set a plus or minus range with the slider. The bar on the graph shows it.','Tap Test it to hang the bag and read the spring.','Try a narrower range and a wider one. When does each one go wrong?'],
 saw:'A prediction is a line plus a range. The dots show you the scatter, so the typical gap tells you how big the range should be. A range of about two typical gaps holds most new readings. Too narrow and reality lands outside it. Too wide and you are safe but useless. Predicting beyond your data, as here, deserves a little more room, because a small error in the slope grows as you move away from the dots.'},
{id:'drag',title:'Where the rule breaks',big:'Every rule works inside a range. Find the moment the falling rule stops being right for a ball that the air slows down.',
 img:'img5/drag.jpg',alt:'A heavy ball and a light foam ball dropped side by side from a tower, the foam ball lagging behind with swirls of air around it',
 uses:[{from:'Level 3 · How far it falls',f:'distance fallen = 4.9 × time × time (no air)'},{from:'Idea',f:'off by = (rule − measured) ÷ rule × 100 percent'}],
 say:'Distance fallen equals 4.9 times time times time, if there is no air. The percent off is the rule minus the measurement, divided by the rule, times 100.',
 datasets:[{name:'foam ball',vt:6,seed:31},{name:'beach ball',vt:9,seed:81},{name:'tennis ball',vt:18,seed:136},{name:'golf ball',vt:24,seed:181}].map(d=>({...d,text:`A ${d.name} is dropped and its fall is timed. The no-air rule says distance equals 4.9 times time times time. Find the last time for which the rule is off by no more than 5 percent.`})),
 make:makeDrag,
 tryList:['Watch the two balls fall. The faint one obeys the rule, the solid one is the real ball.','Look down the off by column for the first row that passes 5 percent.','Slide the marker to the last time the rule is still good, then tap Check.','Try a heavier ball. Does the rule hold for longer?'],
 saw:'Air pushes back harder the faster something moves. At first the push is tiny and the rule works. Then the push grows until it matches the pull of gravity, and the ball stops speeding up. That top speed is called the terminal speed. A light foam ball reaches it almost at once, so the rule fails early. A compact, heavy ball takes much longer to get there, so the rule holds for longer. A rule is a good model inside a range, and part of knowing a rule is knowing where it stops.'},
{id:'straighten',title:'Which rule is hiding?',big:'Curves are hard to read and straight lines are easy. Stretch the x axis the right way and the hidden rule straightens out.',
 img:'img5/straighten.jpg',alt:'Four small graphs on a wall, three with curved dots and one straight, and a child pulling a stretchy graph paper to straighten a curve',
 uses:[{from:'Idea',f:'if the dots straighten when plotted against x², the rule is y = number × x²'},{from:'Idea',f:'the straightest plot has the highest straightness score, close to 1'}],
 say:'If the dots straighten when plotted against x squared, the rule is y equals a number times x squared. The straightest plot has the highest straightness score, close to 1.',
 datasets:[
  {kind:'sqrt',c:2.0,xs:[0.25,0.5,0.75,1,1.25,1.5,1.75,2],seed:41,what:'the time one swing of a pendulum takes (y, in seconds) for different string lengths (x, in metres)',rule:'time = 2 × √length, the swing formula from Level 3'},
  {kind:'square',c:4.9,xs:[0.2,0.4,0.6,0.8,1,1.2,1.4,1.6],seed:42,what:'the distance a ball falls (y, in metres) for different times (x, in seconds)',rule:'distance = 4.9 × time × time, the falling rule from Level 3'},
  {kind:'recip',c:12,xs:[2,3,4,5,6,7,8,9],seed:43,what:'the gap between ripples (y, in centimetres) for different dipper frequencies (x, in ripples per second)',rule:'gap = 12 ÷ frequency, the ripple rule from Level 3'},
  {kind:'line',c:0.02,xs:[100,200,300,400,500,600,700,800],seed:44,what:'the stretch of a spring (y, in centimetres) for different weights (x, in grams)',rule:'stretch = 0.02 × weight, the spring rule from Level 3'}
 ].map((d,i)=>({...d,text:`Experiment ${i+1}: ${d.what}. Find the way of plotting that makes the dots straight, then read off the number in the rule.`})),
 make:makeStraight,
 tryList:['Plot y against x first. Do the dots curve up, curve over, or dive and flatten?','Try each plot and watch the straightness score. The straightest one wins.','Read the number in the rule from the table column that stays the same.','Type that number and tap Check. Then try another experiment.'],
 saw:'Whatever the dots do, one stretch of the x axis turns them straight, and that stretch names the rule. Curving up and getting steeper means x squared. Curving over means a square root. Diving and flattening means one over x. A straight line from the start means the plain rule. Every rule from Level 3 is hiding in data this way, and the number you read off is the number you fitted back then.'},
];
const WELCOME_TITLE='Level 5: real data';
const WELCOME='So far every dot landed exactly on its rule. Real measurements never do. In Level 5 the data is messy, the way a real lab is. You will average away the wobble, draw the best line through scattered dots, decide what to do with an odd one, say how sure you are, find where a rule stops working, and spot which rule is hiding in a curve.';
const SAY_RIGHT='Yes. That is the right call.';
const SAY_NOPE='Not yet. Read the message, check the graph, and try again.';

