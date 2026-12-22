// ===================== look: stained glass (diamond panes in rings, pearl borders, rose-window medallions with round-headed lights) =====================
const xy=(x,y)=>NS(x)+" "+NS(y);
// a light of the rose: a wedge with a round head; r0 inner tip, r1 where the head starts
function light(i,n,r0,r1,f,x,y){const a=-Math.PI/2+2*Math.PI*i/n,h=Math.PI/n*f,R=NS(r1*Math.sin(h)),P=(r,b)=>xy(x+r*Math.cos(b),y+r*Math.sin(b));return`M${P(r0,a-h*.35)}L${P(r1,a-h)}A${R} ${R} 0 0 1 ${P(r1,a+h)}L${P(r0,a+h*.35)}Z`;}
// a scalloped disc of n lobes
function foil(n,r,x,y){const s=r*.955,R=NS(s*Math.sin(Math.PI/n)*1.04),P=i=>{const a=-Math.PI/2+Math.PI*(2*i-1)/n;return xy(x+s*Math.cos(a),y+s*Math.sin(a));};let d="M"+P(0);for(let i=1;i<=n;i++)d+=`A${R} ${R} 0 0 1 ${P(i)}`;return d+"Z";}
const dot=(x,y,r)=>`M${xy(x-r,y)}a${NS(r)} ${NS(r)} 0 1 0 ${NS(2*r)} 0a${NS(r)} ${NS(r)} 0 1 0 ${NS(-2*r)} 0`;
// fleur-de-lis pointing outward from the centre
function lis(cx,cy,r,a,s){const c=Math.cos(a),n=Math.sin(a),T=(x,y)=>xy(cx+(r-y*s)*c-x*s*n,cy+(r-y*s)*n+x*s*c);
  return`M${T(0,-1)}C${T(.3,-.6)} ${T(.3,-.25)} ${T(0,.15)}C${T(-.3,-.25)} ${T(-.3,-.6)} ${T(0,-1)}Z`+[1,-1].map(m=>`M${T(.1*m,.12)}C${T(.2*m,-.4)} ${T(.72*m,-.72)} ${T(.84*m,-.22)}C${T(.86*m,.08)} ${T(.58*m,.14)} ${T(.52*m,-.06)}C${T(.46*m,-.22)} ${T(.3*m,-.06)} ${T(.22*m,.12)}Z`).join("")
    +`M${T(-.36,.2)}L${T(.36,.2)}L${T(.36,.31)}L${T(-.36,.31)}ZM${T(0,.36)}L${T(.17,.62)}L${T(0,.78)}L${T(-.17,.62)}Z`;}
const ST={metric:(x,y)=>Math.hypot(x,y),ring:1.55,
 bloom:(x,y,r)=>[0,1,2,3].map(i=>dot(x+r*.42*Math.cos(i*Math.PI/2),y+r*.42*Math.sin(i*Math.PI/2),r*.36)).join(""), // quatrefoil
 cells(s,M,cx,cy,o,lo,hi,put){const a=.64,b=.78125;for(let i=-2*M;i<=2*M;i++)for(let j=-2*M;j<=2*M;j++){if((i+j)%2)continue;const u=i*a*s,v=j*b*s;if(Math.abs(u)>o.w/2+2*s||cy+v<-2*s||cy+v>o.h+2*s)continue;const d=Math.hypot(u,v);if(d<lo-2*s||d>hi+2*s)continue;
   const x=cx+u,y=cy+v,t=(Math.abs(i)*7+(j+400)*5+Math.abs(i*j))%11;put([[x,y-b*s],[x+a*s,y],[x,y+b*s],[x-a*s,y]],[x,y],t<4?1:0,u,v,(i%6===0&&j%6===0)?1:0,d);}},
 flowers:f=>f.filter(e=>e.q).map(e=>e.c),
 clip:(a,o)=>`<circle cx="${NS(o.cx)}" cy="${NS(o.cy)}" r="${NS(a)}"/>`,
 border(a,o){const c=k=>`<circle class="${k}" cx="${NS(o.cx)}" cy="${NS(o.cy)}" r="${NS(a)}"/>`;return c("sw1")+c("sw2")+c("sw3");},
 plate:(x,y,r)=>`<path class="hl" d="${foil(12,r*1.13,x,y)}"/><path class="pl" d="${foil(12,r,x,y)}"/><circle class="ln" cx="${NS(x)}" cy="${NS(y)}" r="${NS(r*.86)}"/>`,
 medal(x,y,r,f,used){const on=[],off=[],eye=[];for(let i=0;i<12;i++){(i<f?on:off).push(light(i,12,r*.33,r*.7,.8,x,y));const a=-Math.PI/2+Math.PI*(2*i+1)/12;eye.push(dot(x+r*.83*Math.cos(a),y+r*.83*Math.sin(a),r*.042));}
  return`<path class="hl" d="${foil(12,r*1.11,x,y)}"/><path class="pl" d="${foil(12,r,x,y)}"/><circle class="ln" cx="${NS(x)}" cy="${NS(y)}" r="${NS(r*.915)}"/><path class="tp" d="${eye.join("")}"/>`+(off.length?`<path class="po" d="${off.join("")}"/>`:"")+(on.length?`<path class="pg" d="${on.join("")}"/>`:"")
   +`<circle class="lt" cx="${NS(x)}" cy="${NS(y)}" r="${NS(r*.27)}"/><path class="${f===12?"pg":used?"ps":"po"}" d="${ST.bloom(x,y,r*.27)}"/>`;},
 centre({cx,cy,ro,ri}){const k=[...Array(24).keys()],w=ro-ri,A=i=>-Math.PI/2+Math.PI*i/12;
  return`<path class="hl" d="${foil(24,ro*1.04,cx,cy)}"/><path class="pl" d="${foil(24,ro,cx,cy)}"/><circle class="ln" cx="${NS(cx)}" cy="${NS(cy)}" r="${NS(ri)}"/>`
   +`<path class="el" d="${k.filter(i=>i%2).map(i=>dot(cx+ri*.835*Math.cos(A(i)),cy+ri*.835*Math.sin(A(i)),ri*.05)).join("")}"/><path class="ev" d="${k.filter(i=>!(i%2)).map(i=>{const P=(r,a)=>xy(cx+ri*r*Math.cos(a),cy+ri*r*Math.sin(a)),R=NS(ri*.2);return`M${P(.7,A(i-1))}A${R} ${R} 0 0 1 ${P(.7,A(i+1))}`;}).join("")}"/>`
   +`<path class="ef" d="${k.filter(i=>!(i%2)).map(i=>lis(cx,cy,ri*.83,A(i),ri*.092)).join("")}"/><g id="clk">${k.map(i=>`<path d="${light(i,24,ri+w*.12,ri+w*.6,.74,cx,cy)}"/>`).join("")}</g>`;}};
