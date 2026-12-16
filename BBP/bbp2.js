// BBP, two stocks and a bond, without noise in the bond market: beliefs by contour (co-area) integration.
// A port of BBP/julia/revision/mizn2.jl of the research repo (the paper's two-stock economy with one unit of assets per firm, no investment).
// Payoffs F_k = 1 + z_k, z_k ~ N(0, σz²) independent; one investor type per pair of signals (s₁, s₂), s_k = F_k + ε_k, on an n × n grid.
// Types hold X₁, X₂ (stocks) and Y (bonds), consume c₁ = W − X₁P₁ − X₂P₂ − Y·PY and c₂ = X₁F₁ + X₂F₂ + Y (CARA). Stock noise u_k ~ N(0, σS²).
// Beliefs: stock clearing implies the noise u_k* = X̄_k − A_k(z); bond clearing restricts z to the level set {A_B(z) = X̄_B} of aggregate
// bond demand, a curve in cash-flow space. By the co-area formula the public posterior is an integral along that curve with weight
// prior × f(u*) / |∇A_B|: sweep lines in both directions, find every crossing, weight it by 1/|∂A_B along the line| and blend the two
// sweeps by a partition of unity (the contour method of the MIZN solver, _common/methods/contour.jl).
// With bond noise σB > 0 the bond term is a Gauss–Hermite mixture of level sets {A_B = X̄_B − v} (beliefs:'contour'), or the previous
// version's grid of payoff states (beliefs:'grid'); the grid economy at σB = 0.1 starts the path to σB = 0.
// Unknowns x = (X₁, X₂, Y by type, P₁, P₂, PY): 3n² + 3. Newton with an analytic Jacobian: holdings move the weights of the level set and,
// through bond demand, the level set itself (each crossing by the implicit-function theorem). Continuation in the state by a tangent
// predictor and Newton corrector. Signals: 9 per stock, ±4.5 signal sd (n, step); the October runs used 15 on ±3.5 (n:15, step:0.5).
const BBP2=(()=>{
const DEF={beta:0.95,gamma:4,W:5,sz:0.4,te:1,sS:0.2,sB:0,X:[1,1],XB:1,n:9,step:1.125,lines:101,gh:11,xn:15,xstep:0.5,beliefs:'contour',tol:1e-9};
const phi=x=>Math.exp(-x*x/2);
function model(par){const m={...DEF,...par},n=m.n;m.M=n*n;
  m.sg=Float64Array.from({length:n},(_,i)=>1+m.step*(i-(n-1)/2));                      // signals of one stock
  m.zl=Float64Array.from({length:m.lines},(_,a)=>m.sz*(-5+10*a/(m.lines-1)+0.03425));  // sweep lines: ±5 sd, offset from the states
  m.h=m.zl[1]-m.zl[0];m.PZ=new Float64Array(m.lines*n);m.DPZ=new Float64Array(m.lines*n);
  const p=new Float64Array(n),dp=new Float64Array(n);
  for(let a=0;a<m.lines;a++){prs(m,1+m.zl[a],p,dp);m.PZ.set(p,a*n);m.DPZ.set(dp,a*n)}
  m.xg=Float64Array.from({length:m.xn},(_,k)=>m.sz*m.xstep*(k-(m.xn-1)/2));          // grid beliefs: payoff states ±3.5 sd in 0.5 sd
  m.GH=gauher(m.gh);return m}
// Pr(s | F) of one stock over the signal grid (p), and its derivative in F (dp)
function prs(m,F,p,dp,d2){const n=m.n,sg=m.sg,te=m.te;let t=0,td=0,t2=0;
  for(let i=0;i<n;i++){const d=sg[i]-F,l=Math.exp(-te/2*d*d);p[i]=l;t+=l;if(dp){dp[i]=te*d*l;td+=dp[i]}if(d2){d2[i]=(te*te*d*d-te)*l;t2+=d2[i]}}
  for(let i=0;i<n;i++){if(d2)d2[i]=d2[i]/t-2*dp[i]*td/(t*t)-p[i]*t2/(t*t)+2*p[i]*td*td/(t*t*t);if(dp)dp[i]=dp[i]/t-p[i]*td/(t*t);p[i]/=t}}
function gauher(k){const x=[],w=[];let z=0;                                             // Gauss–Hermite nodes and weights (weight e^{−x²})
  for(let i=0;i<(k+1)/2;i++){z=i===0?Math.sqrt(2*k+1)-1.85575*Math.pow(2*k+1,-1/6):i===1?z-1.14*Math.pow(k,0.426)/z:i===2?1.86*z-0.86*x[0]:i===3?1.91*z-0.91*x[1]:2*z-x[i-2];
    let pp=0;for(let it=0;it<100;it++){let p1=Math.pow(Math.PI,-0.25),p2=0;for(let j=1;j<=k;j++){const p3=p2;p2=p1;p1=z*Math.sqrt(2/j)*p2-Math.sqrt((j-1)/j)*p3}
      pp=Math.sqrt(2*k)*p2;const z1=z;z=z1-p1/pp;if(Math.abs(z-z1)<1e-14)break}
    x[i]=z;x[k-1-i]=-z;w[i]=w[k-1-i]=2/(pp*pp)}
  return {x,w}}
// ---- beliefs: the points (z₁, z₂) that carry the public posterior, with weight base × f(u₁*) f(u₂*) [× f(u_B*) on the grid]
function geom(m,Y){const n=m.n,L=m.lines,zl=m.zl,g={z1:[],z2:[],base:[],p1:[],p2:[],dp1:[],dp2:[],dir:[],ga:[],ca:[],cb:[],gz:[]};
  if(m.beliefs==='grid'){const P=[...m.xg].map(z=>{const p=new Float64Array(n);prs(m,1+z,p);return p});
    m.xg.forEach((a,i)=>m.xg.forEach((b,j)=>{g.z1.push(a);g.z2.push(b);g.base.push(phi(a/m.sz)*phi(b/m.sz));g.p1.push(P[i]);g.p2.push(P[j])}));return g}
  const lev=m.sB===0?[[0,1]]:m.GH.x.map((x,k)=>[m.sB*Math.SQRT2*x,m.GH.w[k]/Math.sqrt(Math.PI)]);
  const vB=new Float64Array(n),dB=new Float64Array(n),fv=new Float64Array(L),p=new Float64Array(n),dp=new Float64Array(n),d2=new Float64Array(n);
  const f=z=>{prs(m,1+z,p,dp);let a=0,b=0;for(let i=0;i<n;i++){a+=p[i]*vB[i];b+=dp[i]*vB[i]}return [a,b]};
  for(let dir=0;dir<2;dir++)for(let a=0;a<L;a++){const c=zl[a],pc=m.PZ.subarray(a*n,a*n+n),dpc=m.DPZ.subarray(a*n,a*n+n);
    for(let i=0;i<n;i++){let s=0,d=0;for(let j=0;j<n;j++){const y=dir?Y[j*n+i]:Y[i*n+j];s+=y*pc[j];d+=y*dpc[j]}vB[i]=s;dB[i]=d}   // dir 0: line z₂ = c, z₁ varies
    for(let b=0;b<L;b++){let s=0;for(let i=0;i<n;i++)s+=m.PZ[b*n+i]*vB[i];fv[b]=s}
    for(const [lv,wv] of lev){const k0=lv-m.XB;
      for(let b=0;b<L-1;b++){if((fv[b]+k0>=0)===(fv[b+1]+k0>=0))continue;              // half-open: a root at a node counts once
        let lo=zl[b],hi=zl[b+1],fl=fv[b]+k0;for(let it=0;it<12;it++){const mid=(lo+hi)/2,fm=f(mid)[0]+k0;if(fl*fm<=0)hi=mid;else{lo=mid;fl=fm}}
        let z=(lo+hi)/2;for(let it=0;it<5;it++){const [v,d]=f(z);z-=(v+k0)/d}
        prs(m,1+z,p,dp,d2);let ga=0,gb=0,gaa=0,gab=0;for(let i=0;i<n;i++){ga+=dp[i]*vB[i];gb+=p[i]*dB[i];gaa+=d2[i]*vB[i];gab+=dp[i]*dB[i]}
        const q=ga*ga+gb*gb,base=wv*m.h*Math.abs(ga)/q*phi(z/m.sz)*phi(c/m.sz);            // pou/|ga| = |ga|/(ga² + gb²)
        if(!(base>0))continue;const pz=Float64Array.from(p),dpz=Float64Array.from(dp),La=1/ga-2*ga/q,Lb=-2*gb/q;      // ∂ log base / ∂ga, ∂gb
        if(dir){g.z1.push(c);g.z2.push(z);g.p1.push(pc);g.p2.push(pz);g.dp1.push(dpc);g.dp2.push(dpz);g.ca.push(Lb);g.cb.push(La)}
        else{g.z1.push(z);g.z2.push(c);g.p1.push(pz);g.p2.push(pc);g.dp1.push(dpz);g.dp2.push(dpc);g.ca.push(La);g.cb.push(Lb)}
        g.base.push(base);g.dir.push(dir);g.ga.push(ga);g.gz.push(La*gaa+Lb*gab-z/(m.sz*m.sz))}}}                    // gz: d log base along the line
  return g}
function weights(m,g,X1,X2,Y,want){const n=m.n,N=g.base.length,w=new Float64Array(N),g1=new Float64Array(N),g2=new Float64Array(N),grid=m.beliefs==='grid',gB=grid?new Float64Array(N):null,wz=want&&!grid?new Float64Array(N):null;
  for(let c=0;c<N;c++){const p1=g.p1[c],p2=g.p2[c];let a1=0,a2=0,aB=0,b1=0,b2=0;
    for(let i=0;i<n;i++){let s1=0,s2=0,sB=0;for(let j=0;j<n;j++){s1+=X1[i*n+j]*p2[j];s2+=X2[i*n+j]*p2[j];if(gB)sB+=Y[i*n+j]*p2[j]}a1+=p1[i]*s1;a2+=p1[i]*s2;aB+=p1[i]*sB}
    const u1=(m.X[0]-a1)/m.sS,u2=(m.X[1]-a2)/m.sS;let v=g.base[c]*phi(u1)*phi(u2);g1[c]=u1/m.sS;g2[c]=u2/m.sS;      // g_k = ∂ log w / ∂A_k
    if(gB){const uB=(m.XB-aB)/m.sB;v*=phi(uB);gB[c]=uB/m.sB}w[c]=v;
    if(wz){const q1=g.dir[c]?p1:g.dp1[c],q2=g.dir[c]?g.dp2[c]:p2;                            // dA_k along the line
      for(let i=0;i<n;i++){let s1=0,s2=0;for(let j=0;j<n;j++){s1+=X1[i*n+j]*q2[j];s2+=X2[i*n+j]*q2[j]}b1+=q1[i]*s1;b2+=q1[i]*s2}wz[c]=g.gz[c]+g1[c]*b1+g2[c]*b2}}
  return {w,g1,g2,gB,wz}}
// ---- equilibrium conditions: Euler equations of every type (stock 1, stock 2, bond) and market clearing at the true state
function euler(m,x,g,w,want){const n=m.n,M=m.M,N=w.length,ro=m.gamma,P1=x[3*M],P2=x[3*M+1],PY=x[3*M+2],r=new Float64Array(3*M+3);
  const l1=new Float64Array(N*n),l2=new Float64Array(N*n),F1=new Float64Array(N),F2=new Float64Array(N);
  for(let c=0;c<N;c++){F1[c]=1+g.z1[c];F2[c]=1+g.z2[c];for(let i=0;i<n;i++){const a=m.sg[i]-F1[c],b=m.sg[i]-F2[c];l1[c*n+i]=Math.exp(-m.te/2*a*a);l2[c*n+i]=Math.exp(-m.te/2*b*b)}}
  const R=want?[new Float64Array(M*N),new Float64Array(M*N),new Float64Array(M*N)]:null,own=want?new Float64Array(M*9):null,mm=new Float64Array(N),qq=new Float64Array(N);
  const Z=want&&g.dir.length?[new Float64Array(M*N),new Float64Array(M*N),new Float64Array(M*N)]:null;            // a crossing moves along its line
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const t=i*n+j,a1=x[t],a2=x[M+t],y=x[2*M+t];let mx=-Infinity;
    for(let c=0;c<N;c++){const e=-ro*(a1*F1[c]+a2*F2[c]);if(e>mx)mx=e}
    let S=0,Q=0,s1=0,s2=0,s11=0,s12=0,s22=0;
    for(let c=0;c<N;c++){const q=w[c]*l1[c*n+i]*l2[c*n+j],v=q*Math.exp(-ro*(a1*F1[c]+a2*F2[c])-mx);qq[c]=q;mm[c]=v;Q+=q;S+=v;s1+=v*F1[c];s2+=v*F2[c];
      if(want){s11+=v*F1[c]*F1[c];s12+=v*F1[c]*F2[c];s22+=v*F2[c]*F2[c]}}
    const E1=s1/S,E2=s2/S;r[t]=E1-P1/PY;r[M+t]=E2-P2/PY;
    r[2*M+t]=Math.log(m.beta)+ro*(m.W-a1*P1-a2*P2-y*PY)-ro*y+mx+Math.log(S/Q)-Math.log(PY);
    if(want){own.set([-ro*(s11/S-E1*E1),-ro*(s12/S-E1*E2),0,-ro*(s12/S-E1*E2),-ro*(s22/S-E2*E2),0,-ro*(P1+E1),-ro*(P2+E2),-ro*(PY+1)],t*9);
      for(let c=0;c<N;c++){const v=mm[c]/S,o=t*N+c;R[0][o]=v*(F1[c]-E1);R[1][o]=v*(F2[c]-E2);R[2][o]=v-qq[c]/Q;
        if(Z){const d=g.dir[c],lq=d?m.te*(m.sg[j]-F2[c]):m.te*(m.sg[i]-F1[c]),lm=lq-ro*(d?a2:a1);
          Z[0][o]=v*(lm*(F1[c]-E1)+(d?0:1));Z[1][o]=v*(lm*(F2[c]-E2)+(d?1:0));Z[2][o]=v*lm-qq[c]/Q*lq}}}}
  return {r,R,own,Z}}
function clearing(m,th,x,r,J){const n=m.n,M=m.M,p1=new Float64Array(n),p2=new Float64Array(n);prs(m,1+th.z[0],p1);prs(m,1+th.z[1],p2);
  const sup=[m.X[0]-th.u[0],m.X[1]-th.u[1],m.XB-(th.uB||0)];
  for(let k=0;k<3;k++){let s=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=p1[i]*p2[j];s+=v*x[k*M+i*n+j];if(J)J[3*M+k][k*M+i*n+j]=v}r[3*M+k]=s-sup[k]}}
