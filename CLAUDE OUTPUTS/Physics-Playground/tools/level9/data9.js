// ---- data: seeded noise, so every learner and every test sees the same measurements ----
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0;while(u===0)u=r();const v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length;
const KE=(m,sp)=>0.5*m*sp*sp;
// ---- 2D vectors, written [x, y]. On the table, x is to the right and y is UP the screen. ----
const V=(x,y)=>[x,y];
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const vscale=(a,k)=>[a[0]*k,a[1]*k];
const vmag=a=>Math.hypot(a[0],a[1]);
// angle in degrees, measured anticlockwise from the +x axis, in (-180, 180]
const vang=a=>Math.atan2(a[1],a[0])*180/Math.PI;
// build a vector from a length and an angle in degrees
const vpolar=(mag,deg)=>[mag*Math.cos(deg*Math.PI/180),mag*Math.sin(deg*Math.PI/180)];
// smallest absolute gap between two angles in degrees, allowing for the wrap at 180
function angGap(a,b){let d=Math.abs(a-b)%360;return d>180?360-d:d;}
// momentum of a puck is its mass times its velocity vector
const pvec=(m,v)=>[m*v[0],m*v[1]];
// 2. two pucks couple: the combined velocity is the total momentum divided by the total mass
const stick2D=(m1,u1,m2,u2)=>vscale(vadd(pvec(m1,u1),pvec(m2,u2)),1/(m1+m2));
// 3. equal masses, one at rest, a clean glancing hit: the two leave at a right angle.
//    the striker scatters at deflection d from its old line, keeping u*cos d; the target takes u*sin d at 90 the other way.
const elasticEqual=(u,defl)=>({a:vpolar(u*Math.cos(defl*Math.PI/180),defl),b:vpolar(u*Math.sin(defl*Math.PI/180),defl-90)});
// a light gate reads a speed to about 2 percent, the same wobble every time for a given reading
function gateRead(seed,k,v){const r=rng((seed*769+k*6151)>>>0);return v*(1+0.02*gauss(r));}
