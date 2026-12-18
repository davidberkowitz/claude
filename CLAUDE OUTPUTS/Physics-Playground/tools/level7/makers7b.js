// 4. melt: the temperature stops dead while the block turns to water
function makeMelt(env){
  let d=null,guess=NaN,s=0,playing=false,solved=false,ph=0,t1=0,t2=0,span=0;
  const res=numRow(env.controls,{id:'seconds',label:'Seconds until the ice is gone',unit:'s'});
  res.addEventListener('input',()=>{guess=parseFloat(res.value);});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check and run it',check,{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const tempAt=x=>x<t1?d.T0+d.P*x/(d.m*CAP.ice):x<t2?0:d.P*(x-t2)/(d.m*CAP.water);
  const iceLeft=x=>x<t1?1:x<t2?1-(x-t1)/(t2-t1):0;
  function render(){statLine(stats,[['ice',d.m+' g at '+d.T0+'°'],['plate',d.P+' W'],['clock',fmt(s,1)+' s'],['ice left',fmt(iceLeft(s)*100,0)+'%']]);}
  function reset(){d=env.ds();t1=d.m*CAP.ice*(-d.T0)/d.P;t2=t1+d.m*LAT/d.P;span=t2*1.4;s=0;playing=false;solved=false;guess=NaN;res.value='';render();}
  function check(){
    const v=parseFloat(res.value);
    s=0;playing=true;
    if(!isFinite(v)||v<=0){env.msg('Type a number of seconds first, then it will run. Warm the ice to zero, then melt it, and divide the total energy by the watts.',null);return;}
    const err=Math.abs(v-d.target)/d.target*100;
    if(err<=4){solved=true;env.msg(`The last of the ice goes at ${fmt(d.target,0)} seconds and you said ${fmt(v,0)}. Warming it to zero took ${fmt(t1,0)} seconds; the melt alone took ${fmt(t2-t1,0)}.`,true);}
    else env.msg(`${fmt(v,0)} seconds is ${fmt(err,0)} percent out. Warming ${d.m} grams of ice by ${-d.T0} degrees costs ${fmt(d.m*CAP.ice*(-d.T0),0)} joules; melting it costs ${d.m} × 334 = ${fmt(d.m*LAT,0)} joules. Add them, then divide by ${d.P} watts.`,false);
  }
  return{reset,
    hint:()=>[[`Warm the ice to zero = ${d.m} × 2.1 × ${-d.T0}`,fmt(d.m*CAP.ice*(-d.T0),0)+' J'],[`Melt it = ${d.m} × 334`,fmt(d.m*LAT,0)+' J'],['Add the two',fmt(d.m*CAP.ice*(-d.T0)+d.m*LAT,0)+' J'],[`Seconds = ${fmt(d.m*CAP.ice*(-d.T0)+d.m*LAT,0)} ÷ ${d.P} W`,fmt(d.target,0)+' s']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      ph+=dt;if(playing){s=Math.min(span,s+dt*span/11);if(s>=span)playing=false;if(Math.random()<0.25)render();}
      const T=tempAt(s),left=iceLeft(s),melting=s>=t1&&s<t2;
      const px=w*0.38,py=h*0.74,pw=Math.min(w*0.4,134),phh=h*0.40;
      plateSym(ctx,px,py,pw+30,playing||s>0?1:0.3);
      // the pan, with water pooling under a shrinking block of ice
      const wf=(1-left)*0.6;
      beaker(ctx,px,py,pw,phh,wf,WAT(Math.max(T,0)));
      if(left>0.01){const iw=pw*0.62*Math.pow(left,0.34),ih=phh*0.62*Math.pow(left,0.52),iy=py-wf*phh;
        ctx.fillStyle=mixc('#cfe8f5','#eaf6fb',clamp((T+40)/40,0,1));ctx.strokeStyle='#7fa8c0';ctx.lineWidth=2;
        ctx.beginPath();ctx.roundRect(px-iw/2,iy-ih,iw,ih,5);ctx.fill();ctx.stroke();
        ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.5;
        ctx.beginPath();ctx.moveTo(px-iw/2+5,iy-ih*0.65);ctx.lineTo(px-iw/2+iw*0.4,iy-ih*0.65);ctx.stroke();
        if(melting)for(let i=0;i<3;i++){const o=((ph*0.6+i*0.33)%1);circle(ctx,px+(i-1)*iw*0.3,iy-ih+o*ih,2,'#9fc7ea');}}
      label(ctx,d.m+' g of ice',px,py+34,{size:11,mono:true,color:TOK.muted});
      label(ctx,d.P+' W plate',12,18,{align:'left',size:12,mono:true});
      label(ctx,'clock '+fmt(s,1)+' s',12,36,{align:'left',size:12,mono:true,color:s?TOK.teal:TOK.muted});
      label(ctx,melting?'melting — temperature stuck at 0°':s<t1?'warming the ice':s>0?'warming the water':'ready',12,54,{align:'left',size:12,color:melting?TOK.s2:TOK.muted});
      thermo(ctx,w-40,h*0.84,h*0.66,T,{lo:d.T0,hi:Math.max(20,Math.ceil(tempAt(span)/10)*10),cap:fmt(T,1)+'°'});
      env.st.setCaption(s<=0?'Work out the seconds first, then check and watch it run.':melting?`Stuck at zero with ${fmt(left*100,0)} percent of the ice still solid.`:s>=t2?`All water now, ${fmt(s,0)} seconds in.`:'Warming the ice up to zero.');},
    graph(ctx,w,h){
      const hiT=Math.max(10,tempAt(span)),ys=niceStep(hiT-d.T0,5);
      const g=graph(ctx,w,h,{xl:'seconds on the plate',yl:'temperature (°C)',xmin:0,xmax:Math.ceil(span/10)*10,ymin:Math.floor(d.T0/ys)*ys,ymax:Math.ceil(hiT/ys)*ys,xstep:niceStep(span,4),ystep:ys,ml:52});
      g.clip();
      const full=[[0,d.T0],[t1,0],[t2,0],[span,tempAt(span)]];
      g.line(full,TOK.line,{width:6});
      const upto=[[0,d.T0]];
      if(s>t1)upto.push([t1,0]);else upto.push([s,tempAt(s)]);
      if(s>t2){upto.push([t2,0]);upto.push([s,tempAt(s)]);}else if(s>t1)upto.push([s,0]);
      if(s>0)g.line(upto,TOK.s1,{width:3});
      g.vline(t2,TOK.s2);
      if(isFinite(guess)&&guess>0)g.vline(guess,TOK.coral);
      if(s>0)g.point(s,tempAt(s),TOK.s1,5);
      g.unclip();
      g.tag(t2,0,'ice gone',TOK.s2,6,-16);
      if(isFinite(guess)&&guess>0)g.tag(guess,tempAt(span),'you said '+fmt(guess,0)+' s',TOK.coral,-6,0,'right');}};
}