function resid(m,th,x){const M=m.M,X1=x.subarray(0,M),X2=x.subarray(M,2*M),Y=x.subarray(2*M,3*M),g=geom(m,Y);
  if(!g.base.length)throw new Error('empty contour');const W=weights(m,g,X1,X2,Y),e=euler(m,x,g,W.w,false);clearing(m,th,x,e.r);return e.r}
function GJ(m,th,x){const n=m.n,M=m.M,D=3*M+3,X1=x.subarray(0,M),X2=x.subarray(M,2*M),Y=x.subarray(2*M,3*M),g=geom(m,Y);
  if(!g.base.length)throw new Error('empty contour');
  const W=weights(m,g,X1,X2,Y,true),N=W.w.length,e=euler(m,x,g,W.w,true),r=e.r,J=[...Array(D)].map(()=>new Float64Array(D)),P1=x[3*M],P2=x[3*M+1],PY=x[3*M+2];
  clearing(m,th,x,r,J);
  const pi=new Float64Array(N*M);for(let c=0;c<N;c++){const p1=g.p1[c],p2=g.p2[c];for(let i=0;i<n;i++)for(let j=0;j<n;j++)pi[c*M+i*n+j]=p1[i]*p2[j]}
  const grid=m.beliefs==='grid';
  for(let k=0;k<3;k++)for(let t=0;t<M;t++){const row=J[k*M+t],Rk=e.R[k];                // beliefs: weights respond to every type's holdings
    for(let c=0;c<N;c++){const a=Rk[t*N+c];if(a===0)continue;const b1=a*W.g1[c],b2=a*W.g2[c],o=c*M;
      if(grid){const b3=a*W.gB[c];for(let s=0;s<M;s++){const v=pi[o+s];row[s]+=b1*v;row[M+s]+=b2*v;row[2*M+s]+=b3*v}}
      else for(let s=0;s<M;s++){const v=pi[o+s];row[s]+=b1*v;row[M+s]+=b2*v}}
    for(let q=0;q<3;q++)row[q*M+t]+=e.own[t*9+k*3+q]}                                    // own holdings, at given beliefs
  for(let t=0;t<M;t++){J[t][3*M]=-1/PY;J[t][3*M+2]=P1/(PY*PY);J[M+t][3*M+1]=-1/PY;J[M+t][3*M+2]=P2/(PY*PY);
    J[2*M+t][3*M]=-m.gamma*x[t];J[2*M+t][3*M+1]=-m.gamma*x[M+t];J[2*M+t][3*M+2]=-m.gamma*x[2*M+t]-1/PY}
  if(!grid){const q=new Float64Array(N*M);                                                // the level set moves with Y: each crossing shifts by −π/ga along its line
    for(let c=0;c<N;c++){const p1=g.p1[c],p2=g.p2[c],d1=g.dp1[c],d2=g.dp2[c],ca=g.ca[c],cb=g.cb[c];for(let i=0;i<n;i++)for(let j=0;j<n;j++)q[c*M+i*n+j]=ca*d1[i]*p2[j]+cb*p1[i]*d2[j]}
    for(let k=0;k<3;k++)for(let t=0;t<M;t++){const row=J[k*M+t],Rk=e.R[k],Zk=e.Z[k];
      for(let c=0;c<N;c++){const a=Rk[t*N+c],b=-(Zk[t*N+c]+a*W.wz[c])/g.ga[c],o=c*M;if(a===0&&b===0)continue;for(let s=0;s<M;s++)row[2*M+s]+=b*pi[o+s]+a*q[o+s]}}}
  return {r,J,g,W}}
