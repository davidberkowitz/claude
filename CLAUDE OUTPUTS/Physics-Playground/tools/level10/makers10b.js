// 4. burst apart: pieces fly, their momentum arrows close a loop to zero
function makeBurst(env){
  let d=null,g={mag:0,ang:0,vec:[0,0]},t=-1,solved=false;
  const pin=polarInput(env.controls,{magMax:9,onInput:v=>{g=v;}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Set it off',()=>{if(solved)t=0;else env.msg('Set the third arrow and check it first.',null);},{id:'run'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  function reset(){d=env.ds();g={mag:0,ang:0,vec:[0,0]};t=-1;solved=false;pin.reset();render();}
  function render(){statLine(stats,[['piece 1','('+d.p1+')'],['piece 2','('+d.p2+')'],['your size',fmt(g.mag,1)],['your angle',fmt(g.ang,0)+'°'],['answer',fmt(d.mag,2)]]);}
  function check(){
    const dm=Math.abs(g.mag-d.mag),da=angGap(g.ang,d.ang);render();
    if(dm<=d.mag*0.04&&da<=4){solved=true;t=0;env.msg(`Piece three is ${fmt(d.mag,2)} at ${fmt(d.ang,0)} degrees, and you set ${fmt(g.mag,1)} at ${fmt(g.ang,0)}. It stood still, so the three momentum arrows must add to zero: ${-d.p1[0]-d.p2[0]} across and ${-d.p1[1]-d.p2[1]} up.`,true);}
    else env.msg(`Size ${dm<=d.mag*0.04?'close':'off'}, direction ${da<=4?'close':'off by '+fmt(da,0)+'°'}. The three pieces add to zero, so piece three is minus the sum of the other two: (${-d.p1[0]-d.p2[0]}, ${-d.p1[1]-d.p2[1]}).`,false);
  }
  return{reset,
    hint:()=>[[`Piece 1 momentum`,'('+d.p1+')'],[`Piece 2 momentum`,'('+d.p2+')'],[`Three add to zero, so piece 3`,'('+d.p3+')'],[`Size and angle`,fmt(d.mag,2)+' at '+fmt(d.ang,0)+'°']],
    scene(ctx,w,h,dt){
      tableBg(ctx,w,h);const cx=w*0.5,cy=h*0.5,px=Math.min(13,(Math.min(w,h)-80)/12);
      let tt=t<0?0:Math.min(t,2);if(t>=0&&t<2)t+=dt*(reduced?2:0.7);
      const f=tt*1.3;
      if(tt<0.03){puck(ctx,cx,cy,16,TOK.teal);label(ctx,'at rest',cx,cy+30,{size:12,color:TOK.muted});}
      else{
        const q1=[cx+d.p1[0]*px*f,cy-d.p1[1]*px*f],q2=[cx+d.p2[0]*px*f,cy-d.p2[1]*px*f],q3=[cx+d.p3[0]*px*f,cy-d.p3[1]*px*f];
        puck(ctx,q1[0],q1[1],10,TOK.s1,{cap:'1'});puck(ctx,q2[0],q2[1],10,TOK.s2,{cap:'2'});puck(ctx,q3[0],q3[1],10,TOK.coral,{cap:'3'});
        warrow(ctx,cx,cy,d.p1[0],d.p1[1],px*0.9,TOK.s1,{width:2});warrow(ctx,cx,cy,d.p2[0],d.p2[1],px*0.9,TOK.s2,{width:2});
        warrow(ctx,cx,cy,d.p3[0],d.p3[1],px*0.9,TOK.coral,{width:2.5});
      }
      if(t<0&&g.mag>0.05)warrow(ctx,cx,cy,g.vec[0],g.vec[1],px*0.9,TOK.coral,{width:3,dash:[5,4],label:fmt(g.mag,1)});
      env.st.setCaption(t<0?'Two pieces are known. Aim the third so the three add to nothing.':tt<0.03?'Sitting still.':'Flying apart — the three arrows cancel.');},
    graph(ctx,w,h){
      const R=Math.max(vmag(d.p1),vmag(d.p2),vmag(d.p3))*1.3;
      const g2=vdiag(ctx,w,h,{range:R,xl:'momentum across',yl:'momentum up'});
      // tip to tail loop back to origin
      let a=[0,0];const b=vadd(a,d.p1);g2.arrow(a[0],a[1],b[0],b[1],TOK.s1,{width:2.5,lab:'1'});
      const c=vadd(b,d.p2);g2.arrow(b[0],b[1],c[0],c[1],TOK.s2,{width:2.5,lab:'2'});
      g2.arrow(c[0],c[1],0,0,TOK.coral,{width:2.5,lab:'3'});
    }};
}

// 5. off the cushion: a wall flips the into-wall part, keeps the along-wall part
function makeCushion(env){
  let d=null,ga=0,t=-1,solved=false,set=false;
  const ar=rangeRow(env.controls,{id:'oang',label:'Bounce direction',min:-180,max:180,step:1,value:0,show:v=>fmt(v,0)+'°',onInput:v=>{ga=v;set=true;}});
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Drop it in',()=>{if(solved)t=0;else env.msg('Set the bounce direction and check it first.',null);},{id:'run'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  function reset(){d=env.ds();ga=0;t=-1;solved=false;set=false;ar.set(0);render();}
  function render(){statLine(stats,[['comes in at',fmt(d.ang0,0)+'°'],['speed',fmt(d.u,1)],['your answer',set?fmt(ga,0)+'°':'—'],['the wall is','the bottom rail']]);}
  function check(){
    if(!set){env.msg('Set the bounce direction first.',null);return;}
    const da=angGap(ga,d.out);render();
    if(da<=3){solved=true;t=0;env.msg(`It leaves at ${fmt(d.out,0)} degrees, and you set ${fmt(ga,0)}. The rail runs across, so the across part stays and the up-down part flips sign: ${fmt(d.ang0,0)} becomes ${fmt(d.out,0)}.`,true);}
    else env.msg(`${fmt(ga,0)} is ${fmt(da,0)}° off. The bottom rail flips only the up-down part. Coming in at ${fmt(d.ang0,0)}°, it leaves at ${fmt(d.out,0)}°.`,false);
  }
  return{reset,
    hint:()=>[[`Across part (stays)`,fmt(d.u*Math.cos(d.ang0*Math.PI/180),2)],[`Up-down part (flips)`,fmt(d.u*Math.sin(d.ang0*Math.PI/180),2)+' → '+fmt(-d.u*Math.sin(d.ang0*Math.PI/180),2)],[`So the angle flips sign`,fmt(d.ang0,0)+'° → '+fmt(d.out,0)+'°'],[`Speed is unchanged`,fmt(d.u,2)]],
    scene(ctx,w,h,dt){
      tableBg(ctx,w,h);const wallY=h*0.8;
      ctx.fillStyle=TOK.ink;ctx.fillRect(0,wallY,w,h-wallY);
      label(ctx,'cushion',w-10,wallY+15,{size:11,color:'#fff',align:'right',weight:700});
      const hx=w*0.5,px=Math.min(18,(Math.min(w,h)-80)/6);
      let tt=t<0?0:Math.min(t,2.2);if(t>=0&&t<2.2)t+=dt*(reduced?2.2:0.8);const HIT=1.0;
      const vin=vpolar(d.u,d.ang0),vout=vpolar(d.u,d.out);
      // incoming line toward (hx,wallY)
      const sx=hx-vin[0]*px*1.4,sy=wallY+vin[1]*px*1.4; // start up-left/right of wall
      if(tt<HIT){const f=1-tt/HIT;const x=hx-vin[0]*px*1.4*f,y=wallY+vin[1]*px*1.4*f;
        puck(ctx,x,y,12,TOK.teal);warrow(ctx,x,y,vin[0],vin[1],px*0.8,TOK.s1,{width:2.5});
      }else{const f=tt-HIT;const x=hx+vout[0]*px*1.2*f,y=wallY-vout[1]*px*1.2*f;
        puck(ctx,x,y,12,TOK.teal);warrow(ctx,x,y,vout[0],vout[1],px*0.8,TOK.s2,{width:2.5});
      }
      // ghost of the learner's predicted bounce
      if(t<0&&set){const gv=vpolar(d.u,ga);warrow(ctx,hx,wallY,gv[0],gv[1],px*0.8,TOK.coral,{width:2.5,dash:[5,4],label:fmt(ga,0)+'°'});}
      label(ctx,'in '+fmt(d.ang0,0)+'°',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      env.st.setCaption(t<0?'Where does it leave the cushion? Set the dial, check, then drop it in.':tt<HIT?'Falling toward the rail.':'Bounced — across part kept, up-down part flipped.');},
    graph(ctx,w,h){
      const R=d.u*1.2,g2=vdiag(ctx,w,h,{range:R,xl:'velocity across',yl:'velocity up'});
      const vin=vpolar(d.u,d.ang0),vout=vpolar(d.u,d.out);
      g2.arrow(0,0,vin[0],vin[1],TOK.s1,{width:3,lab:'in'});
      g2.arrow(0,0,vout[0],vout[1],TOK.s2,{width:3,lab:'out'});
      g2.arrow(0,0,vin[0],0,TOK.muted,{width:1.5,dash:[3,3]});
    }};
}

// 6. the vector ledger: capstone, graded on the learner's own averaged gate readings
function makeLedger2(env){
  let d=null,g={mag:0,ang:0,vec:[0,0]},t=-1,solved=false,reads=[];
  const pin=polarInput(env.controls,{magMax:8,onInput:v=>{g=v;}});
  const tbl=el('div',{class:'ledger'});env.controls.append(tbl);
  const row=el('div',{class:'btnrow'});env.controls.append(row);
  button(row,'Take a reading',takeReading,{id:'read'});
  button(row,'Check my answer',check,{primary:true,id:'check'});
  button(row,'Start over',()=>{env.msg('',null);reset();},{id:'clear'});
  const stats=el('p',{class:'stats',id:'stats'});env.controls.append(stats);
  function reset(){d=env.ds();g={mag:0,ang:0,vec:[0,0]};t=-1;solved=false;reads=[];pin.reset();drawTable();render();}
  function drawTable(){
    const rows=reads.map((r,i)=>el('div',{class:'lrow'},el('span',{},'#'+(i+1)),el('span',{class:'mono'},'('+fmt(r[0],2)+', '+fmt(r[1],2)+')')));
    const avg=reads.length?[mean(reads.map(r=>r[0])),mean(reads.map(r=>r[1]))]:[0,0];
    tbl.replaceChildren(el('div',{class:'lhead'},'puck 2 velocity, gate reading'),...rows,
      el('div',{class:'lrow lavg'},el('span',{},'average'),el('span',{class:'mono'},reads.length?'('+fmt(avg[0],2)+', '+fmt(avg[1],2)+')':'—')));
  }
  function takeReading(){const r=d.read();reads.push(r);drawTable();env.msg(`Reading ${reads.length}: puck 2 goes (${fmt(r[0],2)}, ${fmt(r[1],2)}). Readings jitter — take a few and average.`,null);}
  function render(){statLine(stats,[['puck 1',d.m1+'kg'],['puck 2',d.m2+'kg'],['readings',String(reads.length)],['your size',fmt(g.mag,1)],['your angle',fmt(g.ang,0)+'°']]);}
  function check(){
    if(reads.length<2){env.msg('Take at least two readings of puck 2 first, then average and set your arrow.',null);return;}
    const avg=[mean(reads.map(r=>r[0])),mean(reads.map(r=>r[1]))];
    const dm=Math.abs(g.mag-d.speed),da=angGap(g.ang,d.ang);render();
    if(dm<=d.speed*0.08&&da<=6){solved=true;t=0;
      env.msg(`Puck 2 leaves at about ${fmt(d.speed,2)} on ${fmt(d.ang,0)} degrees, and you set ${fmt(g.mag,1)} at ${fmt(g.ang,0)}. Total momentum in was (${fmt(d.pIn[0],2)}, ${fmt(d.pIn[1],2)}); take away puck 1 after, divide by ${d.m2}, and that is what your gate caught.`,true);}
    else env.msg(`Size ${dm<=d.speed*0.08?'close':'off'}, direction ${da<=6?'close':'off by '+fmt(da,0)+'°'}. Momentum in minus puck 1 after, over ${d.m2} kg, is about ${fmt(d.speed,2)} at ${fmt(d.ang,0)}°. Average more readings if yours wander.`,false);
  }
  return{reset,
    hint:()=>[[`Momentum in`,'('+fmt(d.pIn[0],2)+', '+fmt(d.pIn[1],2)+')'],[`Minus puck 1 after (${d.m1}×(${d.v1}))`,'('+fmt(d.pIn[0]-d.m1*d.v1[0],2)+', '+fmt(d.pIn[1]-d.m1*d.v1[1],2)+')'],[`Over ${d.m2} kg = puck 2 velocity`,'('+d.v2.map(x=>fmt(x,2))+')'],[`Size and angle`,fmt(d.speed,2)+' at '+fmt(d.ang,0)+'°']],
    scene(ctx,w,h,dt){
      tableBg(ctx,w,h);const cx=w*0.42,cy=h*0.5,px=Math.min(15,(Math.min(w,h)-90)/7);
      label(ctx,'1: '+d.m1+'kg',12,18,{size:12,mono:true,align:'left',color:TOK.s1});
      label(ctx,'2: '+d.m2+'kg',12,36,{size:12,mono:true,align:'left',color:TOK.s2});
      // a gate box near where puck 2 exits
      const gx=cx+d.v2[0]*px*1.4,gy=cy-d.v2[1]*px*1.4;
      ctx.setLineDash([4,3]);ctx.strokeStyle=TOK.coral;ctx.lineWidth=2;ctx.strokeRect(gx-20,gy-20,40,40);ctx.setLineDash([]);
      label(ctx,'gate',gx,gy-26,{size:10,color:TOK.coral,weight:700});
      let tt=t<0?0:Math.min(t,2.2);if(t>=0&&t<2.2)t+=dt*(reduced?2.2:0.8);const HIT=1.0;
      if(tt<HIT){const f=1-tt/HIT;
        const a=[cx-d.u1[0]*px*f*1.3,cy+d.u1[1]*px*f*1.3],b=[cx-d.u2[0]*px*f*1.3,cy+d.u2[1]*px*f*1.3];
        puck(ctx,a[0],a[1],11,TOK.s1,{cap:'1'});puck(ctx,b[0],b[1],11,TOK.s2,{cap:'2'});
        warrow(ctx,a[0],a[1],d.u1[0],d.u1[1],px*0.7,TOK.s1,{width:2});if(vmag(d.u2)>0.05)warrow(ctx,b[0],b[1],d.u2[0],d.u2[1],px*0.7,TOK.s2,{width:2});
      }else{const f=tt-HIT;
        const a=[cx+d.v1[0]*px*f*1.3,cy-d.v1[1]*px*f*1.3],b=[cx+d.v2[0]*px*f*1.3,cy-d.v2[1]*px*f*1.3];
        puck(ctx,a[0],a[1],11,TOK.s1,{cap:'1'});puck(ctx,b[0],b[1],11,TOK.s2,{cap:'2'});
        warrow(ctx,cx,cy,d.v1[0],d.v1[1],px*0.7,TOK.s1,{width:2});warrow(ctx,cx,cy,d.v2[0],d.v2[1],px*0.7,TOK.s2,{width:2});
      }
      if(t<0&&g.mag>0.05)warrow(ctx,gx,gy,g.vec[0],g.vec[1],px*0.7,TOK.coral,{width:3,dash:[5,4],label:fmt(g.mag,1)});
      env.st.setCaption(t<0?'Read puck 2 at the gate a few times, average, and set your arrow for its true velocity.':tt<HIT?'Both pucks closing in.':'Puck 2 slides out through the gate.');},
    graph(ctx,w,h){
      const pIn=d.pIn,p1out=pvec(d.m1,d.v1),p2out=pvec(d.m2,d.v2);
      const R=Math.max(vmag(pIn),vmag(p1out),vmag(p2out))*1.3;
      const g2=vdiag(ctx,w,h,{range:R,xl:'momentum across',yl:'momentum up'});
      g2.arrow(0,0,pIn[0],pIn[1],TOK.muted,{width:2.5,dash:[5,4],lab:'in'});
      g2.arrow(0,0,p1out[0],p1out[1],TOK.s1,{width:2.5,lab:'1 out'});
      g2.arrow(p1out[0],p1out[1],pIn[0],pIn[1],TOK.coral,{width:2.5,lab:'2 out'});
      if(reads.length>=2){const avg=[mean(reads.map(r=>r[0])),mean(reads.map(r=>r[1]))];const pg=pvec(d.m2,avg);
        g2.arrow(p1out[0],p1out[1],p1out[0]+pg[0],p1out[1]+pg[1],TOK.teal,{width:2,dash:[3,3]});}
    }};
}
