// Plays the learner on every Level 9 job: the intended path must be accepted and the wrong paths refused.
// Also checks the Listen buttons, Read to me, all clips, and sideways scroll at 980 and 390 px.
// usage: node test_level9.js page_dir shots_dir   (page_dir comes from make_test_page.py ... 9)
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
const shot=async(name)=>{await p.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-70));await p.waitForTimeout(150);await (await p.$('.sim')).screenshot({path:`${OUT}/l9-${name}.png`});};
await p.goto(url+'#inertia');await p.waitForTimeout(300);
const D=(i)=>p.evaluate(i=>LESSONS[i].datasets,i);
const barI=(m,r)=>2*m*r*r,skaterI=(Ib,m,r)=>Ib+2*m*r*r,angMom=(I,w)=>I*w,skaterW=(Ib,m,r1,w1,r2)=>skaterI(Ib,m,r1)*w1/skaterI(Ib,m,r2);
const IDS=['inertia','skater','push','clay','orbit','ledger'];
const nearest=(v,lo,st)=>+(Math.round((v-lo)/st)*st+lo).toFixed(2);

// 1. inertia: distance counts twice
{const ds=await D(0);for(let g=0;g<4;g++){const d=ds[g];await open('inertia',g);
  await setR('#r',d.ans);await p.click('#check');const good=await res();
  await p.waitForTimeout(2400);const ran=await cap();
  await setR('#r',0.2);await p.click('#check');const small=await res();
  await setR('#r',2);await p.click('#check');const big=await res();
  const lin=nearest(d.target/(2*d.m),0.2,0.05);let linTrap={state:'n/a'};
  if(lin<=2&&Math.abs(barI(d.m,lin)-d.target)>d.target*0.05&&Math.abs(2*d.m*lin-d.target)<=d.target*0.05){await setR('#r',lin);await p.click('#check');linTrap=await res();}
  const one=nearest(Math.sqrt(d.target/d.m),0.2,0.05);let oneTrap={state:'n/a'};
  if(one<=2&&Math.abs(barI(d.m,one)-d.target)>d.target*0.05&&Math.abs(d.m*one*one-d.target)<=d.target*0.05){await setR('#r',one);await p.click('#check');oneTrap=await res();}
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'inertia',job:g+1,m:d.m,target:+d.target.toFixed(2),answerR:d.ans,good:good.state,nearest:small.state,farthest:big.state,notSquaredTrap:linTrap.state,onlyOneWeightTrap:oneTrap.state,trapMsg:(linTrap.text||oneTrap.text||'').slice(0,40),hintLines:hint,afterRun:ran.slice(0,40)});
  if(g===0){await setR('#r',d.ans);await p.click('#check');await p.waitForTimeout(2400);await shot('inertia');}}}
// 2. skater: pull in, spin up
{const ds=await D(1);for(let g=0;g<4;g++){const d=ds[g];await open('skater',g);
  await setR('#r2',d.ans);await p.click('#check');const good=await res();
  await p.waitForTimeout(2200);const ran=await cap();
  await setR('#r2',d.r1);await p.click('#check');const unchanged=await res();
  await setR('#r2',0.2);await p.click('#check');const tight=await res();
  await setR('#r2',1.6);await p.click('#check');const wide=await res();
  const Lb=await p.evaluate(a=>[angMom(skaterI(a[0],a[1],a[2]),a[3]),angMom(skaterI(a[0],a[1],a[4]),skaterW(a[0],a[1],a[2],a[3],a[4]))],[d.Ib,d.m,d.r1,d.w1,d.ans]);
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'skater',job:g+1,from:[d.r1,d.w1],to:d.ans,wantSpin:+d.target.toFixed(2),LbeforeAfter:Lb.map(v=>+v.toFixed(3)),good:good.state,goodMsg:good.text.slice(0,30),leftUnchanged:unchanged.state,tightest:tight.state,widest:wide.state,hintLines:hint,afterRun:ran.slice(0,40)});
  if(g===0){await setR('#r2',d.ans);await p.click('#check');await p.waitForTimeout(2200);await shot('skater');}}}
// 3. push: the distance counts once
{const ds=await D(2);for(let g=0;g<4;g++){const d=ds[g];await open('push',g);
  await setR('#r',d.ans);await p.click('#check');const good=await res();
  await p.waitForTimeout(2900);const ran=await cap();
  await setR('#r',0.1);await p.click('#check');const near=await res();
  await setR('#r',2);await p.click('#check');const far=await res();
  await setR('#r',+(d.ans*2).toFixed(2));await p.click('#check');const doubled=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'push',job:g+1,wheel:d.I,push:[d.F,d.t],target:+d.target.toFixed(2),answerR:d.ans,good:good.state,nearest:near.state,farthest:far.state,doubleTheDistance:doubled.state,hintLines:hint,afterRun:ran.slice(0,40)});
  if(g===0){await setR('#r',d.ans);await p.click('#check');await p.waitForTimeout(2900);await shot('push');}}}
