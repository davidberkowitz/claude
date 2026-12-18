// Plays the learner on every Level 7 job: the intended path must be accepted and the wrong paths refused.
// Also checks the Listen buttons, Read to me, all clips, and sideways scroll at 980 and 390 px.
// usage: node test_level7.js page_dir shots_dir   (page_dir comes from make_test_page.py ... 7)
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
const OUT=path.resolve(process.argv[3]||require('os').tmpdir());fs.mkdirSync(OUT,{recursive:true});
const url='file://'+path.join(path.resolve(process.argv[2]),'index.html');
const errs=[],out=[];const ctx=await b.newContext({viewport:{width:980,height:1500}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('page: '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
const missing=[];p.on('requestfailed',r=>missing.push(r.url().split('/').slice(-2).join('/')));
const open=async(id,gi)=>{await p.goto('about:blank');await p.goto(url+'#'+id);await p.waitForTimeout(400);for(let k=0;k<gi;k++)await p.click('#newgoal');};
const setR=(sel,v)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},[sel,String(v)]);
const res=async()=>({state:await p.$eval('#result',e=>e.dataset.state),text:await p.$eval('#result',e=>e.textContent)});
const cap=()=>p.$eval('.caption',e=>e.textContent);
const rec=(o)=>out.push(JSON.stringify(o).slice(0,340));
const shot=async(name)=>{await p.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-70));await p.waitForTimeout(150);await (await p.$('.sim')).screenshot({path:`${OUT}/l7-${name}.png`});};
await p.goto(url+'#mix');await p.waitForTimeout(300);
const D=(i)=>p.evaluate(i=>LESSONS[i].datasets,i);
const IDS=['mix','capacity','heater','melt','cool','insulate'];

// 1. mix: where two lots of water settle
{const ds=await D(0);for(let g=0;g<4;g++){const d=ds[g];await open('mix',g);
  await p.click('#check');const empty=await res();                               // nothing typed
  const half=(d.T1+d.T2)/2,trap=Math.abs(half-d.target)>1;
  if(trap){await setR('#settle',half);await p.click('#check');}
  const halfway=trap?await res():{state:'n/a'};
  await setR('#settle',+d.target.toFixed(1));await p.click('#check');const good=await res();
  await setR('#settle',+d.target.toFixed(1)+5);await p.click('#check');const bad=await res();
  await setR('#settle',+d.target.toFixed(1));await p.click('#check');
  await p.click('#pour');await p.waitForTimeout(2600);const poured=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'mix',job:g+1,masses:[d.m1,d.m2],temps:[d.T1,d.T2],target:+d.target.toFixed(2),empty:empty.state,halfwayTrap:halfway.state,good:good.state,fiveOut:bad.state,hintLines:hint,poured:poured.slice(0,40)});
  if(g===0)await shot('mix');}}
// 2. capacity: find the hidden price per degree
{const ds=await D(1);for(let g=0;g<4;g++){const d=ds[g];await open('capacity',g);
  await p.click('#check');const unheated=await res();                            // start reading only
  for(let k=0;k<4;k++){await setR('#htime',20);await p.click('#measure');}
  const rows=await p.$eval('#captable tbody',t=>[...t.rows].map(r=>[+r.cells[0].textContent,+r.cells[1].textContent]));
  const own=d.P*rows[rows.length-1][0]/(d.m*(rows[rows.length-1][1]-rows[0][1]));
  await setR('#heatnum',+own.toFixed(3));await p.click('#check');const good=await res();
  await setR('#heatnum',+(d.c*1.4).toFixed(3));await p.click('#check');const bad=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'capacity',job:g+1,trueC:d.c,fromReadings:+own.toFixed(3),errPct:+(Math.abs(own-d.c)/d.c*100).toFixed(2),rise:+(rows[rows.length-1][1]-rows[0][1]).toFixed(2),unheated:unheated.state,good:good.state,fortyPctOut:bad.state,hintLines:hint});
  if(g===0){await setR('#heatnum',+own.toFixed(3));await p.click('#check');await shot('capacity');}}}
// 3. heater: a Level 6 resistor raising real water
{const ds=await D(2);for(let g=0;g<4;g++){const d=ds[g];await open('heater',g);
  const exact=Math.sqrt(d.rise*d.m*4.2/d.t*d.R),V=Math.round(exact*2)/2;
  const darkBefore=await p.$eval('#stats',e=>e.textContent.includes('W'));
  await setR('#volts',V);await p.click('#check');const good=await res();
  await p.waitForTimeout(2600);const ran=await cap();
  await setR('#volts',2);await p.click('#check');const cold=await res();
  await setR('#volts',24);await p.click('#check');const hot=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'heater',job:g+1,R:d.R,m:d.m,t:d.t,targetRise:d.rise,exactV:+exact.toFixed(2),usedV:V,good:good.state,twoVolts:cold.state,maxVolts:hot.state,hintLines:hint,afterRun:ran.slice(0,30)});
  if(g===0){await setR('#volts',V);await p.click('#check');await p.waitForTimeout(2600);await shot('heater');}}}
