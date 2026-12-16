// Two stocks and a bond without bond noise (bbp2.js, contour beliefs). Reference numbers: the Julia revision run mizn2.jl of the research
// repo (data/mizn2.csv), which uses 15 signals per stock on ±3.5. Run: node BBP/test2.js   (about one minute)
const B=require('./bbp2.js');
let bad=0;const ok=(name,pass,info)=>{console.log((pass?'pass  ':'FAIL  ')+name+(info?'  | '+info:''));if(!pass)bad++};
const th0={z:[0,0],u:[0,0]};
// the Jacobian is exact: against central differences of the equilibrium conditions, at a point away from equilibrium
for(const mode of [{beliefs:'grid',sB:0.1},{beliefs:'contour',sB:0},{beliefs:'contour',sB:0.05,gh:5}]){
  const m=B.model({n:7,step:1.1,lines:41,...mode}),M=m.M,th={z:[0.1,-0.2],u:[0.05,-0.03]},x=new Float64Array(3*M+3);
  for(let i=0;i<m.n;i++)for(let j=0;j<m.n;j++){const t=i*m.n+j,a=m.sg[i]-1,b=m.sg[j]-1;x[t]=1+0.2*a-0.05*b;x[M+t]=1+0.22*b;x[2*M+t]=1+0.1*a+0.12*b+0.01*a*a}
  x.set([0.6,0.65,0.7],3*M);const {r,J}=B.GJ(m,th,x);let mx=0;
  for(let s=0;s<3*M+3;s++){const h=1e-5,a=Float64Array.from(x),b=Float64Array.from(x);a[s]+=h;b[s]-=h;const ra=B.resid(m,th,a),rb=B.resid(m,th,b);for(let i=0;i<r.length;i++)mx=Math.max(mx,Math.abs((ra[i]-rb[i])/(2*h)-J[i][s]))}
  ok(`Jacobian, ${mode.beliefs} beliefs, bond noise ${mode.sB}`,mx<1e-8,`max difference from finite differences ${mx.toExponential(1)}`)}
// the October economy (15 signals on ±3.5): grid beliefs at bond noise 0.1, then the contour without bond noise
{const par={n:15,step:0.5},s=B.start(par,th0),g=s.path[0],o=B.outcomes(s.m,th0,s.x,{exactBayes:true});
  let d=Math.max(Math.abs(g.P[0]-0.6778)/1,Math.abs(g.Rf-1.1574),Math.abs(g.PI[0]-4.586),Math.abs(g.corr+0.392));
  ok('Julia grid, bond noise 0.1, grid beliefs: central state of two_stocks.jl',d<6e-4,`P ${g.P[0].toFixed(4)} Rf ${g.Rf.toFixed(4)} PI ${g.PI[0].toFixed(3)} corr ${g.corr.toFixed(3)}`);
  d=Math.max(Math.abs(o.P[0]-0.6893351671221403),Math.abs(o.Rf-1.4478262654478946),Math.abs(o.PI[0]-9.317963780158358),Math.abs(o.corr+0.9997121507279184),Math.abs(o.exact.PI[0]-9.305273690832063));
  ok('Julia grid, no bond noise, contour: central state of mizn2.jl',d<1e-6,`P ${o.P[0].toFixed(6)} Rf ${o.Rf.toFixed(6)} PI ${o.PI[0].toFixed(5)} exact Bayes ${o.exact.PI[0].toFixed(5)} corr ${o.corr.toFixed(5)} | max diff ${d.toExponential(1)}`);
  const th={z:[0.8,-0.8],u:[-0.4,-0.4]},q=B.outcomes(s.m,th,B.solve(s.m,th,s).x,{exactBayes:true});
  d=Math.max(Math.abs(q.P[0]-0.482138669617321),Math.abs(q.P[1]-0.14339886154957476),Math.abs(q.Rf-3.440529691015324)/3,Math.abs(q.PI[0]-30.680391384622396)/30,Math.abs(q.PI[1]-3.1604632572618385),Math.abs(q.exact.PI[0]-31.081389815072008)/30);
  ok('Julia grid, no bond noise: state z = (0.8, −0.8), u = (−0.4, −0.4) of mizn2.jl',d<1e-6,`P ${q.P.map(v=>v.toFixed(5))} Rf ${q.Rf.toFixed(5)} PI ${q.PI.map(v=>v.toFixed(4))} | max diff ${d.toExponential(1)}`)}
