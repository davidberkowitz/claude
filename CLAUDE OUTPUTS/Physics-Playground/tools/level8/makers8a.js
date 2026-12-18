// ---- small controls ----
function rangeRow(parent,{id,label,min,max,step,value,show,onInput}){
  const inp=el('input',{type:'range',id,min,max,step,value,'aria-label':label}),out=el('output',{class:'val',for:id},show(+value));
  inp.addEventListener('input',()=>{out.textContent=show(+inp.value);onInput(+inp.value);});
  parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,out));
  return{inp,out,set(v){inp.value=v;out.textContent=show(+inp.value);}};
}
function numRow(parent,{id,label,unit,step='any',value=''}){const inp=el('input',{type:'number',id,inputmode:'decimal',step,value,'aria-label':label});parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,el('span',{class:'unit'},unit||'')));return inp;}
function statLine(box,items){box.replaceChildren(...items.map(([k,v])=>el('span',{class:'stat'},k+' ',el('b',{},v))));}

// ---- collision drawing: a rail, carts whose size follows their mass, springs, gates and barriers ----
function arrowOut(ctx,x0,y0,x1,y1,color,wd){
  const a=Math.atan2(y1-y0,x1-x0),hl=Math.min(11,Math.hypot(x1-x0,y1-y0)*0.55);
  ctx.strokeStyle=color;ctx.lineWidth=wd||3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1-Math.cos(a)*hl*0.5,y1-Math.sin(a)*hl*0.5);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x1,y1);
  ctx.lineTo(x1-Math.cos(a-0.42)*hl,y1-Math.sin(a-0.42)*hl);
  ctx.lineTo(x1-Math.cos(a+0.42)*hl,y1-Math.sin(a+0.42)*hl);ctx.closePath();ctx.fill();
}
const cartW=m=>clamp(26*Math.cbrt(m),18,54);
// map the whole span of the run onto the canvas, so no cart or arrow ever walks off the edge
function camera(w,lo,hi,{pad=58,maxScale=30}={}){const span=Math.max(0.6,hi-lo),sc=Math.min(maxScale,(w-2*pad)/span);
  const left=pad+((w-2*pad)-span*sc)/2;return{sc,x:p=>left+(p-lo)*sc};}
// one label when the carts are too close to carry two
function speeds(ctx,xA,vA,xB,vB,y){
  if(Math.abs(xB-xA)<74){label(ctx,fmt(vA,2)+' m/s together',(xA+xB)/2,y,{size:11,mono:true,color:TOK.s2});return;}
  label(ctx,fmt(vA,2),xA,y,{size:11,mono:true,color:TOK.s1});label(ctx,fmt(vB,2),xB,y,{size:11,mono:true,color:TOK.s2});}
