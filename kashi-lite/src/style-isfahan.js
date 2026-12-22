// ===================== look: Isfahan (kites in flowers of six, rope mouldings, shamseh medallions, eslimi centre) =====================
const hexM=(x,y)=>Math.max(Math.abs(x),Math.abs(x/2+y*.8660254),Math.abs(x/2-y*.8660254)); // hexagon standing on a point
// twisted rope moulding along a level border, as round the portals of Isfahan
function rope(a,o){const r=a/.8660254,v=[0,1,2,3,4,5].map(i=>{const t=Math.PI/6+i*Math.PI/3;return[o.cx+r*Math.cos(t),o.cy+r*Math.sin(t)];}),d=[],st=5.2,hw=2.1;
  v.forEach((p,i)=>{const q=v[(i+1)%6],L=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/L,(q[1]-p[1])/L],n=[-u[1],u[0]],m=Math.round(L/st),k=L/m;
    for(let j=0;j<m;j++){const c=(j+.5)*k,x=p[0]+u[0]*c,y=p[1]+u[1]*c;if(x<-9||y<-9||x>o.w+9||y>o.h+9)continue;const P=(s,t)=>NS(x+u[0]*s+n[0]*t)+" "+NS(y+u[1]*s+n[1]*t);
      d.push(`M${P(-k*.55,-hw)}C${P(-k*.05,-hw)} ${P(k*.05,hw)} ${P(k*.55,hw)}`);}});return d.join("");}
// a small six-petal flower on every third flower of tiles, painted over the glaze
const bloom=(x,y,r)=>[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3+Math.PI/6,P=(q,b)=>NS(x+q*Math.cos(a+b))+" "+NS(y+q*Math.sin(a+b));return`M${P(r*.22,0)}Q${P(r*.75,.55)} ${P(r,0)}Q${P(r*.75,-.55)} ${P(r*.22,0)}Z`;}).join("");
// arabesque (eslimi): twelve mirrored pairs of spiral stems with split leaves
function eslimi(cx,cy,R){let v="",l="",f="";const P=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)],S=q=>NS(q[0])+" "+NS(q[1]);
  for(let i=0;i<12;i++){const a0=-Math.PI/2+i*Math.PI/6;
    for(const m of[1,-1]){const c=P(R*.79,a0+m*.135),pts=[];v+=`M${S(P(R*.655,a0))}Q${S(P(R*.675,a0+m*.2))} ${S(P(R*.725,a0+m*.235))}`;
      for(let k=0;k<=20;k++){const t=k/20,rr=R*.098*(1-.78*t),b=a0+m*(2.35-5.6*t);pts.push([c[0]+rr*Math.cos(b),c[1]+rr*Math.sin(b)]);}
      v+="M"+pts.map(S).join("L");const e=pts[20];f+=`M${NS(e[0]-1.7)} ${NS(e[1])}a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0`;
      l+=`M${S(P(R*.665,a0+m*.1))}Q${S(P(R*.65,a0+m*.27))} ${S(P(R*.725,a0+m*.262))}Q${S(P(R*.69,a0+m*.19))} ${S(P(R*.665,a0+m*.1))}Z`;}
    const q=(r,b)=>S(P(R*r,a0+b));l+=`M${q(.82,0)}Q${q(.88,.055)} ${q(.955,0)}Q${q(.88,-.055)} ${q(.82,0)}Z`;f+=`M${q(.645,Math.PI/12)}Q${q(.675,Math.PI/12+.055)} ${q(.715,Math.PI/12)}Q${q(.675,Math.PI/12-.055)} ${q(.645,Math.PI/12)}Z`;}
  return`<path class="ev" d="${v}"/><path class="el" d="${l}"/><path class="ef" d="${f}"/>`;}
