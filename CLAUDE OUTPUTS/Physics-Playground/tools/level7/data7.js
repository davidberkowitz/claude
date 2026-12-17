// ---- data: seeded noise, so every learner and every test sees the same measurements ----
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0;while(u===0)u=r();const v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length;
function lsq(pts){const mx=mean(pts.map(p=>p[0])),my=mean(pts.map(p=>p[1]));let sxx=0,sxy=0,syy=0;for(const p of pts){sxx+=(p[0]-mx)*(p[0]-mx);sxy+=(p[0]-mx)*(p[1]-my);syy+=(p[1]-my)*(p[1]-my);}const slope=sxy/sxx;return{slope,icpt:my-slope*mx,mx,my,r2:sxy*sxy/(sxx*syy)};}
// how much energy one gram of each thing needs to warm by one degree, in joules
const CAP={water:4.2,oil:2.0,aluminium:0.90,copper:0.39,ice:2.1};
// joules to melt one gram of ice, all of it spent with no temperature change at all
const LAT=334;
// a thermometer reads the truth plus a wobble of a few tenths of a degree, the same wobble every time for a given reading
function therm(seed,k,T,sd){const r=rng((seed*613+k*7717)>>>0);return T+(sd||0.3)*gauss(r);}
// 1. pour two lots of water together: the energy one loses is the energy the other gains
const mixT=(m1,T1,m2,T2)=>(m1*T1+m2*T2)/(m1+m2);
// 5. cooling to the room: the gap left over halves every `half` minutes, whatever it started at
const coolAt=(T0,room,half,t)=>room+(T0-room)*Math.pow(0.5,t/half);
// 6. heat leaking through a wall: thicker wall, slower leak, in exact proportion
const leakW=(k,A,dT,mm)=>k*A*dT/(mm/1000);
