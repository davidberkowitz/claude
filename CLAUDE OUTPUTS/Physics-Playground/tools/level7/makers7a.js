// ---- small controls ----
function rangeRow(parent,{id,label,min,max,step,value,show,onInput}){
  const inp=el('input',{type:'range',id,min,max,step,value,'aria-label':label}),out=el('output',{class:'val',for:id},show(+value));
  inp.addEventListener('input',()=>{out.textContent=show(+inp.value);onInput(+inp.value);});
  parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,out));
  return{inp,out,set(v){inp.value=v;out.textContent=show(+inp.value);}};
}
function numRow(parent,{id,label,unit,step='any',value=''}){const inp=el('input',{type:'number',id,inputmode:'decimal',step,value,'aria-label':label});parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,el('span',{class:'unit'},unit||'')));return inp;}
function statLine(box,items){box.replaceChildren(...items.map(([k,v])=>el('span',{class:'stat'},k+' ',el('b',{},v))));}

// ---- heat drawing: a thermometer you can read, water you can see, and a coil that glows ----
function mixc(a,b,t){const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=h(a),B=h(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*clamp(t,0,1))).join(',')+')';}
function ramp3(a,m,b,t){t=clamp(t,0,1);return t<0.5?mixc(a,m,t*2):mixc(m,b,t*2-1);}
const FLU=T=>ramp3('#3f7fc4','#f2f2ee','#dd5f44',Math.pow(clamp((T-5)/95,0,1),1.35));  // thermometer fluid: cold blue, through neutral, to hot coral
const WAT=T=>ramp3('#9ec9ec','#eef1ec','#edaa96',Math.pow(clamp((T-15)/85,0,1),1.6));   // the water itself, paler than the fluid
function thermo(ctx,x,y,hgt,T,{lo=0,hi=100,wd=13,cap=null,dark=false,ticks=true}={}){
  const tubeTop=y-hgt,br=10,inner=hgt-wd;
  ctx.fillStyle=TOK.panel;ctx.strokeStyle=dark?TOK.line:TOK.ink;ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(x-wd/2,tubeTop,wd,hgt,wd/2);ctx.fill();ctx.stroke();
  circle(ctx,x,y+br-1,br,TOK.panel,dark?TOK.line:TOK.ink,2);
  if(!dark){const col=FLU(T),f=clamp((T-lo)/(hi-lo),0,1),fh=f*inner;
    ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x-wd/2+3.5,y-wd/2-fh,wd-7,fh+wd/2,(wd-7)/2);ctx.fill();
    circle(ctx,x,y+br-1,br-3,col);}
  if(ticks){ctx.strokeStyle=TOK.muted;ctx.lineWidth=1;
    for(let i=0;i<=4;i++){const Y=y-wd/2-inner*i/4;ctx.beginPath();ctx.moveTo(x+wd/2+1,Y);ctx.lineTo(x+wd/2+5,Y);ctx.stroke();
      label(ctx,String(Math.round(lo+(hi-lo)*i/4)),x+wd/2+8,Y,{size:10,align:'left',color:TOK.muted,mono:true,weight:700});}}
  if(cap!=null)label(ctx,cap,x,tubeTop-13,{size:13,mono:true,color:dark?TOK.muted:TOK.ink});
}
function beaker(ctx,x,y,wd,hgt,frac,col,{lip=false}={}){
  const fh=hgt*clamp(frac,0,1);
  if(fh>1){ctx.fillStyle=col;ctx.fillRect(x-wd/2+2.5,y-fh,wd-5,fh);}
  ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x-wd/2,y-hgt);ctx.lineTo(x-wd/2,y-3);ctx.quadraticCurveTo(x-wd/2,y,x-wd/2+3,y);ctx.lineTo(x+wd/2-3,y);ctx.quadraticCurveTo(x+wd/2,y,x+wd/2,y-3);ctx.lineTo(x+wd/2,y-hgt);ctx.stroke();
  if(lip){ctx.beginPath();ctx.moveTo(x+wd/2,y-hgt);ctx.lineTo(x+wd/2+7,y-hgt-4);ctx.stroke();}
}
function coilSym(ctx,x,y,wd,hot){
  if(hot>0.05){const g=ctx.createRadialGradient(x,y,2,x,y,wd*0.7);g.addColorStop(0,'rgba(232,122,60,'+(0.45*hot).toFixed(3)+')');g.addColorStop(1,'rgba(232,122,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,wd*0.7,0,Math.PI*2);ctx.fill();}
  const n=8,sw=wd/n;ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='rgb('+Math.round(140+110*hot)+','+Math.round(110+85*hot)+','+Math.round(105+25*hot)+')';
  ctx.beginPath();ctx.moveTo(x-wd/2,y);for(let i=0;i<n;i++)ctx.lineTo(x-wd/2+sw*(i+0.5),y+(i%2?1:-1)*7);ctx.lineTo(x+wd/2,y);ctx.stroke();
}
function plateSym(ctx,x,y,wd,hot){
  if(hot>0.05){const g=ctx.createRadialGradient(x,y+11,3,x,y+11,wd*0.55);g.addColorStop(0,'rgba(232,122,60,'+(0.5*hot).toFixed(3)+')');g.addColorStop(1,'rgba(232,122,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y+11,wd*0.55,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-wd/2,y+3,wd,19,4);ctx.fill();ctx.stroke();
  coilSym(ctx,x,y+12.5,wd*0.62,hot);
}
function steam(ctx,x,y,ph,n,amt){if(amt<=0.02)return;ctx.strokeStyle=TOK.muted;ctx.lineWidth=2;ctx.lineCap='round';
  for(let i=0;i<n;i++){const o=((ph*0.35+i*0.41)%1),X=x+(i-(n-1)/2)*12+Math.sin((ph+i)*1.6)*4,Y=y-o*28;
    ctx.globalAlpha=amt*(1-o)*0.65;ctx.beginPath();ctx.moveTo(X,Y);ctx.quadraticCurveTo(X+6,Y-8,X,Y-15);ctx.stroke();}
  ctx.globalAlpha=1;}
function wire(ctx,pts,color,wd){ctx.strokeStyle=color||TOK.muted;ctx.lineWidth=wd||3;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.stroke();}
function arrowOut(ctx,x0,y0,x1,y1,color,wd){const a=Math.atan2(y1-y0,x1-x0);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=wd||2.5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1-Math.cos(a)*7,y1-Math.sin(a)*7);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-Math.cos(a-0.5)*10,y1-Math.sin(a-0.5)*10);ctx.lineTo(x1-Math.cos(a+0.5)*10,y1-Math.sin(a+0.5)*10);ctx.closePath();ctx.fill();}

// 1. mix: pour hot water into cold and land where the masses say
function makeMix(env){
  let d=null,guess=NaN,pouring=false,f=0,solved=false,ph=0;
  const res=numRow(env.controls,{id:'settle',label:'Settling temperature',unit:'°C'});
  res.addEventListener('input',()=>{guess=parseFloat(res.value);});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Pour it',()=>{if(f>=1){env.msg('It is already poured. Tap Start over to fill the cups again.',null);return;}pouring=true;},{id:'pour'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const nowT=()=>{const m=f*d.m1;return(d.m2*d.T2+m*d.T1)/(d.m2+m);};
  function reset(){d=env.ds();guess=NaN;pouring=false;f=0;solved=false;res.value='';render();}
  function render(){statLine(stats,[['hot',d.m1+' g at '+d.T1+'°'],['cold',d.m2+' g at '+d.T2+'°'],['poured so far',Math.round(f*d.m1)+' g'],['bowl reads',fmt(nowT(),1)+'°']]);}
  function check(){
    const v=parseFloat(res.value);
    if(!isFinite(v)){env.msg('Type a temperature in degrees first. Multiply each mass by its temperature, add them, and divide by the total mass.',null);return;}
    const err=Math.abs(v-d.target);
    if(err<=1){solved=true;env.msg(`They settle at ${fmt(d.target,1)} degrees, and you said ${fmt(v,1)}. The ${d.m1>d.m2?'hot':'cold'} side had more grams, so the answer sits nearer ${d.m1>d.m2?d.T1:d.T2} than ${d.m1>d.m2?d.T2:d.T1}.`,true);}
    else if(Math.abs(v-(d.T1+d.T2)/2)<=0.6&&err>1)env.msg(`${fmt(v,1)} degrees is halfway between the two temperatures, which is only right when the two masses match. Here there are ${d.m1} grams against ${d.m2}, so weigh each temperature by its mass.`,false);
    else env.msg(`${fmt(v,1)} degrees is ${fmt(err,1)} degrees out. Multiply ${d.m1} by ${d.T1}, add ${d.m2} times ${d.T2}, and divide by ${d.m1+d.m2}.`,false);
  }
  return{reset,
    hint:()=>[[`Energy in the hot side = ${d.m1} × ${d.T1}`,fmt(d.m1*d.T1,0)],[`Energy in the cold side = ${d.m2} × ${d.T2}`,fmt(d.m2*d.T2,0)],[`Total mass = ${d.m1} + ${d.m2}`,(d.m1+d.m2)+' g'],[`Settling temperature = ${fmt(d.m1*d.T1+d.m2*d.T2,0)} ÷ ${d.m1+d.m2}`,fmt(d.target,1)+' °C']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      ph+=dt;if(pouring){f=Math.min(1,f+dt*0.55);if(f>=1){pouring=false;render();}else if(Math.random()<0.3)render();}
      const bx=w*0.40,by=h*0.86,bw=Math.min(w*0.56,196),bh=h*0.34;
      const jw=Math.max(34,Math.min(66,Math.sqrt(d.m1)*3.0)),jh=jw*1.05,jx=w*0.26,jy=h*0.36;
      const T=nowT();
      // the jug of hot water, tipping as it empties
      ctx.save();ctx.translate(jx,jy);ctx.rotate(-0.38*Math.min(1,f*2.2));
      ctx.strokeStyle=TOK.ink;ctx.lineWidth=3;ctx.beginPath();ctx.arc(-jw/2-5,-jh*0.5,11,1.75,4.53);ctx.stroke();
      beaker(ctx,0,0,jw,jh,1-f,WAT(d.T1),{lip:true});
      ctx.restore();
      label(ctx,d.m1+' g at '+d.T1+'°',jx,jy-jh-18,{size:12,mono:true,color:TOK.coral});
      // the bowl, which already held the cold water
      const frac=(d.m2+f*d.m1)/(d.m2+d.m1);
      if(f>0&&f<1){const sx=jx+jw*0.52,sy=jy-2,ey=by-frac*bh*0.92;ctx.strokeStyle=WAT(d.T1);ctx.lineWidth=5;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx+18,(sy+ey)/2,bx-bw*0.1,ey);ctx.stroke();}
      beaker(ctx,bx,by,bw,bh,frac*0.92,WAT(T));
      label(ctx,d.m2+' g at '+d.T2+'° to start',bx,by+14,{size:11,mono:true,color:TOK.muted});
      steam(ctx,bx,by-bh*frac-6,ph,4,clamp((T-40)/50,0,1));
      thermo(ctx,w-40,h*0.82,h*0.62,T,{lo:0,hi:100,cap:fmt(T,1)+'°'});
      env.st.setCaption(f<=0?'The bowl holds the cold water. Work out where it lands, then tap Pour it.':f<1?'Pouring. Watch the thermometer climb.':`All poured. The bowl sits at ${fmt(d.target,1)} degrees.`);},
    graph(ctx,w,h){
      const lo=Math.min(d.T1,d.T2),hi=Math.max(d.T1,d.T2),pad=(hi-lo)*0.15;
      const g=graph(ctx,w,h,{xl:'grams of hot water poured in',yl:'bowl temperature (°C)',xmin:0,xmax:d.m1,ymin:Math.floor((lo-pad)/10)*10,ymax:Math.ceil((hi+pad)/10)*10,xstep:niceStep(d.m1,4),ystep:niceStep(hi-lo+2*pad,4),ml:52});
      g.clip();
      const pts=[];for(let i=0;i<=60;i++){const m=d.m1*i/60;pts.push([m,(d.m2*d.T2+m*d.T1)/(d.m2+m)]);}
      g.line(pts,TOK.s1,{dash:[5,5],width:2});
      g.hline(d.target,TOK.s2);
      if(f>0)g.line(pts.filter(p=>p[0]<=f*d.m1),TOK.s1,{width:3});
      if(isFinite(guess))g.hline(guess,TOK.coral);
      g.point(f*d.m1,nowT(),TOK.s1,6);
      g.unclip();
      g.tag(d.m1,d.target,'settles here',TOK.s2,-6,-12,'right');
      if(isFinite(guess))g.tag(0,guess,'you said '+fmt(guess,1)+'°',TOK.coral,6,-12);}};
}

// 2. capacity: find the hidden price per degree
function makeCapacity(env){
  let d=null,rows=[],k=0,secs=20,tot=0,heating=0,ph=0,solved=false;
  const tr=rangeRow(env.controls,{id:'htime',label:'Heat it for',min:10,max:120,step:10,value:20,show:v=>fmt(v,0)+' s',onInput:v=>{secs=v;}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Heat it',heat,{primary:true,id:'measure'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const tw=el('div',{class:'scroll'});env.controls.append(tw);
  const res=numRow(env.controls,{id:'heatnum',label:'Heat number of the sample',unit:'J/g/°C'});
  button(env.controls,'Check my answer',check,{primary:true,id:'check'});
  const trueT=t=>d.T0+d.P*t/(d.m*d.c);
  function render(){
    const rise=rows.length>1?rows[rows.length-1][1]-rows[0][1]:0;
    statLine(stats,[['total time',fmt(tot,0)+' s'],['energy in',fmt(d.P*tot,0)+' J'],['rise so far',fmt(rise,1)+' °C']]);
    tw.replaceChildren(el('table',{id:'captable'},el('thead',{},el('tr',{},el('th',{},'seconds'),el('th',{},'temperature (°C)'))),
      el('tbody',{},...rows.map(r=>el('tr',{},el('td',{},fmt(r[0],0)),el('td',{},fmt(r[1],1)))))));
  }
  function heat(){if(tot>=600){env.msg('Ten minutes of heating is plenty. Work the heat number out from what you have.',null);return;}
    tot+=secs;k++;rows.push([tot,therm(d.seed,k,trueT(tot))]);heating=1;render();}
  function reset(){d=env.ds();k=0;tot=0;secs=20;tr.set(20);heating=0;solved=false;res.value='';rows=[[0,therm(d.seed,0,d.T0)]];render();}
  function check(){
    if(rows.length<2){env.msg('You have only the starting temperature. Heat it at least once before you decide.',false);return;}
    const v=parseFloat(res.value);
    if(!isFinite(v)||v<=0){env.msg('Type a heat number first. Divide the energy you put in by the mass times the rise you got.',null);return;}
    const rise=rows[rows.length-1][1]-rows[0][1],own=d.P*tot/(d.m*rise),err=Math.abs(v-d.c)/d.c*100;
    if(err<=8){solved=true;env.msg(`The sample takes ${fmt(d.c,2)} joules per gram per degree, and your ${fmt(v,2)} is ${fmt(err,1)} percent off. Your own readings put it at ${fmt(own,2)}.`,true);}
    else env.msg(`${fmt(v,2)} is ${fmt(err,0)} percent away. Energy in is ${d.P} watts times ${fmt(tot,0)} seconds, which is ${fmt(d.P*tot,0)} joules; divide that by ${d.m} grams times your rise of ${fmt(rise,1)} degrees.`,false);
  }
  return{reset,
    hint:()=>{const rise=rows.length>1?rows[rows.length-1][1]-rows[0][1]:0;
      return[[`Energy in = ${d.P} W × ${fmt(tot,0)} s`,fmt(d.P*tot,0)+' J'],['Rise = last reading − first reading',fmt(rise,1)+' °C'],[`Heat number = ${fmt(d.P*tot,0)} ÷ (${d.m} × ${fmt(rise,1)})`,rise>0?fmt(d.P*tot/(d.m*rise),2)+' J/g/°C':'heat it first']];},
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      ph+=dt;heating=Math.max(0,heating-dt*0.55);
      const T=rows.length?rows[rows.length-1][1]:d.T0;
      const bx=w*0.36,by=h*0.76,bw=Math.min(w*0.36,118),bh=h*0.44;
      plateSym(ctx,bx,by,bw+28,heating);
      beaker(ctx,bx,by,bw,bh,0.72,WAT(T));
      steam(ctx,bx,by-bh*0.72-6,ph,4,clamp((T-45)/55,0,1)*0.9);
      label(ctx,d.m+' g sample',bx,by+34,{size:11,mono:true,color:TOK.muted});
      label(ctx,'?',bx,by-bh*0.36,{size:26,color:TOK.line});
      label(ctx,d.P+' W heater',12,18,{align:'left',size:12,mono:true});
      label(ctx,'energy in '+fmt(d.P*tot,0)+' J',12,36,{align:'left',size:12,mono:true,color:tot?TOK.teal:TOK.muted});
      label(ctx,'total '+fmt(tot,0)+' s',12,54,{align:'left',size:12,mono:true,color:TOK.muted});
      const hi=Math.max(100,Math.ceil(T/50)*50);
      thermo(ctx,w-40,h*0.84,h*0.66,T,{lo:0,hi,cap:fmt(T,1)+'°'});
      env.st.setCaption(rows.length<2?`It starts at ${fmt(rows[0][1],1)} degrees. Choose a time and tap Heat it.`:`${rows.length-1} heating${rows.length===2?'':'s'}, ${fmt(tot,0)} seconds, ${fmt(d.P*tot,0)} joules in.`);},
    graph(ctx,w,h){
      const Ts=rows.map(r=>r[1]),hiT=Math.max(...Ts,d.T0+5),ys=niceStep(hiT-10,4);
      const gx=Math.max(120,Math.ceil(tot/60)*60);
      const g=graph(ctx,w,h,{xl:'total seconds of heating',yl:'temperature (°C)',xmin:0,xmax:gx,ymin:0,ymax:Math.ceil(hiT/ys+0.6)*ys,xstep:niceStep(gx,4),ystep:ys,ml:52});
      g.clip();
      if(rows.length>1){const f=lsq(rows);g.line([[0,f.icpt],[gx,f.icpt+f.slope*gx]],TOK.s2,{dash:[6,5],width:2});}
      rows.forEach(r=>g.point(r[0],r[1],TOK.s1,5));
      g.unclip();
      if(rows.length>1)g.tag(0,rows[rows.length-1][1],fmt((rows[rows.length-1][1]-rows[0][1])/tot*60,1)+'° per minute',TOK.s2,8,-12);}};
}

// 3. heater: turn a Level 6 resistor into a measured temperature rise
function makeHeater(env){
  let d=null,V=8,run=0,done=false,solved=false,ph=0,shown=0;
  const vr=rangeRow(env.controls,{id:'volts',label:'Dial',min:2,max:24,step:0.5,value:8,show:v=>fmt(v,1)+' V',onInput:v=>{V=v;if(done){done=false;run=0;shown=0;}}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Run the heater',go,{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const P=()=>V*V/d.R,riseOf=v=>v*v/d.R*d.t/(d.m*CAP.water);
  function render(){statLine(stats,[['coil',d.R+' Ω'],['power',fmt(P(),1)+' W'],['energy over '+d.t+' s',fmt(P()*d.t,0)+' J'],['water',d.m+' g']]);}
  function reset(){d=env.ds();V=8;vr.set(8);run=0;done=false;solved=false;shown=0;render();}
  function go(){
    run=0;done=false;shown=0;
    const r=riseOf(V),err=Math.abs(r-d.rise)/d.rise*100;
    done=true;
    if(err<=5){solved=true;env.msg(`${fmt(V,1)} volts puts ${fmt(P(),1)} watts through the coil, which is ${fmt(P()*d.t,0)} joules in ${d.t} seconds and raises ${d.m} grams of water by ${fmt(r,2)} degrees. The job asked for ${d.rise}.`,true);}
    else env.msg(`${fmt(V,1)} volts gives ${fmt(P(),1)} watts and a rise of ${fmt(r,2)} degrees, ${fmt(err,0)} percent ${r<d.rise?'short of':'past'} the ${d.rise} you wanted. Work out the energy the water needs first, then the power, then the voltage.`,false);
  }
  return{reset,
    hint:()=>{const E=d.m*CAP.water*d.rise,Pw=E/d.t;return[[`Energy the water needs = ${d.m} × 4.2 × ${d.rise}`,fmt(E,0)+' J'],[`Power = ${fmt(E,0)} ÷ ${d.t} s`,fmt(Pw,2)+' W'],[`Voltage = √(power × resistance) = √(${fmt(Pw,2)} × ${d.R})`,fmt(Math.sqrt(Pw*d.R),1)+' V']];},
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      ph+=dt;if(done&&run<1)run=Math.min(1,run+dt*0.45);
      const live=done,rise=riseOf(V),T=20+(live?rise*run:0);
      shown+=((live?Math.min(1,P()/25):0)-shown)*Math.min(1,dt*3);
      const bx=w*0.40,by=h*0.88,bw=Math.min(w*0.34,112),bh=h*0.42;
      beaker(ctx,bx,by,bw,bh,0.74,WAT(T));
      coilSym(ctx,bx,by-bh*0.3,bw*0.58,shown);
      label(ctx,d.m+' g water',bx,by+14,{size:11,mono:true,color:TOK.muted});
      // the dial and its wires, feeding the coil
      const dx=w*0.13,dy=h*0.46;
      circle(ctx,dx,dy,17,TOK.panel,TOK.ink,2.5);
      const a=-Math.PI*0.75+(V-2)/22*Math.PI*1.5;
      ctx.strokeStyle=TOK.coral;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(dx+Math.cos(a)*12,dy+Math.sin(a)*12);ctx.stroke();
      label(ctx,fmt(V,1)+' V',dx,dy+30,{size:12,mono:true,color:TOK.coral});
      wire(ctx,[[dx+17,dy],[bx-bw*0.26,dy],[bx-bw*0.26,by-bh*0.3]],TOK.muted,2.5);
      wire(ctx,[[dx,dy-17],[dx,dy-34],[bx+bw*0.26,dy-34],[bx+bw*0.26,by-bh*0.3]],TOK.muted,2.5);
      label(ctx,d.R+' Ω coil',bx+bw*0.55,by-bh*0.3,{size:11,mono:true,align:'left',color:TOK.muted});
      steam(ctx,bx,by-bh*0.74-6,ph,3,clamp((T-50)/50,0,1));
      thermo(ctx,w-40,h*0.84,h*0.66,T,{lo:0,hi:Math.max(60,Math.ceil((20+d.rise*1.3)/20)*20),cap:live?fmt(T,1)+'°':'- -',dark:!live});
      label(ctx,live?'power '+fmt(P(),1)+' W':'power - -',12,18,{align:'left',size:12,mono:true,color:live?TOK.teal:TOK.muted});
      label(ctx,live?'rise '+fmt(rise*run,2)+'°':'rise - -',12,36,{align:'left',size:12,mono:true,color:live?TOK.teal:TOK.muted});
      label(ctx,'target rise '+d.rise+'°',12,54,{align:'left',size:12,mono:true,color:TOK.s2});
      env.st.setCaption(!done?'Plan it on paper, set the dial, then run the heater. Nothing reads until you do.':run<1?'Running. The coil is pouring joules into the water.':`Done. ${fmt(V,1)} volts raised it by ${fmt(rise,2)} degrees.`);},
    graph(ctx,w,h){
      const ymax=Math.max(d.rise*2,riseOf(24)*0.4,1),ys=niceStep(ymax,4);
      const g=graph(ctx,w,h,{xl:'dial setting (V)',yl:'temperature rise (°C)',xmin:0,xmax:24,ymin:0,ymax:Math.ceil(ymax/ys)*ys,xstep:4,ystep:ys,ml:52});
      g.clip();
      g.hline(d.rise,TOK.s2);
      if(done){const pts=[];for(let i=0;i<=72;i++){const v=24*i/72;pts.push([v,riseOf(v)]);}g.line(pts,TOK.s1,{width:2.5});g.point(V,riseOf(V),TOK.coral,6);}
      else g.vline(V,TOK.coral);
      g.unclip();
      g.tag(24,d.rise,'asked for '+d.rise+'°',TOK.s2,-6,-12,'right');
      if(done)g.tag(V,riseOf(V),fmt(riseOf(V),2)+'°',TOK.coral,8,-12);}};
}
