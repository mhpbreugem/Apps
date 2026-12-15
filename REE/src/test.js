const G=require('./gen.js'),{MODELS}=require('./models.js');
for(const k in MODELS){const m=MODELS[k],s=G.solve(m);console.log('\n'+k,s.ok?m.assets.map((a,i)=>'P'+a.name+' = '+G.priceEq(m,s,i,6)).join(' | ')+'  steps '+s.steps:s.msg);
 console.log(G.checks(m,s).filter(c=>c.status!=='issue').map(c=>c.status+' '+c.name+': '+c.text).join('\n'));
 if(s.ok){console.log('learn',JSON.stringify(s.learn.map(r=>r.map(v=>+v.toFixed(3)))),'pub',s.learnPub.map(v=>+v.toFixed(3)));G.blueprint(m,s)}}
// Verrecchia check vs TSI engine: one type tau .5 -> c1 .636364, cZ -1.272727
const v=JSON.parse(JSON.stringify(MODELS.hellwig1980aggregation));console.log('\nvs TSI engine:',G.priceEq(v,G.solve(v),0,6));
// decoupled two assets equal one-asset solution
const d={shocks:[{k:'D',name:'D',tau:1},{k:'Z',name:'Z',tau:5},{k:'E',name:'E',tau:1},{k:'W',name:'W',tau:5}],assets:[{k:'1',name:'1',pays:{D:1},supply:{Z:1}},{k:'2',name:'2',pays:{E:1},supply:{W:1}}],types:[{k:'A',name:'A',share:1,g:1,signals:[{shock:'D',tau:.5},{shock:'E',tau:.5}],sees:['1','2'],trades:['1','2']}]};
const sd=G.solve(d);console.log('decoupled:',G.priceEq(d,sd,0,6),'|',G.priceEq(d,sd,1,6));
// information acquisition: Grossman-Stiglitz share in closed form (a check inside G.checks), Verrecchia first-order conditions
for(const k of ['grossman1980impossibility','verrecchia1982information']){const m=MODELS[k];let t0=Date.now();const s=G.solveAcq(m);
  console.log('\nacq '+k,s.ok?'ok':s.msg,(Date.now()-t0)+' ms','sweeps',s.sweeps,JSON.stringify(s.acq.map(q=>({kind:q.kind,i:q.i,x:+q.x.toFixed(6),gap:q.gap,neq:q.neq}))));
  console.log(G.checks(m,s).filter(c=>c.status!=='issue').map(c=>c.status+' '+c.name+': '+c.text).join('\n'));
  if(k==='verrecchia1982information')s.acq.forEach(q=>{const t=s.X.types[q.i],f=s.X.F[0],v=f.reduce((a,x,i)=>a+x*s.types[q.i].Sig[i].reduce((b,y,j)=>b+y*f[j],0),0);
    console.log(`FOC ${m.types[q.i].name}: Var(v|I)/2γ = ${(v/(2*t.g)).toFixed(10)} vs cost ${q.cost}`)})}
