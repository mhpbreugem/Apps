const GEN=(()=>{
const T=m=>m[0].map((_,j)=>m.map(r=>r[j]));
const mul=(a,b)=>a.map(r=>b[0].map((_,j)=>r.reduce((s,v,k)=>s+v*b[k][j],0)));
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const norm=a=>Math.sqrt(dot(a,a));
function lsolve(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);
  for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;
    if(!(Math.abs(M[p][i])>1e-13))throw new Error('singular');[M[i],M[p]]=[M[p],M[i]];
    for(let r=i+1;r<n;r++){const f=M[r][i]/M[i][i];for(let k=i;k<=n;k++)M[r][k]-=f*M[i][k]}}
  const x=Array(n);for(let i=n-1;i>=0;i--){let s=M[i][n];for(let k=i+1;k<n;k++)s-=M[i][k]*x[k];x[i]=s/M[i][i]}return x}
const inv=A=>T(A.map((_,i)=>lsolve(A,A.map((_,j)=>+(i===j)))));
// model -> matrices. Shocks independent N(0, 1/tau). Asset a pays F[a].x, supply S[a].x.
function setup(m){const n=m.shocks.length,ix={};m.shocks.forEach((s,i)=>ix[s.k]=i);const ax={};m.assets.forEach((a,i)=>ax[a.k]=i);
  const row=o=>{const r=Array(n).fill(0);for(const k in o||{})if(k in ix)r[ix[k]]=+o[k];return r};
  const F=m.assets.map(a=>row(a.pays)),S=m.assets.map(a=>row(a.supply)),V=m.shocks.map(s=>1/s.tau);
  const tot=m.types.reduce((a,t)=>a+t.share,0);
  const types=m.types.map(t=>({lam:t.share/tot,g:t.g,sees:(t.sees||[]).filter(k=>k in ax).map(k=>ax[k]),trades:(t.trades||[]).filter(k=>k in ax).map(k=>ax[k]),
    sig:(t.signals||[]).map((s,j)=>({g:s.on?row(s.on):s.shock in ix?row({[s.shock]:1}):s.asset in ax?F[ax[s.asset]]:row({}),tau:s.tau,j})).filter(q=>q.g.some(v=>v))}));
  return {n,A:m.assets.length,F,S,V,types}}
function info(C,t,s,X){const {n,V}=X,H=[],R=[];
  if(s>0)t.sig.forEach(q=>{const pv=q.g.reduce((a,v,j)=>a+v*v*V[j],0);if(q.tau===null){H.push(q.g);R.push((1-s)/s*pv)}else if(q.tau>0){H.push(q.g);R.push(1/(q.tau*s))}});
  t.sees.forEach(a=>{H.push(C[a]);R.push(0)});
  let KH=[...Array(n)].map(()=>Array(n).fill(0));
  if(H.length){const HV=H.map(r=>r.map((v,j)=>v*V[j])),M=mul(HV,T(H));R.forEach((r,i)=>M[i][i]+=r);KH=mul(mul(T(HV),inv(M)),H)}
  const Sig=KH.map((r,i)=>r.map((v,j)=>(i===j?V[j]:0)-v*V[j]));return {KH,Sig}}
function resid(C,X,s){const {n,A,F,S}=X,out=S.map(r=>r.map(v=>-v));
  X.types.forEach(t=>{if(!t.trades.length)return;const {KH,Sig}=info(C,t,s,X),Ft=t.trades.map(a=>F[a]),Vt=mul(mul(Ft,Sig),T(Ft)),mean=mul(Ft,KH).map((r,i)=>r.map((v,j)=>v-C[t.trades[i]][j])),B=mul(inv(Vt),mean);
    t.trades.forEach((a,i)=>{for(let j=0;j<n;j++)out[a][j]+=t.lam/t.g*B[i][j]})});
  return out.flat()}
function newton(f,x,tol=1e-10){let its=0;for(;its<80;its++){const r=f(x),nr=norm(r);if(!isFinite(nr))throw new Error('diverged');if(nr<tol)return {x,its,res:nr};
    const J=r.map(()=>Array(x.length));x.forEach((v,i)=>{const h=1e-6*Math.max(1,Math.abs(v)),a=x.slice(),b=x.slice();a[i]+=h;b[i]-=h;const fa=f(a),fb=f(b);r.forEach((_,k)=>J[k][i]=(fa[k]-fb[k])/(2*h))});
    const dx=lsolve(J,r);let t=1,y;for(;;){y=x.map((v,i)=>v-t*dx[i]);let ny;try{ny=norm(f(y))}catch(e){ny=Infinity}if(ny<nr||t<1e-5)break;t/=2}x=y}
  throw new Error('no convergence')}
