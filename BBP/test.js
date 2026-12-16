// node BBP/test.js : the port against the runs recorded in BBP/results.jsonl of the research repo (Julia, BBP.jl, c1 = false, W = 1.5)
const B=require('./bbp.js');let bad=0;const ok=(n,c,d)=>{console.log((c?'PASS ':'FAIL ')+n+(d?': '+d:''));if(!c){bad++;process.exitCode=1}};
const REF=[[0,0,0,0.5914583428317168,1.100664996602106,4.211235823370353],[0.4,-0.2,0.1,0.4595810116000117,0.9488638443747328,2.751034935957411],[-0.8,0.4,-0.2,0.771834300914597,1.157296433471899,6.549247657964583]];
const m=B.model({c1:false,W:1.5});ok('grids as in Julia (33 cash-flow points, 15 signal types)',m.Z.length===33&&m.S.length===15,m.Z.length+' '+m.S.length);
for(const [z,uS,uB,p,Rf,PI] of REF){const th={z,u:[uS,uB]},t0=Date.now(),s=B.solve(m,th),o=B.outcomes(m,th,s.x),e=Math.max(Math.abs(o.p[0]-p),Math.abs(o.Rf-Rf),Math.abs(o.PI-PI));
  ok(`state z=${z} uS=${uS} uB=${uB}: p, Rf, PI equal the Julia run`,e<1e-8,`p ${o.p[0].toFixed(12)} Rf ${o.Rf.toFixed(12)} PI ${o.PI.toFixed(10)} | max diff ${e.toExponential(1)} | residual ${s.res.toExponential(1)} | ${s.its} Newton steps, ${Date.now()-t0} ms`)}
// the paper's calibration (consumption at t = 1, W = 3): solves, markets clear, budget holds
{const m=B.model({}),th={z:0,u:[0,0]},s=B.solve(m,th),o=B.outcomes(m,th,s.x),T=m.S.length;
 const mc=[0,1].map(k=>o.Pr.reduce((a,v,t)=>a+v*o.H[k][t],0)+th.u[k]-m.X[k]);
 ok('paper calibration solves',s.res<1e-10,`p ${o.p[0].toFixed(6)} Rf ${o.Rf.toFixed(6)} PI ${o.PI.toFixed(4)} residual ${s.res.toExponential(1)}`);
 ok('markets clear at the true state',Math.max(...mc.map(Math.abs))<1e-10);
 ok('informed types hold more stock with a higher signal',o.H[0].every((v,t)=>t===0||v>o.H[0][t-1]));
 // warm start from a neighbouring state gives the same answer as the cold start
 const th2={z:0.05,u:[0,0]},a=B.solve(m,th2),b=B.solve(m,th2,s.x);ok('warm start equals cold start',b.warm&&Math.max(...a.x.map((v,i)=>Math.abs(v-b.x[i])))<1e-8,`${a.its} vs ${b.its} steps`)}
// no information in prices when nobody learns from them; and τε → small: PI → 0
{const m=B.model({obs:[]}),th={z:0.2,u:[0.1,0]},o=B.outcomes(m,th,B.solve(m,th).x);ok('no learning from prices: PI = 0 up to the grid',Math.abs(o.PI)<1e-3,o.PI.toExponential(2))}
{const m=B.model({kappa:5}),th={z:0.3,u:[0,0]},s=B.solve(m,th),o=B.outcomes(m,th,s.x);ok('with investment (κ = 5): solves and I = K₁ E[z | p] / κ',s.res<1e-10&&Math.abs(o.I-o.Ez/5)<1e-12,`I ${o.I.toFixed(5)}`)}
console.log(bad?bad+' failed':'all pass');
