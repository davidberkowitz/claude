
// 4. clay: the sticking collision again, on a turn
function makeClay(env){
  let d=null,r=0.8,t=-1,ang=0,angLand=0,landed=false,solved=false;
  const sl=rangeRow(env.controls,{id:'r',label:'Where the clay lands, from the middle',min:0.1,max:1.6,step:0.05,value:0.8,show:v=>fmt(v,2)+' m',onInput:v=>{r=v;t=-1;ang=0;landed=false;render();}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Drop the clay',()=>{t=0;landed=false;check();},{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const HIT=1.0,END=3.2,I1=()=>d.I0+d.m*r*r,wAfter=()=>clayW(d.I0,d.w0,d.m,r),L=()=>angMom(d.I0,d.w0);
  function reset(){d=env.ds();r=0.8;sl.set(0.8);t=-1;ang=0;landed=false;solved=false;render();}
  function render(){statLine(stats,[['angular momentum',fmt(L(),2)+' kg m²/s'],['clay adds',fmt(d.m*r*r,2)+' kg m²'],['spin',fmt(d.w0,2)+' → '+fmt(wAfter(),2)+' rad/s'],['energy kept',fmt(100*KEr(I1(),wAfter())/KEr(d.I0,d.w0),0)+'%']]);}
  function check(){
    const v=wAfter(),err=Math.abs(v-d.target);render();
    if(err<=d.target*0.04){solved=true;env.msg(`Landing ${fmt(r,2)} metres out, the clay adds ${fmt(d.m*r*r,2)} to the moment of inertia, making ${fmt(I1(),2)}. The angular momentum of ${fmt(L(),2)} is shared out again and the spin settles at ${fmt(v,2)} radians per second. Only ${fmt(100*KEr(I1(),v)/KEr(d.I0,d.w0),0)} percent of the energy survived the landing.`,true);}
    else if(Math.abs(d.I0*d.w0/(d.I0+d.m*r)-d.target)<=d.target*0.04)env.msg(`You added mass × distance, not mass × distance squared. Square the landing distance first: ${fmt(r,2)} × ${fmt(r,2)}.`,false);
    else env.msg(`Landing at ${fmt(r,2)} metres leaves the pair spinning at ${fmt(v,2)}, and you want ${fmt(d.target,2)}. ${v>d.target?'Drop the clay farther out':'Drop the clay nearer the middle'}.`,false);
  }
  return{reset,
    hint:()=>[[`Angular momentum = ${d.I0} × ${d.w0}`,fmt(L(),2)],[`Clay adds ${d.m} × ${fmt(r,2)}²`,fmt(d.m*r*r,2)],[`New moment of inertia = ${d.I0} + ${fmt(d.m*r*r,2)}`,fmt(I1(),2)],[`Spin = ${fmt(L(),2)} ÷ ${fmt(I1(),2)}`,fmt(wAfter(),2)+' rad/s'],['Target',fmt(d.target,2)+' rad/s'],['Landing distance that does it',fmt(d.ans,2)+' m']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<END)t=Math.min(END,t+dt*(reduced?END:0.9));
      const tt=t<0?0:t,sp=t>=0&&tt>=HIT?wAfter():d.w0;
      if(t>=0&&tt>=HIT&&!landed){landed=true;angLand=ang;}if(t<0)landed=false;
      ang=turn(ang,sp,dt);
      const cx=w*0.5,cy=h*0.58,R=Math.min(h*0.3,w*0.28),sc=R/1.7;
      label(ctx,'turntable '+d.I0+' kg m² at '+d.w0,12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'clay '+d.m+' kg',12,36,{size:12,mono:true,align:'left',color:TOK.s2});
      label(ctx,'target '+fmt(d.target,2)+' rad/s',12,54,{size:12,mono:true,align:'left',color:TOK.coral});
      discSym(ctx,cx,cy,R,ang,TOK.s1);
      const cr=wMassR(d.m)*1.2;
      if(!landed){const fall=t<0?1:Math.max(0,1-tt/HIT);ctx.strokeStyle=TOK.coral;ctx.lineWidth=1.5;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(cx,cy,r*sc,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
        circle(ctx,cx+r*sc,cy,cr*(1+fall*0.8),TOK.s2,TOK.ink,2.2);}
      else{const a=ang-angLand;circle(ctx,cx+Math.cos(a)*r*sc,cy+Math.sin(a)*r*sc,cr,TOK.s2,TOK.ink,2.2);}
      spinArrow(ctx,cx,cy,Math.min(R*0.3,38),sp,TOK.coral);
      label(ctx,fmt(sp,2)+' rad/s',cx,cy+R+14,{size:11,mono:true,color:TOK.coral});
      env.st.setCaption(t<0?'Set where the clay will land, then drop it.':tt<HIT?'The clay is coming down.':`Stuck. The pair now spins at ${fmt(wAfter(),2)} radians per second.`);},
    graph(ctx,w,h){
      const g=graph(ctx,w,h,{xl:'landing distance (m)',yl:'spin after (rad/s)',xmin:0,xmax:1.6,ymin:0,ymax:d.w0*1.1,xstep:0.4,ystep:niceStep(d.w0*1.1,4),ml:48});
      g.clip();const pts=[];for(let i=0;i<=80;i++){const x=1.6*i/80;pts.push([x,clayW(d.I0,d.w0,d.m,x)]);}
      g.hline(d.target,TOK.coral);g.hline(d.w0,TOK.line);g.line(pts,TOK.s1,{width:2.5});g.vline(r,TOK.muted);g.point(r,wAfter(),TOK.s1,6);g.unclip();
      g.tag(0,d.w0,'before',TOK.muted,6,-10);g.tag(0,d.target,'target',TOK.coral,6,12);}};
}

// 5. orbit: speed times distance, held fixed
function makeOrbit(env){
  let d=null,guess=NaN,run=false,th=0,solved=false,trail=[];
  const res=numRow(env.controls,{id:'speed',label:'Speed at the second point',unit:'km/s'});
  res.addEventListener('input',()=>{guess=parseFloat(res.value);});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Run the orbit',()=>{run=true;},{id:'run'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const rmax=()=>Math.max(d.r1,d.r2),rmin=()=>Math.min(d.r1,d.r2),ecc=()=>(rmax()-rmin())/(rmax()+rmin());
  const rOf=a=>rmin()*(1+ecc())/(1+ecc()*Math.cos(a)),vOf=r=>d.v1*d.r1/r;
  const th0=()=>d.r1<=d.r2?0:Math.PI;
  function reset(){d=env.ds();guess=NaN;run=false;solved=false;res.value='';trail=[];th=th0();render();}
  function render(){statLine(stats,[['first point',d.r1+' M km at '+fmt(d.v1,1)+' km/s'],['second point',d.r2+' M km'],['speed × distance',fmt(d.v1*d.r1,0)]]);}
  function check(){
    const v=parseFloat(res.value);
    if(!isFinite(v)){env.msg('Type a speed in kilometres per second first. Speed times distance is the same at both points.',null);return;}
    const err=Math.abs(v-d.target);
    if(err<=d.target*0.02){solved=true;env.msg(`${fmt(d.v1,1)} × ${d.r1} = ${fmt(d.v1*d.r1,0)}, and ${fmt(d.v1*d.r1,0)} ÷ ${d.r2} = ${fmt(d.target,2)} kilometres per second. You said ${fmt(v,2)}. Closer in, so faster${d.r2>d.r1?'. Farther out, so slower':''}.`,true);}
    else if(Math.abs(v-d.v1)<=d.v1*0.02)env.msg(`That is the speed at the first point. The planet is at a different distance now, so the speed cannot be the same.`,false);
    else if(Math.abs(v-d.v1*d.r2/d.r1)<=d.v1*d.r2/d.r1*0.02)env.msg(`You have it upside down. ${d.r2<d.r1?'It is closer to the sun, so it must be faster, not slower':'It is farther from the sun, so it must be slower, not faster'}. Speed × distance stays fixed, so divide the product by the new distance.`,false);
    else env.msg(`${fmt(v,2)} does not keep speed × distance fixed. At the first point it is ${d.v1} × ${d.r1} = ${fmt(d.v1*d.r1,0)}. At the second point it has to be the same, so divide by ${d.r2}.`,false);
  }
  return{reset,
    hint:()=>[[`Speed × distance at the first point = ${fmt(d.v1,1)} × ${d.r1}`,fmt(d.v1*d.r1,0)],['Nothing twists the orbit, so that product is the same everywhere','it cannot change'],['Distance at the second point',d.r2+' M km'],[`Speed there = ${fmt(d.v1*d.r1,0)} ÷ ${d.r2}`,fmt(d.target,2)+' km/s'],['Closer or farther?',d.r2<d.r1?'closer, so faster':'farther, so slower']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      const a=(rmax()+rmin())/2,b=a*Math.sqrt(1-ecc()*ecc()),pad=44;
      const sc=Math.min((w-2*pad)/(2*a),(h-2*pad-18)/(2*b)),cxE=w/2,cyE=h/2+8,sx=cxE+(a-rmin())*sc,sy=cyE;
      if(run){const k=2*Math.PI*a*b/9,rr=rOf(th);const steps=4;for(let i=0;i<steps;i++)th+=k/(rr*rr)*(dt*(reduced?0:1)/steps);
        trail.push([performance.now(),th]);while(trail.length&&performance.now()-trail[0][0]>650)trail.shift();}
      ctx.strokeStyle=TOK.line;ctx.lineWidth=1.6;ctx.beginPath();
      for(let i=0;i<=120;i++){const t2=Math.PI*2*i/120,rr=rOf(t2);ctx[i?'lineTo':'moveTo'](sx+rr*Math.cos(t2)*sc,sy-rr*Math.sin(t2)*sc);}ctx.stroke();
      if(run&&trail.length>1){ctx.fillStyle=TOK.s2+'55';ctx.beginPath();ctx.moveTo(sx,sy);
        trail.forEach(([,t2])=>{const rr=rOf(t2);ctx.lineTo(sx+rr*Math.cos(t2)*sc,sy-rr*Math.sin(t2)*sc);});ctx.closePath();ctx.fill();}
      circle(ctx,sx,sy,9,TOK.coral,TOK.ink,2);
      const rr=rOf(th),px=sx+rr*Math.cos(th)*sc,py=sy-rr*Math.sin(th)*sc;
      const m1x=sx+(d.r1<=d.r2?rmin():-rmax())*sc,m2x=sx+(d.r1<=d.r2?-rmax():rmin())*sc;
      label(ctx,'point 1: '+d.r1,m1x,sy+22,{size:11,mono:true,color:TOK.s1});label(ctx,'point 2: '+d.r2,m2x,sy+22,{size:11,mono:true,color:TOK.s2});
      circle(ctx,m1x,sy,3.5,TOK.s1);circle(ctx,m2x,sy,3.5,TOK.s2);
      circle(ctx,px,py,7,TOK.s1,TOK.ink,2.2);
      const sp=clamp(10+vOf(rr)*1.1,10,60),pp=rmin()*(1+ecc()),dr=rr*rr*ecc()*Math.sin(th)/pp;
      const nx=dr*Math.cos(th)-rr*Math.sin(th),ny=-(dr*Math.sin(th)+rr*Math.cos(th)),nl=Math.hypot(nx,ny)||1;
      if(run)arrowOut(ctx,px,py,px+nx/nl*sp*0.8,py+ny/nl*sp*0.8,TOK.s1,2.5);
      label(ctx,'speed × distance '+fmt(d.v1*d.r1,0),12,18,{size:12,mono:true,align:'left',color:TOK.muted});
      label(ctx,solved&&run?fmt(vOf(rr),1)+' km/s here':'distance now '+fmt(rr,0),12,36,{size:12,mono:true,align:'left',color:TOK.coral});
      env.st.setCaption(!run?'Work out the speed at the second point, then run the orbit.':'The shaded wedge is what the planet sweeps out in a fixed short time. Near or far, it is the same area.');},
    graph(ctx,w,h){
      const lo=rmin()*0.8,hi=rmax()*1.1,vtop=vOf(lo)*1.1;
      const g=graph(ctx,w,h,{xl:'distance from the sun (million km)',yl:'speed (km/s)',xmin:lo,xmax:hi,ymin:0,ymax:vtop,xstep:niceStep(hi-lo,4),ystep:niceStep(vtop,4),ml:52});
      g.clip();const pts=[];for(let i=0;i<=80;i++){const x=lo+(hi-lo)*i/80;pts.push([x,vOf(x)]);}
      g.line(pts,TOK.s1,{width:2.5});g.point(d.r1,d.v1,TOK.s1,6);
      if(isFinite(guess))g.point(d.r2,guess,TOK.coral,6);
      if(solved)g.point(d.r2,d.target,TOK.s2,6);g.unclip();
      g.tag(d.r1,d.v1,'point 1',TOK.s1,8,-10);
      if(isFinite(guess))g.tag(d.r2,guess,'you said '+fmt(guess,1),TOK.coral,8,-10);}};
}

// 6. ledger: weigh a disc nobody put on a scale
function makeSpinLedger(env){
  let d=null,runs=[],t=-1,ang=0,solved=false,revealed=false,guess=NaN;
  const res=numRow(env.controls,{id:'hidden',label:'Moment of inertia of the mystery disc',unit:'kg m²'});
  res.addEventListener('input',()=>{guess=parseFloat(res.value);});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Run it',()=>{if(runs.length>=8){env.msg('Eight runs is plenty. Average what you have.',null);return;}
    const r=runs.length;runs.push([gateRead(d.seed,r*2+1,d.w0),gateRead(d.seed,r*2+2,d.w1)]);
    tbl.add([runs.length,fmt(runs[r][0],2),fmt(runs[r][1],2)]);t=0;render();},{id:'run'});
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const tbl=dataTable(env.controls,['run','spin before','spin after'],{label:'Tachometer readings',empty:'No runs yet. Tap Run it.'});
  const HIT=1.0,END=2.6;
  const estAfter=k=>{const r=runs.slice(0,k);const a=mean(r.map(x=>x[0])),b=mean(r.map(x=>x[1]));return d.I1*(a-b)/b;};
  const est=()=>runs.length?estAfter(runs.length):NaN;
  function reset(){d=env.ds();runs=[];t=-1;ang=0;solved=false;revealed=false;guess=NaN;res.value='';tbl.clear();render();}
  function render(){statLine(stats,[['known disc',d.I1+' kg m²'],['runs',String(runs.length)],['your readings imply',runs.length?fmt(est(),2):'—'],['label on the disc',revealed?fmt(d.I2,2):'hidden']]);}
  function check(){
    const v=parseFloat(res.value);
    if(!runs.length){env.msg('Run it at least once first. The tachometer has nothing to tell you yet.',null);return;}
    if(!isFinite(v)){env.msg('Type a moment of inertia first. Known inertia × (spin before − spin after) ÷ spin after.',null);return;}
    const E=est(),err=Math.abs(v-E);revealed=true;render();
    const keep=100*d.I1/(d.I1+d.I2);
    if(err<=Math.abs(E)*0.08){solved=true;
      env.msg(`Your ${runs.length} run${runs.length>1?'s':''} imply ${fmt(E,2)} kilogram metres squared and you said ${fmt(v,2)}. The label on the disc says ${fmt(d.I2,2)}, so your reading was ${fmt(100*Math.abs(E-d.I2)/d.I2,1)} percent off, which is tachometer wobble and not an error in the physics. The angular momentum balanced. The energy did not: only ${fmt(keep,0)} percent of it survived.`,true);}
    else env.msg(`${fmt(v,2)} does not match what your own readings say, which is ${fmt(E,2)}. Average the before readings (${fmt(mean(runs.map(x=>x[0])),2)}) and the after readings (${fmt(mean(runs.map(x=>x[1])),2)}). The spin lost is the difference. Divide it by the spin after, then multiply by ${d.I1}.`,false);
  }
  return{reset,
    hint:()=>{const a=runs.length?mean(runs.map(x=>x[0])):d.w0,b=runs.length?mean(runs.map(x=>x[1])):d.w1;return[['Spin before (average)',fmt(a,2)+' rad/s'],['Spin after (average)',fmt(b,2)+' rad/s'],['Spin lost',fmt(a-b,2)],[`× ${d.I1} ÷ spin after`,fmt(d.I1*(a-b)/b,2)+' kg m²'],['Energy kept',fmt(100*d.I1/(d.I1+d.I2),0)+'%']];},
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<END)t=Math.min(END,t+dt*(reduced?END:0.8));
      const tt=t<0?0:t,joined=t>=0&&tt>=HIT,sp=joined?d.w1:d.w0;ang=turn(ang,sp,dt);
      const rad=I=>clamp(22*Math.sqrt(I),20,60),cx=w*0.5,cy=h*0.6,R1=rad(d.I1),R2=rad(d.I2);
      label(ctx,'known disc '+d.I1+' kg m²',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'mystery disc: ?',12,36,{size:12,mono:true,align:'left',color:TOK.s2});
      label(ctx,'runs '+runs.length,12,54,{size:12,mono:true,align:'left',color:TOK.muted});
      const R=joined?Math.max(R1,R2):R1;
      if(joined){discSym(ctx,cx,cy,R2,ang,TOK.s2);discSym(ctx,cx,cy,R1,ang,TOK.s1,{fill:TOK.panel2});}
      else{discSym(ctx,cx,cy,R1,ang,TOK.s1);
        const fall=t<0?1:Math.max(0,1-tt/HIT);ctx.globalAlpha=0.85;circle(ctx,cx,cy-(fall*58)-(t<0?0:0),R2*(1+fall*0.25),TOK.panel,TOK.s2,3);ctx.globalAlpha=1;label(ctx,'?',cx,cy-(fall*58),{size:18,color:TOK.s2});}
      spinArrow(ctx,cx,cy,Math.max(R,30)+12,sp,TOK.coral);
      if(runs.length){const r=runs[runs.length-1];label(ctx,joined?'tach reads '+fmt(r[1],2):'tach reads '+fmt(r[0],2),w-14,18,{size:11,mono:true,align:'right',color:TOK.coral});}
      env.st.setCaption(t<0?'A known disc spins. A mystery disc will be lowered onto it. The tachometer reads the spin before and after.':tt<HIT?'The mystery disc is coming down.':'Locked together. The tachometer has read the new, slower spin.');},
    graph(ctx,w,h){
      const vals=runs.map((_,i)=>estAfter(i+1)),all=vals.concat(isFinite(guess)?[guess]:[],revealed?[d.I2]:[]);
      const lo=all.length?Math.min(...all):0,hi=all.length?Math.max(...all):1,pad=Math.max(0.25,(hi-lo)*0.8);
      const g=graph(ctx,w,h,{xl:'runs averaged',yl:'mystery inertia (kg m²)',xmin:0,xmax:8,ymin:lo-pad,ymax:hi+pad,xstep:2,ystep:niceStep(hi-lo+2*pad,4),ml:52});
      g.clip();
      if(isFinite(guess))g.hline(guess,TOK.coral);
      if(revealed)g.hline(d.I2,TOK.s2);
      if(vals.length>1)g.line(vals.map((v,i)=>[i+1,v]),TOK.s1,{width:2.5});
      vals.forEach((v,i)=>g.point(i+1,v,TOK.s1,5));
      g.unclip();
      if(isFinite(guess))g.tag(0,guess,'you said '+fmt(guess,2),TOK.coral,6,-10);
      if(revealed)g.tag(8,d.I2,'the label says '+fmt(d.I2,2),TOK.s2,-6,14,'right');
      if(vals.length)g.tag(vals.length,vals[vals.length-1],fmt(vals[vals.length-1],2),TOK.s1,8,-10);}};
}
