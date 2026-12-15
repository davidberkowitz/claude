// Reads every narrated text out of the running Level 4 page, so the voice cannot drift from the words on screen.
// Works for Level 4 (goals) and Level 5 (data sets).
// usage: node extract_texts.js page_dir texts.json   (page_dir comes from make_test_page.py)
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pageDir=path.resolve(process.argv[2]),outFile=path.resolve(process.argv[3]);const p=await b.newPage();
await p.goto('file://'+path.join(pageDir,'index.html'));await p.waitForTimeout(500);
const out=await p.evaluate(()=>({welcome:WELCOME_TITLE+'. '+WELCOME,nope:SAY_NOPE,right:SAY_RIGHT,
 lessons:LESSONS.map(L=>({id:L.id,hero:L.title+'. '+L.big,try:'Try this. '+L.tryList.join(' '),saw:'What you saw. '+L.saw,rule:(L.goals?'The rules you will use. ':'Ideas to use. ')+L.say,goals:(L.goals||L.datasets).map(g=>g.text)}))}));
await b.close();fs.writeFileSync(outFile,JSON.stringify(out,null,1));console.log(out.lessons.length,'lessons');})();