function problems(m,X){const p=[];if(!m.assets.length)p.push('Add an asset.');if(!m.types.length)p.push('Add an investor type.');
  m.assets.forEach((a,i)=>{if(!X.F[i].some(v=>v))p.push(`Asset ${a.name} pays nothing: give it a payoff shock.`);if(!X.S[i].some(v=>v))p.push(`Asset ${a.name} has no supply noise: the price would reveal everything.`);if(!X.types.some(t=>t.trades.includes(i)))p.push(`Nobody trades asset ${a.name}.`)});
  X.types.forEach((t,i)=>{if(t.trades.some(a=>!t.sees.includes(a)))p.push(`Type ${m.types[i].name} trades an asset whose price it does not see.`)});return p}
function post(C,c0,X,steps,res){const {A}=X,ti=X.types.map(t=>info(C,t,1,X)),pub=info(C,{sig:[],sees:[...Array(A).keys()]},1,X),pv=X.types.map(t=>info(C,{sig:t.sig,sees:[]},1,X));
  const learn=q=>X.F.map(f=>{const pv=f.reduce((a,v,j)=>a+v*v*X.V[j],0);return 1-dot(f,q.Sig.map(r=>dot(r,f)))/pv});
  return {ok:true,C,c0,X,steps,res,types:ti,pub,learn:ti.map(learn),learnPriv:pv.map(learn),learnPub:learn(pub)}}
function solve(m,C0){const X=setup(m),pr=problems(m,X);if(pr.length)return {ok:false,msg:pr[0],X};
  const {n,A}=X,un=x=>[...Array(A)].map((_,a)=>x.slice(a*n,a*n+n));
  if(C0&&C0.length===A&&C0[0].length===n){try{const r=newton(x=>resid(un(x),X,1),C0.flat());return post(un(r.x),null,X,r.its,r.res)}catch(e){}}
  let x=X.S.map((r,a)=>{const pv=X.F[a].reduce((q,v,j)=>q+v*v*X.V[j],0),ra=X.types.reduce((q,t)=>q+(t.trades.includes(a)?t.lam/t.g:0),0);return r.map(v=>-v*pv/ra)}).flat(),steps=0,res=0,c0;
  try{for(let k=0;k<=10;k++){const s=k/10,r=newton(x=>resid(un(x),X,s),x);x=r.x;steps+=r.its;res=r.res;if(k===0)c0=un(x)}}
  catch(e){return {ok:false,msg:c0?'Lost the equilibrium while raising information. A price may reveal a signal exactly, or no linear equilibrium exists here.':'No equilibrium found without information.',X}}
  return post(un(x),c0,X,steps,res)}
// ---- information acquisition: certainty equivalents, then an outer search where the value of information meets its cost
function det(A){const n=A.length,M=A.map(r=>r.slice());let d=1;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;
  if(!(Math.abs(M[p][i])>0))return 0;if(p!==i){[M[i],M[p]]=[M[p],M[i]];d=-d}d*=M[i][i];for(let r=i+1;r<n;r++){const f=M[r][i]/M[i][i];for(let k=i;k<n;k++)M[r][k]-=f*M[i][k]}}return d}
// CE = ln(det Var(R) / det Var(R | I)) / 2γ, R = v − P on the traded assets; valid when the type sees the prices it trades
function ceOf(C,t,X){if(!t.trades.length)return 0;const {Sig}=info(C,t,1,X),Ft=t.trades.map(a=>X.F[a]),R=t.trades.map(a=>X.F[a].map((v,j)=>v-C[a][j]));
  const VR=mul(R.map(r=>r.map((v,j)=>v*X.V[j])),T(R)),VI=mul(mul(Ft,Sig),T(Ft));return (Math.log(det(VR))-Math.log(det(VI)))/(2*t.g)}
function acqItems(m){const it=[],used=new Set();m.types.forEach((t,i)=>{if(t.acq&&t.acq.vs!=null){const u=m.types.findIndex(x=>x.k===t.acq.vs);
    if(u>=0&&u!==i&&!used.has(i)&&!used.has(u)){used.add(i);used.add(u);it.push({kind:'share',i,u,cost:Math.max(0,+t.acq.c||0)})}}
  (t.signals||[]).forEach((g,j)=>{if(g.acq&&g.tau!==null)it.push({kind:'tau',i,j,cost:Math.max(0,+g.acq.k||0)})})});return it}