// ---- learning capacity (attention): closed forms, an independent brute-force argmax, and the library models
{const clone=o=>JSON.parse(JSON.stringify(o));let bad=0;const ok=(n,c,d)=>{console.log((c?'PASS ':'FAIL ')+n+(d?': '+d:''));if(!c){bad++;process.exitCode=1}};
 const one=(tz,K,kind)=>({shocks:[{k:'D1',name:'D1',tau:1},{k:'D2',name:'D2',tau:3},{k:'Z',name:'Z',tau:tz}],assets:[{k:'1',name:'1',pays:{D1:1,D2:1},supply:{Z:1}}],
  types:[{k:'A',name:'A',share:1,g:1,cap:K,capKind:kind,signals:[{shock:'D1',tau:1,pool:true},{shock:'D2',tau:1,pool:true}],sees:['1'],trades:['1']}]});
 console.log('\ncapacity tests');
 // one asset paying D1 + D2 with an almost uninformative price: water-filling (sum) and the entropy bound have closed forms
 let s=G.solveAcq(one(1e-6,3,'sum'));ok('sum capacity K=3, interior',s.ok&&Math.abs(s.pools[0].tau[0]-2.5)<1e-4&&Math.abs(s.pools[0].tau[1]-.5)<1e-4,s.ok&&s.pools[0].tau.map(v=>v.toFixed(6)).join(', ')+' against 2.5, 0.5');
 s=G.solveAcq(one(1e-6,1,'sum'));ok('sum capacity K=1, corner',s.ok&&Math.abs(s.pools[0].tau[0]-1)<1e-4&&s.pools[0].tau[1]<1e-4,s.ok&&s.pools[0].tau.map(v=>v.toFixed(6)).join(', ')+' against 1, 0');
 s=G.solveAcq(one(1e-6,4,'ent'));{const a=Math.sqrt(4*1*3);ok('entropy capacity K=4, interior',s.ok&&Math.abs(s.pools[0].tau[0]-(a-1))<1e-4&&Math.abs(s.pools[0].tau[1]-(a-3))<1e-4,s.ok&&s.pools[0].tau.map(v=>v.toFixed(6)).join(', ')+' against '+(a-1).toFixed(6)+', '+(a-3).toFixed(6))}
 ok('capacity checks pass',G.checks(one(1e-4,3,'sum'),G.solveAcq(one(1e-4,3,'sum'))).every(c=>c.status!=='fail'));
 // independent argmax of the certainty equivalent at the solved price, over a grid of splits that use up the capacity
 const ceAt=(s,i,pl,ta)=>{const w=clone(s.model);pl.forEach((j,k)=>{w.types[i].signals[j].tau=ta[k]});const X=G.setup(w);return G.ceOf(s.C,X.types[i],X)};
 const split=(s,P,wt)=>{if(P.kind==='sum')return wt.map(v=>P.K*v);const w=clone(s.model);let lo=0,hi=1;const cap=a=>{P.js.forEach((j,k)=>{w.types[P.i].signals[j].tau=a*wt[k]});return G.capOf(w,P.i,'ent')};
  while(cap(hi)<P.K&&hi<1e9)hi*=2;for(let n=0;n<200;n++){const mid=(lo+hi)/2;if(cap(mid)<P.K)lo=mid;else hi=mid}return wt.map(v=>(lo+hi)/2*v)};
 const bestOver=(s,P)=>{let best=-1e9;const n=P.js.length,gr=[];if(n===2){for(let a=0;a<=100;a++)gr.push([a/100,1-a/100])}else{for(let a=0;a<=25;a++)for(let b=0;a+b<=25;b++)gr.push([a/25,b/25,(25-a-b)/25])}
  for(const wt of gr)best=Math.max(best,ceAt(s,P.i,P.js,split(s,P,wt)));return best};
 const kvv=clone(MODELS.kacperczyk2016rational);let t0=Date.now();s=G.solveAcq(kvv);const ms=Date.now()-t0;
 ok('Kacperczyk-type model solves',s.ok&&s.pools.length===1,ms+' ms');
 if(s.ok){const P=s.pools[0];ok('  value per unit of capacity equal on the three signals',Math.max(...P.mv)-Math.min(...P.mv)<1e-6,P.mv.map(v=>v.toFixed(6)).join(', '));
  ok('  no split on a grid does better',ceAt(s,P.i,P.js,P.tau)>=bestOver(s,P)-1e-9,'solved '+ceAt(s,P.i,P.js,P.tau).toFixed(8)+' against grid best '+bestOver(s,P).toFixed(8))}
 // attention moves to the aggregate signal when the aggregate shock gets more variable
 const sh=[4,2,1,.5,.25].map(tm=>{const m=clone(kvv);m.shocks[0].tau=tm;const q=G.solveAcq(m);return q.ok?q.pools[0].tau[0]/q.pools[0].K:NaN});
 ok('aggregate share of capacity rises as the aggregate shock gets more variable',sh.every((v,k)=>k===0||v>sh[k-1]),sh.map(v=>(100*v).toFixed(1)+'%').join(' < '));
 // home bias: entropy capacity gives full specialization
 const vnv=clone(MODELS.vannieuwerburgh2009information);t0=Date.now();s=G.solveAcq(vnv);
 ok('Van Nieuwerburgh and Veldkamp type: each type learns only its home payoff',s.ok&&s.pools[0].tau[1]<1e-6&&s.pools[1].tau[0]<1e-6&&s.pools[0].tau[0]>1,s.ok&&s.pools.map(p=>'('+p.tau.map(v=>v.toFixed(3))+')').join(' and ')+', '+(Date.now()-t0)+' ms');
 if(s.ok)for(const P of s.pools)ok('  no split on a grid does better ('+vnv.types[P.i].name+')',ceAt(s,P.i,P.js,P.tau)>=bestOver(s,P)-1e-9);
 const vs=clone(vnv);vs.types.forEach(t=>t.capKind='sum');vs.types.forEach(t=>t.cap=2);s=G.solveAcq(vs);
 ok('  with capacity as total precision, each type tilts away from its advantage',s.ok&&s.pools[0].tau[1]>s.pools[0].tau[0]&&s.pools[1].tau[0]>s.pools[1].tau[1],s.ok&&s.pools.map(p=>'('+p.tau.map(v=>v.toFixed(3))+')').join(' and '));
 // Goldstein and Yang: the chosen share makes the two groups' certainty equivalents equal
 const gy=clone(MODELS.goldstein2015information);s=G.solveAcq(gy);
 {const X=G.setup(s.model),ce=s.model.types.map((t,i)=>G.ceOf(s.C,X.types[i],X));ok('Goldstein and Yang type: equal certainty equivalents',s.ok&&Math.abs(ce[0]-ce[1])<1e-7,ce.map(v=>v.toFixed(8)).join(' and '))}
 const g2=clone(gy);g2.shocks[0].tau=2;const q2=G.solveAcq(g2);ok('  a more precise prior on D1 means fewer investors learn D1',s.ok&&q2.ok&&q2.model.types[0].share<s.model.types[0].share,q2.ok&&(100*q2.model.types[0].share/(q2.model.types[0].share+q2.model.types[1].share)).toFixed(2)+'% against '+(100*s.model.types[0].share/(s.model.types[0].share+s.model.types[1].share)).toFixed(2)+'%');
 // the followed equilibrium can end before value meets cost: reported as an issue, not a failure
 const gn=clone(MODELS.ganguli2009complementarities);gn.types[0].signals.forEach(g=>{g.acq={k:.03}});s=G.solveAcq(gn);const ck=s.ok?G.checks(gn,s):[];
 ok('Ganguli and Yang with bought precision: edge of the followed equilibrium is an issue, not a failure',s.ok&&!ck.some(c=>c.status==='fail')&&ck.some(c=>c.status==='issue'&&/ends here/.test(c.text)));
 console.log(bad?'\n'+bad+' capacity test(s) FAILED':'\nall capacity tests passed')}
