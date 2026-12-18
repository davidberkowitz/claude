
// 4. range: predict with a plus or minus, then test it against a new reading
function makeRange(env){
  let pts=[],f=null,gap=1,d=null,pr=0,mr=null,rv=0.2,last=null,shown=0;
  const rr=rangeRow(env.controls,{id:'plusminus',label:'Plus or minus',min:0,max:4,step:0.05,value:0.2,show:v=>'± '+fmt(v,2)+' cm',onInput:v=>{rv=v;}});
  const info=el('p',{class:'stats',id:'rangeinfo'});env.controls.append(info);
  button(env.controls,'Test it',check,{primary:true,id:'check'});
  function reset(){d=env.ds();pts=springData(d.seed,d.k,d.a,d.sd,8);f=lsq(pts);gap=typicalGap(pts);pr=f.slope*d.W+f.icpt;mr=rng(d.seed+7);last=null;shown=0;rv=0.2;rr.set(0.2);statLine(info,[['prediction at '+d.W+' g',fmt(pr,1)+' cm'],['typical gap',fmt(gap,2)+' cm']]);}
  function check(){const m=+(d.a+d.k*d.W+d.sd*gauss(mr)).toFixed(2),inside=Math.abs(m-pr)<=rv,wide=rv>3.5*gap;last={m,ok:inside&&!wide};
    if(!inside)env.msg(`The spring stretched ${fmt(m,1)} cm. Your range ${fmt(pr-rv,1)} to ${fmt(pr+rv,1)} cm missed it. A range that is too narrow will miss a new reading.`,false);
    else if(wide)env.msg(`The reading, ${fmt(m,1)} cm, is inside your range, but ± ${fmt(rv,2)} cm is more than 3.5 typical gaps wide. A range that wide says almost nothing. Narrow it.`,false);
    else env.msg(`The spring stretched ${fmt(m,1)} cm, inside your range of ${fmt(pr-rv,1)} to ${fmt(pr+rv,1)} cm. And the range is narrow enough to be useful.`,true);}
  return{reset,
    scene(ctx,w,h,dt){ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);const nat=6,cm=(h*0.86)/37,top=h*0.06,px=w*0.3,rx=w*0.6,zero=top+nat*cm;
      shown+=((last?last.m:0)-shown)*Math.min(1,dt*5);
      ctx.fillStyle='#f3e2a5';ctx.fillRect(rx,zero,26,30*cm);ctx.strokeStyle='#172529';ctx.lineWidth=1.5;for(let i=0;i<=30;i++){const Y=zero+i*cm,big=i%5===0;ctx.beginPath();ctx.moveTo(rx,Y);ctx.lineTo(rx+(big?14:7),Y);ctx.stroke();if(big)label(ctx,i+' cm',rx+30,Y,{size:11,align:'left',mono:true});}
      ctx.fillStyle='rgba(217,154,43,.35)';ctx.fillRect(rx-12,zero+(pr-rv)*cm,56,2*rv*cm);ctx.strokeStyle=TOK.s2;ctx.lineWidth=2;ctx.strokeRect(rx-12,zero+(pr-rv)*cm,56,Math.max(2,2*rv*cm));label(ctx,'your range',rx-16,zero+pr*cm,{size:11,align:'right',color:TOK.s2});
      ctx.fillStyle='#5a6670';ctx.fillRect(px-50,top-6,100,8);const len=(nat+shown)*cm;ctx.strokeStyle='#7f8a94';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px,top);for(let i=0;i<=100;i++){const u=i/100;ctx.lineTo(px+Math.sin(u*12*Math.PI*2)*14,top+u*len);}ctx.stroke();
      const sy=top+len;ctx.fillStyle='#b98a55';ctx.beginPath();ctx.moveTo(px-20,sy+4);ctx.lineTo(px+20,sy+4);ctx.lineTo(px+26,sy+42);ctx.lineTo(px-26,sy+42);ctx.closePath();ctx.fill();label(ctx,d.W+' g',px,sy+24,{size:11,color:'#ffffff'});
      if(last){ctx.strokeStyle=last.ok?TOK.good:TOK.coral;ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(px,sy);ctx.lineTo(rx+30,zero+last.m*cm);ctx.stroke();ctx.setLineDash([]);}
      label(ctx,'prediction '+fmt(pr,1)+' cm',12,16,{align:'left',size:12,mono:true});if(last)label(ctx,'reading '+fmt(last.m,1)+' cm',12,34,{align:'left',size:12,mono:true,color:last.ok?TOK.good:TOK.coral});
      env.st.setCaption(last?(last.ok?'The reading landed inside a useful range.':'The reading and your range did not work together.'):'Set a range around the prediction, then hang the bag.');},
    graph(ctx,w,h){const g=graph(ctx,w,h,{xl:'weight (g)',yl:'stretch (cm)',xmin:0,xmax:1400,ymin:0,ymax:30,xstep:200,ystep:5});g.clip();
      ctx.fillStyle=TOK.s1Soft;ctx.beginPath();ctx.moveTo(g.px(0),g.py(f.icpt+gap));ctx.lineTo(g.px(1400),g.py(f.icpt+f.slope*1400+gap));ctx.lineTo(g.px(1400),g.py(f.icpt+f.slope*1400-gap));ctx.lineTo(g.px(0),g.py(f.icpt-gap));ctx.closePath();ctx.fill();
      g.line([[0,f.icpt],[1400,f.icpt+f.slope*1400]],TOK.s2,{width:2.5});pts.forEach(p=>g.point(p[0],p[1],TOK.s1,5));
      ctx.strokeStyle=TOK.s2;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(g.px(d.W),g.py(pr-rv));ctx.lineTo(g.px(d.W),g.py(pr+rv));ctx.moveTo(g.px(d.W)-7,g.py(pr-rv));ctx.lineTo(g.px(d.W)+7,g.py(pr-rv));ctx.moveTo(g.px(d.W)-7,g.py(pr+rv));ctx.lineTo(g.px(d.W)+7,g.py(pr+rv));ctx.stroke();
      g.point(d.W,pr,TOK.s2,6,false);if(last)g.point(d.W,last.m,last.ok?TOK.good:TOK.coral,7);g.unclip();label(ctx,'band: one typical gap',g.px(0)+6,g.mt+10,{size:11,color:TOK.muted,align:'left'});},
    hint(){return[['Typical gap = how far the dots usually sit from the line','± '+fmt(gap,2)+' cm'],['A range of about 2 typical gaps holds most readings','± '+fmt(2*gap,2)+' cm'],['Wider than 3.5 typical gaps says almost nothing','limit ± '+fmt(3.5*gap,2)+' cm']];}};
}