function trackSym(ctx,x0,x1,y,{ticks=true}={}){
  ctx.strokeStyle=TOK.muted;ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();
  if(ticks){ctx.strokeStyle=TOK.line;ctx.lineWidth=1;
    for(let x=x0;x<=x1+0.1;x+=(x1-x0)/10){ctx.beginPath();ctx.moveTo(x,y+1);ctx.lineTo(x,y+7);ctx.stroke();}}
}
function cartSym(ctx,x,y,m,col,{cap=null,bumper=null,sail=0,joined=false}={}){
  const w=cartW(m),hh=w*0.62,r=5.2,top=y-r*2-hh;
  if(sail>0){const sw=Math.max(22,w*0.80);ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.roundRect(x-sw/2,top-sail,sw,sail+5,4);ctx.fill();ctx.stroke();
    ctx.strokeStyle=TOK.line;ctx.lineWidth=1.2;
    for(let i=1;i<4;i++){const yy=top-sail+(sail+5)*i/4;ctx.beginPath();ctx.moveTo(x-sw/2+3,yy);ctx.lineTo(x+sw/2-3,yy);ctx.stroke();}}
  ctx.fillStyle=col;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.4;ctx.lineJoin='round';
  ctx.beginPath();ctx.roundRect(x-w/2,top,w,hh,5);ctx.fill();ctx.stroke();
  circle(ctx,x-w/2+r+2,y-r,r,TOK.panel,TOK.ink,2);circle(ctx,x+w/2-r-2,y-r,r,TOK.panel,TOK.ink,2);
  if(bumper==='magnet'){ctx.fillStyle=joined?TOK.s2:TOK.coral;ctx.fillRect(x+w/2,top+hh*0.28,4,hh*0.44);}
  if(bumper==='magnetL'){ctx.fillStyle=joined?TOK.s2:TOK.coral;ctx.fillRect(x-w/2-4,top+hh*0.28,4,hh*0.44);}
  if(bumper==='spring'){ctx.strokeStyle=TOK.ink;ctx.lineWidth=2;ctx.beginPath();
    for(let i=0;i<=6;i++)ctx[i?'lineTo':'moveTo'](x+w/2+i*1.4,top+hh*0.5+(i%2?-5:5));ctx.stroke();}
  if(cap!=null)label(ctx,cap,x,top-11-(sail>0?sail+6:0),{size:11,mono:true,color:TOK.muted});
  return{w,top,hh};
}
function springSym(ctx,x0,x1,y,hh){
  const n=9,dx=(x1-x0)/n;ctx.strokeStyle=TOK.s1;ctx.lineWidth=3;ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x0,y);
  for(let i=0;i<n;i++)ctx.lineTo(x0+dx*(i+0.5),y+(i%2?hh:-hh));
  ctx.lineTo(x1,y);ctx.stroke();
}
function wallSym(ctx,x,yTop,yBot,dir){
  ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.rect(x,yTop,dir*9,yBot-yTop);ctx.fill();ctx.stroke();
  ctx.strokeStyle=TOK.muted;ctx.lineWidth=1.5;
  for(let yy=yTop+5;yy<yBot;yy+=9){ctx.beginPath();ctx.moveTo(x+dir*9,yy);ctx.lineTo(x+dir*20,yy+7);ctx.stroke();}
}
function gateSym(ctx,x,yTop,yBot,lit,cap){
  ctx.fillStyle=lit?TOK.coral:TOK.muted;
  ctx.fillRect(x-3,yTop,6,7);ctx.fillRect(x-3,yBot-7,6,7);
  ctx.strokeStyle=lit?TOK.coral:TOK.line;ctx.lineWidth=lit?2:1;ctx.setLineDash(lit?[]:[3,4]);
  ctx.beginPath();ctx.moveTo(x,yTop+7);ctx.lineTo(x,yBot-7);ctx.stroke();ctx.setLineDash([]);
  if(cap)label(ctx,cap,x,yTop-9,{size:10,mono:true,color:lit?TOK.coral:TOK.muted});
}
function ballSym(ctx,x,y,r,col){circle(ctx,x,y,r,col,TOK.ink,1.8);}

