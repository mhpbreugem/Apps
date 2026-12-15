const GEN=(()=>{
const T=m=>{const n=m.length,c=m[0].length,o=new Array(c);for(let j=0;j<c;j++){const r=new Array(n);for(let i=0;i<n;i++)r[i]=m[i][j];o[j]=r}return o};
const mul=(a,b)=>{const n=a.length,p=b.length,m=b[0].length,o=new Array(n);for(let i=0;i<n;i++){const ai=a[i],r=new Array(m).fill(0);for(let k=0;k<p;k++){const v=ai[k],bk=b[k];for(let j=0;j<m;j++)r[j]+=v*bk[j]}o[i]=r}return o};
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
const norm=a=>Math.sqrt(dot(a,a));
function lsolve(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);
  for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;
    if(!(Math.abs(M[p][i])>1e-13))throw new Error('singular');[M[i],M[p]]=[M[p],M[i]];
    for(let r=i+1;r<n;r++){const f=M[r][i]/M[i][i];for(let k=i;k<=n;k++)M[r][k]-=f*M[i][k]}}
  const x=Array(n);for(let i=n-1;i>=0;i--){let s=M[i][n];for(let k=i+1;k<n;k++)s-=M[i][k]*x[k];x[i]=s/M[i][i]}return x}
const inv=A=>{const n=A.length,M=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]);
  for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;
    if(!(Math.abs(M[p][i])>1e-13))throw new Error('singular');[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];for(let k=i;k<2*n;k++)M[i][k]/=d;
    for(let r=0;r<n;r++)if(r!==i){const f=M[r][i];if(f!==0)for(let k=i;k<2*n;k++)M[r][k]-=f*M[i][k]}}
  return M.map(r=>r.slice(n))};
// model -> matrices. Shocks independent N(0, 1/tau). Asset a pays F[a].x, supply S[a].x.
function setup(m){const n=m.shocks.length,ix={};m.shocks.forEach((s,i)=>ix[s.k]=i);const ax={};m.assets.forEach((a,i)=>ax[a.k]=i);
  const row=o=>{const r=Array(n).fill(0);for(const k in o||{})if(k in ix)r[ix[k]]=+o[k];return r};
  const F=m.assets.map(a=>row(a.pays)),S=m.assets.map(a=>row(a.supply)),V=m.shocks.map(s=>1/s.tau);
  const tot=m.types.reduce((a,t)=>a+(t.mm?0:t.share),0)||1,mm=m.types.findIndex(t=>t.mm);
  // with a market maker (Kyle 1985) everybody else sends market orders: nobody sees a price before trading; the market maker sees the order flow
  const types=m.types.map(t=>({lam:t.mm?0:t.share/tot,g:t.g,mm:!!t.mm,N:t.mm?0:+t.n>=1?Math.round(+t.n):0,
    sees:mm>=0?(t.mm?m.assets.map((_,a)=>a):[]):(t.sees||[]).filter(k=>k in ax).map(k=>ax[k]),trades:t.mm?[]:(t.trades||[]).filter(k=>k in ax).map(k=>ax[k]),
    sig:(t.signals||[]).map((s,j)=>({g:s.on?row(s.on):s.shock in ix?row({[s.shock]:1}):s.asset in ax?F[ax[s.asset]]:row({}),tau:s.tau,j})).filter(q=>q.g.some(v=>v))}));
  return {n,A:m.assets.length,F,S,V,types,mm}}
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
function jac(f,x,r){const J=r.map(()=>Array(x.length));x.forEach((v,i)=>{const h=1e-6*Math.max(1,Math.abs(v)),a=x.slice(),b=x.slice();a[i]+=h;b[i]-=h;const fa=f(a),fb=f(b);r.forEach((_,k)=>J[k][i]=(fa[k]-fb[k])/(2*h))});return J}
// Newton's method. J0 is an optional Jacobian from an earlier, nearby solve. After the first step the Jacobian is kept and improved by Broyden's rank-one
// update (a fresh one is built when a step makes poor progress), so a solve that starts close to a known one costs a few residual evaluations.
function newton(f,x,tol=1e-10,J0=null){let J=J0&&J0.length===x.length?J0:null,its=0,r=null;
  for(;its<80;its++){r=r||f(x);const nr=norm(r);if(!isFinite(nr))throw new Error('diverged');if(nr<tol)return {x,its,res:nr,J};
    const stale=!!J;if(!J)J=jac(f,x,r);let dx;try{dx=lsolve(J,r)}catch(e){if(!stale)throw e;J=jac(f,x,r);dx=lsolve(J,r)}
    let t=1,y,ry,ny;for(;;){y=x.map((v,i)=>v-t*dx[i]);try{ry=f(y);ny=norm(ry)}catch(e){ry=null;ny=Infinity}if(ny<nr||t<1e-5)break;t/=2}
    if(stale){if(ry&&t===1&&ny<.9*nr){const s=y.map((v,i)=>v-x[i]),ss=dot(s,s),Js=J.map(row=>dot(row,s));if(ss>0)J=J.map((row,k)=>row.map((v,i)=>v+(ry[k]-r[k]-Js[k])*s[i]/ss))}else J=null}
    x=y;r=ry}
  throw new Error('no convergence')}

