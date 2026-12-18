// ---- data: seeded noise, so every learner and every test sees the same measurements ----
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0;while(u===0)u=r();const v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length;
// moment of inertia of point masses on a light frame: add up mass x distance squared, for every mass
const inertia=(ms,rs)=>sum(ms.map((m,i)=>m*rs[i]*rs[i]));
// angular momentum is moment of inertia times spin rate
const angMom=(I,w)=>I*w;
const KEr=(I,w)=>0.5*I*w*w;
// 1. two equal weights on a light bar, each a distance r from the middle
const barI=(m,r)=>2*m*r*r;
// 2. a skater: a body plus two weights in the hands, pulled in or pushed out
const skaterI=(Ib,m,r)=>Ib+2*m*r*r;
const skaterW=(Ib,m,r1,w1,r2)=>skaterI(Ib,m,r1)*w1/skaterI(Ib,m,r2);
// 3. a steady push at a distance from the axle for a time: spin gained = force x distance x time / inertia
const pushW=(I,F,r,t)=>F*r*t/I;
// 4. a lump of clay dropped onto a turntable and sticking at radius r
const clayW=(I0,w0,m,r)=>I0*w0/(I0+m*r*r);
// 5. an orbit: speed x distance from the sun stays the same
const orbitV=(r1,v1,r2)=>v1*r1/r2;
// 6. two discs clutched together: the unknown disc's inertia from the spin before and after
const clutchW=(I1,w0,I2)=>I1*w0/(I1+I2);
// a tachometer reads a spin rate to about 2 percent, the same wobble every time for a given reading
function gateRead(seed,k,v){const r=rng((seed*769+k*6151)>>>0);return v*(1+0.02*gauss(r));}
