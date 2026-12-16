// Plays the learner on every Level 6 job: the intended path must be accepted and the wrong paths refused.
// Also checks the Listen buttons, Read to me, all clips, and sideways scroll at 980 and 390 px.
// usage: node test_level6.js page_dir shots_dir   (page_dir comes from make_test_page.py ... 6)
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
const rec=(o)=>out.push(JSON.stringify(o).slice(0,320));
const shot=async(name)=>{await p.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-70));await p.waitForTimeout(150);await (await p.$('.sim')).screenshot({path:`${OUT}/l6-${name}.png`});};
await p.goto(url+'#ohm');await p.waitForTimeout(300);
const D=(i)=>p.evaluate(i=>LESSONS[i].datasets,i);
const IDS=['ohm','series','parallel','power','battery','divider'];

// 1. ohm: measure a hidden resistor
{const ds=await D(0);for(let g=0;g<4;g++){const d=ds[g];await open('ohm',g);
  await p.click('#check');const none=await res();                      // nothing measured yet
  for(const v of [3,3,3]){await setR('#volts',v);await p.click('#measure');}
  await setR('#resistance',d.R);await p.click('#check');const oneVolt=await res();   // all at one voltage
  for(const v of [6,9,12]){await setR('#volts',v);await p.click('#measure');}
  await setR('#resistance',d.R);await p.click('#check');const good=await res();
  await setR('#resistance',d.R*1.3);await p.click('#check');const bad=await res();
  const own=await p.$eval('#ohmtable tbody',t=>[...t.rows].map(r=>+r.cells[0].textContent/+r.cells[1].textContent));
  const err=Math.max(...own.map(x=>Math.abs(x-d.R)/d.R*100));
  rec({lesson:'ohm',job:g+1,R:d.R,worstReadingErr:+err.toFixed(2),empty:none.state,oneVoltage:oneVolt.state,good:good.state,wrongNumber:bad.state});
  if(g===0){await setR('#resistance',d.R);await shot('ohm');}}}
// 2. series: build a line that hits the target current
{const ds=await D(1);for(let g=0;g<4;g++){const d=ds[g];await open('series',g);
  await p.click('#check');const empty=await res();
  const combo=(()=>{let best=null;const walk=(i,chain,tot)=>{if(chain.length){const e=Math.abs(d.V/tot-d.I)/d.I;if(!best||e<best.e)best={chain:[...chain],e,tot};}
    if(chain.length>=8)return;for(const r of [10,22,47]){chain.push(r);walk(i+1,chain,tot+r);chain.pop();}};walk(0,[],0);return best;})();
  for(const r of combo.chain)await p.click('#add'+r);
  await p.click('#check');const good=await res();
  await p.click('#clear');await p.click('#add10');await p.click('#check');const one=await res();
  rec({lesson:'series',job:g+1,V:d.V,target:d.I,chain:combo.chain,total:combo.tot,bestErrPct:+(combo.e*100).toFixed(2),empty:empty.state,good:good.state,oneResistor:one.state});
  if(g===0){await p.click('#clear');for(const r of combo.chain)await p.click('#add'+r);await p.click('#check');await shot('series');}}}
// 3. parallel: add a second branch
{const ds=await D(2);for(let g=0;g<4;g++){const d=ds[g];await open('parallel',g);
  const need=d.I-d.V/d.R1,R2=Math.round(d.V/need);
  await setR('#r2',R2);await p.click('#check');const good=await res();
  await setR('#r2',500);await p.click('#check');const tooBig=await res();
  await setR('#r2',10);await p.click('#check');const tooSmall=await res();
  rec({lesson:'parallel',job:g+1,R1:d.R1,exactR2:+(d.V/need).toFixed(2),usedR2:R2,good:good.state,tooBig:tooBig.state,tooSmall:tooSmall.state});
  if(g===0){await setR('#r2',R2);await p.click('#check');await shot('parallel');}}}
// 4. power: choose a voltage for the watts you want
{const ds=await D(3);for(let g=0;g<4;g++){const d=ds[g];await open('power',g);
  const V=Math.round(Math.sqrt(d.P*d.R)*2)/2;
  await setR('#volts',V);await p.click('#check');const good=await res();
  await setR('#volts',1);await p.click('#check');const cold=await res();
  await setR('#volts',24);await p.click('#check');const hot=await res();
  rec({lesson:'power',job:g+1,R:d.R,targetW:d.P,exactV:+Math.sqrt(d.P*d.R).toFixed(3),usedV:V,good:good.state,tooCool:cold.state,tooHot:hot.state});
  if(g===0){await setR('#volts',V);await p.click('#check');await shot('power');}}}
