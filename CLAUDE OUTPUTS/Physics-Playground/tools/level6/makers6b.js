// 4. power: choose a voltage that makes a heater give out the watts you want
function makePower(env){
  let d=null,V=6,on=false,P=0,glow=0,warm=0;
  const sl=rangeRow(env.controls,{id:'volts',label:'Battery voltage',min:1,max:24,step:0.5,value:6,show:v=>fmt(v,1)+' V',onInput:v=>{V=v;on=false;upd();}});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  button(env.controls,'Switch it on',check,{primary:true,id:'check'});
  function upd(){statLine(stats,[['coil',fmt(d.R,0)+' Ω'],['your voltage',fmt(V,1)+' V'],['target power',fmt(d.P,1)+' W'],['power',on?fmt(P,2)+' W':'- -']]);}
  function reset(){d=env.ds();V=6;sl.set(6);on=false;P=0;glow=0;warm=0;upd();}
  function check(){
    P=V*V/d.R;on=true;upd();const err=Math.abs(P-d.P)/d.P*100,I=V/d.R;
    if(err<=5)env.msg(`${fmt(V,1)} V pushes ${fmt(I,3)} A through ${fmt(d.R,0)} Ω, and ${fmt(V,1)} × ${fmt(I,3)} is ${fmt(P,2)} W, ${fmt(err,1)} percent from the target.`,true);
    else if(P>d.P)env.msg(`${fmt(P,2)} W is ${fmt(err,0)} percent too hot. Remember the power goes up with the voltage squared, so a small drop in voltage cools it a lot.`,false);
    else env.msg(`${fmt(P,2)} W is ${fmt(err,0)} percent too cool. Power is voltage times voltage divided by resistance, so try a higher voltage.`,false);
  }
  return{reset,
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      const x0=w*0.14,x1=w*0.66,y0=h*0.28,y1=h*0.84,my=(y0+y1)/2;
      const Pt=on?P:0,aim=Math.min(1,Pt/(d.P*1.8));
      glow+=(aim-glow)*Math.min(1,dt*2.5);warm+=(aim-warm)*Math.min(1,dt*0.8);
      wire(ctx,[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]],TOK.muted,3);
      const hx=(x0+x1)/2,gt=Math.min(1,glow);
      if(gt>0.02){const rad=46+gt*30,gr=ctx.createRadialGradient(hx,y0,3,hx,y0,rad);
        gr.addColorStop(0,`rgba(232,122,60,${0.55*gt})`);gr.addColorStop(1,'rgba(232,122,60,0)');
        ctx.fillStyle=gr;ctx.beginPath();ctx.arc(hx,y0,rad,0,Math.PI*2);ctx.fill();}
      ctx.strokeStyle=gt>0.02?`rgb(${Math.round(185+55*gt)},${Math.round(85+100*gt)},${Math.round(50+35*gt)})`:TOK.ink;
      ctx.lineWidth=4;ctx.lineJoin='round';ctx.beginPath();const cx=hx-44;ctx.moveTo(cx,y0);
      for(let i=0;i<8;i++)ctx.lineTo(cx+11*(i+0.5),y0+(i%2?12:-12));ctx.lineTo(cx+88,y0);ctx.stroke();
      label(ctx,fmt(d.R,0)+' Ω coil',(x0+x1)/2,y0-28,{size:11,color:TOK.muted});
      battSym(ctx,x0,my);label(ctx,fmt(V,1)+' V',x0+22,my,{size:12,mono:true,align:'left'});
      switchSym(ctx,x1,my,on);
      const tx=w*0.86,tb=y1,tt=y0-6,col=(tb-tt-14)*Math.min(1,warm);
      ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(tx-9,tt,18,tb-tt,9);ctx.fill();ctx.stroke();
      ctx.fillStyle=TOK.coral;ctx.beginPath();ctx.roundRect(tx-5,tb-10-col,10,col+8,5);ctx.fill();circle(ctx,tx,tb-6,9,TOK.coral);
      label(ctx,'heat',tx,tt-12,{size:11,color:TOK.muted});
      label(ctx,on?fmt(P,2)+' W':'- - W',12,16,{align:'left',size:13,mono:true,color:on?TOK.coral:TOK.muted});
      label(ctx,'target '+fmt(d.P,1)+' W',12,36,{align:'left',size:12,mono:true,color:TOK.amber});
      env.st.setCaption(on?`${fmt(V,1)} V through ${fmt(d.R,0)} Ω gives ${fmt(V/d.R,3)} A, and ${fmt(P,2)} watts of heat.`:'Choose a voltage, then switch it on. Nothing heats up until you do.');},
    graph(ctx,w,h){
      const ys=niceStep(d.P*2.2,4),ymax=ys*4;
      const g=graph(ctx,w,h,{xl:'voltage (V)',yl:'power (W)',xmin:0,xmax:25,ymin:0,ymax,xstep:5,ystep:ys,ml:56});g.clip();
      g.hline(d.P,TOK.amber);
      if(on){const c=[];for(let v=0;v<=25;v+=0.25)c.push([v,v*v/d.R]);g.line(c,TOK.s2,{width:2.5});g.point(V,P,Math.abs(P-d.P)/d.P<=0.05?TOK.good:TOK.coral,7);}
      else g.vline(V,TOK.s1);
      g.unclip();label(ctx,'target '+fmt(d.P,1)+' W',g.px(25)-6,g.py(d.P)-10,{size:11,color:TOK.amber,align:'right'});
      if(on)label(ctx,'power curve',g.px(25)-6,g.mt+12,{size:11,color:TOK.s2,align:'right'});},
    hint(){return[['Current = voltage ÷ resistance',fmt(V/d.R,3)+' A at your '+fmt(V,1)+' V'],['Power = voltage × current = voltage × voltage ÷ resistance',fmt(V*V/d.R,2)+' W at your '+fmt(V,1)+' V'],['For the target, the voltage needed is the square root of power × resistance',fmt(Math.sqrt(d.P*d.R),2)+' V']];}};
}

