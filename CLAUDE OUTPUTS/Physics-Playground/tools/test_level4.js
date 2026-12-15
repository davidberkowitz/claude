// Plays the learner: solves all 24 goals with the intended plan, runs wrong answers, checks the Listen buttons,
// Read to me, all 51 clips, and horizontal overflow at 980 and 390 px. Screenshots go to shots_dir.
// usage: node test_level4.js page_dir shots_dir   (page_dir comes from make_test_page.py)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const S=path.resolve(process.argv[3]||require('os').tmpdir());const url='file://'+path.join(path.resolve(process.argv[2]),'index.html');
const errs=[],out=[];const ctx=await b.newContext({viewport:{width:980,height:1500}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('page: '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
const missing=[];p.on('requestfailed',r=>missing.push(r.url().split('/').slice(-2).join('/')));
const setNum=v=>p.evaluate(v=>{const e=document.querySelector('#setting');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},String(v));
async function runOnce(){await p.click('#run');await p.waitForFunction(()=>!document.querySelector('#run').disabled,null,{timeout:20000});await p.waitForTimeout(80);
  return{state:await p.$eval('#result',e=>e.dataset.state),text:await p.$eval('#result',e=>e.textContent)};}
const ids=['launch','stopping','rocket','clock','ramp','balance'];
for(const id of ids){await p.goto(url+'#'+id);await p.waitForTimeout(500);
  const info=await p.evaluate(id=>{const L=LESSONS.find(x=>x.id===id);return{n:L.goals.length,d:L.setting.d,min:L.setting.min,max:L.setting.max};},id);
  for(let gi=0;gi<info.n;gi++){
    const ans=await p.evaluate(([id,gi])=>{const L=LESSONS.find(x=>x.id===id);return L.answer(L.goals[gi]);},[id,gi]);
    const inRange=ans>=info.min&&ans<=info.max;
    await setNum(+ans.toFixed(3));const r=await runOnce();
    out.push({id,goal:gi+1,answer:+ans.toFixed(3),inRange,state:r.state,text:r.text});
    if(gi===1)await (await p.$('.sim')).screenshot({path:`${S}/l4-${id}-solved.png`});
    // reveal the steps once per goal to make sure they render
    if(gi===0){await p.click('#showsteps');out.push({id,steps:await p.$$eval('#steps li',l=>l.map(x=>x.textContent))});await p.click('#showsteps');}
    await p.click('#newgoal');
  }
  // wrong answers on goal 1
  const ans1=await p.evaluate(id=>{const L=LESSONS.find(x=>x.id===id);return L.answer(L.goals[0]);},id);
  const wrong=id==='stopping'?[ans1+1,ans1-3]:[ans1*1.3,ans1*0.7];
  for(const w of wrong){await setNum(+Math.min(Math.max(w,info.min),info.max).toFixed(3));const r=await runOnce();out.push({id,wrong:+w.toFixed(2),state:r.state,text:r.text});}
  await (await p.$('.sim')).screenshot({path:`${S}/l4-${id}-wrong.png`});
  out.push({id,count:await p.$eval('#count',e=>e.textContent),strip:await p.$$eval('.chip.done',c=>c.length)});
  const sw=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);if(sw)errs.push(id+': horizontal overflow desktop');
}
// narration: every clip loads, Listen buttons play and stop, Read-to-me chains and speaks feedback
const nctx=await b.newContext({viewport:{width:980,height:1200}});const n=await nctx.newPage();n.on('pageerror',e=>errs.push('narr: '+e.message));
await n.goto(url+'#launch');await n.waitForTimeout(500);
const st=()=>n.evaluate(()=>({src:narr.audio?narr.audio.src.split('/').slice(-2).join('/'):null,paused:narr.audio?narr.audio.paused:null,q:narr.queue.length}));
await n.click('#say-launch-hero');await n.waitForTimeout(900);out.push({narr:'listen hero',...await st()});
await n.click('#say-launch-hero');await n.waitForTimeout(200);out.push({narr:'click again stops',...await st()});
await n.click('#say-launch-goal0');await n.waitForTimeout(700);out.push({narr:'listen goal 1',...await st()});
await n.click('#readaloud');await n.waitForTimeout(700);out.push({narr:'read to me on',...await st()});
await n.evaluate(()=>{narr.audio.currentTime=Math.max(0,narr.audio.duration-0.3);});await n.waitForTimeout(1500);out.push({narr:'chained to goal',...await st()});
await n.evaluate(()=>{narr.audio.currentTime=Math.max(0,narr.audio.duration-0.3);});await n.waitForTimeout(1500);out.push({narr:'chained to try',...await st()});
await n.evaluate(()=>{const e=document.querySelector('#setting');e.value='3.5';e.dispatchEvent(new Event('input',{bubbles:true}));});await n.click('#run');await n.waitForFunction(()=>!document.querySelector('#run').disabled,null,{timeout:20000});await n.waitForTimeout(500);out.push({narr:'wrong answer feedback',...await st()});
await n.evaluate(()=>{const e=document.querySelector('#setting');e.value='1.617';e.dispatchEvent(new Event('input',{bubbles:true}));});await n.click('#run');await n.waitForFunction(()=>!document.querySelector('#run').disabled,null,{timeout:20000});await n.waitForTimeout(500);out.push({narr:'right answer feedback',...await st()});
await n.click('#newgoal');await n.waitForTimeout(300);out.push({narr:'new goal button id',id:await n.$eval('#goalSayCheck',()=>1).catch(()=>null),has:!!(await n.$('#say-launch-goal1'))});
const clips=await n.evaluate(async()=>{const keys=['welcome','nope','right'];LESSONS.forEach(L=>{['hero','try','rule','saw'].forEach(k=>keys.push(L.id+'-'+k));L.goals.forEach((g,i)=>keys.push(L.id+'-goal'+i));});const bad=[];
  for(const k of keys){await new Promise(res=>{const a=new Audio(AUDIO_DIR+'/'+k+'.mp3');a.onloadedmetadata=()=>{if(!(a.duration>1))bad.push(k+' short');res();};a.onerror=()=>{bad.push(k+' missing');res();};});}return[keys.length,bad];});
out.push({narr:'all clips',total:clips[0],bad:clips[1]});
// phone width and dark mode pass
const ph=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,colorScheme:'dark'});const q=await ph.newPage();q.on('pageerror',e=>errs.push('phone: '+e.message));
for(const id of ids){await q.goto(url+'#'+id);await q.waitForTimeout(400);const sw=await q.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);if(sw)errs.push(id+': horizontal overflow at 390px');}
await q.goto(url+'#clock');await q.waitForTimeout(400);await q.evaluate(()=>{document.querySelector('#newgoal').click();});await q.waitForTimeout(200);await q.screenshot({path:`${S}/l4-phone-clock.png`});
await q.goto(url+'#balance');await q.waitForTimeout(400);await q.screenshot({path:`${S}/l4-phone-balance.png`});
if(missing.length)errs.push('failed requests: '+[...new Set(missing)].join(','));
await b.close();for(const o of out)console.log(JSON.stringify(o));console.log(errs.length?errs.join('\n'):'no errors');})();
