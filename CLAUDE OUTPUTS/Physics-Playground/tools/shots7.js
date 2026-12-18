// Screenshots of just the scene canvas for each lesson, with no sticky header in the way.
// usage: node shots7.js page_dir out_dir [width]
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const url='file://'+path.join(path.resolve(process.argv[2]),'index.html');
const OUT=path.resolve(process.argv[3]),W=+(process.argv[4]||390);
const ctx=await b.newContext({viewport:{width:W,height:900},deviceScaleFactor:2,colorScheme:W<500?'dark':'light'});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
const set=(s,v)=>p.$eval(s,(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},String(v));
const IDS=['mix','capacity','heater','melt','cool','insulate'];
for(const id of IDS){await p.goto('about:blank');await p.goto(url+'#'+id);await p.waitForTimeout(500);
  if(id==='mix'){await set('#settle',44);await p.click('#pour');await p.waitForTimeout(900);}
  if(id==='capacity'){for(let k=0;k<4;k++)await p.click('#measure');}
  if(id==='heater'){await set('#volts',14);await p.click('#check');await p.waitForTimeout(2800);}
  if(id==='melt'){await set('#seconds',188);await p.click('#check');await p.waitForTimeout(4200);}
  if(id==='cool'){await p.click('#wait5');await p.click('#wait5');}
  if(id==='insulate'){await set('#thick',200);await p.click('#check');}
  await p.waitForTimeout(700);
  await (await p.$('#st-'+id)).screenshot({path:`${OUT}/s${W}-${id}.png`});}
await b.close();console.log('done',W);})();