// ---- Kyle (1985): a competitive, risk-neutral market maker sets each price to the expected payoff given the order flow; everybody else sends
// market orders. A strategic type is N traders who take their own price impact into account; a competitive type is a continuum without impact.
// Unknowns: the price impact Λ (A×A) and the aggregate order of each trading type, D_k (A×n, loadings on the shocks).
const zer=(r,c)=>[...Array(r)].map(()=>Array(c).fill(0));
function flowOf(X,D){const {A,n,S}=X,O=S.map(r=>r.map(v=>-v));D.forEach(d=>{if(d)for(let a=0;a<A;a++)for(let j=0;j<n;j++)O[a][j]+=d[a][j]});return O}
function lamOf(X,O){const {F,V}=X,OV=O.map(r=>r.map((v,j)=>v*V[j]));return mul(mul(F,T(OV)),inv(mul(OV,T(O))))}   // Cov(v,ω) Var(ω)⁻¹
function orderOf(X,Lam,D,k,s){const {n,A,F}=X,t=X.types[k];if(t.mm||!t.trades.length)return zer(A,n);
  const {KH,Sig}=info(null,{sig:t.sig,sees:[]},s,X),tr=t.trades,O=flowOf(X,D),Oi=t.N?O.map((r,a)=>r.map((v,j)=>v-D[k][a][j]/t.N)):O,
    R=tr.map(a=>{const LO=Lam[a].reduce((acc,l,b)=>acc.map((v,j)=>v+l*Oi[b][j]),Array(n).fill(0));return F[a].map((v,j)=>v-LO[j])}),   // payoff net of the price others cause
    mean=mul(R,KH),Vr=mul(mul(R,Sig),T(R)),out=zer(A,n);let b;
  if(t.N){const g=t.g>0?t.g*t.N/Math.max(t.lam,1e-12):0,M=tr.map((a,i)=>tr.map((c,j)=>Lam[a][c]+Lam[c][a]+g*Vr[i][j]));b=mul(inv(M),mean).map(r=>r.map(v=>v*t.N))}
  else b=mul(inv(Vr),mean).map(r=>r.map(v=>v*t.lam/t.g));
  tr.forEach((a,i)=>out[a]=b[i]);return out}
function solveMM(m,X){const {n,A,F,S,V}=X,K=X.types.length,tk=X.types.map((t,k)=>!t.mm&&t.trades.length?k:-1).filter(k=>k>=0);
  const un=x=>{const Lam=[...Array(A)].map((_,a)=>x.slice(a*A,a*A+A)),D=Array(K).fill(null);tk.forEach((k,i)=>{const o=A*A+i*A*n;D[k]=[...Array(A)].map((_,a)=>x.slice(o+a*n,o+a*n+n))});return {Lam,D}};
  const pk=(Lam,D)=>[...Lam.flat(),...tk.flatMap(k=>D[k].flat())];
  const res=s=>x=>{const {Lam,D}=un(x),L2=lamOf(X,flowOf(X,D)),r=Lam.flatMap((row,a)=>row.map((v,b)=>v-L2[a][b]));tk.forEach(k=>{const d=orderOf(X,Lam,D,k,s);r.push(...D[k].flatMap((row,a)=>row.map((v,j)=>v-d[a][j])))});return r};
  // start: a one-asset Kyle impact per asset, then the orders that answer it
  const sd=r=>Math.sqrt(r.reduce((q,v,j)=>q+v*v*V[j],0))||1,L0=F.map((f,a)=>F.map((_,b)=>a===b?sd(f)/(2*sd(S[a])):0));
  const start=sc=>{const L=L0.map(r=>r.map(v=>v*sc)),D=Array(K).fill(null);tk.forEach(k=>D[k]=zer(A,n));for(let it=0;it<3;it++)tk.forEach(k=>{D[k]=orderOf(X,L,D,k,1)});return pk(L,D)};
  let r=null,c0=null,steps=0;
  for(const sc of [1,.5,2,.25,4]){try{r=newton(res(1),start(sc));break}catch(e){r=null}}
  if(!r){try{let x=start(1);for(let k=2;k<=10;k++){const q=newton(res(k/10),x);x=q.x;steps+=q.its;if(k===2)c0=q.x}r=newton(res(1),x)}catch(e){r=null}}
  if(!r)return {ok:false,msg:'No linear Kyle equilibrium found: the market maker cannot price the order flow, or a strategic order explodes.',X};
  const {Lam,D}=un(r.x),O=flowOf(X,D),C=mul(Lam,O),sol=post(C,null,X,steps+r.its,r.res);sol.kyle={Lam,D,O};return sol}
