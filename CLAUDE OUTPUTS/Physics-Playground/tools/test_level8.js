// Plays the learner on every Level 8 job: the intended path must be accepted and the wrong paths refused.
// Also checks the Listen buttons, Read to me, all clips, and sideways scroll at 980 and 390 px.
// usage: node test_level8.js page_dir shots_dir   (page_dir comes from make_test_page.py ... 8)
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
const shot=async(name)=>{await p.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-70));await p.waitForTimeout(150);await (await p.$('.sim')).screenshot({path:`${OUT}/l8-${name}.png`});};
await p.goto(url+'#stick');await p.waitForTimeout(300);
const D=(i)=>p.evaluate(i=>LESSONS[i].datasets,i);
const IDS=['stick','bounce','recoil','crumple','sail','ledger'];

// 1. stick: the mixing sum, carrying motion
{const ds=await D(0);for(let g=0;g<4;g++){const d=ds[g];await open('stick',g);
  await p.click('#check');const empty=await res();                                   // nothing typed
  const half=(d.u1+d.u2)/2,trap=Math.abs(half-d.target)>0.05;
  if(trap){await setR('#settle',half);await p.click('#check');}
  const halfway=trap?await res():{state:'n/a'};
  let signTrap={state:'n/a'};
  if(d.u2<0){await setR('#settle',+((d.m1*d.u1+d.m2*-d.u2)/(d.m1+d.m2)).toFixed(2));await p.click('#check');signTrap=await res();}
  await setR('#settle',+d.target.toFixed(2));await p.click('#check');const good=await res();
  await setR('#settle',+(d.target+0.5).toFixed(2));await p.click('#check');const bad=await res();
  await setR('#settle',+d.target.toFixed(2));await p.click('#check');
  await p.click('#run');await p.waitForTimeout(3400);const ran=await cap();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'stick',job:g+1,carts:[d.m1,d.u1,d.m2,d.u2],target:+d.target.toFixed(2),empty:empty.state,halfwayTrap:halfway.state,signTrap:signTrap.state,good:good.state,halfOut:bad.state,hintLines:hint,afterRun:ran.slice(0,34)});
  if(g===0)await shot('stick');}}
// 2. bounce: the mass that stops you dead
{const ds=await D(1);for(let g=0;g<4;g++){const d=ds[g];await open('bounce',g);
  await setR('#m2',d.ans);await p.click('#check');const good=await res();
  await p.waitForTimeout(3400);const ran=await cap();
  await setR('#m2',0.2);await p.click('#check');const light=await res();
  await setR('#m2',8);await p.click('#check');const heavy=await res();
  const outs=await p.evaluate(a=>[elA(a[0],a[1],a[2]),elB(a[0],a[1],a[2])],[d.m1,d.ans,d.u1]);
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'bounce',job:g+1,mine:[d.m1,d.u1],want:d.wv,on:d.onB?'struck cart':'my cart',answerMass:d.ans,atAnswer:outs.map(v=>+v.toFixed(2)),good:good.state,lightest:light.state,heaviest:heavy.state,hintLines:hint,afterRun:ran.slice(0,38)});
  if(g===0){await setR('#m2',d.ans);await p.click('#check');await p.waitForTimeout(3400);await shot('bounce');}}}
// 3. recoil: zero plus zero
{const ds=await D(2);for(let g=0;g<4;g++){const d=ds[g];await open('recoil',g);
  await setR('#ma',d.ans);await p.click('#check');const good=await res();
  await p.waitForTimeout(3200);const ran=await cap();
  await setR('#ma',0.4);await p.click('#check');const light=await res();
  await setR('#ma',8);await p.click('#check');const heavy=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'recoil',job:g+1,push:d.J,right:[d.mB,d.vB],wantLeft:+(d.J/d.ans).toFixed(2),answerMass:d.ans,good:good.state,lightest:light.state,heaviest:heavy.state,hintLines:hint,afterRun:ran.slice(0,46)});
  if(g===0){await setR('#ma',d.ans);await p.click('#check');await p.waitForTimeout(3200);await shot('recoil');}}}
// 4. crumple: spread the same momentum over more time
{const ds=await D(3);for(let g=0;g<4;g++){const d=ds[g];await open('crumple',g);
  const ms=Math.round(d.target*100)/100;
  await setR('#tc',ms);await p.click('#check');const good=await res();
  await p.waitForTimeout(3200);const ran=await cap();
  await setR('#tc',0.02);await p.click('#check');const fast=await res();
  await setR('#tc',0.8);await p.click('#check');const slow=await res();
  await setR('#tc',+(ms/2).toFixed(2));await p.click('#check');const halfTime=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'crumple',job:g+1,car:[d.m,d.v],limitKN:d.F,target_s:+d.target.toFixed(3),used_s:ms,good:good.state,shortest:fast.state,longest:slow.state,halfTheTime:halfTime.state,halfMsg:halfTime.text.slice(0,52),hintLines:hint,afterRun:ran.slice(0,40)});
  if(g===0){await setR('#tc',ms);await p.click('#check');await p.waitForTimeout(3200);await shot('crumple');}}}
