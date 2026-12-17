// ---- data: seeded noise, so every learner and every test sees the same measurements ----
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0;while(u===0)u=r();const v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length;
// momentum is mass times speed, and it keeps its sign: leftward is negative
const mom=(m,v)=>m*v;
const KE=(m,v)=>0.5*m*v*v;
// 1. two carts that couple and travel on as one
const stickV=(m1,u1,m2,u2)=>(m1*u1+m2*u2)/(m1+m2);
// 2. a perfect bounce into a cart that is standing still
const elA=(m1,m2,u1)=>(m1-m2)/(m1+m2)*u1;
const elB=(m1,m2,u1)=>2*m1/(m1+m2)*u1;
// 6. a real collision, somewhere between sticking (e=0) and bouncing perfectly (e=1)
function collide(m1,u1,m2,u2,e){const p=m1*u1+m2*u2,M=m1+m2,d=u1-u2;return[(p-m2*e*d)/M,(p+m1*e*d)/M];}
// a light gate reads a speed to about 2 percent, the same wobble every time for a given reading
function gateRead(seed,k,v){const r=rng((seed*769+k*6151)>>>0);return v*(1+0.02*gauss(r));}
