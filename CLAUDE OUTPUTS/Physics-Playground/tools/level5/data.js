// ---- data: seeded noise, so every learner and every test sees the same measurements ----
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0;while(u===0)u=r();const v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length;
const spread=a=>{const m=mean(a);return Math.sqrt(sum(a.map(x=>(x-m)*(x-m)))/(a.length-1));};
function lsq(pts){const mx=mean(pts.map(p=>p[0])),my=mean(pts.map(p=>p[1]));let sxx=0,sxy=0,syy=0;for(const p of pts){sxx+=(p[0]-mx)*(p[0]-mx);sxy+=(p[0]-mx)*(p[1]-my);syy+=(p[1]-my)*(p[1]-my);}const slope=sxy/sxx;return{slope,icpt:my-slope*mx,mx,my,r2:sxy*sxy/(sxx*syy)};}
const sqMiss=(pts,m,b)=>sum(pts.map(p=>{const e=p[1]-(m*p[0]+b);return e*e;}));
const typicalGap=pts=>{const f=lsq(pts);return Math.sqrt(sqMiss(pts,f.slope,f.icpt)/(pts.length-2));};
const GRAV=9.8;
// 1. repeated timings of a fall from a hidden height, with a hand-timed wobble
function readings(seed,t0,sd,n){const r=rng(seed),out=[];for(let i=0;i<n;i++)out.push(t0+sd*gauss(r));return out;}
// 2 and 4. a spring: stretch = start + slope x weight, plus scatter
function springData(seed,slope,start,sd,count){const r=rng(seed),pts=[];for(let i=1;i<=count;i++){const w=i*100;pts.push([w,start+slope*w+sd*gauss(r)]);}return pts;}
// 3. a toy train: distance = speed x time, with one run knocked off by a known cause
function trainData(seed,speed,sd,bad,shift){const r=rng(seed),pts=[];for(let t=1;t<=8;t++){let y=speed*t+sd*gauss(r);if(t-1===bad)y+=shift;pts.push([t,y]);}return pts;}
// 5. a ball falling through air: distance = (top speed squared / g) x ln cosh(g t / top speed), plus a little scatter
function dragDist(vt,t){return vt*vt/GRAV*Math.log(Math.cosh(GRAV*t/vt));}
function dragData(seed,vt){const r=rng(seed),pts=[];for(let i=1;i<=20;i++){const t=i/10;pts.push([t,dragDist(vt,t)*(1+0.003*gauss(r))]);}return pts;}
// 6. four shapes hiding in noisy data
const SHAPES={square:x=>x*x,sqrt:x=>Math.sqrt(x),recip:x=>1/x,line:x=>x};
function shapeData(seed,kind,c,xs,noise){const r=rng(seed);return xs.map(x=>[x,c*SHAPES[kind](x)*(1+noise*gauss(r))]);}