// the app's signal grid (9 signals on ±4.5) against a finer and wider one; sweep lines; the short path against the October path
{const s=B.start({},th0),o=B.outcomes(s.m,th0,s.x),f=B.start({n:13,step:0.9},th0),of=B.outcomes(f.m,th0,f.x),th={z:[0.8,0],u:[0,0.2]};
  const a=B.outcomes(s.m,th,B.solve(s.m,th,s).x),b=B.outcomes(f.m,th,B.solve(f.m,th,f).x);
  let d=Math.max(Math.abs(o.PI[0]/of.PI[0]-1),Math.abs(o.Rf/of.Rf-1),Math.abs(a.PI[0]/b.PI[0]-1),Math.abs(a.PI[1]/b.PI[1]-1),Math.abs(a.Rf/b.Rf-1));
  ok('signal grid: 9 signals on ±4.5 against 13 on ±5.4, two states',d<5e-4,`central PI ${o.PI[0].toFixed(4)} vs ${of.PI[0].toFixed(4)}; z₁ = 0.8, u₂ = 0.2: PI ${a.PI.map(v=>v.toFixed(3))} vs ${b.PI.map(v=>v.toFixed(3))} | max relative diff ${d.toExponential(1)}`);
  const m2=B.model({lines:201}),c=B.outcomes(m2,th,B.newton(m2,th,B.solve(s.m,th,s).x));d=Math.max(Math.abs(a.PI[0]/c.PI[0]-1),Math.abs(a.PI[1]/c.PI[1]-1),Math.abs(a.Rf/c.Rf-1));
  ok('sweep lines: 101 against 201',d<1e-5,`max relative diff ${d.toExponential(1)}`);
  const l=B.start({},th0,{sig:B.SIG,accurate:true}),ol=B.outcomes(l.m,th0,l.x);d=Math.max(Math.abs(o.PI[0]-ol.PI[0]),Math.abs(o.Rf-ol.Rf));
  ok('path: bond noise 0.1 → 0 in 2 coarse steps against the 13 steps of the October run',d<1e-7,`PI ${o.PI[0].toFixed(6)} vs ${ol.PI[0].toFixed(6)}; PI along the path ${l.path.filter((_,i)=>i%3===1).map(p=>p.sB+': '+p.PI[0].toFixed(2)).join(', ')}`);
  ok('symmetric state: both stocks alike, the revealed aggregate is F₁ + F₂',Math.abs(o.PI[0]-o.PI[1])<1e-6&&Math.abs(o.agg.a[0]-o.agg.a[1])<1e-6&&o.corr<-0.999,`posterior corr ${o.corr.toFixed(5)}, sd of (F₁ + F₂)/√2 given prices ${o.agg.sd.toFixed(4)}`);
  // every type's first-order conditions at the solution, from its own utility by finite differences
  const m=s.m,M=m.M,x=s.x,g=B.geom(m,x.subarray(2*M,3*M)),w=B.weights(m,g,x.subarray(0,M),x.subarray(M,2*M),x.subarray(2*M,3*M)).w;let mx=0;
  for(const t of [0,40,80]){const i=Math.floor(t/m.n),j=t%m.n,U=h=>{let S=0,Q=0;for(let c=0;c<w.length;c++){const F1=1+g.z1[c],F2=1+g.z2[c],q=w[c]*Math.exp(-m.te/2*((m.sg[i]-F1)**2+(m.sg[j]-F2)**2));Q+=q;S+=q*Math.exp(-m.gamma*(h[0]*F1+h[1]*F2+h[2]))}
      return -Math.exp(-m.gamma*(m.W-h[0]*x[3*M]-h[1]*x[3*M+1]-h[2]*x[3*M+2]))-m.beta*S/Q},h0=[x[t],x[M+t],x[2*M+t]];
    for(let k=0;k<3;k++){const e=1e-5,a=h0.slice(),b=h0.slice();a[k]+=e;b[k]-=e;mx=Math.max(mx,Math.abs((U(a)-U(b))/(2*e))/Math.abs(U(h0)))}}
  ok('fixed point: no type gains from changing its holdings (own utility, 3 types)',mx<1e-8,`largest relative gradient ${mx.toExponential(1)}`)}
console.log(bad?bad+' failed':'all pass');process.exit(bad?1:0);