const ST={metric:hexM,ring:2*1.31607,bloom,
 cells(s,M,cx,cy,o,lo,hi,put){const R=1.51967,ap=1.31607;for(let i=-M;i<=M;i++)for(let j=-M;j<=M;j++){const u=1.5*R*i*s,v=ap*(i+2*j)*s;if(Math.abs(u)>o.w/2+2*s||cy+v<-2*s||cy+v>o.h+2*s)continue;const hm=hexM(u,v);if(hm<lo-3*s||hm>hi+3*s)continue;
   for(let q=0;q<6;q++){const a=q*Math.PI/3,P=(r,c)=>[cx+u+r*s*Math.cos(c),cy+v+r*s*Math.sin(c)];put([[cx+u,cy+v],P(ap,a-Math.PI/6),P(R,a),P(ap,a+Math.PI/6)],P(.6192*R,a),((i-j)%3+3)%3===0?1:0,u,v,q,hm);}}},
 // centres of the lighter flowers that are complete
 flowers(f){const by={};f.forEach(e=>{if(e.tn){const h=S2(e.p[0]);(by[h]=by[h]||{n:0,p:e.p[0]}).n++;}});return Object.values(by).filter(x=>x.n===6).map(x=>x.p);},
 hex:(a,o)=>poly([0,1,2,3,4,5].map(i=>{const r=a/.8660254,t=Math.PI/6+i*Math.PI/3;return[o.cx+r*Math.cos(t),o.cy+r*Math.sin(t)];})),
 clip:(a,o)=>`<path d="${ST.hex(a,o)}"/>`,
 border:(a,o)=>`<path class="sw1" d="${ST.hex(a,o)}"/><path class="sw2" d="${ST.hex(a,o)}"/><path class="sw3" d="${rope(a,o)}"/>`,
 plate:(x,y,r)=>`<path class="hl" d="${poly(starP(12,r*1.12,.9,x,y))}"/><path class="pl" d="${poly(starP(12,r,.89,x,y))}"/><path class="ln" d="${poly(starP(12,r*.93,.89,x,y))}"/>`,
 medal(x,y,r,f,used){const rs=(c,p)=>`<path class="${c}" d="${p.map(poly).join("")}"/>`,on=[],off=[],tip=[];
  for(let i=0;i<12;i++){(i<f?on:off).push(petal(i,12,r*.34,r*.66,r*.88,.86,x,y));const a=-Math.PI/2+Math.PI*(2*i+1)/12;tip.push([[x+r*.74*Math.cos(a-.05),y+r*.74*Math.sin(a-.05)],[x+r*.83*Math.cos(a),y+r*.83*Math.sin(a)],[x+r*.74*Math.cos(a+.05),y+r*.74*Math.sin(a+.05)]]);}
  return `<path class="hl" d="${poly(starP(12,r*1.11,.9,x,y))}"/><path class="pl" d="${poly(starP(12,r,.89,x,y))}"/>`+
    `<path class="ln" d="${poly(starP(12,r*.945,.89,x,y))}"/><circle class="lt" cx="${NS(x)}" cy="${NS(y)}" r="${NS(r*.31)}"/>`+rs("tp",tip)+(off.length?rs("po",off):"")+(on.length?rs("pg",on):"")+`<path class="${f===12?"pg":used?"ps":"po"}" d="${poly(starP(6,r*.27,.6,x,y))}"/>`;},
 centre(o){let s="";
  const{cx,cy,ro,ri}=o,mid=(ri+ro)/2;
  s+=`<path class="hl" d="${poly(starP(24,ro*1.035,.95,cx,cy))}"/><path class="pl" d="${poly(starP(24,ro,.945,cx,cy))}"/><circle class="ln" cx="${cx}" cy="${cy}" r="${ri}"/>${eslimi(cx,cy,ri)}<g id="clk">${Array.from({length:24},(_,i)=>`<path d="${poly(petal(i,24,ri+2,mid+1,ro*.965,.8,cx,cy))}"/>`).join("")}</g>`;
  return s;}};
