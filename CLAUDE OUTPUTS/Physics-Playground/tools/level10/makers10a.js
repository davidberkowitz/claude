// ---- small controls ----
function rangeRow(parent,{id,label,min,max,step,value,show,onInput}){
  const inp=el('input',{type:'range',id,min,max,step,value,'aria-label':label}),out=el('output',{class:'val',for:id},show(+value));
  inp.addEventListener('input',()=>{out.textContent=show(+inp.value);onInput(+inp.value);});
  parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,out));
  return{inp,out,set(v){inp.value=v;out.textContent=show(+inp.value);}};
}
function numRow(parent,{id,label,unit,step='any',value=''}){const inp=el('input',{type:'number',id,inputmode:'decimal',step,value,'aria-label':label});parent.append(el('div',{class:'rrow'},el('label',{class:'lab',for:id},label),inp,el('span',{class:'unit'},unit||'')));return inp;}
function statLine(box,items){box.replaceChildren(...items.map(([k,v])=>el('span',{class:'stat'},k+' ',el('b',{},v))));}

// ---- a polar vector input: an angle dial and a length dial, with the arrow drawn live in the scene ----
// angles are world angles: 0 points right, 90 points up, measured anticlockwise, in (-180, 180]
function polarInput(parent,{magMax,magStep=0.1,magLabel='Arrow length',angLabel='Arrow direction',mag0=0,ang0=0,onInput}){
  let mag=mag0,ang=ang0;const fire=()=>onInput({mag,ang,vec:vpolar(mag,ang)});
  const ar=rangeRow(parent,{id:'ang',label:angLabel,min:-180,max:180,step:1,value:ang0,show:v=>fmt(v,0)+'°',onInput:v=>{ang=v;fire();}});
  const mr=rangeRow(parent,{id:'mag',label:magLabel,min:0,max:magMax,step:magStep,value:mag0,show:v=>fmt(v,1),onInput:v=>{mag=v;fire();}});
  return{get mag(){return mag;},get ang(){return ang;},vec:()=>vpolar(mag,ang),
    set(m,a){mag=m;ang=a;mr.set(m);ar.set(a);},reset(){mag=mag0;ang=ang0;mr.set(mag0);ar.set(ang0);}};
}

// ---- top-down table drawing. World: x right, y UP. Screen y is down, so a world vector draws with -y. ----
function tableBg(ctx,w,h){ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle=TOK.line;ctx.lineWidth=1;for(let gx=40;gx<w;gx+=40){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,h);ctx.stroke();}
  for(let gy=40;gy<h;gy+=40){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(w,gy);ctx.stroke();}}
function puck(ctx,x,y,r,col,{cap=null,ghost=false,capColor=null}={}){
  if(ghost){ctx.setLineDash([4,4]);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
  else{ctx.fillStyle=col;ctx.strokeStyle=TOK.ink;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.globalAlpha=0.5;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-r*0.32,y-r*0.32,r*0.28,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
  if(cap!=null)label(ctx,cap,x,y+(ghost?0:0),{size:12,mono:true,weight:800,color:capColor||(ghost?col:'#12201f')});
}
// an arrow from screen (x,y) along a world vector (wx,wy), scaled by px pixels per unit
function warrow(ctx,x,y,wx,wy,px,color,{width=3,dash=null,label:lab=null}={}){
  const ex=x+wx*px,ey=y-wy*px,a=Math.atan2(ey-y,ex-x),len=Math.hypot(ex-x,ey-y);if(len<1)return[ex,ey];
  const hl=Math.min(12,len*0.5);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
  if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex-Math.cos(a)*hl*0.6,ey-Math.sin(a)*hl*0.6);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-Math.cos(a-0.42)*hl,ey-Math.sin(a-0.42)*hl);ctx.lineTo(ex-Math.cos(a+0.42)*hl,ey-Math.sin(a+0.42)*hl);ctx.closePath();ctx.fill();
  if(lab)label(ctx,lab,ex+Math.cos(a)*10,ey-Math.sin(a)*10+ (Math.sin(a)>0?-2:8),{size:11,mono:true,color});
  return[ex,ey];
}
function rightAngleMark(ctx,x,y,a1,a2,col){ // tiny square between two screen-angle rays (radians)
  const s=11;ctx.strokeStyle=col;ctx.lineWidth=1.5;
  const p1=[x+Math.cos(a1)*s,y+Math.sin(a1)*s],p2=[x+Math.cos(a2)*s,y+Math.sin(a2)*s],pc=[p1[0]+p2[0]-x,p1[1]+p2[1]-y];
  ctx.beginPath();ctx.moveTo(...p1);ctx.lineTo(...pc);ctx.lineTo(...p2);ctx.stroke();}

