// Screenshots just the Level 9 scene canvas, after the interaction that matters, so layout bugs show up.
// Every scene is shot in its SOLVED state: the control is set to the first job's own answer,
// read out of the page's LESSONS data, never hard-coded. A hard-coded value drifts the moment a
// dataset changes and leaves you with evidence images of the lesson failing.
// usage: node shots9.js page_dir out_dir [width]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs'),os=require('os');
const ds0=(p,i)=>p.evaluate(i=>{const d=LESSONS[i].datasets[0];return{ans:d.ans,target:d.target,I1:d.I1};},i);
const STEPS={
  inertia:async(p,setR)=>{await setR('#r',(await ds0(p,0)).ans);await p.click('#check');await p.waitForTimeout(2200);},
  skater:async(p,setR)=>{await setR('#r2',(await ds0(p,1)).ans);await p.click('#check');await p.waitForTimeout(2000);},
  push:async(p,setR)=>{await setR('#r',(await ds0(p,2)).ans);await p.click('#check');await p.waitForTimeout(2800);},
  clay:async(p,setR)=>{await setR('#r',(await ds0(p,3)).ans);await p.click('#check');await p.waitForTimeout(2200);},
  orbit:async(p,setR)=>{await setR('#speed',(await ds0(p,4)).target.toFixed(2));await p.click('#check');await p.click('#run');await p.waitForTimeout(2200);},
  // the ledger has no stored answer: it is whatever the learner's own tachometer readings say
  ledger:async(p,setR)=>{
    const I1=(await ds0(p,5)).I1;
    for(let k=0;k<4;k++){await p.click('#run');await p.waitForTimeout(120);}
    const rows=await p.$eval('#ctrls table tbody',t=>[...t.rows].map(r=>[+r.cells[1].textContent,+r.cells[2].textContent]));
    const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
    const own=I1*(mean(rows.map(r=>r[0]))-mean(rows.map(r=>r[1])))/mean(rows.map(r=>r[1]));
    await setR('#hidden',own.toFixed(2));await p.click('#check');await p.click('#run');await p.waitForTimeout(2200);},
};

(async()=>{
  const dir=path.resolve(process.argv[2]),OUT=path.resolve(process.argv[3]||os.tmpdir()),W=+(process.argv[4]||390);
  fs.mkdirSync(OUT,{recursive:true});
  const url='file://'+path.join(dir,'index.html');
  const b=await chromium.launch();let bad=0;
  for(const scheme of ['dark','light']){
    const ctx=await b.newContext({viewport:{width:W,height:900},deviceScaleFactor:2,colorScheme:scheme});
    const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
    const setR=(sel,v)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},[sel,String(v)]);
    for(const id of Object.keys(STEPS)){
      await p.goto('about:blank');await p.goto(url+'#'+id);await p.waitForTimeout(500);
      await STEPS[id](p,setR);
      const c=await p.$('#st-'+id);
      if(!c){console.log('MISSING canvas for '+id);continue;}
      const f=`${OUT}/s${W}${scheme==='dark'?'d':'l'}-${id}.png`;
      await c.screenshot({path:f});
      // a shot of a scene the page has refused is not evidence of anything, so say so loudly
      const state=await p.$eval('#result',e=>e.dataset.state||'none').catch(()=>'none');
      bad+=state==='right'?0:1;
      console.log(scheme,id,'->',path.basename(f),state==='right'?'(solved)':'NOT SOLVED: result is "'+state+'"');
    }
    if(errs.length)console.log('ERRORS '+scheme+': '+errs.slice(0,4).join(' | '));
    await ctx.close();
  }
  await b.close();
  console.log(bad?bad+' SHOT(S) NOT IN A SOLVED STATE':'all shots solved');
  if(bad)process.exitCode=1;
})();