function problems(m,X){const p=[];if(!m.assets.length)p.push('Add an asset.');if(!m.types.length)p.push('Add an investor type.');
  const nmm=m.types.filter(t=>t.mm).length;if(nmm>1)p.push('Only one market maker.');
  if(nmm){X.types.forEach((t,i)=>{if(t.N&&t.sig.some(q=>q.tau!==null))p.push(`Strategic type ${m.types[i].name}: its signals must be exact (τ = ∞) in this version.`);if(!t.mm&&!t.N&&t.trades.length&&!(t.g>0))p.push(`Type ${m.types[i].name} is competitive and needs risk aversion γ > 0.`)});
    m.assets.forEach((a,i)=>{if(!X.F[i].some(v=>v))p.push(`Asset ${a.name} pays nothing: give it a payoff shock.`);if(!X.S[i].some(v=>v))p.push(`Asset ${a.name} has no noise trading: the market maker would learn everything.`)});return p}
  if(X.types.some(t=>t.N))p.push('A strategic type needs a market maker: add one, or make the type competitive.');
  m.assets.forEach((a,i)=>{if(!X.F[i].some(v=>v))p.push(`Asset ${a.name} pays nothing: give it a payoff shock.`);if(!X.S[i].some(v=>v))p.push(`Asset ${a.name} has no supply noise: the price would reveal everything.`);if(!X.types.some(t=>t.trades.includes(i)))p.push(`Nobody trades asset ${a.name}.`)});
  X.types.forEach((t,i)=>{if(t.trades.some(a=>!t.sees.includes(a)))p.push(`Type ${m.types[i].name} trades an asset whose price it does not see.`)});return p}
function post(C,c0,X,steps,res){const {A}=X,ti=X.types.map(t=>info(C,t,1,X)),pub=info(C,{sig:[],sees:[...Array(A).keys()]},1,X),pv=X.types.map(t=>info(C,{sig:t.sig,sees:[]},1,X));
  const learn=q=>X.F.map(f=>{const pv=f.reduce((a,v,j)=>a+v*v*X.V[j],0);return 1-dot(f,q.Sig.map(r=>dot(r,f)))/pv});
  return {ok:true,C,c0,X,steps,res,types:ti,pub,learn:ti.map(learn),learnPriv:pv.map(learn),learnPub:learn(pub)}}
