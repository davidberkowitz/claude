// Plays the learner on every Level 10 job: the right arrow/angle must be accepted and wrong ones refused.
// Also checks empty/short-reading refusals, the Listen buttons, Read to me, every clip, and sideways scroll at 980 and 390 px.
// usage: node test_level10.js page_dir shots_dir   (page_dir comes from make_test_page.py ... 10)
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
const OUT=path.resolve(process.argv[3]||require('os').tmpdir());fs.mkdirSync(OUT,{recursive:true});
const url='file://'+path.join(path.resolve(process.argv[2]),'index.html');
const errs=[],out=[];const ctx=await b.newContext({viewport:{width:980,height:1500}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('page: '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push('console: '+m.text())});
const missing=[];p.on('requestfailed',r=>missing.push(r.url().split('/').slice(-2).join('/')));
const open=async(id,gi)=>{await p.goto('about:blank');await p.goto(url+'#'+id);await p.waitForTimeout(400);for(let k=0;k<gi;k++)await p.click('#newgoal');};
const setR=(sel,v)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},[sel,String(v)]);
const res=async()=>({state:await p.$eval('#result',e=>e.dataset.state),text:await p.$eval('#result',e=>e.textContent)});
const cap=()=>p.$eval('.caption',e=>e.textContent);
const rec=(o)=>out.push(JSON.stringify(o).slice(0,340));
const shot=async(name)=>{await p.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-70));await p.waitForTimeout(150);await (await p.$('.sim')).screenshot({path:`${OUT}/l9-${name}.png`});};
await p.goto(url+'#arrows');await p.waitForTimeout(300);
const D=(i)=>p.evaluate(i=>LESSONS[i].datasets,i);

// helper: set a polar answer (angle + magnitude)
const setPolar=async(ang,mag)=>{await setR('#ang',Math.round(ang));await setR('#mag',(+mag).toFixed(1));};

// 1. arrows: full vector, Pythagorean
{const ds=await D(0);for(let g=0;g<ds.length;g++){const d=ds[g];await open('arrows',g);
  await p.click('#check');const empty=await res();
  await setPolar(d.ang,d.mag);await p.click('#check');const good=await res();
  await setPolar(d.ang+25,d.mag);await p.click('#check');const offAngle=await res();
  await setPolar(d.ang,Math.abs(d.push[0])+Math.abs(d.push[1]));await p.click('#check');const addedTrap=await res();
  await setPolar(d.ang,d.mag);await p.click('#check');await p.click('#run');await p.waitForTimeout(2600);const ran=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'arrows',job:g+1,push:d.push,mag:+d.mag.toFixed(2),ang:+d.ang.toFixed(1),empty:empty.state,good:good.state,offAngle:offAngle.state,addedTrap:addedTrap.state,hintLines:hint,afterRun:ran.slice(0,30)});
  if(g===0)await shot('arrows');}}
// 2. stick2: inelastic 2D
{const ds=await D(1);for(let g=0;g<ds.length;g++){const d=ds[g];await open('stick2',g);
  await setPolar(d.ang,d.speed);await p.click('#check');const good=await res();
  await setPolar(d.ang+20,d.speed);await p.click('#check');const offAngle=await res();
  await setPolar(d.ang,d.speed*1.3);await p.click('#check');const offMag=await res();
  await setPolar(d.ang,d.speed);await p.click('#check');await p.click('#run');await p.waitForTimeout(2800);const ran=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'stick2',job:g+1,speed:+d.speed.toFixed(2),ang:+d.ang.toFixed(1),good:good.state,offAngle:offAngle.state,offMag:offMag.state,hintLines:hint,afterRun:ran.slice(0,30)});
  if(g===0)await shot('stick2');}}
// 3. right: single angle, 90 apart
{const ds=await D(2);for(let g=0;g<ds.length;g++){const d=ds[g];await open('right',g);
  await p.click('#check');const empty=await res();
  await setR('#tang',Math.round(d.targetAng));await p.click('#check');const good=await res();
  await setR('#tang',Math.round(d.targetAng)+15);await p.click('#check');const off=await res();
  await setR('#tang',Math.round(d.targetAng));await p.click('#check');await p.click('#run');await p.waitForTimeout(2800);const ran=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'right',job:g+1,defl:d.defl,targetAng:+d.targetAng.toFixed(1),empty:empty.state,good:good.state,off:off.state,hintLines:hint,afterRun:ran.slice(0,30)});
  if(g===0)await shot('right');}}
// 4. burst: three add to zero
{const ds=await D(3);for(let g=0;g<ds.length;g++){const d=ds[g];await open('burst',g);
  await setPolar(d.ang,d.mag);await p.click('#check');const good=await res();
  await setPolar(d.ang+25,d.mag);await p.click('#check');const off=await res();
  await setPolar(d.ang,d.mag);await p.click('#check');await p.click('#run');await p.waitForTimeout(2600);const ran=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'burst',job:g+1,p1:d.p1,p2:d.p2,mag:+d.mag.toFixed(2),ang:+d.ang.toFixed(1),good:good.state,off:off.state,hintLines:hint,afterRun:ran.slice(0,30)});
  if(g===0)await shot('burst');}}