// 4. melt: the flat part of the staircase
{const ds=await D(3);for(let g=0;g<4;g++){const d=ds[g];await open('melt',g);
  await setR('#seconds',Math.round(d.target));await p.click('#check');const good=await res();
  const phases=[];
  if(g===0){for(let k=0;k<6;k++){await p.waitForTimeout(2000);phases.push((await cap()).slice(0,26));}}
  await setR('#seconds',Math.round(d.target*1.3));await p.click('#check');const late=await res();
  await setR('#seconds',Math.round(d.target*0.5));await p.click('#check');const early=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'melt',job:g+1,ice:[d.m,d.T0,d.P],target:+d.target.toFixed(1),good:good.state,thirtyPctLate:late.state,halfEarly:early.state,hintLines:hint,phases});
  if(g===0){await setR('#seconds',Math.round(d.target));await p.click('#check');await p.waitForTimeout(5000);await shot('melt');}}}
// 5. cool: the gap halves on a fixed clock
{const ds=await D(4);for(let g=0;g<4;g++){const d=ds[g];await open('cool',g);
  await setR('#halftime',d.half);await p.click('#check');const tooSoon=await res();     // one reading only
  const mins=Math.ceil(d.half*2.2);for(let k=0;k<Math.floor(mins/5);k++)await p.click('#wait5');
  for(let k=0;k<mins%5;k++)await p.click('#measure');
  const own=await p.evaluate(()=>{const rows=[...document.querySelector('#cooltable tbody').rows].map(r=>[+r.cells[0].textContent,+r.cells[2].textContent]);
    const f=lsq(rows.map(r=>[r[0],Math.log2(r[1])]));return+(-1/f.slope).toFixed(2);});
  await setR('#halftime',d.half);await p.click('#check');const good=await res();
  await setR('#halftime',+(d.half*1.4).toFixed(1));await p.click('#check');const bad=await res();
  await p.click('#gapmode');const gapLabel=await p.$eval('#gapmode',e=>e.textContent);
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'cool',job:g+1,start:d.T0,room:d.room,trueHalf:d.half,minutesWaited:mins,fromReadings:own,errPct:+(Math.abs(own-d.half)/d.half*100).toFixed(1),oneReading:tooSoon.state,good:good.state,fortyPctOut:bad.state,gapLabel,hintLines:hint});
  if(g===0){await setR('#halftime',d.half);await p.click('#check');await shot('cool');}}}
// 6. insulate: match the leak to the heater
{const ds=await D(5);for(let g=0;g<4;g++){const d=ds[g];await open('insulate',g);
  const mm=Math.round(d.target/5)*5;
  const darkBefore=(await p.$eval('#stats',e=>e.textContent)).includes('- -');
  await setR('#thick',mm);await p.click('#check');const good=await res();
  await setR('#thick',20);await p.click('#check');const thin=await res();
  await setR('#thick',400);await p.click('#check');const thick=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'insulate',job:g+1,wall:[d.mat,d.k,d.A],gap:d.Tin-d.room,heaterW:d.P,target:+d.target.toFixed(1),usedMm:mm,meterDarkBefore:darkBefore,good:good.state,thinnest:thin.state,thickest:thick.state,hintLines:hint});
  if(g===0){await setR('#thick',mm);await p.click('#check');await shot('insulate');}}}
// narration, when clips exist
const nar=await p.evaluate(async()=>{const keys=['welcome','nope','right'];LESSONS.forEach(L=>{['hero','try','rule','saw'].forEach(k=>keys.push(L.id+'-'+k));L.datasets.forEach((g,i)=>keys.push(L.id+'-goal'+i));});const bad=[];
  for(const k of keys){await new Promise(res=>{const a=new Audio(AUDIO_DIR+'/'+k+'.mp3');a.onloadedmetadata=()=>{if(!(a.duration>1))bad.push(k+' short');res();};a.onerror=()=>{bad.push(k+' missing');res();};});}return[keys.length,bad];});
rec({narr:'all clips',total:nar[0],bad:nar[1].length?nar[1].slice(0,4):[]});
if(!nar[1].length){
await open('mix',0);const st=()=>p.evaluate(()=>({src:narr.audio?narr.audio.src.split('/').slice(-2).join('/'):null,q:narr.queue.length}));
await p.click('#say-mix-hero');await p.waitForTimeout(700);rec({narr:'listen hero',...await st()});
await p.click('#say-mix-hero');await p.waitForTimeout(150);rec({narr:'click again stops',...await st()});
await p.click('#readaloud');await p.waitForTimeout(600);rec({narr:'read to me on',...await st()});
await p.evaluate(()=>{narr.audio.currentTime=Math.max(0,narr.audio.duration-0.3);});await p.waitForTimeout(1400);rec({narr:'chained to the job',...await st()});
await setR('#settle',5);await p.click('#check');await p.waitForTimeout(900);rec({narr:'refusal speaks',...await st()});
}
// sideways scroll
for(const id of IDS){await p.goto(url+'#'+id);await p.waitForTimeout(300);if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow desktop');}
const ph=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,colorScheme:'dark'});const q=await ph.newPage();q.on('pageerror',e=>errs.push('phone: '+e.message));
for(const id of IDS){await q.goto(url+'#'+id);await q.waitForTimeout(400);if(await q.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow at 390px');
  await q.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-60));await q.waitForTimeout(150);await (await q.$('.sim')).screenshot({path:`${OUT}/l7-phone-${id}.png`});}
if(missing.length)errs.push('failed requests: '+[...new Set(missing)].slice(0,6).join(','));
await b.close();for(const o of out)console.log(o);console.log(errs.length?errs.join('\n'):'no errors');})();