function solveAcq(m){const items=acqItems(m);if(!items.length){const s=solve(m);s.acq=[];s.model=m;return s}
  const w=JSON.parse(JSON.stringify(m)),TMIN=1e-3,TMAX=200;let C=null;
  items.forEach(q=>{if(q.kind==='share'){q.tot=(+w.types[q.i].share||0)+(+w.types[q.u].share||0);q.x=q.tot>0?w.types[q.i].share/q.tot:.5}
    else{const t0=+w.types[q.i].signals[q.j].tau;q.x=Math.min(TMAX,Math.max(TMIN,t0>0?t0:1))}});
  const set=(q,x)=>{if(q.kind==='share'){w.types[q.i].share=x*q.tot;w.types[q.u].share=(1-x)*q.tot}else w.types[q.i].signals[q.j].tau=x};
  items.forEach(q=>set(q,q.x));
  const run=()=>{const s=solve(w,C);if(!s.ok)throw new Error(s.msg);C=s.C;return s};
  const value=(q,s)=>{const X=s.X,t=X.types[q.i];if(q.kind==='share')return ceOf(s.C,t,X)-ceOf(s.C,X.types[q.u],X);
    const sj=t.sig.findIndex(g=>g.j===q.j);if(sj<0)return 0;const tau=Math.max(t.sig[sj].tau,TMIN),h=1e-4,dev=d=>ceOf(s.C,{...t,sig:t.sig.map((g,k)=>k===sj?{...g,tau:d}:g)},X);
    return (dev(tau*(1+h))-dev(tau*(1-h)))/(2*h*tau)};
  const g=(q,x)=>{set(q,x);try{return value(q,run())-q.cost}catch(e){return NaN}};
  const grid=q=>q.kind==='share'?[...Array(21)].map((_,i)=>i/20):[...Array(17)].map((_,i)=>TMIN*Math.pow(TMAX/TMIN,i/16));
  const tr=(q,x)=>q.kind==='tau'?Math.log(x):x,itr=(q,u)=>q.kind==='tau'?Math.exp(u):u;
  function root(q,a,b,fa,fb){let ua=tr(q,a),ub=tr(q,b),side=0;               // Illinois method on a bracket with fa > 0 ≥ fb
    for(let k=0;k<80;k++){let u=(ua*fb-ub*fa)/(fb-fa),fu=g(q,itr(q,u));if(!isFinite(fu)){u=(ua+ub)/2;fu=g(q,itr(q,u));if(!isFinite(fu))return itr(q,u)}
      if(Math.abs(fu)<1e-13||Math.abs(ub-ua)<1e-13)return itr(q,u);
      if((fu>0)===(fb>0)){ub=u;fb=fu;if(side===-1)fa/=2;side=-1}else{ua=u;fa=fu;if(side===1)fb/=2;side=1}}return itr(q,(ua+ub)/2)}
  function scan(q){const xs=grid(q),fs=xs.map(x=>g(q,x)),cand=[],ok=fs.map(isFinite),last=ok.lastIndexOf(true);if(last<0)throw new Error('the trading equilibrium fails on the whole grid');
    if(ok[0]&&fs[0]<=0)cand.push(0);if(last===fs.length-1&&fs[last]>=0)cand.push(q.kind==='share'?1:TMAX);
    for(let k=0;k+1<xs.length;k++)if(ok[k]&&ok[k+1]&&fs[k]>0&&fs[k+1]<=0)cand.push([xs[k],xs[k+1],fs[k],fs[k+1]]);
    if(!cand.length&&fs[last]>0)cand.push(xs[last]);return cand}
  function pick(q,full){const x=q.x;
    if(!full){let a,b;if(q.kind==='share'){a=Math.max(0,x-.05);b=Math.min(1,x+.05)}else{a=Math.max(TMIN,x/1.5);b=Math.min(TMAX,Math.max(x,TMIN)*1.5)}
      const fa=g(q,a),fb=g(q,b);if(fa>0&&fb<=0&&isFinite(fb))return root(q,a,b,fa,fb);
      if(x===0&&fa<=0)return 0;if(q.kind==='share'&&x===1&&fb>=0)return 1;if(q.kind==='tau'&&x>=TMAX&&fb>=0)return TMAX}
    const cand=scan(q);if(!cand.length)return x;const mid=c=>Array.isArray(c)?(c[0]+c[1])/2:c;
    let best=cand[0];for(const c of cand)if(Math.abs(tr(q,Math.max(mid(c),TMIN))-tr(q,Math.max(x,TMIN)))<Math.abs(tr(q,Math.max(mid(best),TMIN))-tr(q,Math.max(x,TMIN))))best=c;
    return Array.isArray(best)?root(q,...best):best}
  let sweeps=0;
  try{for(;sweeps<40;sweeps++){let mx=0;for(const q of items){const x0=q.x,x=pick(q,sweeps===0);q.x=x;set(q,x);
        mx=Math.max(mx,q.kind==='tau'?Math.abs(Math.log((x+1e-12)/(x0+1e-12))):Math.abs(x-x0))}if(sweeps>0&&mx<1e-10)break}
    for(const q of items){const keep=q.x;q.curve=grid(q).map(x=>[x,g(q,x)+q.cost]);q.neq=0;const f=q.curve.map(p=>p[1]-q.cost);
      if(f[0]<=0)q.neq++;if(f[f.length-1]>=0)q.neq++;for(let k=0;k+1<f.length;k++)if(f[k]>0&&f[k+1]<=0)q.neq++;q.neq=Math.max(1,q.neq);set(q,keep)}
    for(const q of items){q.v=g(q,q.x)+q.cost;q.gap=q.v-q.cost}}
  catch(e){return {ok:false,msg:'No equilibrium while solving the information choice: '+e.message,X:setup(m)}}
  let s=solve(w);if(!s.ok&&C)s=solve(w,C);if(!s.ok)return s;s.model=w;s.sweeps=sweeps;
  s.acq=items.map(q=>({kind:q.kind,i:q.i,u:q.u,j:q.j,cost:q.cost,x:q.x,v:q.v,gap:q.gap,neq:q.neq,curve:q.curve,cap:q.kind==='tau'&&q.x>=TMAX}));return s}
