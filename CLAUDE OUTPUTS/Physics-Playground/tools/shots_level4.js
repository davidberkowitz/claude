// Screenshots four scenes mid-run and finished, on desktop and a 390 px dark phone, to look for overlapping labels.
// usage: node shots_level4.js page_dir shots_dir
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const S=path.resolve(process.argv[3]||require('os').tmpdir());const url='file://'+path.join(path.resolve(process.argv[2]),'index.html');
const plans=[['launch',0],['rocket',1],['clock',1],['ramp',1]];
for(const [vp,tag] of [[{width:980,height:1400},'d'],[{width:390,height:844},'p']]){
 const ctx=await b.newContext({viewport:vp,deviceScaleFactor:1,colorScheme:tag==='p'?'dark':'light'});const p=await ctx.newPage();
 for(const [id,gi] of plans){await p.goto(url+'#'+id);await p.waitForTimeout(400);
  for(let k=0;k<gi;k++)await p.click('#newgoal');
  const ans=await p.evaluate(([id,gi])=>{const L=LESSONS.find(x=>x.id===id);return L.answer(L.goals[gi]);},[id,gi]);
  await p.evaluate(v=>{const e=document.querySelector('#setting');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},String(+ans.toFixed(3)));
  await p.click('#run');
  const mid=await p.evaluate(()=>0);
  await p.waitForTimeout(id==='rocket'?1500:id==='clock'?2200:900);
  await p.evaluate(()=>window.scrollTo(0,document.querySelector('.sim').offsetTop-60));await p.waitForTimeout(100);
  const sim=await p.$('.panes');await sim.screenshot({path:`${S}/l4f-${id}-${tag}-mid.png`});
  await p.waitForFunction(()=>!document.querySelector('#run').disabled,null,{timeout:20000});await p.waitForTimeout(150);
  await (await p.$('.panes')).screenshot({path:`${S}/l4f-${id}-${tag}-end.png`});}
 await ctx.close();}
await b.close();console.log('ok');})();