// 5. cool: the gap to the room halves on a fixed clock
function makeCool(env){
  let d=null,rows=[],t=0,guess=NaN,gapMode=false,solved=false,ph=0;
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Wait a minute',waitOne,{primary:true,id:'measure'});
  button(row,'Wait five',()=>{for(let i=0;i<5;i++)waitOne();},{id:'wait5'});
  const gb=el('button',{type:'button',class:'btn tog',id:'gapmode','aria-pressed':'false'},'Plot the gap');
  gb.addEventListener('click',()=>{gapMode=!gapMode;gb.setAttribute('aria-pressed',String(gapMode));gb.textContent=gapMode?'Plot the temperature':'Plot the gap';});
  row.append(gb);
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const tw=el('div',{class:'scroll'});env.controls.append(tw);
  const res=numRow(env.controls,{id:'halftime',label:'Minutes for the gap to halve',unit:'min'});
  res.addEventListener('input',()=>{guess=parseFloat(res.value);});
  button(env.controls,'Check my answer',check,{primary:true,id:'check'});
  const gap=T=>Math.max(0.05,T-d.room);
  function waitOne(){if(t>=60){env.msg('An hour is long enough. The gap is nearly gone.',null);return;}t++;rows.push([t,therm(d.seed,t,coolAt(d.T0,d.room,d.half,t),0.4)]);render();}
  function render(){
    const g0=gap(rows[0][1]),gn=gap(rows[rows.length-1][1]);
    statLine(stats,[['room',d.room+'°'],['now',fmt(rows[rows.length-1][1],1)+'°'],['gap at the start',fmt(g0,1)+'°'],['gap now',fmt(gn,1)+'°'],['halvings',fmt(Math.log2(g0/gn),2)]]);
    tw.replaceChildren(el('table',{id:'cooltable'},el('thead',{},el('tr',{},el('th',{},'minutes'),el('th',{},'temperature (°C)'),el('th',{},'gap (°C)'))),
      el('tbody',{},...rows.slice().reverse().map(r=>el('tr',{},el('td',{},fmt(r[0],0)),el('td',{},fmt(r[1],1)),el('td',{},fmt(gap(r[1]),1)))))));
  }
  function ownHalf(){const pts=rows.map(r=>[r[0],Math.log2(gap(r[1]))]);const f=lsq(pts);return-1/f.slope;}
  function reset(){d=env.ds();t=0;rows=[[0,therm(d.seed,0,d.T0,0.4)]];guess=NaN;gapMode=false;gb.setAttribute('aria-pressed','false');gb.textContent='Plot the gap';solved=false;res.value='';render();}
  function check(){
    if(rows.length<5){env.msg(`You have ${rows.length} reading${rows.length===1?'':'s'}. Wait at least four minutes before you decide.`,false);return;}
    const g0=gap(rows[0][1]),gn=gap(rows[rows.length-1][1]);
    if(g0/gn<1.45){env.msg(`The gap has only gone from ${fmt(g0,1)} to ${fmt(gn,1)} degrees, not yet close to half. Wait longer.`,false);return;}
    const v=parseFloat(res.value);
    if(!isFinite(v)||v<=0){env.msg('Type a number of minutes first. Find the reading where the gap is about half what it started at.',null);return;}
    const err=Math.abs(v-d.half)/d.half*100;
    if(err<=10){solved=true;env.msg(`The gap halves every ${d.half} minutes and you said ${fmt(v,1)}. Your own ${rows.length} readings put it at ${fmt(ownHalf(),1)} minutes.`,true);}
    else env.msg(`${fmt(v,1)} minutes is ${fmt(err,0)} percent out. The gap started at ${fmt(g0,1)} degrees; look for the minute where the table says about ${fmt(g0/2,1)}. Your readings as they stand point to ${fmt(ownHalf(),1)} minutes.`,false);
  }
  return{reset,
    hint:()=>{const g0=gap(rows[0][1]),gn=gap(rows[rows.length-1][1]);
      return[['Gap at the start = first reading − room',fmt(g0,1)+' °C'],[`Half of that`,fmt(g0/2,1)+' °C'],[`Gap after ${t} minutes`,fmt(gn,1)+' °C'],[`Halvings so far = log2(${fmt(g0,1)} ÷ ${fmt(gn,1)})`,fmt(Math.log2(g0/gn),2)],[`Halving time = ${t} ÷ ${fmt(Math.log2(g0/gn),2)}`,t&&gn<g0?fmt(t/Math.log2(g0/gn),1)+' min':'wait longer']];},
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      ph+=dt;
      const T=rows[rows.length-1][1],g0=gap(rows[0][1]),gn=gap(T);
      // the room, and a mug losing its gap to it
      const mx=w*0.36,my=h*0.80,mw=Math.min(w*0.32,104),mh=h*0.40;
      ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.5;
      ctx.beginPath();ctx.roundRect(mx-mw/2,my-mh,mw,mh,[4,4,14,14]);ctx.fill();ctx.stroke();
      ctx.fillStyle=WAT(T);ctx.fillRect(mx-mw/2+3,my-mh*0.82,mw-6,mh*0.82-4);
      ctx.strokeStyle=TOK.ink;ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(mx-mw/2+2,my-mh*0.52,14,1.75,4.53);ctx.stroke();
      steam(ctx,mx,my-mh-4,ph,4,clamp(gn/40,0,1));
      for(let i=0;i<4;i++){const o=clamp(gn/g0,0,1);if(o>0.12)arrowOut(ctx,mx+mw/2+4,my-mh*0.72+i*14,mx+mw/2+16+o*22,my-mh*0.80+i*14-7,TOK.coral,1.5+o*1.5);}
      label(ctx,'cup '+fmt(T,1)+'°',mx,my+17,{size:12,mono:true,color:TOK.coral});
      label(ctx,'minute '+t,12,22,{align:'left',size:12,mono:true});
      label(ctx,'gap '+fmt(gn,1)+'° of '+fmt(g0,1)+'°',12,40,{align:'left',size:12,mono:true,color:TOK.teal});
      label(ctx,'room '+d.room+'°',12,58,{align:'left',size:12,mono:true,color:TOK.muted});
      thermo(ctx,w-40,h*0.84,h*0.66,T,{lo:Math.min(0,d.room-10),hi:100,cap:fmt(T,1)+'°'});
      env.st.setCaption(t===0?'The cup is full and hot. Tap Wait a minute and watch the gap shrink.':`${t} minute${t===1?'':'s'} in. The gap has shrunk to ${fmt(gn/g0*100,0)} percent of what it was.`);},
    graph(ctx,w,h){
      const xmax=Math.max(10,Math.ceil((t+2)/5)*5);
      if(!gapMode){
        const g=graph(ctx,w,h,{xl:'minutes',yl:'temperature (°C)',xmin:0,xmax,ymin:Math.floor((d.room-6)/10)*10,ymax:Math.ceil((d.T0+4)/10)*10,xstep:niceStep(xmax,4),ystep:niceStep(d.T0-d.room,4),ml:52});
        g.clip();g.hline(d.room,TOK.s2);
        const pts=[];for(let i=0;i<=80;i++){const x=xmax*i/80;pts.push([x,coolAt(d.T0,d.room,d.half,x)]);}
        if(solved)g.line(pts,TOK.line,{width:5});
        rows.forEach(r=>g.point(r[0],r[1],TOK.s1,4.5));
        g.unclip();g.tag(xmax,d.room,'the room',TOK.s2,-6,-12,'right');
      }else{
        const g0=gap(rows[0][1]),hv=rows.map(r=>[r[0],Math.log2(g0/gap(r[1]))]);
        const top=Math.max(1,Math.ceil(hv[hv.length-1][1]+0.5));
        const g=graph(ctx,w,h,{xl:'minutes',yl:'halvings of the gap so far',xmin:0,xmax,ymin:0,ymax:top,xstep:niceStep(xmax,4),ystep:1,ml:52});
        g.clip();
        if(rows.length>2){const f=lsq(hv);g.line([[0,f.icpt],[xmax,f.icpt+f.slope*xmax]],TOK.s2,{dash:[6,5],width:2});}
        hv.forEach(p=>g.point(p[0],p[1],TOK.s1,4.5));
        g.unclip();
        if(rows.length>2)g.tag(0,top,'straight line: one halving every '+fmt(ownHalf(),1)+' min',TOK.s2,4,14);
      }}};
}

