// ---- small controls ----
function rangeRow(parent,{id,label,min,max,step,value,show,onInput}){
  const inp=el('input',{type:'range',id,min,max,step,value,'aria-label':label}),out=el('output',{class:'val',for:id},show(+value));
  inp.addEventListener('input',()=>{out.textContent=show(+inp.value);onInput(+inp.value);});
  parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,out));
  return{inp,out,set(v){inp.value=v;out.textContent=show(+inp.value);}};
}
function numRow(parent,{id,label,unit,step='any',value=''}){const inp=el('input',{type:'number',id,inputmode:'decimal',step,value,'aria-label':label});parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,el('span',{class:'unit'},unit||'')));return inp;}
function statLine(box,items){box.replaceChildren(...items.map(([k,v])=>el('span',{class:'stat'},k+' ',el('b',{},v))));}
function arrow(ctx,x0,y0,x1,y1,color,wd=3){const a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<3)return;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=wd;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1-Math.cos(a)*8,y1-Math.sin(a)*8);ctx.stroke();ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-Math.cos(a-.5)*12,y1-Math.sin(a-.5)*12);ctx.lineTo(x1-Math.cos(a+.5)*12,y1-Math.sin(a+.5)*12);ctx.closePath();ctx.fill();}

// 1. repeat: hand-timed falls from a hidden height
function makeRepeat(env){
  const MAXN=24;let rd=[],n=0,queue=0,qT=0,drop=null,t0=1,revealed=false;
  const rowA=el('div',{class:'btnrow'});env.controls.append(rowA);
  const b1=button(rowA,'Time it',()=>add(1),{primary:true,id:'time1'}),b5=button(rowA,'Time it 5 times',()=>add(5),{id:'time5'});button(rowA,'Start over',()=>reset(),{id:'restart'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const est=numRow(env.controls,{id:'estimate',label:'Your best estimate of the true fall time',unit:'s'});
  button(env.controls,'Check my estimate',check,{primary:true,id:'check'});
  function add(k){queue=Math.min(queue+k,MAXN-n);if(queue>0&&qT<=0)qT=0.05;sync();}
  function sync(){const full=n+queue>=MAXN;b1.disabled=full;b5.disabled=full;}
  function avg(){return mean(rd.slice(0,n));}
  function update(){if(!n){stats.textContent='No readings yet. Tap Time it.';return;}const sdv=n>1?spread(rd.slice(0,n)):null;
    statLine(stats,[['readings',n],['average',fmt(avg(),3)+' s'],['wobble of one reading',sdv==null?'-':'± '+fmt(sdv,3)+' s'],['uncertainty of the average',sdv==null?'-':'± '+fmt(sdv/Math.sqrt(n),3)+' s']]);}
  function reset(){const d=env.ds();t0=Math.sqrt(2*d.h/GRAV);rd=readings(d.seed,t0,0.06,MAXN).map(x=>+x.toFixed(2));n=0;queue=0;qT=0;drop=null;revealed=false;est.value='';update();sync();}
  function check(){const v=parseFloat(est.value);if(!isFinite(v)){env.msg('Type your best estimate first.',null);return;}
    if(n<5){env.msg(`You have only ${n} reading${n===1?'':'s'}. One reading can fool you, so take at least 5 first.`,false);return;}
    const err=Math.abs(v-t0);if(err<=0.03){revealed=true;env.msg(`The true fall time was ${fmt(t0,3)} s. Your estimate is ${fmt(err,3)} s away, inside the 0.03 s allowed. Your ${n} readings averaged ${fmt(avg(),3)} s.`,true);}
    else env.msg('Your estimate is more than 0.03 s from the true time. Take more readings and use their average.',false);}
  return{reset,
    scene(ctx,w,h,dt){
      if(queue>0){qT-=dt;if(qT<=0){n++;queue--;qT=0.18;drop={t:0};update();sync();}}
      if(drop){drop.t+=dt;if(drop.t>0.35)drop=null;}
      ctx.fillStyle=TOK.sky;ctx.fillRect(0,0,w,h*0.9);ctx.fillStyle='#8fbf6b';ctx.fillRect(0,h*0.9,w,h*0.1);
      const tx=w*0.12,ty=h*0.1,tw=46,th=h*0.8;ctx.fillStyle='#b8864f';ctx.fillRect(tx,ty,tw,th);ctx.strokeStyle='#8a6439';ctx.lineWidth=2;for(let k=1;k<8;k++){ctx.beginPath();ctx.moveTo(tx,ty+th*k/8);ctx.lineTo(tx+tw,ty+th*k/8);ctx.stroke();}
      label(ctx,'?',tx+tw/2,ty+th/2,{size:30,color:'#ffffff'});label(ctx,'hidden height',tx+tw/2,ty-8,{size:11});
      const bx=tx+tw+14;circle(ctx,bx,drop?ty+Math.min(1,drop.t/0.35)*(th-12)+6:ty+6,8,TOK.coral,'#172529');
      const sx=w*0.66,sy=h*0.36,last=n?rd[n-1]:null;circle(ctx,sx,sy,Math.min(56,w*0.15),TOK.panel,TOK.ink,3);label(ctx,last==null?'0.00':fmt(last,2),sx,sy-4,{size:24,mono:true});label(ctx,'seconds',sx,sy+20,{size:11,color:TOK.muted});
      label(ctx,'hand stopwatch',sx,sy-Math.min(56,w*0.15)-12,{size:12});
      const list=rd.slice(Math.max(0,n-5),n);label(ctx,'latest readings',sx,h*0.6,{size:12,color:TOK.muted});list.forEach((v,k)=>label(ctx,fmt(v,2)+' s',sx,h*0.6+16+k*15,{size:12,mono:true}));
      env.st.setCaption(n?`${n} reading${n===1?'':'s'} so far. One reading can be off by a tenth of a second.`:'Tap Time it. Each reading is a different hand-timed fall.');},
    graph(ctx,w,h){const ymin=Math.floor((t0-0.2)*20)/20,ymax=ymin+0.4;const g=graph(ctx,w,h,{xl:'reading number',yl:'time (s)',xmin:0,xmax:24,ymin,ymax,xstep:4,ystep:0.1});
      g.clip();if(n>=2){const sdv=spread(rd.slice(0,n)),av=[];for(let k=1;k<=n;k++)av.push([k,mean(rd.slice(0,k))]);
        ctx.fillStyle=TOK.s1Soft;ctx.beginPath();av.forEach(([x,y],k)=>ctx[k?'lineTo':'moveTo'](g.px(x),g.py(y+sdv/Math.sqrt(x))));for(let k=n-1;k>=0;k--)ctx.lineTo(g.px(av[k][0]),g.py(av[k][1]-sdv/Math.sqrt(av[k][0])));ctx.closePath();ctx.fill();g.line(av,TOK.s2,{width:2.5});}
      for(let k=0;k<n;k++)g.point(k+1,rd[k],TOK.s1,5);if(revealed)g.hline(t0,TOK.good);g.unclip();if(revealed)label(ctx,'true time',g.px(24)-6,g.py(t0)-10,{size:11,color:TOK.good,align:'right'});},
    hint(){if(!n)return[['Take some readings first','']];const sdv=n>1?spread(rd.slice(0,n)):0;return[['Average = sum of readings ÷ count',fmt(avg(),3)+' s'],['Wobble of one reading (the spread)','± '+fmt(sdv,3)+' s'],[`Uncertainty of the average = spread ÷ √${n}`,'± '+fmt(sdv/Math.sqrt(n),3)+' s'],['To halve the uncertainty you need four times as many readings','']];}};
}

// 2. bestfit: nine scattered spring readings and two sliders
function makeBestfit(env){
  let pts=[],f=null,best=0,m100=1,b0=0,reveal=false,base=1;
  const sl=rangeRow(env.controls,{id:'slope',label:'Slope',min:0,max:4,step:0.05,value:1,show:v=>fmt(v,2)+' cm per 100 g',onInput:v=>{m100=v;}});
  const st0=rangeRow(env.controls,{id:'start',label:'Start value',min:-3,max:3,step:0.05,value:0,show:v=>fmt(v,2)+' cm',onInput:v=>{b0=v;}});
  button(env.controls,'Check my line',check,{primary:true,id:'check'});
  const miss=()=>sqMiss(pts,m100/100,b0);
  function reset(){const d=env.ds();pts=springData(d.seed,d.k,d.a,d.sd,9);f=lsq(pts);best=sqMiss(pts,f.slope,f.icpt);m100=1;b0=0;sl.set(1);st0.set(0);reveal=false;base=miss();}
  function check(){const mm=miss(),ratio=mm/best;if(ratio<=1.15)env.msg(`Total miss ${fmt(mm,2)}, and the smallest possible is ${fmt(best,2)}. You are within ${fmt((ratio-1)*100,0)} percent of it.`,true);
    else env.msg(`Your total miss is ${fmt(ratio,1)} times the smallest possible (${fmt(best,2)}). Move the line until the gaps above and below balance out.`,false);}
  return{reset,
    scene(ctx,w,h){ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);const mid=h*0.42,bw=(w-48)/9,sc=(h*0.3)/6;
      label(ctx,'gap of each dot from your line',12,16,{align:'left',size:12,color:TOK.muted});ctx.strokeStyle=TOK.muted;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(20,mid);ctx.lineTo(w-20,mid);ctx.stroke();
      pts.forEach((p,k)=>{const gap=p[1]-((m100/100)*p[0]+b0),hh=Math.max(-h*0.32,Math.min(h*0.32,gap*sc));ctx.fillStyle=gap>=0?TOK.s1:TOK.s2;ctx.fillRect(24+k*bw+bw*0.15,hh>=0?mid-hh:mid,bw*0.7,Math.abs(hh));});
      label(ctx,'dot above the line',20,h*0.1+8,{align:'left',size:11,color:TOK.s1});label(ctx,'dot below the line',20,h*0.8-4,{align:'left',size:11,color:TOK.s2});
      const mm=miss(),by=h*0.9,full=w-40,frac=Math.min(1,Math.sqrt(mm/base));ctx.fillStyle=TOK.panel;ctx.fillRect(20,by-10,full,12);ctx.fillStyle=TOK.coral;ctx.fillRect(20,by-10,full*frac,12);
      if(reveal){const bf=Math.sqrt(best/base);ctx.fillStyle=TOK.good;ctx.fillRect(20+full*bf-1,by-14,3,20);label(ctx,'smallest possible',Math.max(70,20+full*bf),by+16,{size:11,color:TOK.good});}
      label(ctx,'total miss '+fmt(mm,2),w-20,h*0.72,{align:'right',size:14,mono:true});
      env.st.setCaption('Tilt and slide the line until the bars above and below the middle balance.');},
    graph(ctx,w,h){const g=graph(ctx,w,h,{xl:'weight (g)',yl:'stretch (cm)',xmin:0,xmax:1000,ymin:-4,ymax:28,xstep:200,ystep:4});g.clip();
      ctx.strokeStyle=TOK.coral;ctx.lineWidth=1.5;ctx.setLineDash([3,3]);pts.forEach(p=>{ctx.beginPath();ctx.moveTo(g.px(p[0]),g.py(p[1]));ctx.lineTo(g.px(p[0]),g.py((m100/100)*p[0]+b0));ctx.stroke();});ctx.setLineDash([]);
      if(reveal)g.line([[0,f.icpt],[1000,f.icpt+f.slope*1000]],TOK.good,{dash:[6,5],width:2});g.line([[0,b0],[1000,b0+(m100/100)*1000]],TOK.s2,{width:3});pts.forEach(p=>g.point(p[0],p[1],TOK.s1,5));g.unclip();
      if(reveal)label(ctx,'best line',g.px(1000)-6,g.py(f.icpt+f.slope*1000)+14,{size:11,color:TOK.good,align:'right'});},
    hint(){reveal=true;return[['The best line passes through (average weight, average stretch)',`(${fmt(f.mx,0)} g, ${fmt(f.my,1)} cm)`],['Tilt it around that point until the gaps above and below balance',''],['The best line has',`slope ${fmt(f.slope*100,2)} cm per 100 g and start ${fmt(f.icpt,2)} cm`]];}};
}

// 3. outlier: a lab book decides which dot, if any, to remove
function makeOutlier(env){
  let pts=[],off=[],d=null;const btns=[];
  const row=el('div',{class:'chips',id:'runs'});env.controls.append(row);
  for(let k=0;k<8;k++){const b=el('button',{type:'button',class:'btn tog',id:'run'+(k+1),'aria-pressed':'false'},'Run '+(k+1));b.addEventListener('click',()=>{off[k]=!off[k];b.setAttribute('aria-pressed',String(off[k]));b.textContent='Run '+(k+1)+(off[k]?' removed':'');});row.append(b);btns.push(b);}
  button(env.controls,'Done',check,{primary:true,id:'check'});
  const kept=()=>pts.filter((_,k)=>!off[k]);
  const fitNow=()=>kept().length>=2?lsq(kept()):null;
  function reset(){d=env.ds();pts=trainData(d.seed,d.v,d.sd,d.bad,d.shift);off=pts.map(()=>false);btns.forEach((b,k)=>{b.setAttribute('aria-pressed','false');b.textContent='Run '+(k+1);});}
  function check(){const removed=off.map((o,k)=>o?k:-1).filter(k=>k>=0),all=lsq(pts),good=lsq(pts.filter((_,k)=>k!==d.bad));
    const wrongRemoved=removed.filter(k=>k!==d.bad),missedBad=d.bad>=0&&!removed.includes(d.bad);
    if(!wrongRemoved.length&&!missedBad){env.msg(d.bad>=0?`Run ${d.bad+1} was spoiled ("${d.notes[d.bad]}"). With it the line says ${fmt(all.slope,2)} m/s. Without it, ${fmt(good.slope,2)} m/s, which is the speed.`:`Nothing in the lab book names a problem, so every dot stays. The speed is ${fmt(all.slope,2)} m/s.`,true);return;}
    if(wrongRemoved.length){const k=wrongRemoved[0];env.msg(`Run ${k+1} ${d.notes[k]?`says "${d.notes[k]}"`:'has no note'}, which is not a problem with the measurement. Removing honest data just to tidy the line is not allowed.`,false);return;}
    env.msg(`Run ${d.bad+1} has a problem in the lab book: "${d.notes[d.bad]}". It tilts the line to ${fmt(all.slope,2)} m/s. Remove it.`,false);}
  return{reset,
    scene(ctx,w,h){ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);label(ctx,'LAB BOOK',12,14,{align:'left',size:12,color:TOK.muted});
      const rh=Math.min(24,(h-30)/8);pts.forEach((p,k)=>{const y=34+k*rh;if(off[k]){ctx.fillStyle=TOK.s2Soft||'rgba(0,0,0,.08)';ctx.fillRect(6,y-rh/2,w-12,rh-2);}
        label(ctx,'Run '+(k+1),12,y,{align:'left',size:12,mono:true,color:off[k]?TOK.muted:TOK.ink});label(ctx,fmt(p[1],1)+' m',68,y,{align:'left',size:12,mono:true,color:off[k]?TOK.muted:TOK.ink});
        label(ctx,d.notes[k]||'no note',120,y,{align:'left',size:12,weight:d.notes[k]?700:500,color:d.notes[k]?TOK.ink:TOK.muted});
        if(off[k]){ctx.strokeStyle=TOK.coral;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(10,y);ctx.lineTo(w-10,y);ctx.stroke();}});
      const ft=fitNow();env.st.setCaption(ft?`The fitted line says the train goes ${fmt(ft.slope,2)} m/s.`:'Keep at least two dots to fit a line.');},
    graph(ctx,w,h){const ymax=Math.ceil((Math.max(...pts.map(p=>p[1]))+1)/2)*2;const g=graph(ctx,w,h,{xl:'time (s)',yl:'distance (m)',xmin:0,xmax:9,ymin:0,ymax,xstep:1,ystep:ymax>10?4:2});g.clip();
      const ft=fitNow();if(ft)g.line([[0,ft.icpt],[9,ft.icpt+ft.slope*9]],TOK.s2,{width:3});pts.forEach((p,k)=>g.point(p[0],p[1],off[k]?TOK.muted:TOK.s1,6,!off[k]));g.unclip();
      if(ft)label(ctx,'speed '+fmt(ft.slope,2)+' m/s',g.px(9)-6,g.mt+12,{size:12,color:TOK.s2,align:'right'});},
    hint(){return[['Read each note. Does it name a problem with the measurement itself?',''],['Weather, music and lunch do not change a stopwatch reading',''],['A nudged cart, a slipped ruler or a dropped weight can','']];}};
}