// 4. clay: the sticking collision on a turn
{const ds=await D(3);for(let g=0;g<4;g++){const d=ds[g];await open('clay',g);
  await setR('#r',d.ans);await p.click('#check');const good=await res();
  await p.waitForTimeout(3000);const ran=await cap();
  await setR('#r',0.1);await p.click('#check');const middle=await res();
  await setR('#r',1.6);await p.click('#check');const rim=await res();
  let lin={state:'n/a'};const cand=[];for(let k=0;k<=30;k++){const r=+(0.1+0.05*k).toFixed(2);const wl=d.I0*d.w0/(d.I0+d.m*r),ws=d.I0*d.w0/(d.I0+d.m*r*r);if(Math.abs(wl-d.target)<=d.target*0.04&&Math.abs(ws-d.target)>d.target*0.04)cand.push(r);}
  if(cand.length){await setR('#r',cand[0]);await p.click('#check');lin=await res();}
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'clay',job:g+1,turntable:[d.I0,d.w0],clay:d.m,wantSpin:+d.target.toFixed(2),answerR:d.ans,good:good.state,goodMsg:good.text.slice(60,130),middle:middle.state,rim:rim.state,notSquaredTrap:lin.state,trapMsg:(lin.text||'').slice(0,34),hintLines:hint,afterRun:ran.slice(0,40)});
  if(g===0){await setR('#r',d.ans);await p.click('#check');await p.waitForTimeout(3000);await shot('clay');}}}
// 5. orbit: speed times distance
{const ds=await D(4);for(let g=0;g<4;g++){const d=ds[g];await open('orbit',g);
  await p.click('#check');const empty=await res();
  await setR('#speed',d.v1);await p.click('#check');const same=await res();
  await setR('#speed',+(d.v1*d.r2/d.r1).toFixed(2));await p.click('#check');const upside=await res();
  await setR('#speed',+d.target.toFixed(2));await p.click('#check');const good=await res();
  await setR('#speed',+(d.target*1.1).toFixed(2));await p.click('#check');const tenOut=await res();
  await p.click('#run');await p.waitForTimeout(1500);const ran=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'orbit',job:g+1,point1:[d.r1,d.v1],point2:d.r2,target:+d.target.toFixed(2),empty:empty.state,sameSpeedTrap:same.state,upsideDownTrap:upside.state,upsideMsg:upside.text.slice(0,30),good:good.state,tenPercentOut:tenOut.state,hintLines:hint,afterRun:ran.slice(0,36)});
  if(g===0){await setR('#speed',+d.target.toFixed(2));await p.click('#check');await p.waitForTimeout(800);await shot('orbit');}}}
// 6. ledger: weigh what nothing weighed
{const ds=await D(5);for(let g=0;g<4;g++){const d=ds[g];await open('ledger',g);
  await setR('#hidden',2);await p.click('#check');const noRuns=await res();
  for(let k=0;k<4;k++){await p.click('#run');await p.waitForTimeout(120);}
  const rows=await p.$eval('#ctrls table tbody',t=>[...t.rows].map(r=>[+r.cells[1].textContent,+r.cells[2].textContent]));
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  const own=d.I1*(mean(rows.map(r=>r[0]))-mean(rows.map(r=>r[1])))/mean(rows.map(r=>r[1]));
  await setR('#hidden',+own.toFixed(2));await p.click('#check');const good=await res();
  await setR('#hidden',+(own*1.25).toFixed(2));await p.click('#check');const bad=await res();
  const ke=100*d.I1/(d.I1+d.I2);
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'ledger',job:g+1,known:d.I1,trueI2:d.I2,fromReadings:+own.toFixed(2),errPct:+(Math.abs(own-d.I2)/d.I2*100).toFixed(1),keKept:+ke.toFixed(1),noRunsYet:noRuns.state,good:good.state,quarterOut:bad.state,hintLines:hint});
  if(g===0){await setR('#hidden',+own.toFixed(2));await p.click('#check');await shot('ledger');}}}
// narration, when clips exist
const nar=await p.evaluate(async()=>{const keys=['welcome','nope','right'];LESSONS.forEach(L=>{['hero','try','rule','saw'].forEach(k=>keys.push(L.id+'-'+k));L.datasets.forEach((g,i)=>keys.push(L.id+'-goal'+i));});const bad=[];
  for(const k of keys){await new Promise(res=>{const a=new Audio(AUDIO_DIR+'/'+k+'.mp3');a.onloadedmetadata=()=>{if(!(a.duration>1))bad.push(k+' short');res();};a.onerror=()=>{bad.push(k+' missing');res();};});}return[keys.length,bad];});
rec({narr:'all clips',total:nar[0],bad:nar[1].length?nar[1].slice(0,4):[]});
if(!nar[1].length){
await open('inertia',0);const st=()=>p.evaluate(()=>({src:narr.audio?narr.audio.src.split('/').slice(-2).join('/'):null,q:narr.queue.length}));
await p.click('#say-inertia-hero');await p.waitForTimeout(700);rec({narr:'listen hero',...await st()});
await p.click('#say-inertia-hero');await p.waitForTimeout(150);rec({narr:'click again stops',...await st()});
await p.click('#readaloud');await p.waitForTimeout(600);rec({narr:'read to me on',...await st()});
await p.evaluate(()=>{narr.audio.currentTime=Math.max(0,narr.audio.duration-0.3);});await p.waitForTimeout(1400);rec({narr:'chained to the job',...await st()});
await p.click('#showsteps');await p.click('#showsteps');await setR('#r',0.2);await p.click('#check');await p.waitForTimeout(900);rec({narr:'refusal speaks',...await st()});
}
// sideways scroll
for(const id of IDS){await p.goto(url+'#'+id);await p.waitForTimeout(300);if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow desktop');}
const ph=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,colorScheme:'dark'});const q=await ph.newPage();q.on('pageerror',e=>errs.push('phone: '+e.message));
for(const id of IDS){await q.goto(url+'#'+id);await q.waitForTimeout(400);if(await q.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow at 390px');
  await q.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-60));await q.waitForTimeout(150);await (await q.$('.sim')).screenshot({path:`${OUT}/l9-phone-${id}.png`});}
if(missing.length)errs.push('failed requests: '+[...new Set(missing)].slice(0,6).join(','));
await b.close();for(const o of out)console.log(o);console.log(errs.length?errs.join('\n'):'no errors');})();
