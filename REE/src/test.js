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