const norm=r=>{let s=0;for(let i=0;i<r.length;i++)s+=r[i]*r[i];return Math.sqrt(s)};
function lin(A,b){const many=typeof b[0]!=='number',B=(many?b:[b]).map(v=>Float64Array.from(v)),n=B[0].length,M=A.map(r=>Float64Array.from(r));   // b: one right-hand side or a list
  for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;if(Math.abs(M[p][c])<1e-300)throw new Error('singular');
    if(p!==c){[M[c],M[p]]=[M[p],M[c]];for(const y of B)[y[c],y[p]]=[y[p],y[c]]}const Mc=M[c],d=Mc[c];
    for(let r=c+1;r<n;r++){const Mr=M[r],f=Mr[c]/d;if(f){for(let k=c+1;k<n;k++)Mr[k]-=f*Mc[k];for(const y of B)y[r]-=f*y[c]}}}
  for(const y of B)for(let i=n-1;i>=0;i--){let s=y[i];const Mi=M[i];for(let k=i+1;k<n;k++)s-=Mi[k]*y[k];y[i]=s/Mi[i]}return many?B:B[0]}
// damped Newton: halve the step until the residual falls
function newton(m,th,x,st={its:0},maxit=30){x=Float64Array.from(x);const res=y=>{try{const v=norm(resid(m,th,y));return isFinite(v)?v:Infinity}catch(e){return Infinity}};
  for(let it=0;it<maxit;it++){const {r,J}=GJ(m,th,x),nr=norm(r);if(!isFinite(nr))throw new Error('diverged');if(nr<m.tol){st.res=nr;st.J=J;return x}
    const dx=lin(J,r);let t=1,y,ny;for(;;){y=x.map((v,i)=>v-t*dx[i]);ny=res(y);if(ny<nr||t<=1e-3)break;t/=2}
    if(!(ny<nr))throw new Error('no descent');x=y;st.its++}
  throw new Error('no convergence')}