const e=x=>x===0?'0':Math.abs(x)<1e-3?x.toExponential(1):x.toPrecision(4);
function checks(m,s){if(!s.ok)return [{status:'fail',name:'Equilibrium',text:s.msg}];const o=[],X=s.X;
  o.push({status:s.res<1e-7?'pass':'fail',name:'Market clearing',text:`Demand minus supply loads on every shock by at most ${e(s.res)}`});
  (s.acq||[]).forEach(q=>{const nm=m.types[q.i].name,int=q.kind==='share'?q.x>0&&q.x<1:q.x>0&&!q.cap,ok=int?Math.abs(q.gap)<1e-7:q.x===0?q.gap<=1e-9:q.gap>=-1e-9;
    o.push({status:ok?'pass':'fail',name:q.kind==='share'?`Chosen share: ${nm}`:`Acquired precision: ${nm}`,text:(q.kind==='share'?`Share of the pair ${(100*q.x).toFixed(1)}%: gain ${e(q.v)} against cost ${e(q.cost)}`:`τ* = ${e(q.x)}: marginal value ${e(q.v)} against cost ${e(q.cost)}`)+(int?'':' (corner)')});
    if(q.neq>1)o.push({status:'issue',name:'Several information equilibria',text:`${q.neq} values of ${q.kind==='share'?'the share':'τ'} for ${nm} balance value and cost; the one shown is reached from the current setting.`})});
  const pv=s.types.every(q=>q.Sig.every((r,i)=>r[i]>-1e-10));o.push({status:pv?'pass':'fail',name:'Posterior variances',text:pv?'None negative, for every type.':'A variance is negative.'});
  if(X.A===1){const f=X.F[0],S=X.S[0],pj=f.map((v,j)=>v?j:-1).filter(j=>j>=0),zj=S.map((v,j)=>v?j:-1).filter(j=>j>=0);
    if(zj.length===1){const z=zj[0],onD=t=>t.sig.every(q=>q.g.filter(v=>v).length===1);
      if(pj.length===1&&X.types.every(t=>onD(t)&&t.sig.every(q=>q.g[pj[0]]===1&&q.tau!==null))){const want=-X.types.reduce((a,t)=>a+t.lam*t.sig.reduce((b,q)=>b+q.tau,0)/t.g,0)/S[z],got=s.C[0][pj[0]]/s.C[0][z];
        o.push({status:Math.abs(want-got)<1e-6*Math.max(1,Math.abs(want))?'pass':'fail',name:'Hellwig (1980) closed form',text:`Price loading ratio payoff/supply = ${got.toFixed(6)} vs −Σ share·τ/γ = ${want.toFixed(6)}`})}
      const inf=X.types.filter(t=>t.sig.length),un=X.types.filter(t=>!t.sig.length);
      if(pj.length===2&&inf.length===1&&inf[0].sig.length===1&&inf[0].sig[0].tau===null&&inf[0].sig[0].g.filter(v=>v).length===1){const th=inf[0].sig[0].g.findIndex(v=>v),ep=pj.find(j=>j!==th);
        if(pj.includes(th)&&ep!==undefined){const want=-inf[0].lam/(inf[0].g*X.V[ep]*f[ep]*f[ep])*f[th]/S[z],got=s.C[0][th]/s.C[0][z];
          o.push({status:Math.abs(want-got)<1e-6*Math.max(1,Math.abs(want))?'pass':'fail',name:'Grossman–Stiglitz (1980) closed form',text:`Price loading ratio signal/supply = ${got.toFixed(6)} vs −λ/(γσ²ε) = ${want.toFixed(6)}`});
          const qa=(s.acq||[]).find(q=>q.kind==='share'&&X.types[q.i]===inf[0]&&un.includes(X.types[q.u]));
          if(qa&&un.length===1&&inf[0].g===un[0].g&&Math.abs(X.types[qa.i].lam+X.types[qa.u].lam-1)<1e-12){const g=inf[0].g,se=f[ep]*f[ep]*X.V[ep],sth=f[th]*f[th]*X.V[th],sz=S[z]*S[z]*X.V[z],K=se*(Math.exp(2*g*qa.cost)-1);
            const lam=K>=sth?0:Math.min(1,g*se/Math.sqrt(K*sth/(sth-K)/sz)),gotl=X.types[qa.i].lam;
            o.push({status:Math.abs(lam-gotl)<1e-6?'pass':'fail',name:'Grossman–Stiglitz (1980) share of informed',text:`Solved ${gotl.toFixed(6)} vs closed form ${lam.toFixed(6)} from exp(2γc) = Var(v | P)/Var(v | θ)`})}}}}}
  o.push({status:'issue',name:'Branch',text:'Follows the equilibrium reached by raising information from zero. Other equilibria can exist and are not searched.'});return o}