// 5. battery: find the no-load voltage and the internal resistance by loading it
function makeBattery(env){
  let d=null,pts=[],n=0,E=6,r0=1,f=null,reveal=false,sag=0;
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Pull more current',pull,{primary:true,id:'pull'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const se=rangeRow(env.controls,{id:'emf',label:'No-load voltage',min:0.5,max:12,step:0.1,value:6,show:v=>fmt(v,1)+' V',onInput:v=>{E=v;}});
  const sr=rangeRow(env.controls,{id:'rint',label:'Internal resistance',min:0,max:6,step:0.05,value:1,show:v=>fmt(v,2)+' Ω',onInput:v=>{r0=v;}});
  button(env.controls,'Check my line',check,{primary:true,id:'check'});
  const seen=()=>pts.slice(0,n);
  function upd(){const s=seen();statLine(stats,[['lamps on',n||'none'],['current now',n?fmt(s[n-1][0],2)+' A':'- -'],['terminal voltage',n?fmt(s[n-1][1],3)+' V':'- -'],['your line misses by',n>=2?fmt(sqMiss(s,-r0,E),4):'- -']]);}
  function pull(){if(n>=8){env.msg('Eight lamps is all it will take. Fit your line to the readings.',null);return;}n++;upd();}
  function reset(){d=env.ds();pts=battData(d.seed,d.E,d.r,8);n=0;E=6;r0=1;se.set(6);sr.set(1);f=null;reveal=false;sag=0;upd();}
  function check(){
    const s=seen();
    if(n<5){env.msg(`You have ${n} reading${n===1?'':'s'}. Two numbers from a short, noisy line is guesswork: take at least five.`,false);return;}
    f=lsq(s);const best=sqMiss(s,f.slope,f.icpt),mine=sqMiss(s,-r0,E);
    // graded against what these readings can actually show, not against the hidden truth:
    // the band is 2.5 standard errors of the best line, or one notch of the dial, whichever is wider.
    const s2=best/(s.length-2),Sxx=sum(s.map(q=>(q[0]-f.mx)*(q[0]-f.mx)));
    const seR=Math.sqrt(s2/Sxx),seE=Math.sqrt(s2*(1/s.length+f.mx*f.mx/Sxx));
    const okE=Math.abs(E-f.icpt)<=Math.max(0.1,2.5*seE),okR=Math.abs(r0+f.slope)<=Math.max(0.1,2.5*seR);
    if(okE&&okR)env.msg(`Your line says ${fmt(E,1)} V and ${fmt(r0,2)} Ω. The best line through your ${n} dots says ${fmt(f.icpt,2)} V and ${fmt(-f.slope,2)} Ω, and the battery really is ${fmt(d.E,2)} V with ${fmt(d.r,2)} Ω inside it. Your total miss is ${fmt(mine,4)} against a smallest possible ${fmt(best,4)}. Shorted out, it could give at most ${fmt(d.E/d.r,1)} A.`,true);
    else if(!okE)env.msg(`Your total miss is ${fmt(mine,4)} and the smallest possible is ${fmt(best,4)}. The start of the line is off by more than your readings allow: read where the dots are heading as the current goes to zero.`,false);
    else env.msg(`Your start value fits, but the tilt is off by more than your readings allow. Your total miss is ${fmt(mine,4)} against a smallest possible ${fmt(best,4)}. The internal resistance is how many volts it sags for each amp you pull.`,false);
  }
  return{reset,
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      const s=seen(),cur=n?s[n-1]:null;
      sag+=((cur?cur[1]/d.E:1)-sag)*Math.min(1,dt*3);
      const bx=w*0.2,by0=h*0.24,by1=h*0.82,bmy=(by0+by1)/2;
      ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(bx-34,by0,68,by1-by0,10);ctx.fill();ctx.stroke();
      ctx.fillStyle=TOK.amber;ctx.globalAlpha=0.25;ctx.fillRect(bx-30,by0+4,60,(by1-by0-8)*Math.max(0,Math.min(1,sag)));ctx.globalAlpha=1;
      label(ctx,'inside',bx,by0+16,{size:11,color:TOK.muted});
      label(ctx,'? Ω',bx,bmy,{size:15,mono:true,color:TOK.muted});
      label(ctx,cur?fmt(cur[1],2)+' V':'- -',bx,by1-16,{size:14,mono:true});
      wire(ctx,[[bx+34,by0+22],[w*0.92,by0+22]],TOK.muted,3);
      wire(ctx,[[bx+34,by1-34],[w*0.92,by1-34]],TOK.muted,3);
      for(let i=0;i<8;i++){const lx=bx+72+i*((w*0.9-bx-80)/8)+14,lit=i<n;
        circle(ctx,lx,bmy,11,lit?TOK.amber:TOK.panel,lit?TOK.ink:TOK.line,2);
        wire(ctx,[[lx,by0+22],[lx,bmy-11]],lit?TOK.muted:TOK.line,2);wire(ctx,[[lx,bmy+11],[lx,by1-34]],lit?TOK.muted:TOK.line,2);}
      label(ctx,'lamps you have switched on',(bx+w*0.92)/2+20,by1-16,{size:11,color:TOK.muted});
      label(ctx,cur?'pulling '+fmt(cur[0],2)+' A':'nothing connected',12,16,{align:'left',size:12,mono:true});
      env.st.setCaption(n?`Pulling ${fmt(cur[0],2)} A, and the terminals have dropped to ${fmt(cur[1],3)} V.`:'Tap Pull more current. Each tap hangs one more lamp on the battery.');},
    graph(ctx,w,h){
      const ys=niceStep(d.E*1.25,4),ymax=ys*4;
      const g=graph(ctx,w,h,{xl:'current pulled (A)',yl:'terminal voltage (V)',xmin:0,xmax:0.9,ymin:0,ymax,xstep:0.1,ystep:ys,ml:56});g.clip();
      if(reveal&&f)g.line([[0,f.icpt],[0.9,f.icpt+f.slope*0.9]],TOK.good,{dash:[6,5],width:2});
      g.line([[0,E],[0.9,E-r0*0.9]],TOK.s2,{width:2.5});
      seen().forEach(p=>g.point(p[0],p[1],TOK.s1,5));g.unclip();
      label(ctx,'your line',g.px(0.9)-6,g.py(E-r0*0.9)+14,{size:11,color:TOK.s2,align:'right'});},
    hint(){const s=seen();if(s.length<2){reveal=false;return[['Take a few readings first','']];}
      reveal=true;const q=lsq(s);
      return[['Where the dots are heading at no current at all is the no-load voltage',fmt(q.icpt,2)+' V'],['How many volts it sags for each amp pulled is the internal resistance',fmt(-q.slope,2)+' Ω'],['The best line through your dots is drawn in green',''],['And the most it could ever give is no-load voltage ÷ internal resistance',fmt(q.icpt/-q.slope,1)+' A']];}};
}