// ---- paths. start(): the grid economy with bond noise 0.1, from no information to full signal precision, then contour beliefs and
// bond noise to zero. solve(): from a solved state to another state, in as many steps as Newton needs.
const SIG=[0.1,0.07,0.05,0.035,0.025,0.018,0.012,0.008,0.005,0.003,0.002,0.001,0],FAST=[0.1,0.03,0];        // the October path; a short one
// start(): by default a short path with a coarse mixture (3 nodes, 41 lines) on the way: only the end point is accurate. With
// {sig: SIG, accurate: true} every bond-noise level is solved with the model's own settings and reported in path.
function start(par={},th={z:[0,0],u:[0,0]},{onStep,sig=FAST,accurate=false}={}){const st={its:0},m0=model({...par,beliefs:'grid',sB:sig[0]}),M=m0.M;
  let x=new Float64Array(3*M+3);x.fill(m0.X[0]-th.u[0],0,M);x.fill(m0.X[1]-th.u[1],M,2*M);x.fill(m0.XB,2*M,3*M);x.set([0.25,0.25,0.6],3*M);
  for(const f of [0,0.25,0.5,0.75,1]){x=newton(model({...par,beliefs:'grid',sB:sig[0],te:(par.te??DEF.te)*f}),th,x,st);onStep&&onStep('signal precision × '+f)}
  const path=[{sB:sig[0],beliefs:'grid',...outcomes(m0,th,x)}];let m=m0;
  for(const sB of sig){const last=sB===sig[sig.length-1];m=model({...par,...(accurate||last?{}:{gh:3,lines:41}),beliefs:'contour',sB});x=newton(m,th,x,st);
    if(accurate||last)path.push({sB,beliefs:'contour',...outcomes(m,th,x)});onStep&&onStep('bond noise '+sB)}
  return {x,th,J:st.J,its:st.its,path,m}}