// 5. drag: a ball in air breaks the falling rule
function makeDrag(env){
  let pts=[],off=[],d=null,trust=1,lastGood=0,firstBad=0,tt=0;
  const tr=rangeRow(env.controls,{id:'trust',label:'Trust the rule up to',min:0.1,max:2,step:0.1,value:1,show:v=>fmt(v,1)+' s',onInput:v=>{trust=v;}});
  button(env.controls,'Check',check,{primary:true,id:'check'});
  const tw=el('div',{class:'scroll'});env.controls.append(tw);
  const idx=t=>pts.findIndex(p=>Math.abs(p[0]-t)<1e-6);
  function reset(){d=env.ds();pts=dragData(d.seed,d.vt);off=pts.map(p=>100*(4.9*p[0]*p[0]-p[1])/(4.9*p[0]*p[0]));const fb=off.findIndex(o=>o>5);firstBad=pts[fb][0];lastGood=pts[fb-1][0];trust=1;tr.set(1);
    tw.replaceChildren(el('table',{id:'dragtable'},el('thead',{},el('tr',{},...['time (s)','measured (m)','rule says (m)','off by'].map(t=>el('th',{},t)))),el('tbody',{},...pts.map((p,k)=>el('tr',{class:off[k]>5?'bad':''},el('td',{},fmt(p[0],1)),el('td',{},fmt(p[1],2)),el('td',{},fmt(4.9*p[0]*p[0],2)),el('td',{},fmt(off[k],1)+'%'))))));}
  function check(){if(trust<lastGood-1e-9)env.msg(`The rule is still good at ${fmt(lastGood,1)} s, so ${fmt(trust,1)} s is too cautious. Look for the first row that passes 5 percent.`,false);
    else if(trust>firstBad+1e-9)env.msg(`At ${fmt(firstBad,1)} s the rule is already off by ${fmt(off[idx(firstBad)],1)} percent. ${fmt(trust,1)} s trusts the rule too far.`,false);
    else env.msg(`Right. The rule is off by ${fmt(off[idx(lastGood)],1)} percent at ${fmt(lastGood,1)} s and ${fmt(off[idx(firstBad)],1)} percent at ${fmt(firstBad,1)} s, so it is good up to about ${fmt(lastGood,1)} s for this ball.`,true);}
  return{reset,
    scene(ctx,w,h,dt){tt+=dt;const t=Math.min(tt%3.4,2),top=h*0.06,sc=(h*0.86)/20,gx=w*0.3,rx=w*0.5,tx=w*0.78;
      ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);ctx.fillStyle='#f3e2a5';ctx.fillRect(tx,top,26,20*sc);ctx.strokeStyle='#172529';ctx.lineWidth=1.5;for(let i=0;i<=20;i++){const Y=top+i*sc;ctx.beginPath();ctx.moveTo(tx,Y);ctx.lineTo(tx+(i%5===0?14:7),Y);ctx.stroke();if(i%5===0)label(ctx,i+' m',tx+30,Y,{size:11,align:'left',mono:true});}
      const dIdeal=Math.min(20,4.9*t*t),dReal=Math.min(20,dragDist(d.vt,t));circle(ctx,gx,top+dIdeal*sc+8,9,'rgba(0,0,0,0)',TOK.muted,2);label(ctx,'rule',gx,top-0,{size:11,color:TOK.muted});circle(ctx,rx,top+dReal*sc+8,9,TOK.coral,'#172529');label(ctx,d.name,rx,top-0,{size:11});
      const vReal=d.vt*Math.tanh(GRAV*t/d.vt);label(ctx,'time '+fmt(t,2)+' s',12,18,{align:'left',size:13,mono:true});label(ctx,'real speed '+fmt(vReal,1)+' m/s',12,38,{align:'left',size:12,mono:true,color:TOK.coral});label(ctx,'rule speed '+fmt(GRAV*t,1)+' m/s',12,56,{align:'left',size:12,mono:true,color:TOK.muted});
      env.st.setCaption(`The faint ring follows the no-air rule. The ${d.name} falls away from it.`);},
    graph(ctx,w,h){const g=graph(ctx,w,h,{xl:'time (s)',yl:'distance fallen (m)',xmin:0,xmax:2,ymin:0,ymax:20,xstep:0.5,ystep:5});g.clip();
      ctx.fillStyle='rgba(194,69,44,.10)';ctx.fillRect(g.px(trust),g.mt,g.px(2)-g.px(trust),g.ph);const rule=[];for(let i=0;i<=80;i++){const t=2*i/80;rule.push([t,4.9*t*t]);}g.line(rule,TOK.s2,{width:2.5});pts.forEach(p=>g.point(p[0],p[1],TOK.s1,4));g.vline(trust,TOK.coral);g.unclip();
      label(ctx,'rule, no air',g.px(1.45),g.py(4.9*1.45*1.45)-10,{size:11,color:TOK.s2,align:'right'});label(ctx,'not trusted',g.px(2)-6,g.mt+10,{size:11,color:TOK.coral,align:'right'});},
    hint(){return[['Off by = (rule − measured) ÷ rule × 100 percent',''],['Look down the off by column. The red rows are over 5 percent.',''],['The last row at or under 5 percent is the last time to trust the rule','']];}};
}

