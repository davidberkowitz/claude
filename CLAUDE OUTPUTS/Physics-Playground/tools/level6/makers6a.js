// ---- small controls ----
function rangeRow(parent,{id,label,min,max,step,value,show,onInput}){
  const inp=el('input',{type:'range',id,min,max,step,value,'aria-label':label}),out=el('output',{class:'val',for:id},show(+value));
  inp.addEventListener('input',()=>{out.textContent=show(+inp.value);onInput(+inp.value);});
  parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,out));
  return{inp,out,set(v){inp.value=v;out.textContent=show(+inp.value);}};
}
function numRow(parent,{id,label,unit,step='any',value=''}){const inp=el('input',{type:'number',id,inputmode:'decimal',step,value,'aria-label':label});parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,el('span',{class:'unit'},unit||'')));return inp;}
function statLine(box,items){box.replaceChildren(...items.map(([k,v])=>el('span',{class:'stat'},k+' ',el('b',{},v))));}

// ---- circuit drawing: a loop you can send charge around ----
function mkPath(pts){const segs=[];let L=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);segs.push(d);L+=d;}return{pts,segs,L};}
function atPath(P,s){s=((s%P.L)+P.L)%P.L;let i=0;while(i<P.segs.length&&s>P.segs[i]){s-=P.segs[i];i++;}if(i>=P.segs.length)i=P.segs.length-1;const a=P.pts[i],b=P.pts[i+1],t=P.segs[i]?s/P.segs[i]:0;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
function wire(ctx,pts,color,wd=3){ctx.strokeStyle=color||TOK.muted;ctx.lineWidth=wd;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.stroke();}
function flow(ctx,P,phase,gap,color){for(let s=((phase%gap)+gap)%gap;s<P.L;s+=gap){const p=atPath(P,s);circle(ctx,p[0],p[1],3.2,color);}}
function resSym(ctx,x,y,len,{vert=false,dim=false,h=20}={}){
  ctx.save();ctx.translate(x,y);if(vert)ctx.rotate(Math.PI/2);
  ctx.fillStyle=dim?TOK.panel2:TOK.panel;ctx.strokeStyle=dim?TOK.line:TOK.ink;ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(-len/2,-h/2,len,h,5);ctx.fill();ctx.stroke();
  ctx.strokeStyle=dim?TOK.line:TOK.coral;ctx.lineWidth=2.5;ctx.lineJoin='round';
  const n=6,x0=-len/2+5,sw=(len-10)/n;ctx.beginPath();ctx.moveTo(x0,0);
  for(let i=0;i<n;i++)ctx.lineTo(x0+sw*(i+0.5),(i%2?1:-1)*(h/2-5));
  ctx.lineTo(x0+len-10,0);ctx.stroke();ctx.restore();
}
function battSym(ctx,x,y){ctx.strokeStyle=TOK.ink;ctx.lineCap='butt';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(x-17,y-8);ctx.lineTo(x+17,y-8);ctx.stroke();ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(x-9,y+8);ctx.lineTo(x+9,y+8);ctx.stroke();}
function meterSym(ctx,x,y,r,letter,text,on){circle(ctx,x,y,r,TOK.panel,on?TOK.ink:TOK.line,2.5);label(ctx,letter,x,y-r*0.45,{size:11,color:TOK.muted});label(ctx,on?text:'- -',x,y+r*0.3,{size:12,mono:true,color:on?TOK.ink:TOK.muted});}
function switchSym(ctx,x,y,closed){circle(ctx,x-12,y,3.5,TOK.ink);circle(ctx,x+12,y,3.5,TOK.ink);ctx.strokeStyle=TOK.ink;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-12,y);if(closed)ctx.lineTo(x+12,y);else ctx.lineTo(x+10,y-14);ctx.stroke();}

