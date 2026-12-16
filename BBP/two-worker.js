// Worker of two.html: solves the two-stock economy off the page's thread (bbp2.js). One job at a time; a newer job cancels a sweep or a curve.
importScripts('bbp2.js');
const PAR={none:{},noise:{beliefs:'grid',sB:0.1,xn:21,xstep:0.5}},S={},th0={z:[0,0],u:[0,0]};let gen=0;
const pause=()=>new Promise(r=>setTimeout(r));
function setup(mode){if(S[mode])return S[mode];let m,s;
  if(mode==='none'){s=BBP2.start({},th0,{onStep:l=>postMessage({type:'status',text:'central state: '+l})});m=s.m}
  else{m=BBP2.model(PAR.noise);s={x:BBP2.newton(m,th0,BBP2.start({},th0,{sig:[0.1]}).x,{its:0},40),th:th0}}
  return S[mode]={m,central:{x:s.x,th:th0,J:s.J},cur:{x:s.x,th:th0,J:s.J}}}
const lite=(o,th,extra)=>({th,P:o.P,Rf:o.Rf,r:o.r,PI:o.PI,EF:o.EF,sd:o.sd,corr:o.corr,npts:o.npts,agg:o.agg,exact:o.exact,pts:o.pts&&{z1:Array.from(o.pts.z1),z2:Array.from(o.pts.z2),w:o.pts.w},...extra});
onmessage=async e=>{const q=e.data,id=++gen;
  try{const t0=performance.now(),E=setup(q.mode),m=E.m;
    if(q.type==='point'){const near=[E.cur,E.central].reduce((a,b)=>BBP2.dist(m,b.th,q.th)<BBP2.dist(m,a.th,q.th)?b:a),s=BBP2.solve(m,q.th,near);E.cur=s;
      postMessage({type:'point',req:q.req,mode:q.mode,o:lite(BBP2.outcomes(m,q.th,s.x,{exactBayes:true}),q.th,{its:s.its,ms:performance.now()-t0,unknowns:s.x.length})})}
    if(q.type==='curve'){const at=v=>{const t={z:E.cur.th.z.slice(),u:E.cur.th.u.slice()};for(const [k,i] of q.vars)t[k][i]=v*(k==='z'?m.sz:m.sS);return t},v0=E.cur.th[q.vars[0][0]][q.vars[0][1]]/(q.vars[0][0]==='z'?m.sz:m.sS);
      for(const dir of [1,-1]){let prev=E.cur;for(const v of q.grid.filter(v=>dir>0?v>=v0-1e-9:v<v0-1e-9).sort((a,b)=>dir*(a-b))){await pause();if(id!==gen)return;
          const t=at(v);try{const s=BBP2.solve(m,t,prev);prev=s;postMessage({type:'curveRow',req:q.req,v,o:lite({...BBP2.outcomes(m,t,s.x),pts:null},t)})}catch(err){break}}}
      postMessage({type:'curveDone',req:q.req})}
    if(q.type==='sweep'){const T=BBP2.states(m),done=[E.central];let k=0;
      for(const th of T){await pause();if(id!==gen)return;const r=BBP2.next(m,done,th,{});k++;postMessage({type:'sweepRow',req:q.req,k,n:T.length,row:r&&{z:r.z,u:r.u,w:r.w,Rf:r.Rf,PI:r.PI,corr:r.corr}})}
      postMessage({type:'sweepDone',req:q.req,mode:q.mode,ms:performance.now()-t0})}
  }catch(err){postMessage({type:'error',req:q.req,text:String(err.message||err)})}};