// 1. stick: the Level 7 mixing sum, carrying motion instead of heat
function makeStick(env){
  let d=null,guess=NaN,t=-1,solved=false;
  const res=numRow(env.controls,{id:'settle',label:'Combined speed',unit:'m/s'});
  res.addEventListener('input',()=>{guess=parseFloat(res.value);});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Run the crash',()=>{t=0;},{id:'run'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const HIT=1.0,END=2.6;
  const posA=tt=>tt<HIT?d.u1*(tt-HIT):d.target*(tt-HIT),posB=tt=>tt<HIT?d.u2*(tt-HIT):d.target*(tt-HIT);
  function reset(){d=env.ds();guess=NaN;t=-1;solved=false;res.value='';render();}
  function render(){statLine(stats,[['left',d.m1+' kg at '+fmt(d.u1,1)],['right',d.m2+' kg at '+fmt(d.u2,1)],['total momentum',fmt(d.m1*d.u1+d.m2*d.u2,2)+' kg m/s'],['coupled mass',(d.m1+d.m2)+' kg']]);}
  function check(){
    const v=parseFloat(res.value);
    if(!isFinite(v)){env.msg('Type a speed in metres per second first. Add the two momentums, then divide by the two masses together.',null);return;}
    const err=Math.abs(v-d.target);
    if(err<=0.05){solved=true;env.msg(`They roll on at ${fmt(d.target,2)} metres per second, and you said ${fmt(v,2)}. The pair carries the same ${fmt(d.m1*d.u1+d.m2*d.u2,2)} kilogram metres per second the two carts brought in.`,true);}
    else if(Math.abs(v-(d.u1+d.u2)/2)<=0.03&&d.m1!==d.m2)env.msg(`${fmt(v,2)} is halfway between the two speeds, which is only right when the masses match. Here it is ${d.m1} kilograms against ${d.m2}, so weigh each speed by its own mass.`,false);
    else if(d.u2<0&&Math.abs(v-(d.m1*d.u1+d.m2*Math.abs(d.u2))/(d.m1+d.m2))<=0.05)env.msg(`You added the right-hand cart's momentum instead of subtracting it. It is coming the other way, so its ${d.m2} × ${fmt(Math.abs(d.u2),1)} counts as minus ${fmt(d.m2*Math.abs(d.u2),1)}.`,false);
    else env.msg(`${fmt(v,2)} is ${fmt(err,2)} out. Work out ${d.m1} × ${fmt(d.u1,1)} ${d.u2<0?'− '+d.m2+' × '+fmt(-d.u2,1):'+ '+d.m2+' × '+fmt(d.u2,1)} = ${fmt(d.m1*d.u1+d.m2*d.u2,2)}, then divide by ${d.m1+d.m2}.`,false);
  }
  return{reset,
    hint:()=>[[`Left momentum = ${d.m1} × ${fmt(d.u1,1)}`,fmt(d.m1*d.u1,2)],[`Right momentum = ${d.m2} × ${fmt(d.u2,1)}`,fmt(d.m2*d.u2,2)],['Total momentum',fmt(d.m1*d.u1+d.m2*d.u2,2)+' kg m/s'],['Combined mass',(d.m1+d.m2)+' kg'],[`Speed = ${fmt(d.m1*d.u1+d.m2*d.u2,2)} ÷ ${d.m1+d.m2}`,fmt(d.target,2)+' m/s']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<END)t=Math.min(END,t+dt*(reduced?END:0.8));
      const y=h*0.74,tt=t<0?0:t,joined=tt>=HIT;
      const ends=[0,-d.u1,-d.u2,d.target*(END-HIT)],cam=camera(w,Math.min(...ends),Math.max(...ends));
      label(ctx,'left '+d.m1+' kg',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'right '+d.m2+' kg',12,36,{size:12,mono:true,align:'left',color:TOK.s2});
      label(ctx,'momentum '+fmt(d.m1*d.u1+d.m2*d.u2,2),12,54,{size:12,mono:true,align:'left',color:TOK.muted});
      trackSym(ctx,10,w-10,y);
      const gapA=cartW(d.m1)/2+2,gapB=cartW(d.m2)/2+2;
      const xA=cam.x(posA(tt))-gapA,xB=cam.x(posB(tt))+gapB;
      cartSym(ctx,xA,y,d.m1,TOK.s1,{cap:d.m1+' kg',bumper:'magnet',joined});
      cartSym(ctx,xB,y,d.m2,TOK.s2,{cap:d.m2+' kg',bumper:'magnetL',joined});
      const va=tt<HIT?d.u1:d.target,vb=tt<HIT?d.u2:d.target;
      const arr=(x,v,c)=>{if(Math.abs(v)>0.02)arrowOut(ctx,x,y+18,x+Math.sign(v)*clamp(16+Math.abs(v)*7,16,46),y+18,c,2.5);};
      if(joined)arr((xA+xB)/2,va,TOK.s2);else{arr(xA,va,TOK.s1);arr(xB,vb,TOK.s2);}
      speeds(ctx,xA,va,xB,vb,y+34);
      env.st.setCaption(t<0?'Two carts with magnets on their bumpers. Work out where the pair ends up going, then run it.':tt<HIT?'Closing.':`Coupled, rolling on together at ${fmt(d.target,2)} metres per second.`);},
    graph(ctx,w,h){
      const span=Math.max(Math.abs(d.u1),Math.abs(d.u2),Math.abs(d.target))*1.3+0.4;
      const g=graph(ctx,w,h,{xl:'seconds',yl:'position on the track (m)',xmin:0,xmax:END,ymin:-span,ymax:span,xstep:0.5,ystep:niceStep(2*span,4),ml:48});
      g.clip();
      const mk=f=>{const a=[];for(let i=0;i<=80;i++){const tt=END*i/80;a.push([tt,f(tt)]);}return a;};
      g.vline(HIT,TOK.muted);
      g.line(mk(posA),TOK.s1,{dash:[5,5],width:2});g.line(mk(posB),TOK.s2,{dash:[5,5],width:2});
      if(isFinite(guess))g.line([[HIT,0],[END,guess*(END-HIT)]],TOK.coral,{width:2.5});
      if(t>=0){const tt=Math.min(t,END);
        g.line(mk(posA).filter(p=>p[0]<=tt),TOK.s1,{width:3});g.line(mk(posB).filter(p=>p[0]<=tt),TOK.s2,{width:3});
        g.point(tt,posA(tt),TOK.s1,5);g.point(tt,posB(tt),TOK.s2,5);}
      g.unclip();
      g.tag(HIT,span,'they couple',TOK.muted,4,12);
      if(isFinite(guess))g.tag(END,guess*(END-HIT),'your slope',TOK.coral,-6,-10,'right');}};
}