// 1. ohm: find a hidden resistor by measuring it
function makeOhm(env){
  let d=null,rows=[],k=0,V=6,lastI=null,shownI=0,ph=0,guess=NaN,solved=false;
  const vr=rangeRow(env.controls,{id:'volts',label:'Battery voltage',min:1,max:12,step:1,value:6,show:v=>fmt(v,0)+' V',onInput:v=>{V=v;}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Measure the current',measure,{primary:true,id:'measure'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  const tw=el('div',{class:'scroll'});env.controls.append(tw);
  const res=numRow(env.controls,{id:'resistance',label:'Resistance of the hidden part',unit:'Ω'});
  res.addEventListener('input',()=>{guess=parseFloat(res.value);});
  button(env.controls,'Check my answer',check,{primary:true,id:'check'});
  function render(){
    statLine(stats,[['readings',rows.length||'none'],['voltages tried',new Set(rows.map(r=>r[0])).size||'none']]);
    tw.replaceChildren(el('table',{id:'ohmtable'},el('thead',{},el('tr',{},el('th',{},'voltage (V)'),el('th',{},'current (A)'))),
      el('tbody',{},...rows.map(r=>el('tr',{},el('td',{},fmt(r[0],0)),el('td',{},fmt(r[1],4)))))));
  }
  function measure(){if(rows.length>=12){env.msg('Twelve readings is plenty. Work out the resistance from them.',null);return;}k++;lastI=ammeter(d.seed,d.R,V,k);rows.push([V,lastI]);render();}
  function reset(){d=env.ds();rows=[];k=0;lastI=null;shownI=0;V=6;vr.set(6);res.value='';guess=NaN;solved=false;render();}
  function check(){
    if(rows.length<3){env.msg(`You have ${rows.length} reading${rows.length===1?'':'s'}. Take at least three before you decide.`,false);return;}
    if(new Set(rows.map(r=>r[0])).size<2){env.msg('Every reading is at the same voltage. Move the dial and measure again, so you can see how flow follows push.',false);return;}
    const v=parseFloat(res.value);
    if(!isFinite(v)||v<=0){env.msg('Type a resistance in ohms first. Divide one of your voltages by the current you measured at it.',null);return;}
    const own=mean(rows.map(r=>r[0]/r[1])),err=Math.abs(v-d.R)/d.R*100;
    if(err<=5){solved=true;env.msg(`The hidden part is ${fmt(d.R,0)} Ω. Your ${fmt(v,1)} Ω is ${fmt(err,1)} percent off, and your own ${rows.length} readings put it at ${fmt(own,1)} Ω.`,true);}
    else env.msg(`${fmt(v,1)} Ω is ${fmt(err,0)} percent away from what your readings show. Divide a voltage by the current measured at that same voltage.`,false);
  }
  return{reset,
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      const x0=w*0.17,x1=w*0.83,y0=h*0.3,y1=h*0.82,my=(y0+y1)/2;
      const P=mkPath([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]]);
      wire(ctx,P.pts,TOK.muted,3);
      shownI+=((lastI||0)-shownI)*Math.min(1,dt*4);
      if(shownI>0.0004){ph+=dt*(40+900*shownI);flow(ctx,P,ph,26,TOK.teal);}
      battSym(ctx,x0,my);label(ctx,fmt(V,0)+' V',x0-14,my,{size:12,mono:true,align:'right'});
      const sx=(x0+x1)/2;ctx.fillStyle=TOK.panel;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(sx-48,y0-15,96,30,6);ctx.fill();ctx.stroke();
      label(ctx,'?',sx,y0,{size:22});
      label(ctx,'sealed box',(x0+x1)/2,y0-26,{size:11,color:TOK.muted});
      meterSym(ctx,(x0+x1)/2,y1,24,'A',fmt(lastI||0,3),lastI!=null);
      label(ctx,'push '+fmt(V,0)+' volts',12,18,{align:'left',size:12,mono:true});
      label(ctx,lastI==null?'flow - -':'flow '+fmt(lastI,4)+' amps',12,36,{align:'left',size:12,mono:true,color:lastI==null?TOK.muted:TOK.teal});
      env.st.setCaption(rows.length?`${rows.length} reading${rows.length===1?'':'s'} taken. The dots move faster when more current flows.`:'Set the dial, then tap Measure. Nothing flows until you do.');},
    graph(ctx,w,h){
      const mx=rows.length?Math.max(...rows.map(r=>r[1])):0.1,ys=niceStep(Math.max(mx,0.02)*1.3,4),ymax=ys*4;
      const g=graph(ctx,w,h,{xl:'voltage (V)',yl:'current (A)',xmin:0,xmax:13,ymin:0,ymax,xstep:2,ystep:ys,ml:56});g.clip();
      if(solved)g.line([[0,0],[13,13/d.R]],TOK.good,{dash:[6,5],width:2});
      if(isFinite(guess)&&guess>0)g.line([[0,0],[13,13/guess]],TOK.s2,{width:2.5});
      rows.forEach(r=>g.point(r[0],r[1],TOK.s1,5));g.unclip();
      if(isFinite(guess)&&guess>0)label(ctx,'your line',g.px(13)-6,g.mt+12,{size:11,color:TOK.s2,align:'right'});},
    hint(){
      if(!rows.length)return[['Take a reading or two first','']];
      const last=rows[rows.length-1];
      const out=[['Resistance = voltage ÷ current',''],[`Your last reading, ${fmt(last[0],0)} V ÷ ${fmt(last[1],4)} A`,fmt(last[0]/last[1],1)+' Ω']];
      if(rows.length>1)out.push(['Every reading, averaged',fmt(mean(rows.map(r=>r[0]/r[1])),1)+' Ω']);
      out.push(['The meter wobbles by about 1 percent, so more readings means a better answer','']);
      return out;}};
}