// The state moves the solution through market clearing only. Predictor: dx/dθ = −J⁻¹ ∂G/∂θ at the last solution; corrector: Newton.
// The step is halved when Newton needs more than a few iterations and doubled when it needs few.
function tangent(m,cur){const n=m.n,M=m.M,D=3*M+3,p1=new Float64Array(n),p2=new Float64Array(n),d1=new Float64Array(n),d2=new Float64Array(n);
  prs(m,1+cur.th.z[0],p1,d1);prs(m,1+cur.th.z[1],p2,d2);const J=cur.J||GJ(m,cur.th,cur.x).J,B=[0,1,2,3].map(()=>new Float64Array(D));
  for(let k=0;k<3;k++){let a=0,b=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=cur.x[k*M+i*n+j];a+=d1[i]*p2[j]*v;b+=p1[i]*d2[j]*v}B[0][3*M+k]=-a;B[1][3*M+k]=-b}
  B[2][3*M]=-1;B[3][3*M+1]=-1;return lin(J,B)}                                             // columns: z₁, z₂, u₁, u₂
function solve(m,th,prev,{maxSteps=60}={}){const d=[th.z[0]-prev.th.z[0],th.z[1]-prev.th.z[1],th.u[0]-prev.th.u[0],th.u[1]-prev.th.u[1]];
  let cur=prev,s=0,ds=1,its=0,steps=0;if(d.every(v=>v===0)&&prev.J)return {...prev,its:0,steps:0};
  while(s<1){if(++steps>maxSteps||ds<1e-3)throw new Error('no path to this state');
    const s2=Math.min(1,s+ds),f=s2-s,t={z:[prev.th.z[0]+s2*d[0],prev.th.z[1]+s2*d[1]],u:[prev.th.u[0]+s2*d[2],prev.th.u[1]+s2*d[3]]};
    if(!cur.T)cur.T=tangent(m,cur);const x=cur.x.map((v,i)=>v+f*(cur.T[0][i]*d[0]+cur.T[1][i]*d[1]+cur.T[2][i]*d[2]+cur.T[3][i]*d[3])),st={its:0};
    try{const y=newton(m,t,x,st,6);its+=st.its;cur={x:y,th:t,J:st.J};s=s2;if(st.its<=2)ds*=2}catch(e){its+=6;ds/=2}}
  return {x:cur.x,th,J:cur.J,its,steps}}