const priceEq=(m,s,a,d=3)=>s.C[a].map((v,j)=>[v,m.shocks[j].name]).filter(q=>Math.abs(q[0])>5e-7).map(([v,n],i)=>(v<0?(i?' − ':'−'):(i?' + ':''))+Math.abs(v).toFixed(d)+' '+n).join('')||'0';
function blueprint(m,s){const B=[],U=[],f4=x=>x.toFixed(4),N=m.types.map(t=>t.name),X=s.X;
  const b=(id,section,name,what,i,o,ck,x={})=>B.push({id,section,name,ref:'generated by the REE studio',what,in:i,out:o,check:{status:x.st||'pass',text:ck},tex:x.tex||'',values:x.vals||[],code:''});
  b('par','0','parameters','Precisions, shares and risk aversion, set once.',[],['τ',...N.flatMap(n=>[`λ_${n}`,`γ_${n}`])],'Each parameter defined once.',{vals:[...m.shocks.map(q=>[`τ(${q.name})`,String(q.tau)]),...m.types.map((t,i)=>[`${t.name}: share, γ`,`${f4(X.types[i].lam)}, ${t.g}`])]});
  b('prim','1','shocks, payoffs and signals',`State x = (${m.shocks.map(q=>q.name).join(', ')}). Payoffs v = F x, supply S x, signals G x + ε.`,['τ'],['x','F','S','G'],'Every asset has a payoff and supply noise.',{tex:'x\\sim N(0,V),\\quad v=Fx,\\quad \\text{supply}=Sx',vals:m.assets.map((a,i)=>[`asset ${a.name} pays`,X.F[i].map((v,j)=>v?(v===1?'':v+'·')+m.shocks[j].name:'').filter(Boolean).join(' + ')])});
  b('conj','2','price conjecture',`Each price is linear in the state: ${X.A} × ${X.n} unknown coefficients.`,['x'],m.assets.map(a=>`C_${a.name}`).concat('P'),`${X.A*X.n} unknowns.`,{tex:'P=Cx',vals:m.assets.map((a,i)=>[`P_${a.name}`,priceEq(m,s,i,4)])});
  m.assets.forEach((a,i)=>U.push({name:`C_${a.name}`,size:X.n,role:'unknown',block:'conj',solved_by:'solve',meaning:`Price loadings of asset ${a.name} on (${m.shocks.map(q=>q.name).join(', ')})`,values:s.C[i]}));
  m.types.forEach((t,i)=>{const n=t.name,q=s.types[i];
    b('bayes'+i,'3',`Bayes update: ${n}`,`Posterior of x for type ${n} given its signals and the prices it sees.`,['x','G','P',...m.assets.map(a=>`C_${a.name}`)],[`Σ_${n}`,`K_${n}`],'Posterior variances not negative.',{tex:'K=VH\'(HVH\'+R)^{-1},\\quad\\Sigma=V-KHV',vals:m.assets.map((a,j)=>[`learns about payoff ${a.name}`,(100*s.learn[i][j]).toFixed(1)+'%'])});
    b('cara'+i,'4',`CARA demand: ${n}`,`θ = Var(v | I)⁻¹ (E[v | I] − P) / γ over the assets ${n} trades.`,[`Σ_${n}`,`K_${n}`,'F','P',`γ_${n}`],[`B_${n}`],'Mean–variance demand.',{tex:'\\theta=\\tfrac1\\gamma\\,\\mathrm{Var}(v\\mid I)^{-1}(E[v\\mid I]-P)'});
    U.push({name:`Σ_${n}`,size:X.n*(X.n+1)/2,role:'derived',block:'bayes'+i,meaning:`Posterior covariance of ${n}`,values:q.Sig.flatMap((r,a)=>r.slice(a))},{name:`K_${n}`,size:X.n*X.n,role:'derived',block:'bayes'+i,meaning:`Posterior-mean map of ${n} (K·H)`,values:q.KH.flat()})});
  b('clear','5','market clearing','Share-weighted demand equals noisy supply, shock by shock.',[...N.flatMap(n=>[`B_${n}`,`λ_${n}`]),'S'],['R'],`Largest residual ${e(s.res)}.`,{tex:'\\sum_k\\lambda_kB_k(C)=S'});
  b('sys','6','system R(C) = 0',`${X.A*X.n} unknowns, ${X.A*X.n} equations.`,['R'],['Fsys'],'Dimensions match.');
  if(s.acq&&s.acq.length)b('acq','6','information choice',`Outer step: ${s.acq.map(q=>q.kind==='share'?`the share of ${N[q.i]} (against ${N[q.u]})`:`the precision of a signal of ${N[q.i]}`).join(', ')} chosen where the value of information equals its cost; the trading equilibrium is solved inside.`,['Fsys'],s.acq.map(q=>q.kind==='share'?`λ*_${N[q.i]}`:`τ*_${N[q.i]}`),`Value minus cost at the solution: ${s.acq.map(q=>e(q.gap)).join(', ')}.`,{tex:'\\text{CE}=\\tfrac1{2\\gamma}\\ln\\frac{\\det\\mathrm{Var}(v-P)}{\\det\\mathrm{Var}(v\\mid I)},\\quad \\Delta\\text{CE}=c'});
  b('bench','7','no information','All private signals off: prices load on supply only. Start of section 8.',['Fsys'],['C⁰'],s.c0?`C⁰ = ${s.c0.map(r=>'('+r.map(v=>v.toFixed(3)).join(', ')+')').join('; ')}`:'Solved from the previous solution (warm start).');
  b('solve','8','solve: continuation','Raise all signal precisions from zero in 11 steps, Newton at each.',['C⁰','Fsys'],['C*'],'Follows one branch; others are not searched.',{st:'issue'});
  return {format:'blueprint/1',model:m.name||'REE studio model',testpoint:m.cite||'',sections:[['0','Setup'],['1','Primitives'],['2','Conjecture'],['3','Beliefs'],['4','Choices'],['5','Clearing'],['6','System'],['7','Benchmark'],['8','Solve & results']],versions:[{id:'m',label:'Model',source:'REE studio',blocks:B,unknowns:U}]}}
return {solve,solveAcq,ceOf,checks,blueprint,priceEq,setup};
})();
if(typeof module!=='undefined')module.exports=GEN;