function solve(m,C0,J0){const X=setup(m),pr=problems(m,X);if(pr.length)return {ok:false,msg:pr[0],X};
  if(X.mm>=0)return solveMM(m,X);
  const {n,A}=X,un=x=>[...Array(A)].map((_,a)=>x.slice(a*n,a*n+n));
  if(C0&&C0.length===A&&C0[0].length===n){try{const r=newton(x=>resid(un(x),X,1),C0.flat(),1e-10,J0),s=post(un(r.x),null,X,r.its,r.res);s.J=r.J;return s}catch(e){}}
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
const TMIN=1e-3,TMAX=200;
// marginal value of one more unit of precision on signal j for an investor of type t who takes the price C as given
const dv=(t,j,C,X)=>{const sj=t.sig.findIndex(g=>g.j===j);if(sj<0)return 0;const tau=Math.max(t.sig[sj].tau,TMIN),h=1e-4,dev=d=>ceOf(C,{...t,sig:t.sig.map((g,k)=>k===sj?{...g,tau:d}:g)},X);
  return (dev(tau*(1+h))-dev(tau*(1-h)))/(2*h*tau)};
const hasOn=g=>g.on?Object.keys(g.on).length>0:!!(g.shock||g.asset);
const poolOf=t=>(t.signals||[]).map((g,j)=>g.pool&&g.tau!==null&&hasOn(g)?j:-1).filter(j=>j>=0);
// Learning capacity of one type: its pooled signals share a fixed capacity K. Kind 'sum' bounds the total precision of the pooled signals
// (Kacperczyk, Van Nieuwerburgh and Veldkamp 2016); kind 'ent' bounds the ratio of generalized variances, det Var(without the pooled signals) /
// det Var(with them), the entropy measure of Sims (2003) used by Van Nieuwerburgh and Veldkamp (2009).
function capMath(X,i,pl){const t=X.types[i],base=t.sig.filter(q=>!pl.includes(q.j)),pq=pl.map(j=>t.sig.find(q=>q.j===j)),gv=sig=>det(info(null,{sig,sees:[]},1,X).Sig),d0=gv(base);
  return {lgv:ta=>{const d1=gv(base.concat(pq.map((q,k)=>({...q,tau:ta[k]})).filter(q=>q.tau>0)));return d0>0&&d1>0?Math.log(d0)-Math.log(d1):0}}}
// precisions that use up the capacity K when the pooled signals get the weights wt (sum 1)
function capTaus(cm,K,kind,wt){if(kind!=='ent')return wt.map(v=>K*v);const target=Math.log(Math.max(K,1));if(!(target>0))return wt.map(()=>0);
  const f=s=>cm.lgv(wt.map(v=>s*v))-target;let lo=0,flo=-target,hi=1,fhi=f(hi);for(let k=0;k<200&&fhi<0;k++){lo=hi;flo=fhi;hi*=2;fhi=f(hi)}if(!(fhi>=0))return wt.map(v=>K*v);
  let side=0;for(let k=0;k<100;k++){const s=(lo*fhi-hi*flo)/(fhi-flo),fs=f(s);if(Math.abs(fs)<1e-14||hi-lo<1e-15*hi)return wt.map(v=>s*v);        // Illinois: lgv rises with the scale s
    if(fs<0){lo=s;flo=fs;if(side===-1)fhi/=2;side=-1}else{hi=s;fhi=fs;if(side===1)flo/=2;side=1}}return wt.map(v=>(lo+hi)/2*v)}
// capacity used per unit of precision on each pooled signal: 1 for the sum, d ln(variance ratio) / d τ for entropy
const Gof=(cm,kind,ta)=>kind!=='ent'?ta.map(()=>1):ta.map((v,k)=>{const h=1e-6*Math.max(v,1e-3),up=ta.slice(),dn=ta.slice();up[k]=v+h;dn[k]=Math.max(0,v-h);return (cm.lgv(up)-cm.lgv(dn))/(up[k]-dn[k])});
// the capacity K that the pooled signals of type i use at their current precisions, in the given kind
function capOf(m,i,kind){const X=setup(m),t=m.types[i],pl=poolOf(t).filter(j=>X.types[i].sig.some(q=>q.j===j));if(!pl.length)return 0;const ta=pl.map(j=>Math.max(0,+t.signals[j].tau||0));
  return kind==='ent'?Math.exp(capMath(X,i,pl).lgv(ta)):ta.reduce((a,v)=>a+v,0)}
// items to solve: a type's share against another type's (kind share), a bought precision (tau), or the split of a capacity between two pooled signals (cap)
function acqItems(m){const it=[],used=new Set();m.types.forEach((t,i)=>{if(t.acq&&t.acq.vs!=null){const u=m.types.findIndex(x=>x.k===t.acq.vs);
    if(u>=0&&u!==i&&!used.has(i)&&!used.has(u)){used.add(i);used.add(u);it.push({kind:'share',i,u,cost:Math.max(0,+t.acq.c||0)})}}
  (t.signals||[]).forEach((g,j)=>{if(g.acq&&g.acq.k!=null&&!g.pool&&g.tau!==null)it.push({kind:'tau',i,j,cost:Math.max(0,+g.acq.k||0)})});
  const pl=poolOf(t);if(pl.length>1&&+t.cap>0)for(let a=0;a<pl.length;a++)for(let b=a+1;b<pl.length;b++)it.push({kind:'cap',i,j:pl[a],k:pl[b],cost:0})});return it}
function solveAcq(m){let items=acqItems(m);
  if(m.types.some(t=>t.mm)&&(items.length||m.types.some(t=>(t.signals||[]).some(g=>g.pool)))){const X=setup(m);return {ok:false,msg:'Information choice with a market maker is not built yet: set the shares and precisions.',X}}const w=JSON.parse(JSON.stringify(m)),X0=setup(w),pools=[];let C=null;
  // capacity: each type with pooled signals starts with its capacity split in proportion to the given precisions (equally if none are given)
  w.types.forEach((t,i)=>{const pl=poolOf(t).filter(j=>X0.types[i].sig.some(q=>q.j===j));if(!pl.length||!(+t.cap>0))return;
    const kind=t.capKind==='ent'?'ent':'sum',K=kind==='ent'?Math.max(+t.cap,1):+t.cap,cm=capMath(X0,i,pl),ta=pl.map(j=>Math.max(0,+t.signals[j].tau||0)),S=ta.reduce((a,v)=>a+v,0);
    pools.push({i,pl,kind,K,cm});capTaus(cm,K,kind,ta.map(v=>S>0?v/S:1/pl.length)).forEach((v,k)=>t.signals[pl[k]].tau=v)});
  items=items.filter(q=>q.kind!=='cap'||pools.some(p=>p.i===q.i&&p.pl.includes(q.j)&&p.pl.includes(q.k)));
  const poolsOut=s=>s.ok?pools.map(P=>{const t=s.X.types[P.i],ta=P.pl.map(j=>w.types[P.i].signals[j].tau),G=Gof(P.cm,P.kind,ta);
    return {i:P.i,js:P.pl,K:P.K,kind:P.kind,tau:ta,mv:P.pl.map((j,k)=>dv(t,j,s.C,s.X)/G[k])}}):[];
  if(!items.length){const s=solve(w);s.acq=[];s.pools=poolsOut(s);s.model=w;return s}
  items.forEach(q=>{if(q.kind==='share'){q.tot=(+w.types[q.i].share||0)+(+w.types[q.u].share||0);q.x=q.tot>0?w.types[q.i].share/q.tot:.5}
    else if(q.kind==='tau'){const t0=+w.types[q.i].signals[q.j].tau;q.x=Math.min(TMAX,Math.max(TMIN,t0>0?t0:1))}else q.P=pools.find(p=>p.i===q.i)});
  // a capacity item moves weight between two pooled signals and keeps the capacity used up; sync reads the current split
  const sync=q=>{if(q.kind!=='cap')return;const t=w.types[q.i],pl=q.P.pl,ta=pl.map(j=>Math.max(0,+t.signals[j].tau||0)),S=ta.reduce((a,v)=>a+v,0),wt=ta.map(v=>S>0?v/S:1/pl.length);
    q.a=pl.indexOf(q.j);q.b=pl.indexOf(q.k);q.wt=wt;q.sj=wt[q.a]+wt[q.b];q.x=q.sj>0?wt[q.a]/q.sj:.5};
  const set=(q,x)=>{if(q.kind==='share'){w.types[q.i].share=x*q.tot;w.types[q.u].share=(1-x)*q.tot}
    else if(q.kind==='cap'){const P=q.P,wt=q.wt.slice();wt[q.a]=q.sj*x;wt[q.b]=q.sj*(1-x);capTaus(P.cm,P.K,P.kind,wt).forEach((v,k)=>w.types[q.i].signals[P.pl[k]].tau=v)}
    else w.types[q.i].signals[q.j].tau=x};
  items.forEach(q=>{if(q.kind==='cap')sync(q);else set(q,q.x)});
  let JJ=null;const run=()=>{const s=solve(w,C,JJ);if(!s.ok)throw new Error(s.msg);C=s.C;if(s.J)JJ=s.J;return s};
  const value=(q,s)=>{const X=s.X,t=X.types[q.i];if(q.kind==='share')return ceOf(s.C,t,X)-ceOf(s.C,X.types[q.u],X);
    if(q.kind==='cap'){const P=q.P,G=Gof(P.cm,P.kind,P.pl.map(j=>w.types[q.i].signals[j].tau));return dv(t,q.j,s.C,X)/G[q.a]-dv(t,q.k,s.C,X)/G[q.b]}
    return dv(t,q.j,s.C,X)};
  const g=(q,x)=>{set(q,x);try{return value(q,run())-q.cost}catch(e){return NaN}};
  const grid=q=>q.kind!=='tau'?[...Array(21)].map((_,i)=>i/20):[...Array(17)].map((_,i)=>TMIN*Math.pow(TMAX/TMIN,i/16));
  const tr=(q,x)=>q.kind==='tau'?Math.log(x):x,itr=(q,u)=>q.kind==='tau'?Math.exp(u):u;
  function root(q,a,b,fa,fb){let ua=tr(q,a),ub=tr(q,b),side=0;               // Illinois method on a bracket with fa > 0 ≥ fb
    for(let k=0;k<80;k++){let u=(ua*fb-ub*fa)/(fb-fa),fu=g(q,itr(q,u));if(!isFinite(fu)){u=(ua+ub)/2;fu=g(q,itr(q,u));if(!isFinite(fu))return itr(q,u)}
      if(Math.abs(fu)<1e-13||Math.abs(ub-ua)<1e-13)return itr(q,u);
      if((fu>0)===(fb>0)){ub=u;fb=fu;if(side===-1)fa/=2;side=-1}else{ua=u;fa=fu;if(side===1)fb/=2;side=1}}return itr(q,(ua+ub)/2)}
  function scan(q){const xs=grid(q),fs=xs.map(x=>g(q,x)),cand=[],ok=fs.map(isFinite),last=ok.lastIndexOf(true);if(last<0)throw new Error('the trading equilibrium fails on the whole grid');
    if(ok[0]&&fs[0]<=0)cand.push(0);if(last===fs.length-1&&fs[last]>=0)cand.push(q.kind==='tau'?TMAX:1);
    for(let k=0;k+1<xs.length;k++)if(ok[k]&&ok[k+1]&&fs[k]>0&&fs[k+1]<=0)cand.push([xs[k],xs[k+1],fs[k],fs[k+1]]);
    if(!cand.length&&fs[last]>0)cand.push(xs[last]);return cand}
  function pick(q,full){const x=q.x;if(q.kind==='cap'&&q.sj<1e-12)return x;
    if(!full){let a,b;if(q.kind!=='tau'){a=Math.max(0,x-.05);b=Math.min(1,x+.05)}else{a=Math.max(TMIN,x/1.5);b=Math.min(TMAX,Math.max(x,TMIN)*1.5)}
      const fa=g(q,a),fb=g(q,b);if(fa>0&&fb<=0&&isFinite(fb))return root(q,a,b,fa,fb);
      if(x===0&&fa<=0)return 0;if(q.kind!=='tau'&&x===1&&fb>=0)return 1;if(q.kind==='tau'&&x>=TMAX&&fb>=0)return TMAX}
    const cand=scan(q);if(!cand.length)return x;const mid=c=>Array.isArray(c)?(c[0]+c[1])/2:c;
    let best=cand[0];for(const c of cand)if(Math.abs(tr(q,Math.max(mid(c),TMIN))-tr(q,Math.max(x,TMIN)))<Math.abs(tr(q,Math.max(mid(best),TMIN))-tr(q,Math.max(x,TMIN))))best=c;
    return Array.isArray(best)?root(q,...best):best}
  let sweeps=0;
  try{for(;sweeps<100;sweeps++){let mx=0;for(const q of items){sync(q);const x0=q.x,x=pick(q,sweeps===0);q.x=x;set(q,x);
        mx=Math.max(mx,q.kind==='tau'?Math.abs(Math.log((x+1e-12)/(x0+1e-12))):q.kind==='cap'?q.sj*Math.abs(x-x0):Math.abs(x-x0))}if(sweeps>0&&mx<1e-9)break}
    for(const q of items){sync(q);const keep=q.x;q.curve=grid(q).map(x=>[x,g(q,x)+q.cost]);q.neq=0;const f=q.curve.map(p=>p[1]-q.cost);
      if(f[0]<=0)q.neq++;if(f[f.length-1]>=0)q.neq++;for(let k=0;k+1<f.length;k++)if(f[k]>0&&f[k+1]<=0)q.neq++;q.neq=Math.max(1,q.neq);if(q.kind==='cap'&&q.sj<1e-12)q.neq=1;set(q,keep)}
    for(const q of items){sync(q);q.v=g(q,q.x)+q.cost;q.gap=q.v-q.cost}}
  catch(e){return {ok:false,msg:'No equilibrium while solving the information choice: '+e.message,X:setup(m)}}
  let s=solve(w);if(!s.ok&&C)s=solve(w,C);if(!s.ok)return s;s.model=w;s.sweeps=sweeps;s.pools=poolsOut(s);
  s.acq=items.map(q=>({kind:q.kind,i:q.i,u:q.u,j:q.j,k:q.k,K:q.P?q.P.K:undefined,capKind:q.P?q.P.kind:undefined,cost:q.cost,x:q.x,v:q.v,gap:q.gap,neq:q.neq,curve:q.curve,cap:q.kind==='tau'&&q.x>=TMAX}));return s}
const e=x=>x===0?'0':Math.abs(x)<1e-3?x.toExponential(1):x.toPrecision(4);
function checks(m,s){if(!s.ok)return [{status:'fail',name:'Equilibrium',text:s.msg}];const o=[],X=s.X;
  if(s.kyle)o.push({status:s.res<1e-7?'pass':'fail',name:'Market maker and orders',text:`Price = E[payoff | order flow] and every order is a best reply, up to ${e(s.res)}`});
  else o.push({status:s.res<1e-7?'pass':'fail',name:'Market clearing',text:`Demand minus supply loads on every shock by at most ${e(s.res)}`});
  if(s.kyle&&X.A===1){const f=X.F[0],Sz=X.S[0],cov=f.reduce((a,v,j)=>a+v*Sz[j]*X.V[j],0),tr=X.types.filter(t=>t.trades.length&&!t.mm),ins=tr.filter(t=>t.sig.length);
    if(!cov&&ins.length===1&&ins[0].N&&!(ins[0].g>0)&&ins[0].sig.length===1&&ins[0].sig[0].tau===null&&ins[0].sig[0].g.every((v,j)=>v===f[j])&&tr.every(t=>t===ins[0]||!t.sig.length)){
      const N=ins[0].N,S0=f.reduce((a,v,j)=>a+v*v*X.V[j],0),su=Math.sqrt(Sz.reduce((a,v,j)=>a+v*v*X.V[j],0)),want=Math.sqrt(N*S0)/((N+1)*su),got=s.kyle.Lam[0][0];
      o.push({status:Math.abs(want-got)<1e-7*Math.max(1,want)?'pass':'fail',name:N===1?'Kyle (1985) closed form':`Kyle closed form, ${N} insiders`,text:`Price impact λ = ${got.toFixed(6)} vs √(NΣ₀)/((N+1)σᵤ) = ${want.toFixed(6)}`});
      const post=S0-f.reduce((a,v,i)=>a+v*s.pub.Sig[i].reduce((b,w,j)=>b+w*f[j],0),0),wantp=S0/(N+1);   // Var(v | P) = Σ₀/(N+1)
      o.push({status:Math.abs(S0-post-wantp)<1e-7*Math.max(1,S0)?'pass':'fail',name:'Information in the price',text:`Var(v | P) = ${(S0-post).toFixed(6)} vs Σ₀/(N+1) = ${wantp.toFixed(6)}`})}}
  (s.acq||[]).forEach(q=>{const nm=m.types[q.i].name;if(q.kind==='cap'){if(q.neq>1)o.push({status:'issue',name:'Several information equilibria',text:`${q.neq} splits of ${nm}'s capacity between two signals balance their marginal values; the one shown is reached from the current setting.`});return}
    const int=q.kind==='share'?q.x>0&&q.x<1:q.x>0&&!q.cap,ok=int?Math.abs(q.gap)<1e-7:q.x===0?q.gap<=1e-9:q.gap>=-1e-9;
    // the followed equilibrium can end before the value falls to the cost: no equilibrium is found for higher precision
    const edge=q.kind==='tau'&&!ok&&q.gap>0&&q.curve.some(pt=>pt[0]>q.x&&!isFinite(pt[1]));
    o.push({status:ok?'pass':edge?'issue':'fail',name:q.kind==='share'?`Chosen share: ${nm}`:`Acquired precision: ${nm}`,text:(q.kind==='share'?`Share of the pair ${(100*q.x).toFixed(1)}%: gain ${e(q.v)} against cost ${e(q.cost)}`:`τ* = ${e(q.x)}: marginal value ${e(q.v)} against cost ${e(q.cost)}`)+(edge?'; the followed equilibrium ends here, no equilibrium is found for higher precision':int?'':' (corner)')});
    if(q.neq>1)o.push({status:'issue',name:'Several information equilibria',text:`${q.neq} values of ${q.kind==='share'?'the share':'τ'} for ${nm} balance value and cost; the one shown is reached from the current setting.`})});
  (s.pools||[]).forEach(p=>{const nm=m.types[p.i].name,act=p.tau.map(v=>v>1e-6*Math.max(1,p.K)),na=act.filter(Boolean).length,mu=na?p.mv.filter((_,k)=>act[k]).reduce((a,v)=>a+v,0)/na:0,tol=1e-6*Math.max(1,Math.abs(mu)),
      ok=p.mv.every((v,k)=>act[k]?Math.abs(v-mu)<=tol:v<=mu+tol);
    o.push({status:ok?'pass':'fail',name:`Capacity split: ${nm}`,text:`τ* = (${p.tau.map(e).join(', ')}) using ${p.kind==='ent'?'a variance-ratio capacity of':'a total precision of'} ${e(p.K)}; value per unit of capacity (${p.mv.map(e).join(', ')})${p.tau.length>1?(ok?': equal where used, not higher where unused':': not equal'):''}`})});
  const pv=s.types.every(q=>q.Sig.every((r,i)=>r[i]>-1e-10));o.push({status:pv?'pass':'fail',name:'Posterior variances',text:pv?'None negative, for every type.':'A variance is negative.'});
  if(X.A===1&&!s.kyle){const f=X.F[0],S=X.S[0],pj=f.map((v,j)=>v?j:-1).filter(j=>j>=0),zj=S.map((v,j)=>v?j:-1).filter(j=>j>=0);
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
  o.push({status:'issue',name:'Branch',text:s.kyle?'Starts from the one-asset Kyle price impact on each asset and solves by Newton. Other equilibria can exist and are not searched.':'Follows the equilibrium reached by raising information from zero. Other equilibria can exist and are not searched.'});return o}
const priceEq=(m,s,a,d=3)=>s.C[a].map((v,j)=>[v,m.shocks[j].name]).filter(q=>Math.abs(q[0])>5e-7).map(([v,n],i)=>(v<0?(i?' − ':'−'):(i?' + ':''))+Math.abs(v).toFixed(d)+' '+n).join('')||'0';
function blueprint(m,s){const B=[],U=[],f4=x=>x.toFixed(4),N=m.types.map(t=>t.name),X=s.X;
  const b=(id,section,name,what,i,o,ck,x={})=>B.push({id,section,name,ref:'generated by the REE studio',what,in:i,out:o,check:{status:x.st||'pass',text:ck},tex:x.tex||'',values:x.vals||[],code:''});
  b('par','0','parameters','Precisions, shares and risk aversion, set once.',[],['τ',...N.flatMap(n=>[`λ_${n}`,`γ_${n}`])],'Each parameter defined once.',{vals:[...m.shocks.map(q=>[`τ(${q.name})`,String(q.tau)]),...m.types.map((t,i)=>[`${t.name}: share, γ`,`${f4(X.types[i].lam)}, ${t.g}`])]});
  b('prim','1','shocks, payoffs and signals',`State x = (${m.shocks.map(q=>q.name).join(', ')}). Payoffs v = F x, supply S x, signals G x + ε.`,['τ'],['x','F','S','G'],'Every asset has a payoff and supply noise.',{tex:'x\\sim N(0,V),\\quad v=Fx,\\quad \\text{supply}=Sx',vals:m.assets.map((a,i)=>[`asset ${a.name} pays`,X.F[i].map((v,j)=>v?(v===1?'':v+'·')+m.shocks[j].name:'').filter(Boolean).join(' + ')])});
  b('conj','2','price conjecture',`Each price is linear in the state: ${X.A} × ${X.n} unknown coefficients.`,['x'],m.assets.map(a=>`C_${a.name}`).concat('P'),`${X.A*X.n} unknowns.`,{tex:'P=Cx',vals:m.assets.map((a,i)=>[`P_${a.name}`,priceEq(m,s,i,4)])});
  m.assets.forEach((a,i)=>U.push({name:`C_${a.name}`,size:X.n,role:'unknown',block:'conj',solved_by:'solve',meaning:`Price loadings of asset ${a.name} on (${m.shocks.map(q=>q.name).join(', ')})`,values:s.C[i]}));
  m.types.forEach((t,i)=>{const n=t.name,q=s.types[i];
    b('bayes'+i,'3',`Bayes update: ${n}`,`Posterior of x for type ${n} given its signals and the prices it sees.`,['x','G','P',...m.assets.map(a=>`C_${a.name}`)],[`Σ_${n}`,`K_${n}`],'Posterior variances not negative.',{tex:'K=VH\'(HVH\'+R)^{-1},\\quad\\Sigma=V-KHV',vals:m.assets.map((a,j)=>[`learns about payoff ${a.name}`,(100*s.learn[i][j]).toFixed(1)+'%'])});
    if(s.kyle){const T_=X.types[i];if(T_.mm)b('cara'+i,'4',`Market maker: ${n}`,'Competitive and risk neutral: sets each price to the expected payoff given the order flow ω, P = E[v | ω] = Λω.',['F','V','ω'],['Λ'],'Breaks even on average.',{tex:'P=E[v\\mid\\omega]=\\Lambda\\omega'});
      else if(T_.N)b('cara'+i,'4',`Strategic market order: ${n}`,`${T_.N} trader${T_.N>1?'s':''}, each sends x = (Λ + Λ' + γ̃ Var)⁻¹ E[v − Λω₋ᵢ | s]: the order takes its own price impact Λ into account.`,[`Σ_${n}`,`K_${n}`,'F','Λ',`γ_${n}`],[`D_${n}`],'Best reply to Λ and to the other orders.',{tex:"x=(\\Lambda+\\Lambda'+\\tilde\\gamma\\,\\mathrm{Var})^{-1}E[v-\\Lambda\\omega_{-i}\\mid s]"});
      else b('cara'+i,'4',`Competitive market order: ${n}`,`A continuum: θ = Var(v − P | s)⁻¹ E[v − P | s] / γ, no price impact.`,[`Σ_${n}`,`K_${n}`,'F','P',`γ_${n}`],[`D_${n}`],'Mean–variance demand without seeing the price.',{tex:'\\theta=\\tfrac1\\gamma\\,\\mathrm{Var}(v-P\\mid s)^{-1}E[v-P\\mid s]'})}
    else b('cara'+i,'4',`CARA demand: ${n}`,`θ = Var(v | I)⁻¹ (E[v | I] − P) / γ over the assets ${n} trades.`,[`Σ_${n}`,`K_${n}`,'F','P',`γ_${n}`],[`B_${n}`],'Mean–variance demand.',{tex:'\\theta=\\tfrac1\\gamma\\,\\mathrm{Var}(v\\mid I)^{-1}(E[v\\mid I]-P)'});
    U.push({name:`Σ_${n}`,size:X.n*(X.n+1)/2,role:'derived',block:'bayes'+i,meaning:`Posterior covariance of ${n}`,values:q.Sig.flatMap((r,a)=>r.slice(a))},{name:`K_${n}`,size:X.n*X.n,role:'derived',block:'bayes'+i,meaning:`Posterior-mean map of ${n} (K·H)`,values:q.KH.flat()})});
  if(s.kyle)b('clear','5','order flow and pricing',`Order flow ω = Σ orders − noise supply; the market maker's Λ solves Λ = Cov(v, ω) Var(ω)⁻¹, and P = Λω. Price impact ${s.X.A===1?'λ = '+s.kyle.Lam[0][0].toFixed(4):'Λ = ('+s.kyle.Lam.map(r=>r.map(v=>v.toFixed(3)).join(' ')).join('; ')+')'}.`,['D','S','F','V'],['Λ','ω'],`Largest residual ${e(s.res)}.`,{tex:'\\Lambda=\\mathrm{Cov}(v,\\omega)\\mathrm{Var}(\\omega)^{-1}'});
  else b('clear','5','market clearing','Share-weighted demand equals noisy supply, shock by shock.',[...N.flatMap(n=>[`B_${n}`,`λ_${n}`]),'S'],['R'],`Largest residual ${e(s.res)}.`,{tex:'\\sum_k\\lambda_kB_k(C)=S'});
  b('sys','6','system R(C) = 0',`${X.A*X.n} unknowns, ${X.A*X.n} equations.`,['R'],['Fsys'],'Dimensions match.');
  {const it=(s.acq||[]).filter(q=>q.kind!=='cap'),pl=(s.pools||[]).filter(p=>p.js.length>1);
   if(it.length||pl.length){const what=[...it.map(q=>q.kind==='share'?`the share of ${N[q.i]} (against ${N[q.u]})`:`the precision of a signal of ${N[q.i]}`),...pl.map(p=>`the split of ${N[p.i]}'s learning capacity across ${p.js.length} signals`)].join(', '),
      out=[...it.map(q=>q.kind==='share'?`λ*_${N[q.i]}`:`τ*_${N[q.i]}`),...pl.map(p=>`split_${N[p.i]}`)],
      gap=it.length?`Value minus cost at the solution: ${it.map(q=>e(q.gap)).join(', ')}.`:'',
      cap=pl.length?`Value per unit of capacity: ${pl.map(p=>`${N[p.i]} (${p.mv.map(e).join(', ')})`).join('; ')}, equal where the capacity is used.`:'';
     b('acq','6','information choice',`Outer step: ${what}, chosen where the value of information equals its cost (for a capacity: where the value per unit of capacity is equal across the signals used); the trading equilibrium is solved inside.`,['Fsys'],out,(gap+' '+cap).trim(),{tex:'\\text{CE}=\\tfrac1{2\\gamma}\\ln\\frac{\\det\\mathrm{Var}(v-P)}{\\det\\mathrm{Var}(v\\mid I)},\\quad \\Delta\\text{CE}=c'})}}
  if(s.kyle){b('bench','7','start','Each asset starts with the one-asset Kyle impact √Var(payoff) / (2 √Var(noise)) and the orders that answer it.',['Fsys'],['Λ⁰'],'A guess, not a solved benchmark.');
    b('solve','8','solve: Newton','Newton on (Λ, orders) from the start; if it fails, other scalings of the start, then a continuation in the signal precision.',['Λ⁰','Fsys'],['Λ*','C*'],'Follows one branch; others are not searched.',{st:'issue'})}
  else{b('bench','7','no information','All private signals off: prices load on supply only. Start of section 8.',['Fsys'],['C⁰'],s.c0?`C⁰ = ${s.c0.map(r=>'('+r.map(v=>v.toFixed(3)).join(', ')+')').join('; ')}`:'Solved from the previous solution (warm start).');
  b('solve','8','solve: continuation','Raise all signal precisions from zero in 11 steps, Newton at each.',['C⁰','Fsys'],['C*'],'Follows one branch; others are not searched.',{st:'issue'})}
  return {format:'blueprint/1',model:m.name||'REE studio model',testpoint:m.cite||'',sections:[['0','Setup'],['1','Primitives'],['2','Conjecture'],['3','Beliefs'],['4','Choices'],['5','Clearing'],['6','System'],['7','Benchmark'],['8','Solve & results']],versions:[{id:'m',label:'Model',source:'REE studio',blocks:B,unknowns:U}]}}
return {solve,solveAcq,ceOf,checks,blueprint,priceEq,setup,capOf,orderOf,lamOf,flowOf};
})();
if(typeof module!=='undefined')module.exports=GEN;