// ---- the second pane: a momentum/vector diagram with EQUAL aspect, so a right angle looks like one ----
function vdiag(ctx,w,h,{range,xl='across →',yl='up →'}){
  ctx.fillStyle=TOK.panel;ctx.fillRect(0,0,w,h);
  const ml=30,mr=14,mt=14,mb=22,pw=w-ml-mr,ph=h-mt-mb,sc=Math.min(pw,ph)/(2*range);
  const cx=ml+pw/2,cy=mt+ph/2;
  const X=wx=>cx+wx*sc,Y=wy=>cy-wy*sc;
  ctx.strokeStyle=TOK.line;ctx.lineWidth=1;
  for(let g=-Math.floor(range);g<=range;g++){ctx.globalAlpha=g===0?0:1;
    ctx.beginPath();ctx.moveTo(X(g),mt);ctx.lineTo(X(g),mt+ph);ctx.stroke();
    ctx.beginPath();ctx.moveTo(ml,Y(g));ctx.lineTo(ml+pw,Y(g));ctx.stroke();}
  ctx.globalAlpha=1;ctx.strokeStyle=TOK.muted;ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(ml,Y(0));ctx.lineTo(ml+pw,Y(0));ctx.moveTo(X(0),mt);ctx.lineTo(X(0),mt+ph);ctx.stroke();
  label(ctx,xl,ml+pw-2,Y(0)-8,{size:10,color:TOK.muted,align:'right',weight:700});
  label(ctx,yl,X(0)+6,mt+8,{size:10,color:TOK.muted,align:'left',weight:700});
  const arrow=(fx,fy,tx,ty,color,{width=3,dash=null,lab=null}={})=>{
    const x=X(fx),y=Y(fy),ex=X(tx),ey=Y(ty),a=Math.atan2(ey-y,ex-x),len=Math.hypot(ex-x,ey-y);if(len<2)return;
    const hl=Math.min(11,len*0.5);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
    if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex-Math.cos(a)*hl*0.6,ey-Math.sin(a)*hl*0.6);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-Math.cos(a-0.42)*hl,ey-Math.sin(a-0.42)*hl);ctx.lineTo(ex-Math.cos(a+0.42)*hl,ey-Math.sin(a+0.42)*hl);ctx.closePath();ctx.fill();
    if(lab)label(ctx,lab,(x+ex)/2+6,(y+ey)/2-4,{size:11,mono:true,color});};
  return{X,Y,sc,arrow,dot:(x,y,c,r=4)=>circle(ctx,X(x),Y(y),r,c,TOK.panel,2)};
}