// 5. battery: find the no-load voltage and the internal resistance
{const ds=await D(4);for(let g=0;g<4;g++){const d=ds[g];await open('battery',g);
  const fit=await p.evaluate(d=>{const pts=battData(d.seed,d.E,d.r,8),f=lsq(pts);return{icpt:+f.icpt.toFixed(3),slope:+(-f.slope).toFixed(3),miss:+sqMiss(pts,f.slope,f.icpt).toFixed(5)};},d);
  const snapE=v=>Math.min(12,Math.max(0.5,Math.round(v*10)/10)),snapR=v=>Math.min(6,Math.max(0,Math.round(v*20)/20));
  for(let k=0;k<3;k++)await p.click('#pull');
  await setR('#emf',d.E);await setR('#rint',d.r);await p.click('#check');const few=await res();
  for(let k=0;k<5;k++)await p.click('#pull');
  await p.click('#check');const truth=await res();                                   // the real numbers
  await setR('#emf',snapE(fit.icpt));await setR('#rint',snapR(fit.slope));
  await p.click('#check');const bestLine=await res();                                // the best line through the dots
  await setR('#emf',Math.min(12,d.E+1.5));await setR('#rint',d.r);await p.click('#check');const wrongE=await res();
  await setR('#emf',d.E);await setR('#rint',Math.min(6,d.r+1.5));await p.click('#check');const wrongR=await res();
  await p.click('#showsteps');const hint=await p.$$eval('#steps li',l=>l.length);
  rec({lesson:'battery',job:g+1,truth:[d.E,d.r],fitted:[fit.icpt,fit.slope],bestMiss:fit.miss,threeReadings:few.state,truthAccepted:truth.state,bestLineAccepted:bestLine.state,wrongStart:wrongE.state,wrongTilt:wrongR.state,hintLines:hint});
  if(g===0){await setR('#emf',d.E);await setR('#rint',d.r);await p.click('#check');await shot('battery');}}}
// 6. divider: split the supply
{const ds=await D(5);for(let g=0;g<4;g++){const d=ds[g];await open('divider',g);
  const share=d.Vout/d.Vin,R2=Math.round(d.R1*share/(1-share));
  await setR('#r2',R2);await p.click('#check');const good=await res();
  await setR('#r2',5);await p.click('#check');const low=await res();
  await setR('#r2',500);await p.click('#check');const high=await res();
  rec({lesson:'divider',job:g+1,Vin:d.Vin,R1:d.R1,target:d.Vout,exactR2:+(d.R1*share/(1-share)).toFixed(2),usedR2:R2,good:good.state,tooLow:low.state,tooHigh:high.state});
  if(g===0){await setR('#r2',R2);await p.click('#check');await shot('divider');}}}
// narration, when clips exist
const nar=await p.evaluate(async()=>{const keys=['welcome','nope','right'];LESSONS.forEach(L=>{['hero','try','rule','saw'].forEach(k=>keys.push(L.id+'-'+k));L.datasets.forEach((g,i)=>keys.push(L.id+'-goal'+i));});const bad=[];
  for(const k of keys){await new Promise(res=>{const a=new Audio(AUDIO_DIR+'/'+k+'.mp3');a.onloadedmetadata=()=>{if(!(a.duration>1))bad.push(k+' short');res();};a.onerror=()=>{bad.push(k+' missing');res();};});}return[keys.length,bad];});
rec({narr:'all clips',total:nar[0],bad:nar[1].length?nar[1].slice(0,4):[]});
if(!nar[1].length){
await open('ohm',0);const st=()=>p.evaluate(()=>({src:narr.audio?narr.audio.src.split('/').slice(-2).join('/'):null,q:narr.queue.length}));
await p.click('#say-ohm-hero');await p.waitForTimeout(700);rec({narr:'listen hero',...await st()});
await p.click('#say-ohm-hero');await p.waitForTimeout(150);rec({narr:'click again stops',...await st()});
await p.click('#readaloud');await p.waitForTimeout(600);rec({narr:'read to me on',...await st()});
await p.evaluate(()=>{narr.audio.currentTime=Math.max(0,narr.audio.duration-0.3);});await p.waitForTimeout(1400);rec({narr:'chained to the job',...await st()});
await p.click('#check');await p.waitForTimeout(600);rec({narr:'refusal speaks',...await st()});
}
// sideways scroll
for(const id of IDS){await p.goto(url+'#'+id);await p.waitForTimeout(300);if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow desktop');}
const ph=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,colorScheme:'dark'});const q=await ph.newPage();q.on('pageerror',e=>errs.push('phone: '+e.message));
for(const id of IDS){await q.goto(url+'#'+id);await q.waitForTimeout(400);if(await q.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))errs.push(id+': horizontal overflow at 390px');
  await q.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-60));await q.waitForTimeout(150);await (await q.$('.sim')).screenshot({path:`${OUT}/l6-phone-${id}.png`});}
if(missing.length)errs.push('failed requests: '+[...new Set(missing)].slice(0,6).join(','));
await b.close();for(const o of out)console.log(o);console.log(errs.length?errs.join('\n'):'no errors');})();