// ---- outcomes: prices, the public posterior of the payoffs and its level set
function moments(F1,F2,w){let W=0,m1=0,m2=0;for(let c=0;c<w.length;c++){W+=w[c];m1+=w[c]*F1[c];m2+=w[c]*F2[c]}m1/=W;m2/=W;let v1=0,v2=0,c12=0;
  for(let c=0;c<w.length;c++){const a=F1[c]-m1,b=F2[c]-m2;v1+=w[c]*a*a;v2+=w[c]*b*b;c12+=w[c]*a*b}v1/=W;v2/=W;c12/=W;return {m1,m2,v1,v2,corr:c12/Math.sqrt(v1*v2)}}
function outcomes(m,th,x,{exactBayes=false}={}){const M=m.M,n=m.n,X1=x.subarray(0,M),X2=x.subarray(M,2*M),Y=x.subarray(2*M,3*M),tz=1/(m.sz*m.sz);let g,W,J=null;
  if(exactBayes){const o=GJ(m,th,x);g=o.g;W=o.W;J=o.J}else{g=geom(m,Y);W=weights(m,g,X1,X2,Y)}
  const N=W.w.length,F1=g.z1.map(z=>1+z),F2=g.z2.map(z=>1+z),q=moments(F1,F2,W.w),P1=x[3*M],P2=x[3*M+1],PY=x[3*M+2];let ws=0;for(let c=0;c<N;c++)ws+=W.w[c];
  const o={P:[P1,P2],PY,Rf:1/PY,r:[P1/PY,P2/PY],PI:[1/q.v1-tz,1/q.v2-tz],EF:[q.m1,q.m2],sd:[Math.sqrt(q.v1),Math.sqrt(q.v2)],corr:q.corr,npts:N,
    pts:{z1:g.z1,z2:g.z2,w:Array.from(W.w,v=>v/ws)},X1,X2,Y};
  // the revealed aggregate: the payoff combination a₁F₁ + a₂F₂ that prices pin down best (smallest posterior variance), a normalised to length 1
  {const c12=q.corr*Math.sqrt(q.v1*q.v2),tr=q.v1+q.v2,det=q.v1*q.v2-c12*c12,lmin=tr/2-Math.sqrt(Math.max(0,tr*tr/4-det));let a=[c12,lmin-q.v1];if(Math.abs(a[0])+Math.abs(a[1])<1e-14)a=[1,0];
    const na=Math.hypot(a[0],a[1]);o.agg={a:[a[0]/na,a[1]/na].map(v=>v*Math.sign(a[0]+a[1]||1)),sd:Math.sqrt(Math.max(0,lmin))}}
  if(exactBayes){                                                                        // exact Bayes at these prices: |det ∂_p A(z, p)|, three prices
    const A=J.slice(0,3*M).map(r=>r.subarray(0,3*M)),D=[0,1,2].map(b=>lin(A,J.slice(0,3*M).map(r=>-r[3*M+b]))),we=new Float64Array(N);let pos=0,neg=0;
    for(let c=0;c<N;c++){const p1=g.p1[c],p2=g.p2[c],a=[[0,0,0],[0,0,0],[0,0,0]];
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=p1[i]*p2[j],t=i*n+j;for(let k=0;k<3;k++)for(let b=0;b<3;b++)a[k][b]+=v*D[b][k*M+t]}
      const d=a[0][0]*(a[1][1]*a[2][2]-a[1][2]*a[2][1])-a[0][1]*(a[1][0]*a[2][2]-a[1][2]*a[2][0])+a[0][2]*(a[1][0]*a[2][1]-a[1][1]*a[2][0]);
      we[c]=W.w[c]*Math.abs(d);if(d>0)pos+=W.w[c];else neg+=W.w[c]}
    const e=moments(F1,F2,we);o.exact={PI:[1/e.v1-tz,1/e.v2-tz],EF:[e.m1,e.m2],corr:e.corr,minority:Math.min(pos,neg)/ws}}
  return o}
