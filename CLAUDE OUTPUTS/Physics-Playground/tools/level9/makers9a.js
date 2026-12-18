// ---- small controls ----
function rangeRow(parent,{id,label,min,max,step,value,show,onInput}){
  const inp=el('input',{type:'range',id,min,max,step,value,'aria-label':label}),out=el('output',{class:'val',for:id},show(+value));
  inp.addEventListener('input',()=>{out.textContent=show(+inp.value);onInput(+inp.value);});
  parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,out));
  return{inp,out,set(v){inp.value=v;out.textContent=show(+inp.value);}};
}
function numRow(parent,{id,label,unit,step='any',value=''}){const inp=el('input',{type:'number',id,inputmode:'decimal',step,value,'aria-label':label});parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,el('span',{class:'unit'},unit||'')));return inp;}
function statLine(box,items){box.replaceChildren(...items.map(([k,v])=>el('span',{class:'stat'},k+' ',el('b',{},v))));}
function arrowOut(ctx,x0,y0,x1,y1,color,wd){
  const a=Math.atan2(y1-y0,x1-x0),hl=Math.min(11,Math.hypot(x1-x0,y1-y0)*0.55);
  ctx.strokeStyle=color;ctx.lineWidth=wd||3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1-Math.cos(a)*hl*0.5,y1-Math.sin(a)*hl*0.5);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x1,y1);
  ctx.lineTo(x1-Math.cos(a-0.42)*hl,y1-Math.sin(a-0.42)*hl);
  ctx.lineTo(x1-Math.cos(a+0.42)*hl,y1-Math.sin(a+0.42)*hl);ctx.closePath();ctx.fill();
}

// ---- spin drawing: everything is seen from above, with spokes so you can see the turn ----
// a spoked disc; ang is how far it has turned, so the picture shows spin rate as well as direction
function discSym(ctx,x,y,R,ang,col,{spokes=4,fill=TOK.panel}={}){
  circle(ctx,x,y,R,fill,TOK.ink,2.4);
  ctx.strokeStyle=col||TOK.line;ctx.lineWidth=2;ctx.lineCap='round';
  for(let i=0;i<spokes;i++){const a=ang+i*Math.PI*2/spokes;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*R*0.14,y+Math.sin(a)*R*0.14);ctx.lineTo(x+Math.cos(a)*(R-4),y+Math.sin(a)*(R-4));ctx.stroke();}
  circle(ctx,x,y,R*0.1+2,TOK.ink,TOK.ink,1);
}
const wMassR=m=>clamp(5+3.2*Math.cbrt(m),6,13);
// a spin arrow around a hub: the curl turns with the spin rate and its length shows how fast
function spinArrow(ctx,x,y,R,w,col){
  if(Math.abs(w)<0.05)return;const sg=Math.sign(w),span=clamp(Math.abs(w)*0.28,0.5,4.4),a0=-Math.PI/2;
  ctx.strokeStyle=col;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y,R,a0,a0+sg*span,sg<0);ctx.stroke();
  const a1=a0+sg*span,tx=x+Math.cos(a1)*R,ty=y+Math.sin(a1)*R,dx=-Math.sin(a1)*sg,dy=Math.cos(a1)*sg;
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(tx+dx*9,ty+dy*9);ctx.lineTo(tx-dy*5,ty+dx*5);ctx.lineTo(tx+dy*5,ty-dx*5);ctx.closePath();ctx.fill();
}
// the angle a spinner has turned: drawn slowly enough to read, whatever the true rate is
const turn=(ang,w,dt)=>ang+clamp(w,-14,14)*dt*(reduced?0:0.55);

