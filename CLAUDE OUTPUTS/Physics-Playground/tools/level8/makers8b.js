// 4. crumple: the momentum is fixed, so the only lever left is time
function makeCrumple(env){
  let d=null,tc=0.2,t=-1,solved=false;
  const sl=rangeRow(env.controls,{id:'tc',label:'Crumple time',min:0.02,max:0.8,step:0.01,value:0.2,show:v=>fmt(v*1000,0)+' ms',onInput:v=>{tc=v;t=-1;render();}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Crash it',()=>{t=0;check();},{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const APP=1.0,END=2.2,forceN=()=>d.m*d.v/tc;
  function reset(){d=env.ds();tc=0.2;sl.set(0.2);t=-1;solved=false;render();}
  function render(){statLine(stats,[['momentum',fmt(d.m*d.v,0)+' kg m/s'],['crumple',fmt(tc*1000,0)+' ms'],['cabin feels',fmt(forceN()/1000,1)+' kN'],['limit',d.F+' kN']]);}
  function check(){
    const F=forceN()/1000,err=Math.abs(F-d.F);render();
    if(err<=d.F*0.05){solved=true;env.msg(`${fmt(tc*1000,0)} milliseconds of crumple brings the cabin to ${fmt(F,1)} kilonewtons, on the ${d.F} kilonewton limit. The car shed the same ${fmt(d.m*d.v,0)} kilogram metres per second either way. You only changed how long it took.`,true);}
    else env.msg(`${fmt(tc*1000,0)} milliseconds gives ${fmt(F,1)} kilonewtons against a limit of ${d.F}. ${F>d.F?'Too hard: the stop needs to take longer.':'That is softer than it needs to be: the stop can take less time.'} Divide ${fmt(d.m*d.v,0)} by ${d.F*1000} newtons.`,false);
  }
  return{reset,
    hint:()=>[[`Momentum = ${d.m} × ${d.v}`,fmt(d.m*d.v,0)+' kg m/s'],['Force limit',d.F+' kN = '+(d.F*1000)+' N'],[`Time = ${fmt(d.m*d.v,0)} ÷ ${d.F*1000}`,fmt(d.target,3)+' s'],['In milliseconds',fmt(d.target*1000,0)+' ms']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<END)t=Math.min(END,t+dt*(reduced?END:0.75));
      const y=h*0.76,tt=t<0?0:t,wallX=w-34;
      // the crumple is stretched out in time so you can watch it: a slow crumple folds slowly
      const show=Math.min(1,Math.max(0,(tt-APP)/(0.35+tc*1.1)));
      const bodyW=Math.min(104,w*0.30),nose0=Math.min(52,w*0.15),nose=nose0*(1-0.62*show);
      const back=tt<APP?wallX-nose0-bodyW-(APP-tt)*150:wallX-nose-bodyW;
      label(ctx,d.m+' kg at '+d.v+' m/s',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'momentum '+fmt(d.m*d.v,0)+' kg m/s',12,36,{size:12,mono:true,align:'left',color:TOK.muted});
      label(ctx,'crumple '+fmt(tc*1000,0)+' ms',12,54,{size:12,mono:true,align:'left',color:TOK.muted});
      label(ctx,'limit '+d.F+' kN',12,72,{size:12,mono:true,align:'left',color:TOK.coral});
      trackSym(ctx,10,wallX,y,{ticks:false});
      wallSym(ctx,wallX,y-72,y,1);
      // cabin
      ctx.fillStyle=TOK.s1;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.4;ctx.lineJoin='round';
      ctx.beginPath();ctx.roundRect(back,y-40,bodyW,28,6);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.roundRect(back+16,y-58,bodyW-42,20,5);ctx.fill();ctx.stroke();
      // crumple zone, folding like a concertina
      const nx=back+bodyW,folds=4,amp=11+5*show;
      ctx.strokeStyle=show>0.05?TOK.coral:TOK.ink;ctx.lineWidth=2.8;ctx.lineJoin='round';ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(nx,y-26);
      for(let i=0;i<folds;i++)ctx.lineTo(nx+nose*(i+0.5)/folds,y-26+(i%2?amp:-amp));
      ctx.lineTo(nx+nose,y-26);ctx.stroke();
      ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.2;ctx.beginPath();
      ctx.moveTo(nx+nose,y-26-amp*0.6);ctx.lineTo(nx+nose,y-26+amp*0.6);ctx.stroke();
      circle(ctx,back+18,y-6,7,TOK.panel,TOK.ink,2);circle(ctx,back+bodyW-14,y-6,7,TOK.panel,TOK.ink,2);
      // force meter, bottom left, filling as the nose folds
      const mw=Math.min(150,w*0.42),mx=14,my=h-16,peak=forceN()/1000,lim=Math.max(peak,d.F)*1.15;
      ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.line;ctx.lineWidth=1.5;
      ctx.beginPath();ctx.roundRect(mx,my-14,mw,14,4);ctx.fill();ctx.stroke();
      const lvl=show>0?peak:0;
      if(lvl>0){ctx.fillStyle=peak>d.F*1.05?TOK.coral:TOK.s2;ctx.beginPath();ctx.roundRect(mx+1.5,my-12.5,(mw-3)*clamp(lvl/lim,0,1),11,3);ctx.fill();}
      ctx.strokeStyle=TOK.coral;ctx.lineWidth=2;const lx=mx+1.5+(mw-3)*clamp(d.F/lim,0,1);
      ctx.beginPath();ctx.moveTo(lx,my-16);ctx.lineTo(lx,my+2);ctx.stroke();
      label(ctx,t<0?'force meter':fmt(peak,1)+' kN',mx+mw+8,my-7,{size:11,mono:true,align:'left',color:TOK.ink});
      env.st.setCaption(t<0?'Set how long the nose takes to fold, then crash it.':show<=0?'Closing on the barrier.':show<1?`Folding. The cabin is feeling ${fmt(peak,1)} kilonewtons.`:`Stopped. Average force ${fmt(peak,1)} kilonewtons against a limit of ${d.F}.`);},
    graph(ctx,w,h){
      const g=graph(ctx,w,h,{xl:'crumple time (ms)',yl:'force on the cabin (kN)',xmin:0,xmax:800,ymin:0,ymax:Math.ceil(d.F*3/10)*10,xstep:200,ystep:niceStep(d.F*3,4),ml:48});
      g.clip();
      const C=[];for(let i=0;i<=160;i++){const ms=20+780*i/160;C.push([ms,d.m*d.v/(ms/1000)/1000]);}
      g.line(C,TOK.s1,{width:2.5});
      g.hline(d.F,TOK.coral);g.vline(tc*1000,TOK.muted);
      g.point(tc*1000,forceN()/1000,TOK.s1,6);
      g.unclip();
      g.tag(0,d.F,'limit '+d.F+' kN',TOK.coral,6,-10);
      g.tag(800,d.m*d.v/0.8/1000,'slower stop, softer hit',TOK.muted,-6,-12,'right');}};
}

// 5. sail: catching hands over the momentum once, bouncing hands it over twice
function makeSail(env){
  let d=null,mode='catch',n=4,t=-1,solved=false;
  const sg=seg(env.controls,{id:'mode',label:'What the balls do',options:[{v:'catch',l:'They stick'},{v:'bounce',l:'They bounce back'}],value:'catch',onChange:v=>{mode=v;t=-1;render();}});
  const sl=rangeRow(env.controls,{id:'n',label:'Balls to fire',min:1,max:12,step:1,value:4,show:v=>fmt(v,0),onInput:v=>{n=v;t=-1;render();}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Fire',()=>{t=0;check();},{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const END=2.4;
  const speedOf=(mo,k)=>mo==='catch'?k*d.mb*d.vb/(d.M+k*d.mb):2*k*d.mb*d.vb/d.M;
  const speed=()=>speedOf(mode,n);
  function reset(){d=env.ds();mode='catch';sg.set('catch');n=4;sl.set(4);t=-1;solved=false;render();}
  function render(){statLine(stats,[['sail',d.M+' kg'],['balls',n+' × '+d.mb+' kg'],['ball momentum',fmt(n*d.mb*d.vb,2)+' kg m/s'],['sail moves at',fmt(speed(),2)]]);}
  function check(){
    const v=speed(),err=Math.abs(v-d.target);render();
    if(err<=d.target*0.04){solved=true;env.msg(`${n} balls that ${mode==='catch'?'stick':'bounce back'} get the sail to ${fmt(v,2)} metres per second, on the target of ${fmt(d.target,2)}. ${mode==='bounce'?'Each ball handed over its momentum twice: once arriving and once leaving.':'Each ball handed its momentum over once, and stayed aboard to be carried.'}`,true);}
    else{const other=mode==='catch'?'bounce':'catch';
      const reach=[...Array(12)].some((_,k)=>Math.abs(speedOf(other,k+1)-d.target)<=d.target*0.04);
      env.msg(`${n} balls ${mode==='catch'?'sticking':'bouncing'} gives ${fmt(v,2)} and you want ${fmt(d.target,2)}. ${v<d.target?'Fire more':'Fire fewer'}${reach?`, or switch to ${other==='catch'?'sticking':'bouncing'}.`:'.'}`,false);}
  }
  return{reset,
    hint:()=>[[`Momentum in ${n} balls = ${n} × ${d.mb} × ${d.vb}`,fmt(n*d.mb*d.vb,2)],[`Sticking: ÷ (${d.M} + ${fmt(n*d.mb,2)})`,fmt(speedOf('catch',n),2)+' m/s'],[`Bouncing: twice over, ÷ ${d.M}`,fmt(speedOf('bounce',n),2)+' m/s'],['Target',fmt(d.target,2)+' m/s'],['What does it',d.n+' balls, '+(d.mode==='catch'?'sticking':'bouncing')]],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<END)t=Math.min(END,t+dt*(reduced?END:0.9));
      const y=h*0.78,tt=t<0?0:t,gun=24,scale=clamp((w*0.30)/Math.max(0.6,speed()*(END-0.8)),4,26);
      label(ctx,'sail '+d.M+' kg',12,18,{size:12,mono:true,align:'left',color:TOK.s2});
      label(ctx,n+' balls of '+d.mb+' kg at '+d.vb,12,36,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'target '+fmt(d.target,2)+' m/s',12,54,{size:12,mono:true,align:'left',color:TOK.coral});
      trackSym(ctx,10,w-10,y);
      const hit=0.8,moved=tt>hit?speed()*(tt-hit)*scale:0,sx=w*0.6+moved;
      const g=cartSym(ctx,sx,y,d.M,TOK.s2,{cap:d.M+' kg',sail:46});
      // the machine on the left, and the balls in flight
      ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.2;ctx.lineJoin='round';
      ctx.beginPath();ctx.roundRect(gun-14,y-34,24,28,4);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.roundRect(gun+10,y-27,24,9,3);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(gun-11,y-34);ctx.lineTo(gun-6,y-48);ctx.lineTo(gun+4,y-48);ctx.lineTo(gun+8,y-34);ctx.stroke();
      for(let i=0;i<3;i++)ballSym(ctx,gun-6+i*6,y-42,3.2,TOK.s1);
      const sailX=sx-g.w/2-6,br=Math.max(4,Math.min(9,4+d.mb*2));
      for(let k=0;k<n;k++){
        const lane=(k%3-1)*br*1.6,launch=k*(0.55/n),arrive=hit+k*(0.3/n),by=y-24+lane;
        if(tt<launch)continue;
        if(tt<arrive){const f=(tt-launch)/(arrive-launch);
          ballSym(ctx,gun+26+(sailX-gun-26)*f,by,br,TOK.s1);}
        else if(mode==='catch')ballSym(ctx,sailX-3-br-((k%4)*br*2.1),y-18-Math.floor(k/4)*br*2.2,br,TOK.s1);
        else{const f=clamp((tt-arrive)/1.1,0,1);
          ballSym(ctx,sailX-6-f*(sailX-gun-16),by-f*10,br,TOK.s1);}
      }
      if(t>=0&&tt>hit&&speed()>0.02)arrowOut(ctx,sx,y+18,sx+clamp(16+speed()*8,16,44),y+18,TOK.s2,2.5);
      label(ctx,fmt(tt>hit?speed():0,2)+' m/s',sx,y+34,{size:11,mono:true,color:TOK.s2});
      env.st.setCaption(t<0?'Choose what the balls do and how many to fire, then fire.':tt<hit?'Balls in flight.':mode==='catch'?`Caught. The sail carries the balls and moves at ${fmt(speed(),2)}.`:`Bounced back. The sail is doing ${fmt(speed(),2)}, twice what catching would give.`);},
    graph(ctx,w,h){
      const top=Math.max(speedOf('bounce',12),d.target*1.4);
      const g=graph(ctx,w,h,{xl:'number of balls fired',yl:'sail speed (m/s)',xmin:0,xmax:12,ymin:0,ymax:Math.ceil(top*2)/2,xstep:2,ystep:niceStep(top,4),ml:48});
      g.clip();
      const C=[],B=[];for(let k=0;k<=12;k++){C.push([k,speedOf('catch',k)]);B.push([k,speedOf('bounce',k)]);}
      g.line(C,TOK.s1,{width:2.5});g.line(B,TOK.s2,{width:2.5});
      g.hline(d.target,TOK.coral);g.vline(n,TOK.muted);
      g.point(n,speed(),mode==='catch'?TOK.s1:TOK.s2,6);
      g.unclip();
      g.tag(12,speedOf('catch',12),'stick',TOK.s1,-6,14,'right');
      g.tag(12,Math.min(speedOf('bounce',12),Math.ceil(top*2)/2),'bounce',TOK.s2,-6,14,'right');
      g.tag(0,d.target,'target',TOK.coral,6,-10);}};
}

// 6. ledger: measure what the equipment never saw
function makeLedger(env){
  let d=null,runs=[],t=-1,solved=false,revealed=false,guess=NaN;
  const res=numRow(env.controls,{id:'hidden',label:'Hidden speed of the struck cart',unit:'m/s'});
  res.addEventListener('input',()=>{guess=parseFloat(res.value);});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Run it',()=>{if(runs.length>=8){env.msg('Eight runs is plenty. Average what you have.',null);return;}
    const r=runs.length;runs.push([gateRead(d.seed,r*3+1,d.u1),gateRead(d.seed,r*3+2,d.u2),gateRead(d.seed,r*3+3,d.v1)]);
    tbl.add([runs.length,fmt(runs[r][0],2),fmt(runs[r][1],2),fmt(runs[r][2],2)]);t=0;render();},{id:'run'});
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const tbl=dataTable(env.controls,['run','speed 1 in','speed 2 in','speed 1 out'],{label:'Gate readings',empty:'No runs yet. Tap Run it.'});
  const END=2.4;
  const estAfter=k=>{const r=runs.slice(0,k);const a=mean(r.map(x=>x[0])),b=mean(r.map(x=>x[1])),c=mean(r.map(x=>x[2]));
    return(d.m1*a+d.m2*b-d.m1*c)/d.m2;};
  const est=()=>runs.length?estAfter(runs.length):NaN;
  function reset(){d=env.ds();runs=[];t=-1;solved=false;revealed=false;guess=NaN;res.value='';tbl.clear();render();}
  function render(){statLine(stats,[['masses',d.m1+' kg and '+d.m2+' kg'],['runs',String(runs.length)],['your readings imply',runs.length?fmt(est(),2):'—'],['camera',revealed?fmt(d.v2,2):'hidden']]);}
  function check(){
    const v=parseFloat(res.value);
    if(!runs.length){env.msg('Run it at least once first. The gates have nothing to tell you yet.',null);return;}
    if(!isFinite(v)){env.msg('Type a speed in metres per second first. Total momentum in, minus mass one times the speed cart one left at, divided by mass two.',null);return;}
    const E=est(),err=Math.abs(v-E);revealed=true;render();
    const k0=KE(d.m1,d.u1)+KE(d.m2,d.u2),k1=KE(d.m1,d.v1)+KE(d.m2,d.v2);
    if(err<=Math.abs(E)*0.08){solved=true;
      env.msg(`Your ${runs.length} run${runs.length>1?'s':''} imply ${fmt(E,2)} metres per second and you said ${fmt(v,2)}. The camera at the far end caught ${fmt(d.v2,2)}, so your reading was ${fmt(100*Math.abs(E-d.v2)/d.v2,1)} percent off the real thing — gate wobble, not an error in the physics. The momentum ledger balanced. The kinetic energy did not: only ${fmt(100*k1/k0,0)} percent of it survived.`,true);}
    else env.msg(`${fmt(v,2)} does not match what your own readings say, which is ${fmt(E,2)}. Total momentum in is ${d.m1} × ${fmt(mean(runs.map(x=>x[0])),2)} ${d.u2<0?'−':'+'} ${d.m2} × ${fmt(Math.abs(mean(runs.map(x=>x[1]))),2)}. Subtract ${d.m1} × ${fmt(mean(runs.map(x=>x[2])),2)}, then divide by ${d.m2}.`,false);
  }
  return{reset,
    hint:()=>[[`Momentum in = ${d.m1} × ${fmt(d.u1,1)} ${d.u2<0?'− '+d.m2+' × '+fmt(-d.u2,1):'+ '+d.m2+' × '+fmt(d.u2,1)}`,fmt(d.m1*d.u1+d.m2*d.u2,2)],[`Cart 1 leaves with ${d.m1} × ${fmt(d.v1,2)}`,fmt(d.m1*d.v1,2)],[`Left for cart 2`,fmt(d.m2*d.v2,2)],[`Divide by ${d.m2}`,fmt(d.v2,2)+' m/s'],['Kinetic energy kept',fmt(100*(KE(d.m1,d.v1)+KE(d.m2,d.v2))/(KE(d.m1,d.u1)+KE(d.m2,d.u2)),0)+'%']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      if(t>=0&&t<END)t=Math.min(END,t+dt*(reduced?END:0.8));
      const y=h*0.76,tt=t<0?0:t,HIT=1.0;
      const pa=tt<HIT?d.u1*(tt-HIT):d.v1*(tt-HIT),pb=tt<HIT?d.u2*(tt-HIT):d.v2*(tt-HIT);
      const ends=[0,-d.u1,-d.u2,d.v1*(END-HIT)],cam=camera(w,Math.min(...ends),Math.max(...ends),{pad:64,maxScale:22}),mid=cam.x(0);
      label(ctx,d.m1+' kg at '+fmt(d.u1,1),12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,d.m2+' kg at '+fmt(d.u2,1),12,36,{size:12,mono:true,align:'left',color:TOK.s2});
      label(ctx,'runs '+runs.length,12,54,{size:12,mono:true,align:'left',color:TOK.muted});
      trackSym(ctx,10,w-10,y);
      const g1=Math.min(cam.x(-Math.max(d.u1,Math.abs(d.u2))*0.8),mid-72),g2=mid+Math.max(46,cartW(d.m2)/2+30);
      gateSym(ctx,g1,y-62,y+6,t>=0&&tt<HIT,'gate 1');
      gateSym(ctx,g2,y-62,y+6,t>=0&&tt>HIT,'gate 2');
      ctx.strokeStyle=TOK.line;ctx.lineWidth=1;ctx.setLineDash([4,5]);
      ctx.beginPath();ctx.moveTo(w-16,y-56);ctx.lineTo(w-16,y+6);ctx.stroke();ctx.setLineDash([]);
      label(ctx,'no gate',w-10,y-66,{size:10,mono:true,align:'right',color:TOK.muted});
      const xA=cam.x(pa)-cartW(d.m1)/2-5,xB=cam.x(pb)+cartW(d.m2)/2+5;
      cartSym(ctx,xA,y,d.m1,TOK.s1,{cap:'1'});
      if(xB<w+40)cartSym(ctx,xB,y,d.m2,TOK.s2,{cap:'2'});
      const va=tt<HIT?d.u1:d.v1,vb=tt<HIT?d.u2:d.v2;
      if(Math.abs(va)>0.05)arrowOut(ctx,xA,y+18,xA+Math.sign(va)*clamp(14+Math.abs(va)*5,14,40),y+18,TOK.s1,2.5);
      if(Math.abs(vb)>0.05&&xB<w-30)arrowOut(ctx,xB,y+18,xB+Math.sign(vb)*clamp(14+Math.abs(vb)*5,14,40),y+18,TOK.s2,2.5);
      if(runs.length){const r=runs[runs.length-1];
        label(ctx,tt<HIT?'gate 1 reads '+fmt(r[0],2):'gate 2 reads '+fmt(r[2],2),w-14,18,{size:11,mono:true,align:'right',color:TOK.coral});}
      env.st.setCaption(t<0?'The gates read the speeds going in and cart one coming out. Cart two leaves the track unmeasured.':tt<HIT?'Closing. Gate one is reading cart one.':xB>w-30?'Cart two has gone off the end. Nothing measured it.':'Gate two caught cart one on the way out.');},
    graph(ctx,w,h){
      const vals=runs.map((_,i)=>estAfter(i+1)),all=vals.concat(isFinite(guess)?[guess]:[],revealed?[d.v2]:[]);
      const lo=all.length?Math.min(...all):0,hi=all.length?Math.max(...all):1,pad=Math.max(0.25,(hi-lo)*0.8);
      const g=graph(ctx,w,h,{xl:'runs averaged',yl:'hidden speed (m/s)',xmin:0,xmax:8,ymin:lo-pad,ymax:hi+pad,xstep:2,ystep:niceStep(hi-lo+2*pad,4),ml:52});
      g.clip();
      if(isFinite(guess)){g.hline(guess,TOK.coral);}
      if(revealed)g.hline(d.v2,TOK.s2);
      if(vals.length>1)g.line(vals.map((v,i)=>[i+1,v]),TOK.s1,{width:2.5});
      vals.forEach((v,i)=>g.point(i+1,v,TOK.s1,5));
      g.unclip();
      if(isFinite(guess))g.tag(0,guess,'you said '+fmt(guess,2),TOK.coral,6,-10);
      if(revealed)g.tag(8,d.v2,'the camera saw '+fmt(d.v2,2),TOK.s2,-6,14,'right');
      if(vals.length)g.tag(vals.length,vals[vals.length-1],fmt(vals[vals.length-1],2),TOK.s1,8,-10);}};
}
