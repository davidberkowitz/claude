// Finds the seeds that make each Level 5 data set teach what its lesson intends, using the same generators as the page.
// Prints the seeds in lessons.js: repeat 1,8,8,1; range 108,1105,2123,3118; outlier 26,122,222,322; drag 31,81,136,181.
// usage: node find_seeds.js
const fs=require('fs');require('vm').runInThisContext(fs.readFileSync(__dirname+'/data.js','utf8'));
const out={};
// L1: a single reading misleads (>0.045 off), sixteen average well (<0.012 off); alternate high and low first readings
{const H=[1.8,3.2,5.0,7.5],want=[1,-1,-1,1],seeds=[];
 H.forEach((h,i)=>{const t0=Math.sqrt(2*h/GRAV);for(let s=1;s<5000;s++){const r=readings(s,t0,0.06,16);const e1=r[0]-t0,m=mean(r)-t0;if(Math.sign(e1)===want[i]&&Math.abs(e1)>0.045&&Math.abs(e1)<0.09&&Math.abs(m)<0.012&&Math.abs(mean(r.slice(0,4))-t0)>0.02){seeds.push(s);break;}}});out.repeat=seeds;}
// L2: nothing special, but report the least-squares answer and how a plain guess scores
{const P=[[0.020,0.8,0.5],[0.015,-0.6,0.6],[0.025,1.2,0.5],[0.012,0.4,0.4]];out.bestfit=P.map((p,i)=>{const s=11+i*7,pts=springData(s,p[0],p[1],p[2],9),f=lsq(pts);const guess=sqMiss(pts,p[0]*0.5,0);return{seed:s,slope100:+(f.slope*100).toFixed(3),icpt:+f.icpt.toFixed(3),minMiss:+sqMiss(pts,f.slope,f.icpt).toFixed(3),trueMiss:+sqMiss(pts,p[0],p[1]).toFixed(3),startMiss:+guess.toFixed(1)};});}
// L3: the bad dot should tilt the slope by 8 percent or more, the rest should agree with the true speed within 2.5 percent, and no honest dot should look odd
{const P=[[1.5,0.12,7,3.0],[2.0,0.12,6,-3.5],[1.0,0.10,-1,0],[0.8,0.08,7,2.0]];out.outlier=P.map((p,i)=>{for(let s=21+i*100;s<21+i*100+3000;s++){const pts=trainData(s,p[0],p[1],p[2],p[3]);const all=lsq(pts),good=lsq(pts.filter((_,k)=>k!==p[2]));const eAll=100*Math.abs(all.slope-p[0])/p[0],eGood=100*Math.abs(good.slope-p[0])/p[0];
   const gl=lsq(pts.filter((_,k)=>k!==p[2]));const res=pts.filter((_,k)=>k!==p[2]).map(q=>Math.abs(q[1]-(gl.slope*q[0]+gl.icpt)));
   const ok=p[2]<0?(Math.max(...res)>1.4*p[1]&&Math.max(...res)<1.9*p[1]&&eGood<2.5):(eAll>=8&&eGood<2.5&&Math.max(...res)<1.3*p[1]);
   if(ok)return{seed:s,errAll:+eAll.toFixed(1),errGood:+eGood.toFixed(1),maxGoodRes:+Math.max(...res).toFixed(2)};}return null;});}
// L4: the hidden measurement at the target weight lands 0.9 to 1.4 typical gaps from the fitted line
{const P=[[0.020,0.6,0.5,1000],[0.015,-0.4,0.45,1100],[0.025,0.8,0.6,900],[0.012,0.3,0.35,1200]],found=[];
 P.forEach((p,i)=>{for(let s=100+i*1000;s<100+i*1000+4000;s++){const pts=springData(s,p[0],p[1],p[2],8),f=lsq(pts),sg=typicalGap(pts);const m=p[1]+p[0]*p[3]+p[2]*gauss(rng(s+7)),pred=f.slope*p[3]+f.icpt,d=Math.abs(m-pred);if(sg>0.8*p[2]&&sg<1.25*p[2]&&d>0.9*sg&&d<1.4*sg){found.push({seed:s,gap:+sg.toFixed(3),pred:+pred.toFixed(2),meas:+m.toFixed(2),off:+d.toFixed(2),needMin:+d.toFixed(2),max:+(3.5*sg).toFixed(2)});break;}}});out.range=found;}
// L5: pick seeds so the dot before the crossing is under 4.7 percent and the one after is over 5.3 percent, and it stays crossed
{out.drag=[6,9,18,24].map((vt,i)=>{for(let s=31+i*50;s<31+i*50+2000;s++){const pts=dragData(s,vt);const off=pts.map(p=>100*(4.9*p[0]*p[0]-p[1])/(4.9*p[0]*p[0]));const fb=off.findIndex(o=>o>5);if(fb<1)continue;const stays=off.slice(fb).every(o=>o>5);const mono=off.slice(0,fb).every(o=>o<5);if(stays&&mono&&off[fb-1]<4.7&&off[fb]>5.3)return{vt,seed:s,lastGood:pts[fb-1][0],firstBad:pts[fb][0],offLast:+off[fb-1].toFixed(2),offFirst:+off[fb].toFixed(2)};}return null;});}
// L6: right shape is straight (r2 high), wrong shapes are not
{const D=[['sqrt',2.0,[0.25,0.5,0.75,1,1.25,1.5,1.75,2]],['square',4.9,[0.2,0.4,0.6,0.8,1,1.2,1.4,1.6]],['recip',12,[2,3,4,5,6,7,8,9]],['line',0.02,[100,200,300,400,500,600,700,800]]];
 out.shape=D.map((d,i)=>{const s=41+i,pts=shapeData(s,d[0],d[1],d[2],0.02);const r2={};for(const k of Object.keys(SHAPES))r2[k]=+lsq(pts.map(p=>[SHAPES[k](p[0]),p[1]])).r2.toFixed(4);return{kind:d[0],seed:s,r2};});}
console.log(JSON.stringify(out,null,1));
