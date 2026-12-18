// Screenshots of just the circuit canvas for each lesson, with no sticky header in the way.
// usage: node shots6.js page_dir out_dir [width]
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const url='file://'+path.join(path.resolve(process.argv[2]),'index.html');
const OUT=path.resolve(process.argv[3]),W=+(process.argv[4]||390);
const ctx=await b.newContext({viewport:{width:W,height:900},deviceScaleFactor:2,colorScheme:W<500?'dark':'light'});const p=await ctx.newPage();
const IDS=['ohm','series','parallel','power','battery','divider'];
for(const id of IDS){await p.goto('about:blank');await p.goto(url+'#'+id);await p.waitForTimeout(500);
  if(id==='series'){for(const r of [47,47,22])await p.click('#add'+r);}
  if(id==='battery'){for(let k=0;k<6;k++)await p.click('#pull');}
  if(['series','parallel','power','divider'].includes(id))await p.click('#check');
  await p.waitForTimeout(600);
  await (await p.$('#st-'+id)).screenshot({path:`${OUT}/c${W}-${id}.png`});}
await b.close();console.log('done',W);})();