// 5. sail: catching once against bouncing twice
{const ds=await D(4);for(let g=0;g<4;g++){const d=ds[g];await open('sail',g);
  const other=d.mode==='catch'?'bounce':'catch';
  await p.click('#mode-'+d.mode);await setR('#n',d.n);await p.click('#check');const good=await res();
  await p.waitForTimeout(3000);const ran=await cap();
  await p.click('#mode-'+other);await setR('#n',d.n);await p.click('#check');const wrongMode=await res();
  await p.click('#mode-'+d.mode);await setR('#n',Math.max(1,d.n-2));await p.click('#check');const fewer=await res();
  await setR('#n',Math.min(12,d.n+2));await p.click('#check');const more=await res();
  // can the other mode land inside tolerance at ANY number of balls?
  const reachable=await p.evaluate(a=>{const[M,mb,vb,T,mo]=a;const f=k=>mo==='catch'?k*mb*vb/(M+k*mb):2*k*mb*vb/M;
    const hits=[];for(let k=1;k<=12;k++)if(Math.abs(f(k)-T)<=T*0.04)hits.push(k);return hits;},[d.M,d.mb,d.vb,d.target,other]);
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'sail',job:g+1,sail:d.M,ball:[d.mb,d.vb],target:+d.target.toFixed(2),answer:[d.mode,d.n],good:good.state,otherModeSameN:wrongMode.state,twoFewer:fewer.state,twoMore:more.state,otherModeEverWorks:reachable,hintLines:hint,afterRun:ran.slice(0,44)});
  if(g===0){await p.click('#mode-'+d.mode);await setR('#n',d.n);await p.click('#check');await p.waitForTimeout(3000);await shot('sail');}}}
// 6. ledger: measure what nothing measured
{const ds=await D(5);for(let g=0;g<4;g++){const d=ds[g];await open('ledger',g);
  await setR('#hidden',2);await p.click('#check');const noRuns=await res();                // no readings yet
  for(let k=0;k<4;k++){await p.click('#run');await p.waitForTimeout(120);}
  const rows=await p.$eval('#ctrls table tbody',t=>[...t.rows].map(r=>[+r.cells[1].textContent,+r.cells[2].textContent,+r.cells[3].textContent]));
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  const own=(d.m1*mean(rows.map(r=>r[0]))+d.m2*mean(rows.map(r=>r[1]))-d.m1*mean(rows.map(r=>r[2])))/d.m2;
  await setR('#hidden',+own.toFixed(2));await p.click('#check');const good=await res();
  await setR('#hidden',+(own*1.25).toFixed(2));await p.click('#check');const bad=await res();
  const ke=await p.evaluate(a=>{const[m1,u1,m2,u2,v1,v2]=a;return 100*(KE(m1,v1)+KE(m2,v2))/(KE(m1,u1)+KE(m2,u2));},[d.m1,d.u1,d.m2,d.u2,d.v1,d.v2]);
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'ledger',job:g+1,masses:[d.m1,d.m2],e:d.e,trueV2:+d.v2.toFixed(2),fromReadings:+own.toFixed(2),errPct:+(Math.abs(own-d.v2)/d.v2*100).toFixed(1),keKept:+ke.toFixed(1),noRunsYet:noRuns.state,good:good.state,quarterOut:bad.state,hintLines:hint});
  if(g===0){await setR('#hidden',+own.toFixed(2));await p.click('#check');await shot('ledger');}}}
// narration, when clips exist
const nar=await p.evaluate(async()=>{const keys=['welcome','nope','right'];LESSONS.forEach(L=>{['hero','try','rule','saw'].forEach(k=>keys.push(L.id+'-'+k));L.datasets.forEach((g,i)=>keys.push(L.id+'-goal'+i));});const bad=[];
  for(const k of keys){await new Promise(res=>{const a=new Audio(AUDIO_DIR+'/'+k+'.mp3');a.onloadedmetadata=()=>{if(!(a.duration>1))bad.push(k+' short');res();};a.onerror=()=>{bad.push(k+' missing');res();};});}return[keys.length,bad];});
rec({narr:'all clips',total:nar[0],bad:nar[1].length?nar[1].slice(0,4):[]});
if(!nar[1].length){
await open('stick',0);const st=()=>p.evaluate(()=>({src:narr.audio?narr.audio.src.split('/').slice(-2).join('/'):null,q:narr.queue.length}));
await p.click('#say-stick-hero');await p.waitForTimeout(700);rec({narr:'listen hero',...await st()});
await p.click('#say-stick-hero');await p.waitForTimeout(150);rec({narr:'click again stops',...await st()});
await p.click('#readaloud');await p.waitForTimeout(600);rec({narr:'read to me on',...await st()});
await p.evaluate(()=>{narr.audio.currentTime=Math.max(0,narr.audio.duration-0.3);});await p.waitForTimeout(1400);rec({narr:'chained to the job',...await st()});
await setR('#settle',99);await p.click('#check');await p.waitForTimeout(900);rec({narr:'refusal speaks',...await st()});
}
// sideways scroll
for(const id of IDS){await p.goto(url+'#'+id);await p.waitForTimeout(300);if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow desktop');}
const ph=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,colorScheme:'dark'});const q=await ph.newPage();q.on('pageerror',e=>errs.push('phone: '+e.message));
for(const id of IDS){await q.goto(url+'#'+id);await q.waitForTimeout(400);if(await q.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow at 390px');
  await q.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-60));await q.waitForTimeout(150);await (await q.$('.sim')).screenshot({path:`${OUT}/l8-phone-${id}.png`});}
if(missing.length)errs.push('failed requests: '+[...new Set(missing)].slice(0,6).join(','));
await b.close();for(const o of out)console.log(o);console.log(errs.length?errs.join('\n'):'no errors');})();
