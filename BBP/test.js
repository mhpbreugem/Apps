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
// options for the revision; reference numbers from the Julia revision runs (BBP/julia/revision of the research repo)
{const m=B.model({c1:false,W:1.5,eta:1}),th={z:0,u:[0,-0.2]},o=B.outcomes(m,th,B.solve(m,th).x),d=Math.max(Math.abs(o.Rf-1.4780524689547512),Math.abs(o.p[0]-0.6234340316029691),Math.abs(o.PI-3.9916874485045746));
 ok('bond noise in dollars (η = 1): Theorem 1 of results_iv.jl at uB = −0.2',d<1e-6,`Rf ${o.Rf.toFixed(6)} P ${o.p[0].toFixed(6)} PI ${o.PI.toFixed(6)} | max diff ${d.toExponential(1)}`)}
for(const rho of [-0.5,0.5]){const m=B.model({c1:false,W:1.5,rho}),th={z:0,u:[0,0]},o=B.outcomes(m,th,B.solve(m,th).x),k=m.te/m.gamma,tS=1/m.sS**2,tB=1/m.sB**2,cf=k*k*(tS+2*rho*o.r*Math.sqrt(tS*tB)+o.r*o.r*tB)/(1-rho*rho);
 ok(`correlated noise ϱ = ${rho}: PI = k²(τS + 2ϱr√(τSτB) + r²τB)/(1 − ϱ²)`,Math.abs(o.PI-cf)<1e-6,`PI ${o.PI.toFixed(6)} closed form ${cf.toFixed(6)}`)}
{const m=B.model({kappa:5}),th={z:0,u:[0,0]},s=B.solve(m,th),o=B.outcomes(m,th,s.x),e=B.exact(m,th,s.x),d=Math.max(Math.abs(o.PI-6.34354669258147),Math.abs(e.PI-6.547682679442681),Math.abs(e.Ez+1-0.9596367881294147),Math.abs(e.bias+0.13536004541618604));
 ok('exact Bayes (Jacobian) at the main model\'s central state: jacobian_main.jl',d<1e-6,`PI ${o.PI.toFixed(6)} exact ${e.PI.toFixed(6)} bias ${e.bias.toFixed(5)} sd | max diff ${d.toExponential(1)}`)}
{const R=B.outcomes(B.model({kappa:5}),{z:0,u:[0,0]},B.solve(B.model({kappa:5}),{z:0,u:[0,0]}).x),m=B.model({kappa:5,rule:'rf',Rbar:R.Rf}),th={z:0,u:[0,0]},o=B.outcomes(m,th,B.solve(m,th).x);
 ok('investment rule with Rf equals the paper\'s rule at R̄',Math.abs(o.I-R.I)<1e-9&&Math.abs(o.PI-R.PI)<1e-9,`I ${o.I.toFixed(6)} vs ${R.I.toFixed(6)}`)}
{const a=B.manyStocks(10,{rbar:0.65}),b=B.manyStocks(10,{rbar:0.65,aggregate:true});ok('many stocks, N = 10: manystocks.jl',Math.abs(a.gain-0.6532966353290437)<1e-12&&Math.abs(b.gain-0.025626686205623805)<1e-12,`gain ${a.gain.toFixed(6)}, aggregate bond noise ${b.gain.toFixed(6)}`)}
{const m=B.model({obs:[],share:0.5,c1:false,W:1.5}),th={z:0,u:[0,0]},o=B.outcomes(m,th,B.solve(m,th).x),s=0.5,sz=0.4,kf=1/((1-s)*4),Vf=1/(1/((1-s)*sz*sz)+kf*kf/((1-s)*0.04)),cf=1/(s*sz*sz+Vf)-1/(sz*sz);
 ok('many stocks, systematic share 0.5, no learning: PI of one stock = idiosyncratic Hellwig only',Math.abs(o.PIk-cf)<1e-6,`PI ${o.PIk.toFixed(6)} closed form ${cf.toFixed(6)}`)}
console.log(bad?bad+' failed':'all pass');
