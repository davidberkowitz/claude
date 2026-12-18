// Screenshots just the Level 8 scene canvas, after the interaction that matters, so layout bugs show up.
// usage: node shots8.js page_dir out_dir [width]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs'),os=require('os');
const STEPS={
  stick:async(p,setR)=>{await setR('#settle',2);await p.click('#check');await p.click('#run');await p.waitForTimeout(2000);},
  bounce:async(p,setR)=>{await setR('#m2',1);await p.click('#check');await p.waitForTimeout(2200);},
  recoil:async(p,setR)=>{await setR('#ma',2);await p.click('#check');await p.waitForTimeout(1800);},
  crumple:async(p,setR)=>{await setR('#tc',0.2);await p.click('#check');await p.waitForTimeout(1900);},
  sail:async(p,setR)=>{await p.click('#mode-bounce');await setR('#n',4);await p.click('#check');await p.waitForTimeout(1500);},
  ledger:async(p,setR)=>{for(let k=0;k<4;k++){await p.click('#run');await p.waitForTimeout(100);}await setR('#hidden',2.8);await p.click('#check');await p.click('#run');await p.waitForTimeout(2200);},
};
(async()=>{
  const dir=path.resolve(process.argv[2]),OUT=path.resolve(process.argv[3]||os.tmpdir()),W=+(process.argv[4]||390);
  fs.mkdirSync(OUT,{recursive:true});
  const url='file://'+path.join(dir,'index.html');
  const b=await chromium.launch();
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
      console.log(scheme,id,'->',path.basename(f));
    }
    if(errs.length)console.log('ERRORS '+scheme+': '+errs.slice(0,4).join(' | '));
    await ctx.close();
  }
  await b.close();
})();
