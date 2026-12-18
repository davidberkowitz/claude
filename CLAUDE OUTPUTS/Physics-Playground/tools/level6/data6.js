// ---- data: seeded noise, so every learner and every test sees the same measurements ----
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0;while(u===0)u=r();const v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length;
function lsq(pts){const mx=mean(pts.map(p=>p[0])),my=mean(pts.map(p=>p[1]));let sxx=0,sxy=0,syy=0;for(const p of pts){sxx+=(p[0]-mx)*(p[0]-mx);sxy+=(p[0]-mx)*(p[1]-my);syy+=(p[1]-my)*(p[1]-my);}const slope=sxy/sxx;return{slope,icpt:my-slope*mx,mx,my,r2:sxy*sxy/(sxx*syy)};}
const sqMiss=(pts,m,b)=>sum(pts.map(p=>{const e=p[1]-(m*p[0]+b);return e*e;}));
// 1. a hidden resistor: current = voltage / resistance, read on a meter that wobbles by about 1.5 percent
function ammeter(seed,R,V,k){const r=rng((seed*977+k*7919)>>>0);return (V/R)*(1+0.015*gauss(r));}
// 5. a real battery: terminal voltage = no-load voltage - internal resistance x current, plus meter wobble
function battData(seed,E,r0,n){const r=rng(seed>>>0),pts=[];for(let i=1;i<=n;i++){const I=i/10;pts.push([I,E-r0*I+0.012*E*gauss(r)]);}return pts;}
// 3. two paths side by side
const par=(a,b)=>1/(1/a+1/b);