// 1. arrows add: a velocity is an arrow with an across part and an up part
function makeArrows(env){
  let d=null,g={mag:0,ang:0,vec:[0,0]},t=-1,solved=false;
  const pin=polarInput(env.controls,{magMax:18,onInput:v=>{g=v;}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Send the puck',()=>{t=0;},{id:'run'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  function reset(){d=env.ds();g={mag:0,ang:0,vec:[0,0]};t=-1;solved=false;pin.reset();render();}
  function render(){statLine(stats,[['across',fmt(d.push[0],0)],['up',fmt(d.push[1],0)],['your size',fmt(g.mag,1)],['your angle',fmt(g.ang,0)+'°'],['answer size',fmt(d.mag,2)]]);}
  function check(){
    const dm=Math.abs(g.mag-d.mag),da=angGap(g.ang,d.ang);render();
    if(dm<=d.mag*0.04&&da<=4){solved=true;t=0;env.msg(`The arrow is ${fmt(d.mag,2)} long pointing ${fmt(d.ang,0)} degrees, and you set ${fmt(g.mag,1)} at ${fmt(g.ang,0)}. Across ${d.push[0]} and up ${d.push[1]} make a right triangle, and the square root of ${d.push[0]*d.push[0]} plus ${d.push[1]*d.push[1]} is ${fmt(d.mag,2)}.`,true);}
    else if(Math.abs(g.mag-(Math.abs(d.push[0])+Math.abs(d.push[1])))<=0.4)env.msg(`${fmt(g.mag,1)} is the two parts just added, ${Math.abs(d.push[0])} plus ${Math.abs(d.push[1])}. Arrows do not add that way. Take the square root of the parts squared: ${fmt(d.mag,2)}.`,false);
    else env.msg(`Size is ${dm<=d.mag*0.04?'close':'off by '+fmt(dm,1)}, direction is ${da<=4?'close':'off by '+fmt(da,0)+' degrees'}. Across ${d.push[0]}, up ${d.push[1]}: size ${fmt(d.mag,2)} at ${fmt(d.ang,0)} degrees.`,false);
  }
  return{reset,
    hint:()=>[[`Across part`,fmt(d.push[0],0)],[`Up part`,fmt(d.push[1],0)],[`Size = √(${d.push[0]}² + ${d.push[1]}²)`,fmt(d.mag,2)],[`Direction = atan2(${d.push[1]}, ${d.push[0]})`,fmt(d.ang,0)+'°']],
    scene(ctx,w,h,dt){
      tableBg(ctx,w,h);const cx=w*0.32,cy=h*0.62,px=Math.min(13,(Math.min(w,h)-80)/18);
      label(ctx,'across '+d.push[0],12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'up '+d.push[1],12,36,{size:12,mono:true,align:'left',color:TOK.s2});
      // the two component pushes, tip to tail, in muted colour
      const tip=warrow(ctx,cx,cy,d.push[0],0,px,TOK.s1,{width:2.5});
      warrow(ctx,tip[0],tip[1],0,d.push[1],px,TOK.s2,{width:2.5});
      // the learner's arrow
      if(g.mag>0.05)warrow(ctx,cx,cy,g.vec[0],g.vec[1],px,TOK.coral,{width:3.5,label:fmt(g.mag,1)});
      // the puck, sliding along the true resultant once solved
      let pxp=cx,pyp=cy;if(t>=0&&t<2){t+=dt*(reduced?2:0.7);pxp=cx+d.push[0]*px*Math.min(1,t);pyp=cy-d.push[1]*px*Math.min(1,t);}
      puck(ctx,pxp,pyp,13,TOK.teal);
      env.st.setCaption(t<0?'Set the angle and length dials to point and size the arrow, then check.':solved?`Heading off along the ${fmt(d.mag,2)} arrow.`:'Your arrow is the coral one. Match it to the diagonal of the two pushes.');},
    graph(ctx,w,h){
      const R=Math.max(d.mag,Math.abs(d.push[0]),Math.abs(d.push[1]))*1.25;
      const g2=vdiag(ctx,w,h,{range:R});
      g2.arrow(0,0,d.push[0],0,TOK.s1,{width:2.5,lab:'across'});
      g2.arrow(d.push[0],0,d.push[0],d.push[1],TOK.s2,{width:2.5,lab:'up'});
      g2.arrow(0,0,d.push[0],d.push[1],TOK.muted,{width:2,dash:[4,4]});
      if(g.mag>0.05)g2.arrow(0,0,g.vec[0],g.vec[1],TOK.coral,{width:3});
    }};
}

// 2. stick together in 2D
function makeStick2(env){
  let d=null,g={mag:0,ang:0,vec:[0,0]},t=-1,solved=false;
  const pin=polarInput(env.controls,{magMax:7,onInput:v=>{g=v;}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Run the crash',()=>{if(solved)t=0;else env.msg('Set the arrow and check it first, then run.',null);},{id:'run'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  function reset(){d=env.ds();g={mag:0,ang:0,vec:[0,0]};t=-1;solved=false;pin.reset();render();}
  function render(){statLine(stats,[['puck A',d.m1+'kg → '+fmt(vmag(d.u1),1)],['puck B',d.m2+'kg → '+fmt(vmag(d.u2),1)],['your speed',fmt(g.mag,1)],['answer speed',fmt(d.speed,2)]]);}
  function check(){
    const dm=Math.abs(g.mag-d.speed),da=angGap(g.ang,d.ang);render();
    if(dm<=d.speed*0.04&&da<=4){solved=true;t=0;env.msg(`The pair goes ${fmt(d.speed,2)} at ${fmt(d.ang,0)} degrees, and you set ${fmt(g.mag,1)} at ${fmt(g.ang,0)}. Momentum in is (${d.m1*d.u1[0]+d.m2*d.u2[0]}, ${d.m1*d.u1[1]+d.m2*d.u2[1]}) over ${d.m1+d.m2} kilograms.`,true);}
    else env.msg(`Speed is ${dm<=d.speed*0.04?'close':'off'}, direction is ${da<=4?'close':'off by '+fmt(da,0)+'°'}. Add the momentum arrows: (${d.m1*d.u1[0]+d.m2*d.u2[0]}, ${d.m1*d.u1[1]+d.m2*d.u2[1]}), then divide by ${d.m1+d.m2}.`,false);
  }
  const P=[d=>d];
  return{reset,
    hint:()=>[[`Momentum A = ${d.m1} × (${d.u1})`,'('+pvec(d.m1,d.u1)+')'],[`Momentum B = ${d.m2} × (${d.u2})`,'('+pvec(d.m2,d.u2)+')'],[`Total ÷ ${d.m1+d.m2} kg`,'('+d.v.map(x=>fmt(x,2))+')'],[`Speed and angle`,fmt(d.speed,2)+' at '+fmt(d.ang,0)+'°']],
    scene(ctx,w,h,dt){
      tableBg(ctx,w,h);const mx=w*0.5,my=h*0.52,px=Math.min(16,(Math.min(w,h)-90)/7);
      label(ctx,'A '+d.m1+'kg',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'B '+d.m2+'kg',12,36,{size:12,mono:true,align:'left',color:TOK.s2});
      const HIT=1.0;let tt=t<0?0:Math.min(t,2.2);
      if(t>=0&&t<2.2)t+=dt*(reduced?2.2:0.8);
      if(tt<HIT){ // incoming
        const f=1-tt/HIT;const ax=mx-d.u1[0]*px*f*1.4,ay=my+d.u1[1]*px*f*1.4,bx=mx-d.u2[0]*px*f*1.4,by=my+d.u2[1]*px*f*1.4;
        puck(ctx,ax,ay,11,TOK.s1,{cap:'A'});puck(ctx,bx,by,11,TOK.s2,{cap:'B'});
        warrow(ctx,ax,ay,d.u1[0],d.u1[1],px*0.7,TOK.s1,{width:2});warrow(ctx,bx,by,d.u2[0],d.u2[1],px*0.7,TOK.s2,{width:2});
      }else{ // coupled
        const f=(tt-HIT);const px2=mx+d.v[0]*px*f*1.2,py2=my-d.v[1]*px*f*1.2;
        puck(ctx,px2,py2,14,TOK.teal,{cap:'A+B'});
        if(g.mag>0.05)warrow(ctx,px2,py2,d.v[0],d.v[1],px*0.9,TOK.coral,{width:3,label:fmt(d.speed,2)});
      }
      if(t<0&&g.mag>0.05)warrow(ctx,mx,my,g.vec[0],g.vec[1],px*0.9,TOK.coral,{width:3,dash:[5,4],label:fmt(g.mag,1)});
      env.st.setCaption(t<0?'Set the arrow for where the stuck pair heads, then check and run.':tt<HIT?'Closing in.':'Coupled, gliding off along the diagonal.');},
    graph(ctx,w,h){
      const pA=pvec(d.m1,d.u1),pB=pvec(d.m2,d.u2),tot=vadd(pA,pB);
      const R=Math.max(vmag(pA),vmag(tot),vmag(pB))*1.25;
      const g2=vdiag(ctx,w,h,{range:R,xl:'momentum across',yl:'momentum up'});
      g2.arrow(0,0,pA[0],pA[1],TOK.s1,{width:2.5,lab:'A'});
      g2.arrow(pA[0],pA[1],tot[0],tot[1],TOK.s2,{width:2.5,lab:'B'});
      g2.arrow(0,0,tot[0],tot[1],TOK.coral,{width:3,lab:'total'});
    }};
}

// 3. the right angle: equal masses, one at rest, always leave 90 apart
function makeRight(env){
  let d=null,ga=0,t=-1,solved=false,set=false;
  const ar=rangeRow(env.controls,{id:'tang',label:'Struck puck direction',min:-180,max:180,step:1,value:0,show:v=>fmt(v,0)+'°',onInput:v=>{ga=v;set=true;}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Run the shot',()=>{if(solved)t=0;else env.msg('Set the struck puck’s direction and check it first.',null);},{id:'run'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  function reset(){d=env.ds();ga=0;t=-1;solved=false;set=false;ar.set(0);render();}
  function render(){statLine(stats,[['cue in',fmt(d.u,0)+' →'],['cue deflects','+'+d.defl+'°'],['your answer',set?fmt(ga,0)+'°':'—'],['they must be','90° apart']]);}
  function check(){
    if(!set){env.msg('Slide the dial to aim the struck puck first.',null);return;}
    const da=angGap(ga,d.targetAng);render();
    if(da<=3){solved=true;t=0;env.msg(`The struck puck goes ${fmt(d.targetAng,0)} degrees, and you set ${fmt(ga,0)}. Your puck turned up ${d.defl}, so the struck one sits ${d.defl}−90, a clean right angle away.`,true);}
    else env.msg(`${fmt(ga,0)} degrees is ${fmt(da,0)} off. Your puck deflected up ${d.defl}°. A right angle from there is ${d.defl}−90 = ${fmt(d.targetAng,0)}°.`,false);
  }
  return{reset,
    hint:()=>[[`Cue deflects up by`,d.defl+'°'],[`The two paths make`,'90°'],[`Struck puck = ${d.defl} − 90`,fmt(d.targetAng,0)+'°'],[`Struck puck speed = ${d.u} × sin ${d.defl}`,fmt(vmag(d.o.b),2)]],
    scene(ctx,w,h,dt){
      tableBg(ctx,w,h);const hx=w*0.46,hy=h*0.54,px=Math.min(20,(Math.min(w,h)-90)/6);
      label(ctx,'cue in '+d.u+' →',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'deflects +'+d.defl+'°',12,36,{size:12,mono:true,align:'left',color:TOK.muted});
      let tt=t<0?0:Math.min(t,2.2);if(t>=0&&t<2.2)t+=dt*(reduced?2.2:0.8);const HIT=1.0;
      if(tt<HIT){const f=1-tt/HIT;const ax=hx-d.u*px*f*1.5;
        puck(ctx,ax,hy,12,TOK.s1,{cap:'you'});warrow(ctx,ax,hy,d.u,0,px*0.7,TOK.s1,{width:2});
        puck(ctx,hx,hy,12,TOK.s2,{cap:'still'});
      }else{const f=tt-HIT;
        const a=d.o.a,b=d.o.b;
        const ax=hx+a[0]*px*f,ay=hy-a[1]*px*f,bx=hx+b[0]*px*f,by=hy-b[1]*px*f;
        puck(ctx,ax,ay,12,TOK.s1,{cap:'you'});puck(ctx,bx,by,12,TOK.s2,{cap:'hit'});
        warrow(ctx,hx,hy,a[0],a[1],px,TOK.s1,{width:2.5});warrow(ctx,hx,hy,b[0],b[1],px,TOK.s2,{width:2.5});
        rightAngleMark(ctx,hx,hy,Math.atan2(-a[1],a[0]),Math.atan2(-b[1],b[0]),TOK.coral);
      }
      // the learner's predicted ray (ghost) before running
      if(t<0&&set){const gv=vpolar(d.u,ga);warrow(ctx,hx,hy,gv[0],gv[1],px*0.8,TOK.coral,{width:2.5,dash:[5,4],label:fmt(ga,0)+'°'});}
      env.st.setCaption(t<0?'Aim the struck puck with the dial, then check and run.':tt<HIT?'The cue closes in.':'Off at a right angle, every time.');},
    graph(ctx,w,h){
      const R=d.u*1.2,g2=vdiag(ctx,w,h,{range:R,xl:'velocity across',yl:'velocity up'});
      g2.arrow(0,0,d.u,0,TOK.muted,{width:2,dash:[4,4],lab:'cue in'});
      g2.arrow(0,0,d.o.a[0],d.o.a[1],TOK.s1,{width:3,lab:'you'});
      g2.arrow(0,0,d.o.b[0],d.o.b[1],TOK.s2,{width:3,lab:'hit'});
      if(set){const gv=vpolar(d.u*0.6,ga);g2.arrow(0,0,gv[0],gv[1],TOK.coral,{width:2,dash:[4,3]});}
    }};
}
