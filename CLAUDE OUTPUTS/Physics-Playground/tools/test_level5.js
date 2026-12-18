// Plays the learner on every Level 5 data set: the intended path must be accepted and the wrong paths refused.
// Also checks the Listen buttons, Read to me, all clips, and sideways scroll at 980 and 390 px.
// usage: node test_level5.js page_dir shots_dir   (page_dir comes from make_test_page.py ... 5)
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
const rec=(o)=>out.push(JSON.stringify(o).slice(0,300));
const shot=async(name)=>{await p.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-70));await p.waitForTimeout(120);await (await p.$('.sim')).screenshot({path:`${OUT}/l5-${name}.png`});};
await p.goto(url+'#repeat');await p.waitForTimeout(300);
const D=(i)=>p.evaluate(i=>LESSONS[i].datasets,i);

// 1. repeat
{const ds=await D(0);for(let g=0;g<4;g++){await open('repeat',g);const t0=Math.sqrt(2*ds[g].h/9.8);
  await p.click('#time1');await p.waitForTimeout(500);const first=parseFloat((await p.$eval('#stats',e=>e.textContent)).match(/average ([\d.]+)/)[1]);
  await setR('#estimate',first);await p.click('#check');const early=await res();
  for(let k=0;k<3;k++){await p.click('#time5');await p.waitForTimeout(150);}
  await p.waitForFunction(()=>/readings 16/.test(document.querySelector('#stats').textContent),null,{timeout:15000});
  const avg=parseFloat((await p.$eval('#stats',e=>e.textContent)).match(/average ([\d.]+)/)[1]);await setR('#estimate',avg);await p.click('#check');const good=await res();
  await setR('#estimate',t0+0.2);await p.click('#check');const bad=await res();
  rec({lesson:'repeat',set:g+1,t0:+t0.toFixed(3),firstErr:+(first-t0).toFixed(3),avgErr:+(avg-t0).toFixed(3),early:early.state,good:good.state,bad:bad.state});
  if(g===1)await shot('repeat');}}
// 2. bestfit
{const ds=await D(1);for(let g=0;g<4;g++){await open('bestfit',g);const d=ds[g];
  const r=await p.evaluate(d=>{const pts=springData(d.seed,d.k,d.a,d.sd,9),f=lsq(pts),best=sqMiss(pts,f.slope,f.icpt);let bm=1e9,bs=0,bb=0;for(let s=0;s<=4+1e-9;s+=0.05)for(let c=-3;c<=3+1e-9;c+=0.05){const m=sqMiss(pts,s/100,c);if(m<bm){bm=m;bs=s;bb=c;}}return{bs:+bs.toFixed(2),bb:+bb.toFixed(2),ratio:bm/best};},d);
  await p.click('#check');const start=await res();await setR('#slope',r.bs);await setR('#start',r.bb);await p.click('#check');const good=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'bestfit',set:g+1,bestGridRatio:+r.ratio.toFixed(3),start:start.state,good:good.state,hintLines:hint});if(g===0)await shot('bestfit');}}
// 3. outlier
{const ds=await D(2);for(let g=0;g<4;g++){await open('outlier',g);const d=ds[g];
  await p.click('#check');const none=await res();  // nothing removed
  if(d.bad>=0)await p.click('#run'+(d.bad+1));await p.click('#check');const good=await res();
  if(d.bad>=0){await p.click('#run'+(d.bad+1));}await p.click('#run1');await p.click('#check');const wrongRemoval=await res();
  rec({lesson:'outlier',set:g+1,bad:d.bad,keepAll:none.state,exact:good.state,removedHonest:wrongRemoval.state});if(g===0){await p.click('#run1');await p.click('#run'+(d.bad+1));await shot('outlier');}}}
// 4. range
{const ds=await D(3);for(let g=0;g<4;g++){const d=ds[g];
  const r=await p.evaluate(d=>{const pts=springData(d.seed,d.k,d.a,d.sd,8);return{gap:typicalGap(pts)};},d);
  await open('range',g);await setR('#plusminus',+(Math.round(2*r.gap/0.05)*0.05).toFixed(2));await p.click('#check');const good=await res();await shot('range-'+g);
  await open('range',g);await setR('#plusminus',0.05);await p.click('#check');const narrow=await res();
  await open('range',g);await setR('#plusminus',4);await p.click('#check');const wide=await res();
  rec({lesson:'range',set:g+1,gap:+r.gap.toFixed(3),good:good.state,narrow:narrow.state,wide:wide.state,wideText:wide.text.slice(0,60)});}}