// 6. insulate: a heater holds a temperature only when its power matches the leak
function makeInsulate(env){
  let d=null,mm=100,checked=false,solved=false,ph=0,shown=0;
  const tr=rangeRow(env.controls,{id:'thick',label:'Wall thickness',min:20,max:400,step:5,value:100,show:v=>fmt(v,0)+' mm',onInput:v=>{mm=v;checked=false;}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check the leak',check,{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const leak=()=>leakW(d.k,d.A,d.Tin-d.room,mm);
  function render(){statLine(stats,[['wall',d.mat+', '+d.k+' W/m/°C'],['area',d.A+' m²'],['gap',(d.Tin-d.room)+' °C'],['heater',d.P+' W'],['leak',checked?fmt(leak(),2)+' W':'- -']]);}
  function reset(){d=env.ds();mm=100;tr.set(100);checked=false;solved=false;shown=0;render();}
  function check(){
    checked=true;const L=leak(),err=Math.abs(L-d.P)/d.P*100;render();
    if(err<=5){solved=true;env.msg(`At ${fmt(mm,0)} millimetres the wall leaks ${fmt(L,2)} watts and the heater makes ${d.P}. They match, so the box holds ${d.Tin} degrees.`,true);}
    else if(L>d.P)env.msg(`${fmt(mm,0)} millimetres leaks ${fmt(L,2)} watts, more than the ${d.P} watt heater can replace, so the box cools. The wall needs to be ${fmt(L/d.P,2)} times thicker.`,false);
    else env.msg(`${fmt(mm,0)} millimetres leaks only ${fmt(L,2)} watts, less than the ${d.P} watt heater, so the box overheats. ${fmt(d.k*d.A*(d.Tin-d.room)/d.P*1000,0)} millimetres is the thickness that matches.`,false);
  }
  return{reset,
    hint:()=>[[`Leak through a one metre wall = ${d.k} × ${d.A} × ${d.Tin-d.room}`,fmt(d.k*d.A*(d.Tin-d.room),2)+' W'],[`Thickness in metres = ${fmt(d.k*d.A*(d.Tin-d.room),2)} ÷ ${d.P} W`,fmt(d.k*d.A*(d.Tin-d.room)/d.P,3)+' m'],['In millimetres',fmt(d.target,0)+' mm']],
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      ph+=dt;shown+=((checked?clamp(leak()/d.P,0,2):0)-shown)*Math.min(1,dt*3);
      const bx=w*0.42,by=h*0.56,bw=Math.min(w*0.54,186),bh=h*0.56;
      const wall=clamp(mm/400*26+4,5,30);
      // a cutaway box: the wall band thickens as you turn the slider up
      ctx.fillStyle=mixc('#e9d9b8','#cfe0e4',d.mat==='plywood'?0:0.8);
      ctx.strokeStyle=TOK.ink;ctx.lineWidth=2;
      ctx.beginPath();ctx.rect(bx-bw/2,by-bh/2,bw,bh);ctx.fill();ctx.stroke();
      ctx.fillStyle=mixc(TOK.panel,'#dd5f44',0.12);ctx.beginPath();ctx.rect(bx-bw/2+wall,by-bh/2+wall,bw-2*wall,bh-2*wall);ctx.fill();ctx.stroke();
      ctx.strokeStyle=TOK.s2;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(bx+bw/2-wall,by-bh/2-7);ctx.lineTo(bx+bw/2,by-bh/2-7);ctx.stroke();ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bx+bw/2-wall,by-bh/2-11);ctx.lineTo(bx+bw/2-wall,by-bh/2-3);ctx.moveTo(bx+bw/2,by-bh/2-11);ctx.lineTo(bx+bw/2,by-bh/2-3);ctx.stroke();
      label(ctx,fmt(mm,0)+' mm of '+d.mat,bx,by+bh/2+15,{size:11,mono:true,color:TOK.s2});
      coilSym(ctx,bx+bw*0.14,by+bh*0.26,Math.min(bw*0.3,46),clamp(1-shown*0.4,0.3,1));
      label(ctx,d.P+' W',bx+bw*0.14,by+bh*0.26+19,{size:11,mono:true,color:TOK.coral});
      thermo(ctx,bx-bw*0.18,by+bh*0.12,bh*0.46,d.Tin,{lo:Math.min(0,d.room-10),hi:100,wd:11,cap:null,ticks:false});
      label(ctx,d.Tin+'° inside',bx+bw*0.1,by-bh*0.22,{size:12,mono:true});
      if(shown>0.05){const n=Math.max(1,Math.round(clamp(shown,0,2)*4));
        for(let i=0;i<n;i++){const y=by-bh*0.3+i*(bh*0.6/Math.max(1,n-1||1)),o=((ph*0.8+i*0.3)%1);
          ctx.globalAlpha=clamp(shown,0,1)*(0.35+0.5*(1-o));
          arrowOut(ctx,bx+bw/2-wall,y,bx+bw/2+10+o*18,y,TOK.coral,2);ctx.globalAlpha=1;}}
      label(ctx,checked?'leak '+fmt(leak(),2)+' W':'leak - -',12,22,{align:'left',size:12,mono:true,color:checked?TOK.coral:TOK.muted});
      label(ctx,'heater '+d.P+' W',12,40,{align:'left',size:12,mono:true,color:TOK.s2});
      label(ctx,'room '+d.room+'°',12,58,{align:'left',size:12,mono:true,color:TOK.muted});
      env.st.setCaption(!checked?'Work out the thickness, set the slider, then check the leak.':leak()>d.P*1.05?'Leaking faster than the heater can keep up. Thicker wall.':leak()<d.P*0.95?'Leaking slower than the heater. Thinner wall, or you are wasting foam.':'Matched. The box holds its temperature.');},
    graph(ctx,w,h){
      const ymax=Math.max(d.P*2.2,leakW(d.k,d.A,d.Tin-d.room,20)*0.35),ys=niceStep(ymax,4);
      const g=graph(ctx,w,h,{xl:'wall thickness (mm)',yl:'leak (W)',xmin:0,xmax:400,ymin:0,ymax:Math.ceil(ymax/ys)*ys,xstep:100,ystep:ys,ml:52});
      g.clip();
      const pts=[];for(let i=0;i<=120;i++){const x=20+380*i/120;pts.push([x,leakW(d.k,d.A,d.Tin-d.room,x)]);}
      g.line(pts,TOK.s1,{width:2.5});
      g.hline(d.P,TOK.s2);
      if(checked)g.point(mm,leak(),TOK.coral,6);else g.vline(mm,TOK.coral);
      g.unclip();
      g.tag(400,d.P,'heater '+d.P+' W',TOK.s2,-6,-12,'right');
      if(checked)g.tag(mm,leak(),fmt(leak(),2)+' W',TOK.coral,8,-12);}};
}
