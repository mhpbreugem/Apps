// BBP: noisy rational expectations with a stock and a bond. A port of BBP/BBP.jl of the research repo (one stock, N = 1).
// Cash flow z ~ N(0, σz²) on a grid Z; investor types hold a signal s = z + ε, ε ~ N(0, 1/τε), on a grid S. Holdings H (types × 2: stock, bond),
// prices p (stock, bond), noise demand u ~ N(0, diag(σS², σB²)). Investors learn from the prices of the markets in obs.
const BBP=(()=>{
const DEF={c1:true,obs:[0,1],kappa:Infinity,sz:0.4,te:1,sS:0.2,sB:0.1,X:[1,1],W:3,beta:0.95,gamma:4,K1:1,tol:1e-6};
const axis=(a,h)=>{const k=Math.floor(a/h)+1,o=[];for(let i=-k;i<=k;i++)o.push(h*i);return o};
function model(par){const m={...DEF,...par},q=Math.sqrt(2*Math.log(1/m.tol));
  m.Z=axis((2+q)*m.sz,2*Math.PI*0.4*m.sz/q);                              // cash flows: the states within 2 sd, posteriors ≥ 0.4 σz wide
  m.S=axis(2*m.sz+q/Math.sqrt(m.te),2*Math.PI*0.75/Math.sqrt(m.te)/q);    // signals: the states' signals, steps from the signal noise
  m.Sig=[m.sS*m.sS,m.sB*m.sB];return m}
// everything the equilibrium conditions need, from the unknowns x = (H stock by type, H bond by type, p stock, p bond)
function parts(x,th,m,te){const {Z,S}=m,nz=Z.length,T=S.length,H=k=>t=>x[k*(T+1)+t],p=[x[T],x[2*T+1]],up=c=>Math.exp(-m.gamma*c);
  const L=Z.map(z=>S.map(s=>Math.exp(-te/2*(z-s)*(z-s)))),w=Array(nz),agg=Array(nz);
  for(let i=0;i<nz;i++){let rs=0,a0=0,a1=0;for(let t=0;t<T;t++){rs+=L[i][t];a0+=L[i][t]*x[t];a1+=L[i][t]*x[T+1+t]}
    const u=[m.X[0]-a0/rs,m.X[1]-a1/rs];agg[i]=[a0/rs,a1/rs];let e=-Z[i]*Z[i]/(2*m.sz*m.sz);for(const k of m.obs)e-=u[k]*u[k]/m.Sig[k]/2;w[i]=Math.exp(e)}
  let sw=0,Ez=0;for(let i=0;i<nz;i++){sw+=w[i];Ez+=Z[i]*w[i]}Ez/=sw;
  const I=isFinite(m.kappa)?m.K1*Ez/m.kappa:0,D=Z.map(z=>(1+z)*(m.K1+I)-I*Ez/2);        // stock payoff by z; the bond pays 1
  const E=[Array(T),Array(T)],lam=Array(T),c1=Array(T);
  for(let t=0;t<T;t++){let n=0,e0=0,e1=0;const h0=x[t],h1=x[T+1+t];
    for(let i=0;i<nz;i++){const q=w[i]*L[i][t],mu=q*up(D[i]*h0+h1);n+=q;e0+=mu*D[i];e1+=mu}
    E[0][t]=e0/n;E[1][t]=e1/n;c1[t]=m.c1?m.W-h0*p[0]-h1*p[1]:0;
    lam[t]=m.c1?up(c1[t])/m.beta:(E[0][t]*h0+E[1][t]*h1)/m.W}
  const Pr=S.map(s=>Math.exp(-te/2*(th.z-s)*(th.z-s))),sp=Pr.reduce((a,b)=>a+b,0);
  return {L,w,sw,Ez,I,D,E,lam,c1,Pr,sp,p,agg,T,nz}}
// Equilibrium: every type's Euler equations p = E[u′(c₂) D] / λ hold, and both markets clear at the true state
function G(x,th,m,te){const P=parts(x,th,m,te),{T,E,lam,p,Pr,sp}=P,r=Array(2*T+2);
  for(let k=0;k<2;k++){let d=0;for(let t=0;t<T;t++){r[k*(T+1)+t]=E[k][t]/lam[t]-p[k];d+=Pr[t]*x[k*(T+1)+t]}
    r[k*(T+1)+T]=d/sp+th.u[k]-m.X[k]}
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
  let x=[];for(let k=0;k<2;k++){for(let t=0;t<T;t++)x.push(m.X[k]-th.u[k]);x.push(k?0.6:0.5)}
  for(const f of [0,.25,.5,.75,1])x=newton(y=>G(y,th,m,m.te*f),x,st);
  return {x,...st,warm:false}}
// Prices, the interest rate, price informativeness PI = posterior − prior precision
function outcomes(m,th,x){const P=parts(x,th,m,m.te),{w,sw,T}=P,q=w.map(v=>v/sw);let m1=0,m2=0;m.Z.forEach((z,i)=>{m1+=z*q[i];m2+=z*z*q[i]});
  return {p:P.p,Rf:1/P.p[1],PI:1/(m2-m1*m1)-1/(m.sz*m.sz),Ez:m1,sdz:Math.sqrt(m2-m1*m1),I:P.I,q,H:[x.slice(0,T),x.slice(T+1,2*T+1)],c1:P.c1,lam:P.lam,E:P.E,Pr:P.Pr.map(v=>v/P.sp),D:P.D,agg:P.agg,
    ED:P.D.reduce((a,d,i)=>a+d*q[i],0)}}
return {DEF,model,G,solve,outcomes,parts,norm};
})();
if(typeof module!=='undefined')module.exports=BBP;