// 2. series: build a line of resistors that gives the current you want
function makeSeries(env){
  let d=null,chain=[],checked=false,I=0,shownI=0,ph=0;
  const row=el('div',{class:'chips'});env.controls.append(row);
  [10,22,47].forEach(r=>{const b=el('button',{type:'button',class:'btn',id:'add'+r},'Add '+r+' Ω');
    b.addEventListener('click',()=>{if(chain.length>=8){env.msg('Eight resistors is all the board holds. Clear it and think again.',null);return;}chain.push(r);upd();});row.append(b);});
  button(row,'Undo',()=>{chain.pop();upd();},{id:'undo'});
  button(row,'Clear',()=>{chain=[];upd();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  button(env.controls,'Close the switch',check,{primary:true,id:'check'});
  const total=()=>sum(chain);
  function upd(){checked=false;statLine(stats,[['battery',fmt(d.V,0)+' V'],['resistors',chain.length||'none'],['total resistance',chain.length?fmt(total(),0)+' Ω':'- -'],['target current',fmt(d.I,3)+' A']]);}
  function reset(){d=env.ds();chain=[];checked=false;I=0;shownI=0;upd();}
  function check(){
    if(!chain.length){env.msg('Put at least one resistor in the line first. With nothing there the battery is shorted.',false);return;}
    I=d.V/total();checked=true;const err=Math.abs(I-d.I)/d.I*100;
    if(err<=4)env.msg(`The ammeter reads ${fmt(I,3)} A. Your ${chain.length} resistor${chain.length===1?'':'s'} add up to ${fmt(total(),0)} Ω, and ${fmt(d.V,0)} V ÷ ${fmt(total(),0)} Ω lands ${fmt(err,1)} percent from the target.`,true);
    else if(I>d.I)env.msg(`The ammeter reads ${fmt(I,3)} A, which is ${fmt(err,0)} percent too much. Too little resistance in the line. Add more.`,false);
    else env.msg(`The ammeter reads ${fmt(I,3)} A, which is ${fmt(err,0)} percent too little. Too much resistance in the line. Take some out.`,false);
  }
  return{reset,
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      const x0=w*0.12,x1=w*0.88,y0=h*0.32,y1=h*0.82,my=(y0+y1)/2;
      const P=mkPath([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]]);
      wire(ctx,P.pts,TOK.muted,3);
      shownI+=((checked?I:0)-shownI)*Math.min(1,dt*4);
      if(shownI>0.0004){ph+=dt*(40+700*shownI);flow(ctx,P,ph,26,TOK.teal);}
      const n=Math.max(1,chain.length),span=x1-x0-30,cw=Math.min(62,span/n);
      chain.forEach((r,i)=>{const cx=x0+15+cw*(i+0.5);resSym(ctx,cx,y0,cw-8,{h:22});label(ctx,String(r),cx,y0+(i%2?20:-19),{size:10,mono:true,color:TOK.muted});});
      if(!chain.length)label(ctx,'empty line',(x0+x1)/2,y0-18,{size:12,color:TOK.muted});
      battSym(ctx,x0,my);label(ctx,fmt(d.V,0)+' V',x0+22,my,{size:12,mono:true,align:'left'});
      switchSym(ctx,x1,my,checked);
      meterSym(ctx,(x0+x1)/2,y1,24,'A',fmt(I,3),checked);
      label(ctx,chain.length?'total '+fmt(total(),0)+' Ω':'total - -',12,16,{align:'left',size:12,mono:true});
      env.st.setCaption(checked?`Current ${fmt(I,3)} A through every resistor in the line.`:'The same current will go through all of them. Close the switch to find out how much.');},
    graph(ctx,w,h){
      const ymax=niceStep(d.V/10*1.25,4)*4;
      const g=graph(ctx,w,h,{xl:'total resistance (Ω)',yl:'current (A)',xmin:0,xmax:400,ymin:0,ymax,xstep:100,ystep:niceStep(ymax,4),ml:56});g.clip();
      g.hline(d.I,TOK.amber);
      if(checked){const c=[];for(let R=10;R<=400;R+=2)c.push([R,d.V/R]);g.line(c,TOK.s2,{width:2.5});g.point(total(),I,Math.abs(I-d.I)/d.I<=0.04?TOK.good:TOK.coral,7);}
      else if(chain.length)g.vline(total(),TOK.s1);
      g.unclip();label(ctx,'target '+fmt(d.I,3)+' A',g.px(400)-6,g.py(d.I)-10,{size:11,color:TOK.amber,align:'right'});
      if(!checked&&chain.length)label(ctx,'your total',g.px(total())+6,g.mt+12,{size:11,color:TOK.s1,align:'left'});},
    hint(){return[['The total the target needs = battery voltage ÷ target current',fmt(d.V/d.I,0)+' Ω'],['Now make that total out of 10s, 22s and 47s',''],['You have '+(8-chain.length)+' slot'+(8-chain.length===1?'':'s')+' left, and '+(chain.length?fmt(total(),0)+' Ω so far':'nothing in the line yet'),'']];}};
}