// 5. drag
{const ds=await D(4);for(let g=0;g<4;g++){const d=ds[g];
  const r=await p.evaluate(d=>{const pts=dragData(d.seed,d.vt),off=pts.map(q=>100*(4.9*q[0]*q[0]-q[1])/(4.9*q[0]*q[0])),fb=off.findIndex(o=>o>5);return{lg:pts[fb-1][0],fb:pts[fb][0]};},d);
  await open('drag',g);await setR('#trust',r.lg);await p.click('#check');const a=await res();await setR('#trust',r.fb);await p.click('#check');const b2=await res();
  await setR('#trust',Math.min(2,r.fb+0.4));await p.click('#check');const c=await res();await setR('#trust',0.1);await p.click('#check');const e=await res();
  rec({lesson:'drag',set:g+1,lastGood:r.lg,firstBad:r.fb,atLast:a.state,atFirst:b2.state,tooTrusting:c.state,tooCautious:e.state,rows:await p.$$eval('#dragtable tbody tr',t=>t.length)});if(g===1){await setR('#trust',r.lg);await shot('drag');}}}
// 6. straighten
{const ds=await D(5);const modeOf={sqrt:'sqrt',square:'square',recip:'recip',line:'x'};for(let g=0;g<4;g++){const d=ds[g];
  await open('straighten',g);await p.click('#plot-'+modeOf[d.kind]);const r2=await p.$eval('#straight',e=>e.textContent);
  await setR('#number',d.c);await p.click('#check');const good=await res();
  await setR('#number',d.c*1.3);await p.click('#check');const badNum=await res();
  await p.click('#plot-'+(d.kind==='line'?'square':'x'));await setR('#number',d.c);await p.click('#check');const badMode=await res();
  rec({lesson:'straighten',set:g+1,straightness:r2.slice(0,40),good:good.state,wrongNumber:badNum.state,wrongPlot:badMode.state});if(g===0){await p.click('#plot-sqrt');await shot('straighten');}}}
// narration, when clips exist
const nar=await p.evaluate(async()=>{const keys=['welcome','nope','right'];LESSONS.forEach(L=>{['hero','try','rule','saw'].forEach(k=>keys.push(L.id+'-'+k));L.datasets.forEach((g,i)=>keys.push(L.id+'-goal'+i));});const bad=[];
  for(const k of keys){await new Promise(res=>{const a=new Audio(AUDIO_DIR+'/'+k+'.mp3');a.onloadedmetadata=()=>{if(!(a.duration>1))bad.push(k+' short');res();};a.onerror=()=>{bad.push(k+' missing');res();};});}return[keys.length,bad];});
rec({narr:'all clips',total:nar[0],bad:nar[1].length?nar[1].slice(0,4):[]});
// listen, chain, feedback speech
if(!nar[1].length){
await open('repeat',0);const st=()=>p.evaluate(()=>({src:narr.audio?narr.audio.src.split('/').slice(-2).join('/'):null,q:narr.queue.length}));
await p.click('#say-repeat-hero');await p.waitForTimeout(700);rec({narr:'listen hero',...await st()});await p.click('#say-repeat-hero');await p.waitForTimeout(150);rec({narr:'click again stops',...await st()});
await p.click('#readaloud');await p.waitForTimeout(600);rec({narr:'read to me on',...await st()});
await p.evaluate(()=>{narr.audio.currentTime=Math.max(0,narr.audio.duration-0.3);});await p.waitForTimeout(1400);rec({narr:'chained to the task',...await st()});
await p.click('#check');await p.waitForTimeout(500);rec({narr:'wrong feedback (needs a typed estimate, so message only)',...await st()});
}
// sideways scroll
for(const id of ['repeat','bestfit','outlier','range','drag','straighten']){await p.goto(url+'#'+id);await p.waitForTimeout(300);if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow desktop');}
const ph=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,colorScheme:'dark'});const q=await ph.newPage();q.on('pageerror',e=>errs.push('phone: '+e.message));
for(const id of ['repeat','bestfit','outlier','range','drag','straighten']){await q.goto(url+'#'+id);await q.waitForTimeout(400);if(await q.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow at 390px');
  await q.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-60));await q.waitForTimeout(150);await (await q.$('.sim')).screenshot({path:`${OUT}/l5-phone-${id}.png`});}
if(missing.length)errs.push('failed requests: '+[...new Set(missing)].slice(0,6).join(','));
await b.close();for(const o of out)console.log(o);console.log(errs.length?errs.join('\n'):'no errors');})();