// ---- paper notes: key claims and model changes (data checks; the browser tests check what the buttons mark)
{let bad=0;const ok=(n,c,d)=>{if(!c){bad++;process.exitCode=1;console.log('FAIL '+n+(d?': '+d:''))}};
 const modes=['endowed','bought','attention','switch'];let nchg=0,ntok=0;
 console.log('\npaper notes');
 for(const k in MODELS){const m=MODELS[k],P=m.claims,C=m.changes;
  ok(k+': claims',Array.isArray(P)&&P.length>=2&&P.length<=4&&P.every(c=>typeof c==='string'&&c.length>30&&c.length<300),P&&P.map(c=>c.length));
  ok(k+': app line',typeof m.app==='string'&&m.app.length>20&&m.app.length<260);
  ok(k+': changes',Array.isArray(C)&&C.length>=1&&C.length<=4,C&&C.length);
  (C||[]).forEach((c,i)=>{nchg++;
   ok(k+' change '+(i+1)+': label and sentence',typeof c.t==='string'&&c.t.length>=3&&c.t.length<=17&&typeof c.x==='string'&&c.x.length>20&&c.x.length<260,c.t);
   ok(k+' change '+(i+1)+': has marks',Array.isArray(c.on)&&c.on.length>=1);
   (c.on||[]).forEach(tok=>{ntok++;const p=tok.split(':');let good=false;
    if(p[0]==='s')good=p.length===2&&m.shocks.some(x=>x.k===p[1]);
    else if(p[0]==='a')good=p.length===2&&m.assets.some(x=>x.k===p[1]);
    else if(p[0]==='t')good=p.length===2&&m.types.some(x=>x.k===p[1]);
    else if(p[0]==='y'){const t=m.types.find(x=>x.k===p[1]);good=p.length===3&&!!t&&/^\d+$/.test(p[2])&&+p[2]<t.signals.length}
    else if(p[0]==='i')good=p.length===2&&modes.includes(p[1]);
    ok(k+' change '+(i+1)+': mark '+tok+' exists in the model',good)})})}
 console.log(bad?bad+' paper-note check(s) FAILED':'all paper notes ok ('+Object.keys(MODELS).length+' papers, '+nchg+' changes, '+ntok+' marks)')}