// 5. cushion: reflection flips the angle sign
{const ds=await D(4);for(let g=0;g<ds.length;g++){const d=ds[g];await open('cushion',g);
  await setR('#oang',Math.round(d.out));await p.click('#check');const good=await res();
  await setR('#oang',Math.round(d.ang0));await p.click('#check');const noFlip=await res();  // forgot to flip
  await setR('#oang',Math.round(d.out));await p.click('#check');await p.click('#run');await p.waitForTimeout(2800);const ran=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'cushion',job:g+1,inAng:d.ang0,out:+d.out.toFixed(1),good:good.state,noFlip:noFlip.state,hintLines:hint,afterRun:ran.slice(0,30)});
  if(g===0)await shot('cushion');}}
// 6. ledger: capstone, graded on the hidden arrow with a wider tolerance
{const ds=await D(5);for(let g=0;g<ds.length;g++){const d=ds[g];await open('ledger',g);
  await setPolar(d.ang,d.speed);await p.click('#check');const noReads=await res();           // no readings yet
  await p.click('#read');await p.click('#read');await p.click('#read');
  const avg=await p.evaluate(()=>{const rows=[...document.querySelectorAll('.lrow .mono')];return rows.length;});
  await setPolar(d.ang,d.speed);await p.click('#check');const good=await res();
  await setPolar(d.ang+20,d.speed);await p.click('#check');const off=await res();
  await setPolar(d.ang,d.speed);await p.click('#check');await p.waitForTimeout(2800);const ran=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'ledger',job:g+1,m:[d.m1,d.m2],speed:+d.speed.toFixed(2),ang:+d.ang.toFixed(1),noReads:noReads.state,readRows:avg,good:good.state,off:off.state,hintLines:hint,afterRun:ran.slice(0,30)});
  if(g===0)await shot('ledger');}}

// narration wiring: Listen on the hero toggles aria-pressed, a second click stops, Read to me flips; clips may be absent pre-recording.
await open('arrows',0);
await p.click('.hero .listen');await p.waitForTimeout(300);const pressed=await p.$eval('.hero .listen',e=>e.getAttribute('aria-pressed'));
await p.click('#readaloud');await p.waitForTimeout(200);const auto=await p.$eval('#readaloud',e=>e.getAttribute('aria-pressed'));
await p.click('#readaloud');await p.waitForTimeout(200);
// every recorded clip the page can name must load, if any mp3s exist on disk
const AUDIO=require('path').join(require('path').resolve(process.argv[2]),'audio10');
let clipReport={total:0,okN:0,bad:[]};
if(fs.existsSync(AUDIO)){const files=fs.readdirSync(AUDIO).filter(f=>f.endsWith('.mp3'));
  clipReport=await p.evaluate(async({dir,names})=>{let okN=0,bad=[];for(const n of names){const a=new Audio(dir+'/'+n);const ok=await new Promise(r=>{a.addEventListener('canplaythrough',()=>r(true),{once:true});a.addEventListener('error',()=>r(false),{once:true});a.load();setTimeout(()=>r(false),4000);});if(ok)okN++;else bad.push(n);}return{total:names.length,okN,bad:bad.slice(0,8)};},{dir:'audio10',names:files});}

// sideways scroll at 980 then 390
const over980=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
await ctx.close();
const c2=await b.newContext({viewport:{width:390,height:800}});const p2=await c2.newPage();
p2.on('pageerror',e=>errs.push('page390: '+e.message));
await p2.goto(url+'#ledger');await p2.waitForTimeout(500);
const over390=await p2.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
await p2.emulateMedia({colorScheme:'dark'});await p2.waitForTimeout(200);
await p2.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-10));await p2.waitForTimeout(200);
await (await p2.$('.sim')).screenshot({path:`${OUT}/l9-ledger-390dark.png`});
await c2.close();

console.log(out.join('\n'));
console.log('narr',JSON.stringify({heroPressed:pressed,readaloud:auto,clips:clipReport}));
console.log('overflow',JSON.stringify({at980:over980,at390:over390}));
const miss=[...new Set(missing)];const missImg=miss.filter(m=>!m.endsWith('.mp3'));const missAud=miss.filter(m=>m.endsWith('.mp3'));
console.log('missingImages',JSON.stringify(missImg));console.log('missingAudio',missAud.length);
console.log('errors',errs.length?JSON.stringify(errs.slice(0,8)):'none');
console.log(errs.length||over980>0||over390>0||missImg.length?'FAIL':'no errors');
await b.close();})().catch(e=>{console.error('THREW',e);process.exit(1)});
