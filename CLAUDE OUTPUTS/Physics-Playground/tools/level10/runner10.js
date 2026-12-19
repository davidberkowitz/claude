// ---- runner ----
let progress={};try{progress=JSON.parse(localStorage.getItem('pp10-progress')||'{}')||{};}catch(e){progress={};}
function saveProgress(){try{localStorage.setItem('pp10-progress',JSON.stringify(progress));}catch(e){}}
let current=null,active=null;
function renderStrip(){
  const host=$('#lessons');host.innerHTML='';
  LESSONS.forEach((L,i)=>{const c=el('button',{type:'button',class:'chip'+(progress[L.id]?' done':''),role:'tab','aria-current':String(current===L.id),id:'tab-'+L.id},el('b',{},progress[L.id]?'✓':String(i+1)),L.title);c.addEventListener('click',()=>{location.hash=L.id;});host.append(c);});
  const n=Object.keys(progress).filter(k=>LESSONS.some(L=>L.id===k)).length;$('#count').textContent=`${n} of ${LESSONS.length} done`;
  const cur=$('#tab-'+current);if(cur)cur.scrollIntoView({inline:'center',block:'nearest',behavior:reduced?'auto':'smooth'});
}
function show(id){
  const L=LESSONS.find(x=>x.id===id)||LESSONS[0];
  if(active){active.stop();active=null;}
  stopNarration();
  current=L.id;renderStrip();const i=LESSONS.indexOf(L),nSets=L.datasets.length;
  const ST={gi:0};const dataset=()=>L.datasets[ST.gi];
  const host=$('#lesson');host.innerHTML='';
  const stage=el('canvas',{class:'stage',id:'st-'+L.id,'aria-label':L.title+' scene',role:'img'});
  const gcan=el('canvas',{class:'graph',id:'gr-'+L.id,'aria-label':L.title+' graph',role:'img'});
  const caption=el('div',{class:'caption',id:'cap-'+L.id});
  const SAY={hero:L.title+'. '+L.big,try:'Try this. '+L.tryList.join(' '),saw:'What you saw. '+L.saw,rule:'Ideas to use. '+L.say};
  const goalLab=el('span',{class:'lab',id:'goalcount'}),goalSay=el('span'),goalTxt=el('p',{class:'goaltext',id:'goaltext'});
  const newBtn=el('button',{type:'button',class:'btn',id:'newgoal'},'New job');
  const ruleBtn=listenBtn(L.id+'-rule',SAY.rule);
  const rules=el('div',{class:'rules'},...L.uses.map(u=>el('div',{class:'rule'},el('span',{class:'from'},u.from),el('code',{},u.f))));
  const hintBtn=el('button',{type:'button',class:'btn',id:'showsteps'},'Show a hint'),stepsOl=el('ol',{class:'steps',id:'steps'});stepsOl.hidden=true;
  const controls=el('div',{class:'ctrls',id:'ctrls'}),result=el('p',{class:'result',id:'result'});
  const st={setCaption:t=>{if(caption.textContent!==t)caption.textContent=t;}};
  const env={ds:dataset,controls,st,
    msg(text,ok){result.textContent=text;result.dataset.state=ok===true?'right':ok===false?'wrong':'';
      if(ok===true){progress[L.id]=1;saveProgress();renderStrip();if(narr.auto)narrate('right',SAY_RIGHT);}else if(ok===false&&narr.auto)narrate('nope',SAY_NOPE);}};
  const hooks=L.make(env);
  function renderGoal(){goalLab.textContent=`Step 1 · Your job (${ST.gi+1} of ${nSets})`;goalTxt.textContent=dataset().text;goalSay.replaceChildren(listenBtn(L.id+'-goal'+ST.gi,dataset().text));
    stepsOl.hidden=true;stepsOl.replaceChildren();hintBtn.textContent='Show a hint';result.textContent='';result.dataset.state='';hooks.reset();}
  newBtn.addEventListener('click',()=>{stopNarration();ST.gi=(ST.gi+1)%nSets;renderGoal();});
  hintBtn.addEventListener('click',()=>{if(!stepsOl.hidden){stepsOl.hidden=true;hintBtn.textContent='Show a hint';return;}
    stepsOl.replaceChildren(...hooks.hint().map(([t,v])=>el('li',{},v?t+' = ':t,v?el('b',{class:'v'},v):null)));stepsOl.hidden=false;hintBtn.textContent='Hide the hint';});
  const bench=el('div',{class:'bench'},
    el('div',{class:'step'},el('div',{class:'cardhead'},goalLab,goalSay),goalTxt,el('div',{class:'btnrow'},newBtn)),
    el('div',{class:'step'},el('div',{class:'cardhead'},el('span',{class:'lab'},'Step 2 · Ideas to use'),ruleBtn),rules,el('div',{class:'btnrow'},hintBtn),stepsOl),
    el('div',{class:'step'},el('span',{class:'lab'},'Step 3 · Your turn'),controls,result));
  const heroBtn=listenBtn(L.id+'-hero',SAY.hero),tryBtn=listenBtn(L.id+'-try',SAY.try);
  const autoBtn=el('button',{type:'button',class:'listen',id:'readaloud','aria-pressed':String(narr.auto),title:'Reads each lesson and its job to you when you open it, and speaks the result'},'Read to me: '+(narr.auto?'on':'off'));
  const autoRead=()=>narrateSeq([[L.id+'-hero',SAY.hero,heroBtn],[L.id+'-goal'+ST.gi,dataset().text,null],[L.id+'-try',SAY.try,tryBtn]]);
  autoBtn.addEventListener('click',()=>{narr.auto=!narr.auto;try{localStorage.setItem('pp-readaloud',narr.auto?'1':'0');}catch(e){}autoBtn.setAttribute('aria-pressed',String(narr.auto));autoBtn.textContent='Read to me: '+(narr.auto?'on':'off');if(narr.auto)autoRead();else stopNarration();});
  host.append(...[
    i===0?el('div',{class:'card intro'},el('img',{src:'img10/hero.jpg',alt:'A child and a robot looking down at a glowing air-hockey table, two pucks gliding toward each other from different sides, bright arrows trailing each puck and a third arrow showing where the pair will head'}),el('div',{},el('h1',{},WELCOME_TITLE),el('p',{class:'big'},WELCOME),listenBtn('welcome',WELCOME_TITLE+'. '+WELCOME))):null,
    el('div',{class:'hero'},el('img',{src:L.img,alt:L.alt,loading:'eager'}),el('div',{class:'txt'},el('div',{class:'eyebrow'},`Lesson ${i+1} of ${LESSONS.length}`),el('h2',{},L.title),el('p',{class:'big'},L.big),el('div',{class:'sayrow'},heroBtn,autoBtn))),
    el('div',{class:'sim'},el('div',{class:'panes'},stage,el('div',{class:'gwrap'},el('div',{class:'gtitle'},'Adding the arrows'),gcan)),caption,bench),
    el('div',{class:'two'},el('div',{class:'card'},cardHead('Try this',tryBtn),el('ul',{},...L.tryList.map(t=>el('li',{},t)))),el('div',{class:'card'},cardHead('What you saw',listenBtn(L.id+'-saw',SAY.saw)),el('p',{class:'saw'},L.saw))),
    el('div',{class:'nav'},i>0?el('button',{type:'button',class:'btn',id:'prev',onclick:()=>{location.hash=LESSONS[i-1].id;}},'← '+LESSONS[i-1].title):el('span'),i<LESSONS.length-1?el('button',{type:'button',class:'btn primary',id:'next',onclick:()=>{location.hash=LESSONS[i+1].id;}},'Next: '+LESSONS[i+1].title+' →'):el('span'))
  ].filter(Boolean));
  renderGoal();
  if(progress[L.id]){result.dataset.state='right';result.textContent='You have passed this one. Try another job to practise.';}
  active=runSim((ctx,w,h,dt)=>hooks.scene(ctx,w,h,dt),(ctx,w,h)=>hooks.graph(ctx,w,h),stage,gcan);
  window.scrollTo({top:0,behavior:'auto'});
  if(narr.auto)autoRead();
}
function runSim(drawScene,drawGraph,stage,gcan){
  const sctx=stage.getContext('2d'),gctx=gcan.getContext('2d');let sw=0,sh=0,gw=0,gh=0,last=0,stopped=false,raf=0;
  function fit(c,ctx,ratio,minH,maxH){const r=c.getBoundingClientRect();const cw=r.width;const ch=clamp(cw*ratio,minH,maxH);const dpr=Math.min(2,devicePixelRatio||1);c.style.height=ch+'px';c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);return[cw,ch];}
  function fitAll(){[sw,sh]=fit(stage,sctx,0.6,230,400);[gw,gh]=fit(gcan,gctx,0.62,210,340);}
  fitAll();const ro=new ResizeObserver(()=>fitAll());ro.observe(stage);ro.observe(gcan);
  function frame(t){if(stopped)return;const dt=last?Math.min(0.033,(t-last)/1000):0.016;last=t;sctx.clearRect(0,0,sw,sh);drawScene(sctx,sw,sh,dt);gctx.clearRect(0,0,gw,gh);drawGraph(gctx,gw,gh);raf=requestAnimationFrame(frame);}
  raf=requestAnimationFrame(frame);
  return{stop(){stopped=true;cancelAnimationFrame(raf);ro.disconnect();}};
}

// ---- boot ----
function route(){const id=location.hash.replace('#','');show(LESSONS.some(L=>L.id===id)?id:LESSONS[0].id);}
window.addEventListener('hashchange',route);
route();