// 2. bounce: the mass you hit decides whether you carry on, stop, or come back
function makeBounce(env){
  let d=null,m2=1,t=-1,solved=false,ran=false;
  const sl=rangeRow(env.controls,{id:'m2',label:'Struck cart mass',min:0.2,max:8,step:0.1,value:1,show:v=>fmt(v,1)+' kg',onInput:v=>{m2=v;t=-1;ran=false;render();}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Run the bounce',()=>{t=0;ran=true;check();},{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const HIT=1.0,END=2.6;
  const vA=()=>elA(d.m1,m2,d.u1),vB=()=>elB(d.m1,m2,d.u1);
  const got=()=>d.onB?vB():vA();
  function reset(){d=env.ds();m2=1;sl.set(1);t=-1;solved=false;ran=false;render();}
  function render(){statLine(stats,[['your cart',d.m1+' kg at '+fmt(d.u1,1)],['struck',fmt(m2,1)+' kg'],['you leave at',fmt(vA(),2)],['it leaves at',fmt(vB(),2)]]);}
  function check(){
    const v=got(),tol=d.abs||Math.abs(d.wv)*0.05,err=Math.abs(v-d.wv);render();
    if(err<=tol){solved=true;env.msg(`At ${fmt(m2,1)} kilograms your cart leaves at ${fmt(vA(),2)} and the struck cart at ${fmt(vB(),2)}. That is the target. ${m2>d.m1?'A heavier target throws you back':m2<d.m1?'A lighter target lets you carry on through':'Equal masses swap: you stop dead and it takes everything you had'}.`,true);}
    else env.msg(`With ${fmt(m2,1)} kilograms ${d.onB?'the struck cart leaves at '+fmt(vB(),2):'your cart leaves at '+fmt(vA(),2)}, and you want ${fmt(d.wv,2)}. ${(d.onB?vB():vA())>d.wv?'Try a heavier target':'Try a lighter target'}.`,false);
  }
  return{reset,
    hint:()=>[[`At ${fmt(m2,1)} kg your cart leaves at (${d.m1} − ${fmt(m2,1)}) ÷ (${d.m1} + ${fmt(m2,1)}) × ${fmt(d.u1,1)}`,fmt(vA(),2)+' m/s'],[`and it leaves at 2 × ${d.m1} ÷ (${d.m1} + ${fmt(m2,1)}) × ${fmt(d.u1,1)}`,fmt(vB(),2)+' m/s'],['Equal masses',d.m1+' kg stops you dead'],['Target',fmt(d.wv,2)+' m/s'],['Mass that does it',fmt(d.ans,1)+' kg']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<END)t=Math.min(END,t+dt*(reduced?END:0.8));
      const y=h*0.74,tt=t<0?0:t;
      const pa=tt<HIT?d.u1*(tt-HIT):vA()*(tt-HIT),pb=tt<HIT?0:vB()*(tt-HIT);
      const ends=[0,-d.u1,vA()*(END-HIT),vB()*(END-HIT)],cam=camera(w,Math.min(...ends),Math.max(...ends));
      label(ctx,'yours '+d.m1+' kg at '+fmt(d.u1,1),12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'struck '+fmt(m2,1)+' kg',12,36,{size:12,mono:true,align:'left',color:TOK.s2});
      label(ctx,'target '+fmt(d.wv,2)+' m/s',12,54,{size:12,mono:true,align:'left',color:TOK.coral});
      trackSym(ctx,10,w-10,y);
      const xA=cam.x(pa)-cartW(d.m1)/2-5,xB=cam.x(pb)+cartW(m2)/2+5;
      cartSym(ctx,xA,y,d.m1,TOK.s1,{cap:'you',bumper:'spring'});
      cartSym(ctx,xB,y,m2,TOK.s2,{cap:fmt(m2,1)+' kg'});
      const va=tt<HIT?d.u1:vA(),vb=tt<HIT?0:vB();
      if(Math.abs(va)>0.03)arrowOut(ctx,xA,y+18,xA+Math.sign(va)*clamp(15+Math.abs(va)*6,15,44),y+18,TOK.s1,2.5);
      if(Math.abs(vb)>0.03)arrowOut(ctx,xB,y+18,xB+Math.sign(vb)*clamp(15+Math.abs(vb)*6,15,44),y+18,TOK.s2,2.5);
      speeds(ctx,xA,va,xB,vb,y+34);
      env.st.setCaption(t<0?'Set the struck cart\'s mass, then run the bounce.':tt<HIT?'Closing.':Math.abs(vA())<0.05?'Your cart stopped dead and handed over everything.':vA()<0?'Your cart came back the way it arrived.':'Your cart carried on through.');},
    graph(ctx,w,h){
      const g=graph(ctx,w,h,{xl:'mass of the struck cart (kg)',yl:'speed after the bounce (m/s)',xmin:0,xmax:8,ymin:-Math.ceil(d.u1),ymax:Math.ceil(d.u1*2),xstep:2,ystep:niceStep(d.u1*3,5),ml:48});
      g.clip();
      const A=[],B=[];for(let i=0;i<=120;i++){const m=0.2+7.8*i/120;A.push([m,elA(d.m1,m,d.u1)]);B.push([m,elB(d.m1,m,d.u1)]);}
      g.hline(0,TOK.line);
      g.line(A,TOK.s1,{width:2.5});g.line(B,TOK.s2,{width:2.5});
      g.hline(d.wv,TOK.coral);g.vline(m2,TOK.muted);
      g.point(m2,vA(),TOK.s1,6);g.point(m2,vB(),TOK.s2,6);
      g.unclip();
      g.tag(8,elA(d.m1,8,d.u1),'you',TOK.s1,-6,-12,'right');
      g.tag(8,elB(d.m1,8,d.u1),'it',TOK.s2,-6,14,'right');
      g.tag(0,d.wv,'target',TOK.coral,6,-10);}};
}

// 3. recoil: zero plus zero is still zero
function makeRecoil(env){
  let d=null,mA=2,t=-1,solved=false;
  const sl=rangeRow(env.controls,{id:'ma',label:'Left cart mass',min:0.4,max:8,step:0.1,value:2,show:v=>fmt(v,1)+' kg',onInput:v=>{mA=v;t=-1;render();}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Release the spring',()=>{t=0;check();},{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const END=2.4,vAof=()=>d.J/mA,want=()=>d.J/d.ans;
  function reset(){d=env.ds();mA=2;sl.set(2);t=-1;solved=false;render();}
  function render(){statLine(stats,[['push each way',fmt(d.J,1)+' kg m/s'],['left mass',fmt(mA,1)+' kg'],['left leaves at',fmt(vAof(),2)],['right leaves at',fmt(d.vB,2)]]);}
  function check(){
    const v=vAof(),err=Math.abs(v-want());render();
    if(err<=want()*0.04){solved=true;env.msg(`At ${fmt(mA,1)} kilograms the left cart leaves at ${fmt(v,2)} metres per second. Its momentum is ${fmt(mA*v,2)} leftward and the right cart's is ${fmt(d.mB*d.vB,2)} rightward. They cancel, exactly as they did before the spring let go.`,true);}
    else env.msg(`${fmt(mA,1)} kilograms leaves at ${fmt(v,2)}, and you want ${fmt(want(),2)}. The push is fixed at ${fmt(d.J,1)}, so ${v>want()?'a heavier cart will go slower':'a lighter cart will go faster'}.`,false);
  }
  return{reset,
    hint:()=>[['Push on each cart',fmt(d.J,1)+' kg m/s'],[`Right cart: ${fmt(d.J,1)} ÷ ${d.mB}`,fmt(d.vB,2)+' m/s'],['Speed you want on the left',fmt(want(),2)+' m/s'],[`Mass = ${fmt(d.J,1)} ÷ ${fmt(want(),2)}`,fmt(d.ans,1)+' kg']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<END)t=Math.min(END,t+dt*(reduced?END:0.8));
      const y=h*0.74,tt=t<0?0:t;
      const pa=-vAof()*tt,pb=d.vB*tt;
      const cam=camera(w,Math.min(0,-vAof()*END),Math.max(0,d.vB*END));
      label(ctx,'push '+fmt(d.J,1)+' kg m/s each way',12,18,{size:12,mono:true,align:'left',color:TOK.muted});
      label(ctx,'left '+fmt(mA,1)+' kg at '+fmt(vAof(),2),12,36,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'right '+d.mB+' kg at '+fmt(d.vB,2),12,54,{size:12,mono:true,align:'left',color:TOK.s2});
      trackSym(ctx,10,w-10,y);
      const gap=10,xA=cam.x(pa)-cartW(mA)/2-gap,xB=cam.x(pb)+cartW(d.mB)/2+gap;
      if(tt<0.25)springSym(ctx,xA+cartW(mA)/2,xB-cartW(d.mB)/2,y-18,tt<0.02?4:9);
      cartSym(ctx,xA,y,mA,TOK.s1,{cap:fmt(mA,1)+' kg'});
      cartSym(ctx,xB,y,d.mB,TOK.s2,{cap:d.mB+' kg'});
      if(t>=0){arrowOut(ctx,xA,y+18,xA-clamp(15+vAof()*6,15,44),y+18,TOK.s1,2.5);
        arrowOut(ctx,xB,y+18,xB+clamp(15+d.vB*6,15,44),y+18,TOK.s2,2.5);}
      speeds(ctx,xA,t<0?0:vAof(),xB,t<0?0:d.vB,y+34);
      env.st.setCaption(t<0?'Nothing is moving and the total momentum is zero. Set the left mass, then let the spring go.':`Momentum ${fmt(mA*vAof(),2)} leftward against ${fmt(d.mB*d.vB,2)} rightward. Still zero.`);},
    graph(ctx,w,h){
      const g=graph(ctx,w,h,{xl:'left cart mass (kg)',yl:'speed it leaves at (m/s)',xmin:0,xmax:8,ymin:0,ymax:Math.ceil(d.J/0.4*0.55),xstep:2,ystep:niceStep(d.J/0.4*0.55,4),ml:48});
      g.clip();
      const C=[];for(let i=0;i<=120;i++){const m=0.4+7.6*i/120;C.push([m,d.J/m]);}
      g.line(C,TOK.s1,{width:2.5});
      g.hline(want(),TOK.coral);g.vline(mA,TOK.muted);
      g.point(mA,vAof(),TOK.s1,6);
      g.unclip();
      g.tag(0,want(),'target '+fmt(want(),2),TOK.coral,6,-10);
      g.tag(mA,vAof(),fmt(mA,1)+' kg',TOK.s1,8,-10);}};
}