// The 81 states of the revision: cash flows and stock noise at −2, 0, 2 sd; prior weights. Ordered so that neighbours follow each other.
function states(m){const o=[],k=[0,-2,2];k.forEach(a=>k.forEach(b=>k.forEach(c=>k.forEach(d=>o.push({z:[a*m.sz,b*m.sz],u:[c*m.sS,d*m.sS],w:Math.exp(-(a*a+b*b+c*c+d*d)/2)})))));return o}
function wstat(x,y,w){let W=0,mx=0,my=0;w.forEach((v,i)=>{W+=v;mx+=v*x[i];my+=v*y[i]});mx/=W;my/=W;let c=0,vx=0,vy=0;
  w.forEach((v,i)=>{c+=v*(x[i]-mx)*(y[i]-my);vx+=v*(x[i]-mx)**2;vy+=v*(y[i]-my)**2});return {slope:c/vx,corr:c/Math.sqrt(vx*vy),mx,my}}
// one state of a sweep: continue from the nearest state already solved (done: list of {x, th, J}); returns the row or null
const dist=(m,a,b)=>Math.hypot((a.z[0]-b.z[0])/m.sz,(a.z[1]-b.z[1])/m.sz,(a.u[0]-b.u[0])/m.sS,(a.u[1]-b.u[1])/m.sS);
function next(m,done,th,opt){const prev=done.reduce((a,b)=>dist(m,b.th,th)<dist(m,a.th,th)?b:a);let s;try{s=solve(m,th,prev)}catch(e){return null}
  done.push(s);const o=outcomes(m,th,s.x,opt);return {z:th.z,u:th.u,w:th.w,Rf:o.Rf,P:o.P,PI:o.PI,corr:o.corr,EF:o.EF,npts:o.npts,agg:o.agg,exact:o.exact,its:s.its}}