// 3. parallel: add a second path and watch the total current rise
function makeParallel(env){
  let d=null,R2=100,checked=false,I=0,shownI=0,ph=0;
  const sl=rangeRow(env.controls,{id:'r2',label:'Second branch',min:10,max:500,step:1,value:100,show:v=>fmt(v,0)+' Ω',onInput:v=>{R2=v;checked=false;upd();}});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  button(env.controls,'Close the switch',check,{primary:true,id:'check'});
  function upd(){statLine(stats,[['battery',fmt(d.V,0)+' V'],['first branch',fmt(d.R1,0)+' Ω, carrying '+fmt(d.V/d.R1,3)+' A'],['target total',fmt(d.I,3)+' A']]);}
  function reset(){d=env.ds();R2=100;sl.set(100);checked=false;I=0;shownI=0;upd();}
  function check(){
    I=d.V*(1/d.R1+1/R2);checked=true;const err=Math.abs(I-d.I)/d.I*100;
    if(err<=4)env.msg(`The ammeter reads ${fmt(I,3)} A: ${fmt(d.V/d.R1,3)} A through the ${fmt(d.R1,0)} Ω branch and ${fmt(d.V/R2,3)} A through yours. Together that is ${fmt(err,1)} percent from the target, and the two branches behave like ${fmt(par(d.R1,R2),1)} Ω, less than either one.`,true);
    else if(I>d.I)env.msg(`The ammeter reads ${fmt(I,3)} A, ${fmt(err,0)} percent too much. Your branch is letting too much through, so make its resistance bigger.`,false);
    else env.msg(`The ammeter reads ${fmt(I,3)} A, ${fmt(err,0)} percent too little. Your branch is holding too much back, so make its resistance smaller.`,false);
  }
  return{reset,
    scene(ctx,w,h,dt){
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
      const x0=w*0.12,xa=w*0.46,xb=w*0.72,y0=h*0.28,y1=h*0.84,my=(y0+y1)/2;
      wire(ctx,[[x0,my-0],[x0,y0],[xb,y0]],TOK.muted,3);
      wire(ctx,[[x0,my],[x0,y1],[xb,y1]],TOK.muted,3);
      wire(ctx,[[xa,y0],[xa,y1]],TOK.muted,3);
      wire(ctx,[[xb,y0],[xb,y1]],TOK.muted,3);
      const P=mkPath([[x0,y0],[xa,y0],[xa,y1],[x0,y1],[x0,y0]]);
      shownI+=((checked?I:0)-shownI)*Math.min(1,dt*4);
      if(shownI>0.0004){ph+=dt*(40+500*shownI);flow(ctx,P,ph,26,TOK.teal);}
      battSym(ctx,x0,my);label(ctx,fmt(d.V,0)+' V',x0+22,my,{size:12,mono:true,align:'left'});
      resSym(ctx,xa,(y0+y1)/2,74,{vert:true,h:22});label(ctx,fmt(d.R1,0)+' Ω',xa+20,(y0+y1)/2,{size:11,mono:true,align:'left'});
      resSym(ctx,xb,(y0+y1)/2,74,{vert:true,h:22});label(ctx,fmt(R2,0)+' Ω',xb+20,(y0+y1)/2,{size:11,mono:true,align:'left',color:TOK.s2});
      label(ctx,'first branch',xa,y0-14,{size:11,color:TOK.muted});label(ctx,'yours',xb,y0-14,{size:11,color:TOK.s2});
      switchSym(ctx,(x0+xa)/2,y1,checked);
      meterSym(ctx,(x0+xa)/2,y0,22,'A',fmt(I,3),checked);
      label(ctx,checked?'total '+fmt(I,3)+' A':'total - -',12,16,{align:'left',size:12,mono:true,color:checked?TOK.teal:TOK.muted});
      env.st.setCaption(checked?`Both branches get the whole ${fmt(d.V,0)} volts, and the battery supplies both.`:'Each branch will get the whole battery voltage. Close the switch to see the total.');},
    graph(ctx,w,h){
      const ymax=niceStep((d.V/d.R1+d.V/10)*1.1,4)*4;
      const g=graph(ctx,w,h,{xl:'your branch (Ω)',yl:'total current (A)',xmin:0,xmax:520,ymin:0,ymax,xstep:100,ystep:niceStep(ymax,4),ml:56});g.clip();
      g.hline(d.I,TOK.amber);g.line([[0,d.V/d.R1],[520,d.V/d.R1]],TOK.muted,{dash:[4,4],width:1.5});
      if(checked){const c=[];for(let R=10;R<=520;R+=2)c.push([R,d.V*(1/d.R1+1/R)]);g.line(c,TOK.s2,{width:2.5});g.point(R2,I,Math.abs(I-d.I)/d.I<=0.04?TOK.good:TOK.coral,7);}
      else g.vline(R2,TOK.s1);
      g.unclip();label(ctx,'target',g.px(520)-6,g.py(d.I)-10,{size:11,color:TOK.amber,align:'right'});
      label(ctx,'first branch alone',g.px(0)+6,g.py(d.V/d.R1)-9,{size:11,color:TOK.muted,align:'left'});},
    hint(){const need=d.I-d.V/d.R1;return[['The first branch carries',fmt(d.V/d.R1,3)+' A'],['So your branch must carry the rest',fmt(need,3)+' A'],[need>0?'And its resistance is the voltage ÷ that current':'The target is below what the first branch already carries, which no second branch can fix',need>0?fmt(d.V/need,0)+' Ω':''],['Check: 1 ÷ total = 1 ÷ first + 1 ÷ yours','']];}};
}