// 6. divider: split one voltage into two
function makeDivider(env){
  let d=null,R2=100,on=false,Vout=0,shown=0;
  const sl=rangeRow(env.controls,{id:'r2',label:'Lower resistor',min:5,max:500,step:1,value:100,show:v=>fmt(v,0)+' Ω',onInput:v=>{R2=v;on=false;upd();}});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  button(env.controls,'Close the switch',check,{primary:true,id:'check'});
  function upd(){statLine(stats,[['supply',fmt(d.Vin,0)+' V'],['upper',fmt(d.R1,0)+' Ω'],['lower',fmt(R2,0)+' Ω'],['target reading',fmt(d.Vout,1)+' V'],['voltmeter',on?fmt(Vout,2)+' V':'- -']]);}
  function reset(){d=env.ds();R2=100;sl.set(100);on=false;Vout=0;shown=0;upd();}
  function check(){
    Vout=d.Vin*R2/(d.R1+R2);on=true;upd();const err=Math.abs(Vout-d.Vout)/d.Vout*100,I=d.Vin/(d.R1+R2);
    if(err<=4)env.msg(`The voltmeter reads ${fmt(Vout,2)} V, ${fmt(err,1)} percent from the target. Your ${fmt(R2,0)} Ω is ${fmt(100*R2/(d.R1+R2),0)} percent of the ${fmt(d.R1+R2,0)} Ω in the line, so it takes that share of the ${fmt(d.Vin,0)} volts. Both carry ${fmt(I*1000,1)} mA.`,true);
    else if(Vout>d.Vout)env.msg(`The voltmeter reads ${fmt(Vout,2)} V, ${fmt(err,0)} percent too high. Your resistor is taking too big a share, so make it smaller.`,false);
    else env.msg(`The voltmeter reads ${fmt(Vout,2)} V, ${fmt(err,0)} percent too low. Your resistor is taking too small a share, so make it bigger.`,false);
  }
  return{reset,
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      const xs=w*0.38,x0=w*0.12,y0=h*0.14,y1=h*0.9,span=y1-y0,rl=Math.min(66,span*0.3);
      const yUp=y0+span*0.22,yLo=y0+span*0.74,mid=(yUp+rl/2+yLo-rl/2)/2;
      shown+=((on?Vout/d.Vin:0)-shown)*Math.min(1,dt*3);
      wire(ctx,[[x0,y0],[xs,y0]],TOK.muted,3);wire(ctx,[[x0,y1],[xs,y1]],TOK.muted,3);wire(ctx,[[x0,y0],[x0,y1]],TOK.muted,3);
      wire(ctx,[[xs,y0],[xs,y1]],TOK.muted,3);
      battSym(ctx,x0,(y0+y1)/2);label(ctx,fmt(d.Vin,0)+' V',x0+22,(y0+y1)/2,{size:12,mono:true,align:'left'});
      resSym(ctx,xs,yUp,rl,{vert:true,h:22});label(ctx,fmt(d.R1,0)+' Ω',xs+20,yUp,{size:11,mono:true,align:'left'});
      resSym(ctx,xs,yLo,rl,{vert:true,h:22});label(ctx,fmt(R2,0)+' Ω',xs+20,yLo,{size:11,mono:true,align:'left',color:TOK.s2});
      label(ctx,'upper',xs-18,yUp,{size:11,color:TOK.muted,align:'right'});
      label(ctx,'yours',xs-18,yLo,{size:11,color:TOK.s2,align:'right'});
      const mx=w*0.68;wire(ctx,[[xs,mid],[mx,mid]],TOK.muted,2);wire(ctx,[[xs,y1],[mx,y1]],TOK.muted,2);
      circle(ctx,xs,mid,3.5,TOK.muted);
      meterSym(ctx,mx,(mid+y1)/2,26,'V',fmt(Vout,2),on);
      const bx=w*0.87,bh=y1-y0;ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.line;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(bx-10,y0,20,bh,6);ctx.fill();ctx.stroke();
      ctx.fillStyle=TOK.s2;ctx.beginPath();ctx.roundRect(bx-8,y1-bh*Math.max(0,Math.min(1,shown))+2,16,bh*Math.max(0,Math.min(1,shown))-4,5);ctx.fill();
      label(ctx,'share',bx,y0-10,{size:11,color:TOK.muted});
      label(ctx,on?fmt(Vout,2)+' V across yours':'voltmeter dark',12,16,{align:'left',size:12,mono:true,color:on?TOK.s2:TOK.muted});
      env.st.setCaption(on?`Of ${fmt(d.Vin,0)} volts, ${fmt(Vout,2)} land across your resistor and ${fmt(d.Vin-Vout,2)} across the upper one.`:'The two share the supply in proportion to their resistances. Close the switch to read the share.');},
    graph(ctx,w,h){
      const ys=niceStep(d.Vin*1.2,4),ymax=ys*4;
      const g=graph(ctx,w,h,{xl:'lower resistor (Ω)',yl:'reading (V)',xmin:0,xmax:520,ymin:0,ymax,xstep:100,ystep:ys,ml:56});g.clip();
      g.hline(d.Vout,TOK.amber);
      if(on){const c=[];for(let R=0;R<=520;R+=2)c.push([R,d.Vin*R/(d.R1+R)]);g.line(c,TOK.s2,{width:2.5});g.point(R2,Vout,Math.abs(Vout-d.Vout)/d.Vout<=0.04?TOK.good:TOK.coral,7);}
      else g.vline(R2,TOK.s1);
      g.unclip();label(ctx,'target '+fmt(d.Vout,1)+' V',g.px(520)-6,g.py(d.Vout)-10,{size:11,color:TOK.amber,align:'right'});},
    hint(){const share=d.Vout/d.Vin;return[['The share you need is the reading ÷ the supply',fmt(share,3)],['Your resistor must be that share of both added together',''],['Which works out as the upper one × share ÷ (1 − share)',fmt(d.R1*share/(1-share),0)+' Ω']];}};
}