function sweep(m,s0,opt={}){const done=[s0],rows=[];for(const th of states(m)){const r=next(m,done,th,opt);if(r)rows.push(r);opt.onRow&&opt.onRow(r,th)}return {rows,done,...summary(rows)}}
// stock-level observations (both stocks of every state): elasticity and correlation of log PI on log Rf, weighted by the states' probabilities
// (states where a posterior variance exceeds the prior's, PI ≤ 0, have no log and are left out: dropped)
function summary(all){const rows=all.filter(r=>r.PI[0]>0&&r.PI[1]>0),x=[],y=[],w=[],l=[];rows.forEach(r=>{for(const k of [0,1]){x.push(Math.log(r.Rf));y.push(Math.log(r.PI[k]));l.push(r.PI[k]);w.push(r.w)}});
  const s=wstat(x,y,w),lv=wstat(rows.flatMap(r=>[r.Rf,r.Rf]),l,w);let W=0,c=0;rows.forEach(r=>{W+=r.w;c+=r.w*r.corr});
  return {n:rows.length,dropped:all.length-rows.length,elasticity:s.slope,corr:s.corr,slope:lv.slope,corrLevels:lv.corr,geoPI:Math.exp(s.my),meanPostCorr:c/W,minPI:Math.min(...l),maxPI:Math.max(...l),
    minRf:Math.min(...rows.map(r=>r.Rf)),maxRf:Math.max(...rows.map(r=>r.Rf))}}
return {DEF,SIG,model,geom,weights,resid,GJ,newton,start,solve,tangent,outcomes,states,dist,next,sweep,summary,wstat,norm};
})();
if(typeof module!=='undefined')module.exports=BBP2;