// ---- Kyle (1985): market maker and strategic traders, against closed forms and an independent solution
{let bad=0;const ok=(n,c,d)=>{console.log((c?'PASS ':'FAIL ')+n+(d?': '+d:''));if(!c){bad++;process.exitCode=1}};console.log('\nKyle tests');
 const ky=(N,g,S0,su2)=>({shocks:[{k:'th',name:'D',tau:1/S0},{k:'Z',name:'Z',tau:1/su2}],assets:[{k:'1',name:'1',pays:{th:1},supply:{Z:1}}],
  types:[{k:'I',name:'Insider',share:1,g,n:N,signals:[{shock:'th',tau:null}],trades:['1']},{k:'M',name:'MM',share:0,g:0,mm:true,signals:[],trades:[]}]});
 for(const [N,S0,su2] of [[1,1,1],[1,4,9],[2,1,1],[3,2,.5],[10,1,4]]){const s=G.solve(ky(N,0,S0,su2)),lam=Math.sqrt(N*S0)/((N+1)*Math.sqrt(su2)),beta=Math.sqrt(su2/(N*S0));
  ok(`N=${N} Σ₀=${S0} σᵤ²=${su2}: λ and β`,s.ok&&Math.abs(s.kyle.Lam[0][0]-lam)<1e-9&&Math.abs(s.kyle.D[0][0][0]/N-beta)<1e-8,s.ok&&s.kyle.Lam[0][0].toFixed(9)+' '+lam.toFixed(9));
  ok('  every check passes',G.checks(ky(N,0,S0,su2),s).every(c=>c.status!=='fail'))}
 // risk-averse insider: solve the two equations by bisection on β, independently of the app's solver
 {const S0=4,su2=9,g=2,f=b=>{const l=b*S0/(b*b*S0+su2);return 1/(2*l+g*l*l*su2)-b};let lo=1e-6,hi=50;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m}
  const b=(lo+hi)/2,l=b*S0/(b*b*S0+su2),s=G.solve(ky(1,g,S0,su2));ok('risk-averse insider (γ = 2) matches bisection',s.ok&&Math.abs(s.C[0][0]-l*b)<1e-8&&Math.abs(s.C[0][1]+l)<1e-8,s.ok&&s.C[0][0].toFixed(9)+' vs '+(l*b).toFixed(9))}
 // two independent assets with one insider: each price is the one-asset Kyle price
 {const m={shocks:[{k:'a',name:'D1',tau:1},{k:'b',name:'D2',tau:.25},{k:'z',name:'Z1',tau:1},{k:'w',name:'Z2',tau:1/4}],assets:[{k:'1',name:'1',pays:{a:1},supply:{z:1}},{k:'2',name:'2',pays:{b:1},supply:{w:1}}],
  types:[{k:'I',name:'I',share:1,g:0,n:1,signals:[{shock:'a',tau:null},{shock:'b',tau:null}],trades:['1','2']},{k:'M',name:'MM',share:0,g:0,mm:true,signals:[],trades:[]}]},s=G.solve(m);
  ok('two independent assets: each the one-asset Kyle price',s.ok&&Math.abs(s.C[0][0]-.5)<1e-9&&Math.abs(s.C[0][2]+.5)<1e-9&&Math.abs(s.C[1][1]-.5)<1e-9&&Math.abs(s.C[1][3]+.5)<1e-9,s.ok&&G.priceEq(m,s,0,6)+' | '+G.priceEq(m,s,1,6))}
 // insider and competitive investors: market maker breaks even and every order is a best reply (re-derived here from the solved Λ and orders)
 {const m={shocks:[{k:'th',name:'D',tau:1},{k:'Z',name:'Z',tau:1}],assets:[{k:'1',name:'1',pays:{th:1},supply:{Z:1}}],
  types:[{k:'I',name:'Insider',share:1,g:0,n:2,signals:[{shock:'th',tau:null}],trades:['1']},{k:'C',name:'Comp',share:1,g:1,signals:[{shock:'th',tau:2}],trades:['1']},{k:'M',name:'MM',share:0,g:0,mm:true,signals:[],trades:[]}]},s=G.solve(m);
  if(s.ok){const X=s.X,{Lam,D}=s.kyle,L2=G.lamOf(X,G.flowOf(X,D)),d0=G.orderOf(X,Lam,D,0,1),d1=G.orderOf(X,Lam,D,1,1),err=Math.max(Math.abs(L2[0][0]-Lam[0][0]),...d0[0].map((v,j)=>Math.abs(v-D[0][0][j])),...d1[0].map((v,j)=>Math.abs(v-D[1][0][j])));
   const O=G.flowOf(X,D),cov=O[0].reduce((a,v,j)=>a+v*(X.F[0][j]-s.C[0][j])*X.V[j],0);
   ok('insiders plus competitive investors: fixed point holds',err<1e-9,err.toExponential(2));ok('  market maker breaks even: Cov(v − P, ω) = 0',Math.abs(cov)<1e-9,cov.toExponential(2))}else ok('mixed model solves',false,s.msg)}
 // more insiders put more information into the price; competitive investors add some too
 {const pubv=m=>{const s=G.solve(m);return s.ok?s.learnPub[0]:NaN},a=[1,2,4,8].map(N=>pubv(ky(N,0,1,1)));ok('price informativeness N/(N+1) rises with N',a.every((v,k)=>Math.abs(v-[1,2,4,8][k]/([1,2,4,8][k]+1))<1e-9),a.map(v=>v.toFixed(4)).join(' < '))}
 // messages
 {const m=ky(1,0,1,1);m.types.pop();const s=G.solve(m);ok('strategic type without a market maker gives a message',!s.ok&&/market maker/.test(s.msg),s.msg)}
 {const m=ky(1,0,1,1);m.types[0].signals[0].tau=2;const s=G.solve(m);ok('noisy signal of a strategic type gives a message',!s.ok&&/exact/.test(s.msg),s.msg)}
 {const m=ky(1,0,1,1);m.types[0].acq={c:.1,vs:'M'};const s=G.solveAcq(m);ok('information choice with a market maker gives a message',!s.ok&&/not built/.test(s.msg),s.msg)}
 ok('library model blueprint builds',(()=>{const m=MODELS.kyle1985continuous,s=G.solve(m);const b=G.blueprint(m,s);return b.versions[0].blocks.some(x=>x.id==='clear'&&/order flow/.test(x.name))})());
 console.log(bad?bad+' Kyle tests failed':'all Kyle tests pass')}
