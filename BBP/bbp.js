// BBP: noisy rational expectations with a stock and a bond. A port of BBP/BBP.jl of the research repo (one stock, N = 1).
// Cash flow z ~ N(0, σz²) on a grid Z; investor types hold a signal s = z + ε, ε ~ N(0, 1/τε), on a grid S. Holdings H (types × 2: stock, bond),
// prices p (stock, bond), noise demand u ~ N(0, Σ) with Σ = [σS², ϱσSσB; ϱσSσB, σB²]. Investors learn from the prices of the markets in obs.
// Options beyond BBP.jl (defaults reproduce it):
//   eta   noise bond demand in bonds = uB (Rf/R̄)^η: η = 0 face value (the paper), η = 1 a fixed dollar amount (uB R̄ in dollars at R̄)
//   rho   correlation ϱ of the stock and bond noise demands
//   rule  firm investment: 'ez' I/K₁ = E[z | p]/κ (the paper), 'rf' I/K₁ = (E[1 + z | p] − Rf/R̄)/κ (investment falls with Rf)
//   Rbar  R̄, the interest rate that normalises η and the 'rf' rule (the central state's Rf makes both match the paper there)
//   share systematic share s of every stock's cash flow, signal error and noise demand when there are many stocks (N → ∞): the model is
//         then solved for the market portfolio (variances × s) and PIk is the informativeness of one stock (idiosyncratic part: Hellwig)
//   grid  'auto' (tolerance-based, as BBP.jl) or 'tiny' (the grid of bbp_tiny.jl, for comparisons with the revision runs)
const BBP=(()=>{
const DEF={c1:true,obs:[0,1],kappa:Infinity,sz:0.4,te:1,sS:0.2,sB:0.1,X:[1,1],W:3,beta:0.95,gamma:4,K1:1,tol:1e-6,eta:0,rho:0,rule:'ez',Rbar:1,share:1,grid:'auto'};
const axis=(a,h)=>{const k=Math.floor(a/h)+1,o=[];for(let i=-k;i<=k;i++)o.push(h*i);return o};
const rng=(n,h)=>{const o=[];for(let i=-n;i<=n;i++)o.push(h*i);return o};
function model(par){const m={...DEF,...par};m.base={sz:m.sz,te:m.te,sS:m.sS};
  if(m.share<1){const s=m.share;m.sz*=Math.sqrt(s);m.te/=s;m.sS*=Math.sqrt(s)}       // the market portfolio of many stocks
  const q=Math.sqrt(2*Math.log(1/m.tol));
  if(m.grid==='tiny'){m.Z=rng(20,0.5*m.sz);m.S=rng(21,0.4/Math.sqrt(m.te))}            // bbp_tiny.jl: ±10 sd in 0.5 sd; signals ±8.4 in 0.4
  else{m.Z=axis((2+q)*m.sz,2*Math.PI*0.4*m.sz/q);                                     // cash flows: the states within 2 sd, posteriors ≥ 0.4 σz wide
    m.S=axis(2*m.sz+q/Math.sqrt(m.te),2*Math.PI*0.75/Math.sqrt(m.te)/q)}              // signals: the states' signals, steps from the signal noise
  const c=m.rho*m.sS*m.sB;m.Sig=[[m.sS*m.sS,c],[c,m.sB*m.sB]];
  const o=m.obs,d=m.Sig[0][0]*m.Sig[1][1]-c*c;                                         // inverse covariance of the observed noise demands
  m.Pinv=o.length===2?[[m.Sig[1][1]/d,-c/d],[-c/d,m.Sig[0][0]/d]]:o.length===1?[[1/m.Sig[o[0]][o[0]]]]:[];
  return m}
const gB=(m,pB)=>m.eta?Math.pow(m.Rbar*pB,m.eta):1;                                   // bond noise uB per bond of noise demand: (R̄/Rf)^η
// everything the equilibrium conditions need, from the unknowns x = (H stock by type, p stock, H bond by type, p bond)
function parts(x,th,m,te){const {Z,S}=m,nz=Z.length,T=S.length,p=[x[T],x[2*T+1]],up=c=>Math.exp(-m.gamma*c),g=gB(m,p[1]),o=m.obs;
  const L=Z.map(z=>S.map(s=>Math.exp(-te/2*(z-s)*(z-s)))),w=Array(nz),agg=Array(nz),U=Array(nz);
  for(let i=0;i<nz;i++){let rs=0,a0=0,a1=0;for(let t=0;t<T;t++){rs+=L[i][t];a0+=L[i][t]*x[t];a1+=L[i][t]*x[T+1+t]}
    const u=[m.X[0]-a0/rs,(m.X[1]-a1/rs)*g];agg[i]=[a0/rs,a1/rs];U[i]=u;let e=-Z[i]*Z[i]/(2*m.sz*m.sz);
    if(o.length===2)e-=(u[0]*u[0]*m.Pinv[0][0]+2*u[0]*u[1]*m.Pinv[0][1]+u[1]*u[1]*m.Pinv[1][1])/2;else if(o.length===1)e-=u[o[0]]*u[o[0]]*m.Pinv[0][0]/2;
    w[i]=e}
  const mx=Math.max(...w);for(let i=0;i<nz;i++)w[i]=Math.exp(w[i]-mx);
  let sw=0,Ez=0;for(let i=0;i<nz;i++){sw+=w[i];Ez+=Z[i]*w[i]}Ez/=sw;
  const I=!isFinite(m.kappa)?0:m.rule==='rf'?m.K1*(Ez+1-1/(p[1]*m.Rbar))/m.kappa:m.K1*Ez/m.kappa,cost=I?m.kappa*I*I/(2*m.K1):0;
  const D=Z.map(z=>(1+z)*(m.K1+I)-cost);                                                // stock payoff by z; the bond pays 1
  const E=[Array(T),Array(T)],lam=Array(T),c1=Array(T);
  for(let t=0;t<T;t++){let n=0,e0=0,e1=0;const h0=x[t],h1=x[T+1+t];
    for(let i=0;i<nz;i++){const q=w[i]*L[i][t],mu=q*up(D[i]*h0+h1);n+=q;e0+=mu*D[i];e1+=mu}
    E[0][t]=e0/n;E[1][t]=e1/n;c1[t]=m.c1?m.W-h0*p[0]-h1*p[1]:0;
    lam[t]=m.c1?up(c1[t])/m.beta:(E[0][t]*h0+E[1][t]*h1)/m.W}
  const Pr=S.map(s=>Math.exp(-te/2*(th.z-s)*(th.z-s))),sp=Pr.reduce((a,b)=>a+b,0);
  return {L,w,sw,Ez,I,D,E,lam,c1,Pr,sp,p,agg,U,g,T,nz}}
// Equilibrium: every type's Euler equations p = E[u′(c₂) D] / λ hold, and both markets clear at the true state
function G(x,th,m,te){const P=parts(x,th,m,te),{T,E,lam,p,Pr,sp,g}=P,r=Array(2*T+2);
  for(let k=0;k<2;k++){let d=0;for(let t=0;t<T;t++){r[k*(T+1)+t]=E[k][t]/lam[t]-p[k];d+=Pr[t]*x[k*(T+1)+t]}
    r[k*(T+1)+T]=d/sp+(k?th.u[1]/g:th.u[0])-m.X[k]}
  return r}
const norm=r=>Math.sqrt(r.reduce((a,v)=>a+v*v,0));
function lin(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);
  for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;if(Math.abs(M[p][c])<1e-300)throw new Error('singular');[M[c],M[p]]=[M[p],M[c]];
    for(let r=c+1;r<n;r++){const f=M[r][c]/M[c][c];if(f)for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}
  const x=Array(n);for(let i=n-1;i>=0;i--){let s=M[i][n];for(let k=i+1;k<n;k++)s-=M[i][k]*x[k];x[i]=s/M[i][i]}return x}
function jac(f,x){const n=x.length,J=[...Array(n)].map(()=>Array(n));
  for(let j=0;j<n;j++){const h=1e-6*Math.max(1,Math.abs(x[j])),a=x.slice(),b=x.slice();a[j]+=h;b[j]-=h;const fa=f(a),fb=f(b);for(let i=0;i<n;i++)J[i][j]=(fa[i]-fb[i])/(2*h)}return J}
// damped Newton: halve the step until the residual falls
function newton(f,x,st){for(let it=0;it<50;it++){const r=f(x),nr=norm(r);if(!isFinite(nr))throw new Error('diverged');if(nr<1e-10){st.res=nr;return x}
    const dx=lin(jac(f,x),r);let t=1,y;for(;;){y=x.map((v,i)=>v-t*dx[i]);const ny=norm(f(y));if(ny<nr||t<=1e-4)break;t/=2}x=y;st.its++}
  throw new Error('no convergence')}
// From no information (everyone holds the supply) to full signal precision
function solve(m,th,x0){const T=m.S.length,st={its:0,res:NaN};
  if(x0&&x0.length===2*T+2){try{return {x:newton(y=>G(y,th,m,m.te),x0,st),...st,warm:true}}catch(e){st.its=0}}
  let x=[];for(let k=0;k<2;k++){for(let t=0;t<T;t++)x.push(m.X[k]-(k?th.u[1]/gB(m,0.6):th.u[0]));x.push(k?0.6:0.5)}
  for(const f of [0,.25,.5,.75,1])x=newton(y=>G(y,th,m,m.te*f),x,st);
  return {x,...st,warm:false}}
// Prices, the interest rate, price informativeness PI = posterior − prior precision; and what drives it:
// signal-to-noise in each market = sd over the prior of the informed demand A(z) at the observed prices / sd of the noise demand (in units)
function outcomes(m,th,x){const P=parts(x,th,m,m.te),{w,sw,T,agg,g}=P,q=w.map(v=>v/sw);let m1=0,m2=0;m.Z.forEach((z,i)=>{m1+=z*q[i];m2+=z*z*q[i]});
  const v=m2-m1*m1,PI=1/v-1/(m.sz*m.sz),pz=m.Z.map(z=>Math.exp(-z*z/(2*m.sz*m.sz))),sp=pz.reduce((a,b)=>a+b,0);
  const sdA=k=>{let a=0,b=0;agg.forEach((r,i)=>{a+=pz[i]*r[k];b+=pz[i]*r[k]*r[k]});a/=sp;b/=sp;return Math.sqrt(Math.max(0,b-a*a))};
  const sA=sdA(0),sB=sdA(1),o={p:P.p,Rf:1/P.p[1],PI,Ez:m1,sdz:Math.sqrt(v),I:P.I,q,H:[x.slice(0,T),x.slice(T+1,2*T+1)],c1:P.c1,lam:P.lam,E:P.E,Pr:P.Pr.map(v=>v/P.sp),D:P.D,agg,
    ED:P.D.reduce((a,d,i)=>a+d*q[i],0),r:P.p[0]/P.p[1],
    sdAS:sA,sdAB:sB,snrS:sA/m.sS,snrB:sB*g/m.sB,                                          // informed demand sd (stock, bond) and signal-to-noise
    sdAB$:sB*P.p[1],noiseB:m.sB/g};                                                       // the same in dollars; noise sd in bonds
  if(m.share<1){const s=m.share,b=m.base,kf=b.te/((1-s)*m.gamma),Vf=1/(1/((1-s)*b.sz*b.sz)+kf*kf/((1-s)*b.sS*b.sS));
    o.PIk=1/(v+Vf)-1/(b.sz*b.sz);o.PIf=1/Vf-1/((1-s)*b.sz*b.sz)}                         // one stock: market part (this model) + idiosyncratic (Hellwig)
  else o.PIk=PI;
  const s0=m.base.sz;o.bps=Math.sqrt(Math.max(0,s0*s0-1/(o.PIk+1/(s0*s0))));                // sd of the cash flow predicted by prices
  return o}
// Exact Bayes at the solved prices (the revision's Jacobian check): the density of the prices given z contains |det ∂_p u(z, p)|, where
// u(z, p) is the noise demand that clears both markets at z. ∂_p H, the slope of every type's demand schedule, follows from the
// implicit-function theorem: noise moves the solution only through the prices, dH/du = ∂_p H · dp/du. Needs learning from both prices.
function exact(m,th,x){if(m.obs.length!==2)return null;const T=m.S.length,n=2*T+2,f=y=>G(y,th,m,m.te),Jx=jac(f,x),cols=[0,1].map(k=>{
    const h=1e-6,a={z:th.z,u:th.u.slice()},b={z:th.z,u:th.u.slice()};a.u[k]+=h;b.u[k]-=h;const fa=G(x,a,m,m.te),fb=G(x,b,m,m.te);return fa.map((v,i)=>-(v-fb[i])/(2*h))});
  const dx=cols.map(c=>lin(Jx,c));                                                       // dx/du_k
  const dp=[[dx[0][T],dx[1][T]],[dx[0][2*T+1],dx[1][2*T+1]]],dd=dp[0][0]*dp[1][1]-dp[0][1]*dp[1][0],ip=[[dp[1][1]/dd,-dp[0][1]/dd],[-dp[1][0]/dd,dp[0][0]/dd]];
  const dH=j=>[dx[0][j]*ip[0][0]+dx[1][j]*ip[1][0],dx[0][j]*ip[0][1]+dx[1][j]*ip[1][1]];  // ∂H_j/∂(pS, pB)
  const P=parts(x,th,m,m.te),pB=x[2*T+1],g=P.g,dg=m.eta*g/pB,q=P.w.map(v=>v/P.sw),HS=[...Array(T)].map((_,t)=>dH(t)),HB=[...Array(T)].map((_,t)=>dH(T+1+t));
  const J=m.Z.map((z,i)=>{let rs=0;const aS=[0,0],aB=[0,0];for(let t=0;t<T;t++){const l=P.L[i][t];rs+=l;aS[0]+=l*HS[t][0];aS[1]+=l*HS[t][1];aB[0]+=l*HB[t][0];aB[1]+=l*HB[t][1]}
    const rS=[-aS[0]/rs,-aS[1]/rs],rB=[-g*aB[0]/rs,-g*aB[1]/rs+(m.X[1]-P.agg[i][1])*dg];return rS[0]*rB[1]-rS[1]*rB[0]});
  let s=0;const qe=q.map((v,i)=>{const a=v*Math.abs(J[i]);s+=a;return a}).map(v=>v/s);
  const mom=w=>{let a=0,b=0;m.Z.forEach((z,i)=>{a+=w[i]*z;b+=w[i]*z*z});return [a,b-a*a]},[e0,v0]=mom(q),[e1,v1]=mom(qe);
  let pos=0,neg=0;q.forEach((v,i)=>J[i]>0?pos+=v:neg+=v);
  return {Ez:e1,PI:1/v1-1/(m.sz*m.sz),bias:(e1-e0)/Math.sqrt(v0),minority:Math.min(pos,neg),qe}}
// The state grid of the paper's figures: z and uS at 5 points (±2 sd), uB at 7 points (±2 sd), 175 states, prior weights w.
// Solved along a path with warm starts. onRow(i, n) reports progress; returns rows and the statistics the revision reports.
function states(m){const o=[],zs=[-2,-1,0,1,2].map(k=>k*m.sz),us=[-2,-1,0,1,2].map(k=>k*m.sS),bs=[-2,-4/3,-2/3,0,2/3,4/3,2].map(k=>k*m.sB);
  zs.forEach(z=>us.forEach(uS=>bs.forEach(uB=>o.push({z,u:[uS,uB]}))));return o}
function weight(m,th){const a=th.u[0]/m.sS,b=th.u[1]/m.sB,r=m.rho;return Math.exp(-th.z*th.z/(2*m.sz*m.sz)-(a*a-2*r*a*b+b*b)/(2*(1-r*r)))}
function wstat(x,y,w){let W=0,mx=0,my=0;w.forEach((v,i)=>{W+=v;mx+=v*x[i];my+=v*y[i]});mx/=W;my/=W;let c=0,vx=0,vy=0;
  w.forEach((v,i)=>{c+=v*(x[i]-mx)*(y[i]-my);vx+=v*(x[i]-mx)**2;vy+=v*(y[i]-my)**2});return {slope:c/vx,corr:c/Math.sqrt(vx*vy),mx,my,sdx:Math.sqrt(vx/W),sdy:Math.sqrt(vy/W),cov:c/W}}
function grid(m,{exactBayes=false,onRow}={}){const th=states(m),rows=[];let x=null;
  th.forEach((t,i)=>{let s;try{s=solve(m,t,x)}catch(e){try{s=solve(m,t)}catch(e2){s=null}}
    if(s){x=s.x;const o=outcomes(m,t,s.x),r={z:t.z,uS:t.u[0],uB:t.u[1],w:weight(m,t),Rf:o.Rf,p:o.p[0],pB:o.p[1],PI:o.PI,PIk:o.PIk,Ez:o.Ez,I:o.I,snrB:o.snrB,snrS:o.snrS,bps:o.bps};
      if(exactBayes){const e=exact(m,t,s.x);if(e){r.PIe=e.PI;r.bias=e.bias;r.minority=e.minority}}rows.push(r)}else x=null;
    onRow&&onRow(i+1,th.length)});
  return {rows,n:th.length,...summary(m,rows)}}
// PI on Rf across states: prior-weighted slope and correlation, as in the revision. Also in the units of Bai, Philippon and Savov (2016):
// b·σ(price) equals the sd of the cash flow predicted by prices, √(σ² − Var[z | p]) (BPS below, one stock's cash flow).
function summary(m,rows){const w=rows.map(r=>r.w),s=wstat(rows.map(r=>r.Rf),rows.map(r=>r.PIk),w),b=wstat(rows.map(r=>r.Rf),rows.map(r=>r.bps),w),o={slope:s.slope,corr:s.corr,meanPI:s.my,
    bpsSlope:b.slope,bpsCorr:b.corr,meanBPS:b.my,meanRf:s.mx,
    minPI:Math.min(...rows.map(r=>r.PIk)),maxPI:Math.max(...rows.map(r=>r.PIk)),minRf:Math.min(...rows.map(r=>r.Rf)),maxRf:Math.max(...rows.map(r=>r.Rf))};
  if(rows.length&&rows[0].PIe!=null){const e=wstat(rows.map(r=>r.Rf),rows.map(r=>r.PIe),w);o.slopeE=e.slope;o.corrE=e.corr;
    let W=0,b=0,mi=0,d=0;rows.forEach(r=>{W+=r.w;b+=r.w*Math.abs(r.bias);mi=Math.max(mi,r.minority);d+=r.w*Math.abs(r.PIe/r.PI-1)});
    o.meanBias=b/W;o.maxBias=Math.max(...rows.map(r=>Math.abs(r.bias)));o.maxMinority=mi;o.meanPIgap=d/W}
  if(rows.length&&rows[0].I!=null&&isFinite(m.kappa))o.corrI=wstat(rows.map(r=>r.Rf),rows.map(r=>r.I),w).corr;
  o.corrSNR=wstat(rows.map(r=>r.Rf),rows.map(r=>r.snrB),w).corr;
  return o}
// Many independent stocks at symmetric forward prices r̄ (conditionally linear, CARA, no consumption at t = 1): the bond's contribution
// to one stock's informativeness. Public precision Π = K′Σu⁻¹K + K′rr′K/σB², K = (τε/γ) I. Closed form by Sherman–Morrison.
function manyStocks(N,{rbar=0.65,te=1,gamma=4,sz=0.4,sS=0.2,sB=0.1,aggregate=false}={}){const k=te/gamma,a=1/(sz*sz)+k*k/(sS*sS),vB=aggregate?sB*sB*N*N:sB*sB,c=k*k*rbar*rbar/vB;
  const v11=1/a-c/(a*a)/(1+N*c/a);return {PI:1/v11-1/(sz*sz),PI0:a-1/(sz*sz),gain:1/v11-a}}
return {DEF,model,G,solve,outcomes,parts,norm,exact,states,weight,grid,summary,wstat,manyStocks};
})();
if(typeof module!=='undefined')module.exports=BBP;