// 6. straighten: pick the stretch of x that makes the dots straight
function makeStraight(env){
  let pts=[],d=null,mode='x';const T={x:{f:x=>x,l:'x'},square:{f:x=>x*x,l:'x × x'},sqrt:{f:x=>Math.sqrt(x),l:'√x'},recip:{f:x=>1/x,l:'1 ÷ x'}};
  const sg=seg(env.controls,{id:'plot',label:'Plot the dots against',options:[{v:'x',l:'x'},{v:'square',l:'x²'},{v:'sqrt',l:'√x'},{v:'recip',l:'1 ÷ x'}],value:'x',onChange:v=>{mode=v;upd();}});
  const stats=el('p',{class:'stats',id:'straight'});env.controls.append(stats);
  const num=numRow(env.controls,{id:'number',label:'The number in the rule',unit:''});
  button(env.controls,'Check',check,{primary:true,id:'check'});
  const tx=()=>pts.map(p=>[T[mode].f(p[0]),p[1]]);
  function fit(){const q=tx(),f=lsq(q);let sxy=0,sxx=0;q.forEach(p=>{sxy+=p[0]*p[1];sxx+=p[0]*p[0];});return{r2:f.r2,through:sxy/sxx};}
  function upd(){const f=fit();statLine(stats,[['straightness',fmt(f.r2,4)],['slope of the line',fmt(f.through,3)]]);}
  function reset(){d=env.ds();pts=shapeData(d.seed,d.kind,d.c,d.xs,0.02);mode='x';sg.set('x');num.value='';upd();}
  const rightMode=()=>(mode==='x'?'line':mode)===d.kind;
  function check(){const v=parseFloat(num.value),f=fit();
    if(!rightMode()){env.msg(`With this plot the straightness score is ${fmt(f.r2,3)} and the dots still bend. Try another plot and look for the highest score.`,false);return;}
    if(!isFinite(v)){env.msg('The plot is right. Now type the number in the rule. It is the slope of the line, and the table column that stays the same.',null);return;}
    if(Math.abs(v-d.c)/d.c>0.05){env.msg(`The plot is right, but ${fmt(v,3)} is not within 5 percent of the number in the rule. Check the table column that stays the same.`,false);return;}
    env.msg(`Yes: ${d.rule}. The straightness score is ${fmt(f.r2,4)} and your number ${fmt(v,3)} matches.`,true);}
  const dec=v=>fmt(v,Math.abs(v)>=100?0:Math.abs(v)>=10?1:Math.abs(v)>=1?2:3);
  return{reset,
    scene(ctx,w,h){ctx.fillStyle=TOK.panel2;ctx.fillRect(0,0,w,h);const cols=['x','y','y ÷ x','y ÷ x²','y ÷ √x','y × x'],cw=(w-16)/6,rh=Math.min(26,(h-44)/8);
      cols.forEach((c,k)=>label(ctx,c,8+cw*k+cw/2,16,{size:11,color:TOK.muted}));ctx.strokeStyle=TOK.line;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(8,28);ctx.lineTo(w-8,28);ctx.stroke();
      pts.forEach((p,r)=>{const x=p[0],y=p[1],vals=[x,y,y/x,y/(x*x),y/Math.sqrt(x),y*x],yy=44+r*rh;vals.forEach((v,k)=>label(ctx,dec(v),8+cw*k+cw/2,yy,{size:11,mono:true,color:k>=2?TOK.ink:TOK.muted}));});
      env.st.setCaption('Look for the column of numbers that barely changes. That is the number in the rule.');},
    graph(ctx,w,h){const q=tx(),mx=Math.max(...q.map(p=>p[0])),my=Math.max(...q.map(p=>p[1])),nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v))),n=v/p;return(n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p;},xm=nice(mx*1.05),ym=nice(my*1.05);
      const g=graph(ctx,w,h,{xl:T[mode].l,yl:'y',xmin:0,xmax:xm,ymin:0,ymax:ym,xstep:niceStep(xm,5),ystep:niceStep(ym,4),ml:52});g.clip();const f=fit();g.line([[0,0],[xm,f.through*xm]],TOK.s2,{width:2.5});q.forEach(p=>g.point(p[0],p[1],TOK.s1,5));g.unclip();},
    hint(){return[['Plot y against x. Do the dots curve up, curve over, or dive and flatten?',''],['Curves up and gets steeper: try x². Curves over: try √x. Dives and flattens: try 1 ÷ x.',''],['Already straight from the start: the plain x plot is right','']];}};
}