// 1. inertia: the same weights, twice as far out, four times as hard to turn
function makeInertia(env){
  let d=null,r=1,t=-1,ang=0,solved=false;
  const sl=rangeRow(env.controls,{id:'r',label:'Distance of each weight from the middle',min:0.2,max:2,step:0.05,value:1,show:v=>fmt(v,2)+' m',onInput:v=>{r=v;t=-1;ang=0;render();}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Give it a push',()=>{t=0;check();},{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const TQ=4,TT=2,I=()=>barI(d.m,r),wEnd=()=>TQ*TT/I();
  function reset(){d=env.ds();r=1;sl.set(1);t=-1;ang=0;solved=false;render();}
  function render(){statLine(stats,[['each weight',d.m+' kg'],['distance',fmt(r,2)+' m'],['moment of inertia',fmt(I(),2)+' kg m²'],['spin after a 4 N m push for 2 s',fmt(wEnd(),1)+' rad/s']]);}
  function check(){
    const v=I(),err=Math.abs(v-d.target);render();
    if(err<=d.target*0.05){solved=true;env.msg(`At ${fmt(r,2)} metres the bar's moment of inertia is ${fmt(v,2)} kilogram metres squared, which is the target. The distance counted twice: ${fmt(r,2)} × ${fmt(r,2)}, then both weights.`,true);}
    else if(Math.abs(2*d.m*r-d.target)<=d.target*0.05)env.msg(`You multiplied by the distance once. It has to be squared: ${fmt(r,2)} × ${fmt(r,2)}, then times the mass, then both weights.`,false);
    else if(Math.abs(d.m*r*r-d.target)<=d.target*0.05)env.msg(`That is the moment of inertia of one weight. There are two, one each side, so double it.`,false);
    else env.msg(`${fmt(r,2)} metres gives ${fmt(v,2)} and you want ${fmt(d.target,2)}. ${v>d.target?'Slide the weights in':'Slide the weights out'}.`,false);
  }
  return{reset,
    hint:()=>[[`Distance squared = ${fmt(r,2)} × ${fmt(r,2)}`,fmt(r*r,3)],[`One weight = ${d.m} × ${fmt(r*r,3)}`,fmt(d.m*r*r,3)],['Two weights',fmt(I(),2)+' kg m²'],['Target',fmt(d.target,2)+' kg m²'],['Distance that does it',fmt(d.ans,2)+' m']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0)t+=dt*(reduced?TT:1);
      const sp=t<0?0:(t<TT?TQ*t/I():wEnd());ang=turn(ang,sp,dt);
      const cx=w*0.5,cy=h*0.58,R=Math.min(h*0.3,w*0.28),sc=R/2.1;
      label(ctx,'two '+d.m+' kg weights',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'target I '+fmt(d.target,2),12,36,{size:12,mono:true,align:'left',color:TOK.coral});
      label(ctx,'I now '+fmt(I(),2),12,54,{size:12,mono:true,align:'left',color:TOK.muted});
      ctx.strokeStyle=TOK.line;ctx.lineWidth=1;ctx.setLineDash([3,5]);ctx.beginPath();ctx.arc(cx,cy,r*sc,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle=TOK.ink;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-Math.cos(ang)*2.05*sc,cy-Math.sin(ang)*2.05*sc);ctx.lineTo(cx+Math.cos(ang)*2.05*sc,cy+Math.sin(ang)*2.05*sc);ctx.stroke();
      for(const sg of[-1,1])circle(ctx,cx+Math.cos(ang)*sg*r*sc,cy+Math.sin(ang)*sg*r*sc,wMassR(d.m),sg<0?TOK.s1:TOK.s2,TOK.ink,2.2);
      circle(ctx,cx,cy,6,TOK.panel,TOK.ink,2.2);
      spinArrow(ctx,cx,cy,Math.min(R*0.3,40),sp,TOK.coral);
      if(t>=0&&sp>0)label(ctx,fmt(sp,1)+' rad/s',cx,cy+R+14,{size:11,mono:true,color:TOK.coral});
      env.st.setCaption(t<0?'Set how far out the weights sit, then give the bar its standard push.':t<TT?'Pushing with the same torque every time.':`Spinning at ${fmt(wEnd(),1)} radians per second. Same push, same time, same weights.`);},
    graph(ctx,w,h){
      const top=barI(d.m,2)*1.05;
      const g=graph(ctx,w,h,{xl:'distance of each weight (m)',yl:'moment of inertia (kg m²)',xmin:0,xmax:2,ymin:0,ymax:top,xstep:0.5,ystep:niceStep(top,4),ml:52});
      g.clip();const pts=[];for(let i=0;i<=80;i++){const x=2*i/80;pts.push([x,barI(d.m,x)]);}
      g.hline(d.target,TOK.coral);g.line(pts,TOK.s1,{width:2.5});g.vline(r,TOK.muted);g.point(r,I(),TOK.s1,6);g.unclip();
      g.tag(0,d.target,'target',TOK.coral,6,-10);
      g.tag(2,barI(d.m,2),'a curve, not a line',TOK.s1,-6,14,'right');}};
}

// 2. skater: pull in and spin up, with the angular momentum held fixed
function makeSkater(env){
  let d=null,r2=1,t=-1,ang=0,solved=false;
  const sl=rangeRow(env.controls,{id:'r2',label:'Where the weights end up',min:0.2,max:1.6,step:0.05,value:1,show:v=>fmt(v,2)+' m',onInput:v=>{r2=v;t=-1;ang=0;render();}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Move the arms',()=>{t=0;check();},{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const MV=1.4,I=r=>skaterI(d.Ib,d.m,r),L=()=>angMom(I(d.r1),d.w1),wAt=r=>L()/I(r),wNew=()=>wAt(r2);
  const rNow=()=>t<0?d.r1:d.r1+(r2-d.r1)*Math.min(1,t/MV);
  function reset(){d=env.ds();r2=d.r1;sl.set(d.r1);t=-1;ang=0;solved=false;render();}
  function render(){statLine(stats,[['angular momentum',fmt(L(),2)+' kg m²/s'],['moment of inertia',fmt(I(d.r1),2)+' → '+fmt(I(r2),2)],['spin',fmt(d.w1,2)+' → '+fmt(wNew(),2)+' rad/s'],['energy',fmt(KEr(I(d.r1),d.w1),1)+' → '+fmt(KEr(I(r2),wNew()),1)+' J']]);}
  function check(){
    const v=wNew(),err=Math.abs(v-d.target);render();
    if(err<=d.target*0.04){solved=true;env.msg(`At ${fmt(r2,2)} metres she spins at ${fmt(v,2)} radians per second. Her angular momentum is ${fmt(L(),2)} before and ${fmt(I(r2)*v,2)} after, the same. Her energy went from ${fmt(KEr(I(d.r1),d.w1),1)} to ${fmt(KEr(I(r2),v),1)} joules, because her arms did work.`,true);}
    else env.msg(`With the weights at ${fmt(r2,2)} metres she spins at ${fmt(v,2)}, and you want ${fmt(d.target,2)}. ${v>d.target?'That is too fast. Put the weights out a little farther':'That is too slow. Pull the weights in a little more'}.`,false);
  }
  return{reset,
    hint:()=>[[`Moment of inertia now = ${d.Ib} + 2 × ${d.m} × ${fmt(d.r1,1)}²`,fmt(I(d.r1),2)],[`Angular momentum = ${fmt(I(d.r1),2)} × ${d.w1}`,fmt(L(),2)],['Target spin',fmt(d.target,2)+' rad/s'],['Moment of inertia it needs = angular momentum ÷ target',fmt(L()/d.target,2)],['Weights at',fmt(d.ans,2)+' m']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0)t+=dt*(reduced?MV:1);
      const rr=rNow(),sp=wAt(rr);ang=turn(ang,sp,dt);
      // scale to this job's own span, not to the slider's maximum, or the arms-in state
      // — the one the lesson is about — draws at a quarter of the frame and cannot be read
      const cx=w*0.5,cy=h*0.58,R=Math.min(h*0.3,w*0.28),sc=R/(Math.max(d.r1,d.ans,r2)*1.08);
      label(ctx,'angular momentum '+fmt(L(),2),12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'target spin '+fmt(d.target,2),12,36,{size:12,mono:true,align:'left',color:TOK.coral});
      label(ctx,'arms at '+fmt(rr,2)+' m',12,54,{size:12,mono:true,align:'left',color:TOK.muted});
      ctx.strokeStyle=TOK.line;ctx.lineWidth=1;ctx.setLineDash([3,5]);ctx.beginPath();ctx.arc(cx,cy,r2*sc,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle=TOK.ink;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-Math.cos(ang)*rr*sc,cy-Math.sin(ang)*rr*sc);ctx.lineTo(cx+Math.cos(ang)*rr*sc,cy+Math.sin(ang)*rr*sc);ctx.stroke();
      circle(ctx,cx,cy,clamp(10+3*Math.cbrt(d.Ib),11,19),TOK.panel,TOK.ink,2.4);
      for(const sg of[-1,1])circle(ctx,cx+Math.cos(ang)*sg*rr*sc,cy+Math.sin(ang)*sg*rr*sc,wMassR(d.m),sg<0?TOK.s1:TOK.s2,TOK.ink,2.2);
      spinArrow(ctx,cx,cy,Math.min(R*0.3,38),sp,TOK.coral);
      label(ctx,fmt(sp,2)+' rad/s',cx,cy+R+14,{size:11,mono:true,color:TOK.coral});
      env.st.setCaption(t<0?'Set where the weights end up, then let her move her arms.':t<MV?'Moving the arms. Nothing pushes her round.':`Weights at ${fmt(r2,2)} metres, spinning at ${fmt(sp,2)} radians per second.`);},
    graph(ctx,w,h){
      const top=wAt(0.2)*1.05;
      const g=graph(ctx,w,h,{xl:'distance of the weights (m)',yl:'spin rate (rad/s)',xmin:0,xmax:1.6,ymin:0,ymax:top,xstep:0.4,ystep:niceStep(top,4),ml:48});
      g.clip();const pts=[];for(let i=0;i<=80;i++){const x=0.2+1.4*i/80;pts.push([x,wAt(x)]);}
      g.hline(d.target,TOK.coral);g.line(pts,TOK.s1,{width:2.5});g.vline(r2,TOK.muted);g.point(d.r1,d.w1,TOK.s2,5);g.point(r2,wNew(),TOK.s1,6);g.unclip();
      g.tag(0.2,d.target,'target',TOK.coral,6,-10);
      g.tag(d.r1,d.w1,'start',TOK.s2,8,-10);}};
}

// 3. push: the distance counts once, because it is the lever and not the load
function makePush(env){
  let d=null,r=1,t=-1,ang=0,solved=false;
  const sl=rangeRow(env.controls,{id:'r',label:'How far from the axle you push',min:0.1,max:2,step:0.05,value:1,show:v=>fmt(v,2)+' m',onInput:v=>{r=v;t=-1;ang=0;render();}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Push',()=>{t=0;check();},{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const SHOW=2.4,wEnd=()=>pushW(d.I,d.F,r,d.t),wAtT=s=>pushW(d.I,d.F,r,Math.min(s,d.t));
  const simT=()=>t<0?0:Math.min(1,t/SHOW)*d.t;
  function reset(){d=env.ds();r=1;sl.set(1);t=-1;ang=0;solved=false;render();}
  function render(){statLine(stats,[['push',d.F+' N for '+d.t+' s'],['torque',fmt(d.F*r,2)+' N m'],['wheel',d.I+' kg m²'],['spin after',fmt(wEnd(),2)+' rad/s']]);}
  function check(){
    const v=wEnd(),err=Math.abs(v-d.target);render();
    if(err<=d.target*0.04){solved=true;env.msg(`Pushing ${fmt(r,2)} metres out gives a torque of ${fmt(d.F*r,2)} newton metres. Over ${d.t} seconds that delivers ${fmt(d.F*r*d.t,2)} of angular momentum, and divided by the wheel's ${d.I} it comes to ${fmt(v,2)} radians per second.`,true);}
    else env.msg(`Pushing ${fmt(r,2)} metres out gives ${fmt(v,2)} radians per second, and you want ${fmt(d.target,2)}. ${v>d.target?'Push nearer the axle':'Push farther from the axle'}.`,false);
  }
  return{reset,
    hint:()=>[[`Torque = ${d.F} × ${fmt(r,2)}`,fmt(d.F*r,2)+' N m'],[`Angular momentum gained = torque × ${d.t} s`,fmt(d.F*r*d.t,2)],[`Spin = that ÷ ${d.I}`,fmt(wEnd(),2)+' rad/s'],['Target',fmt(d.target,2)+' rad/s'],['Distance that does it',fmt(d.ans,2)+' m']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<SHOW)t=Math.min(SHOW,t+dt*(reduced?SHOW:1));else if(t>=SHOW)t+=dt;
      const s=simT(),sp=t<0?0:wAtT(s);ang=turn(ang,sp,dt);
      const cx=w*0.5,cy=h*0.58,R=Math.min(h*0.3,w*0.28),sc=R/2.1;
      label(ctx,d.I+' kg m² wheel',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'target '+fmt(d.target,2)+' rad/s',12,36,{size:12,mono:true,align:'left',color:TOK.coral});
      label(ctx,'push '+d.F+' N',12,54,{size:12,mono:true,align:'left',color:TOK.muted});
      discSym(ctx,cx,cy,R,ang,TOK.s1);
      const px=cx+Math.cos(ang)*r*sc,py=cy+Math.sin(ang)*r*sc;
      ctx.strokeStyle=TOK.coral;ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(px,py);ctx.stroke();ctx.setLineDash([]);
      circle(ctx,px,py,6,TOK.coral,TOK.ink,2);
      if(t<0||s<d.t){const tx=-Math.sin(ang),ty=Math.cos(ang);arrowOut(ctx,px-tx*clamp(10+d.F*3,16,40),py-ty*clamp(10+d.F*3,16,40),px,py,TOK.coral,3);}
      if(t>=0)label(ctx,fmt(sp,2)+' rad/s',cx,cy+R+14,{size:11,mono:true,color:TOK.coral});
      env.st.setCaption(t<0?'Set where you push, then push.':s<d.t?'Pushing with a steady force. The spin climbs along a straight line.':`The push is over. It left the wheel turning at ${fmt(wEnd(),2)} radians per second.`);},
    graph(ctx,w,h){
      const top=Math.max(d.target,wEnd(),0.5)*1.25;
      const g=graph(ctx,w,h,{xl:'seconds',yl:'spin rate (rad/s)',xmin:0,xmax:d.t*1.5,ymin:0,ymax:top,xstep:niceStep(d.t*1.5,4),ystep:niceStep(top,4),ml:48});
      g.clip();g.hline(d.target,TOK.coral);
      g.line([[0,0],[d.t,wEnd()],[d.t*1.5,wEnd()]],TOK.s1,{width:2.5,dash:t<0?[5,5]:undefined});
      if(t>=0)g.point(simT(),wAtT(simT()),TOK.s1,6);
      g.vline(d.t,TOK.muted);g.unclip();
      g.tag(0,d.target,'target',TOK.coral,6,-10);g.tag(d.t,0,'push ends',TOK.muted,4,-10);}};
}
