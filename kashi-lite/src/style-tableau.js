// ===================== look: an Impressionist painting of Paris =====================
// Every word is a brushstroke. Sky = A1, city = A2, Seine = B1. A new word is a faint trace on the canvas, a known one has its full colour.
// Grammar topics are water lilies whose 12 petals open; the sun is Start, the test and (its 24 rays) the clock. All of it is drawn here, after no existing work.
const rnd2=(i,j)=>{const x=Math.sin(i*127.1+j*311.7+7.3)*43758.5453;return x-Math.floor(x);};
const hexc=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mixc=(a,b,t)=>{const x=hexc(a),y=hexc(b);return"#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("");};
const PAL={glow:["#F7D27A","#F4BE68","#F0C89A","#E9B7A0"],sky:["#7FA6D6","#93B7DE","#6B93CB","#A9BFE3","#B5A9D8"],high:["#5B84C4","#6E97D0","#4F76B8","#8AA5D8"],cloud:["#E8DDE6","#D9CFE6","#F0E2DC"],
 hill:["#8E8FC0","#9C9BCB","#7F86B8"],wall:["#E6CC9A","#DDBD86","#EBD7AE","#D5AE80"],shade:["#C79F7E","#B9917C"],roof:["#5F6E96","#52618A","#7481A6"],dome:["#6E8FA0","#5C7F94","#86A4B0"],stone:["#D8C3A2","#C9B193","#E3D2B4"],
 iron:["#7A5A4C","#69504C","#8B6A54"],tree:["#4F8A4E","#3F7A4A","#6C9F55","#86AE5C"],water:["#3F7CA8","#4F8FB5","#356C9C","#5DA0B8","#4A7FB4"],deep:["#2F6390","#3B7A8E","#2B5A86","#4A8C93"],shine:["#F5C96A","#F0B45C","#F7DB96"],willow:["#5C9A6E","#4B8A6C","#74A973"]};
const DARK=()=>matchMedia("(prefers-color-scheme:dark)").matches;
// geometry of the view, in pixels of this screen
function vue(o){const k=o.w/390,base=o.b[1]+o.cy-1000-30*k,tx=o.w-45*k;return{k,base,quay:o.b[1]+o.cy-1000,tx,top:Math.max(58,base-300*k),
  houses:[[-6,54,122],[54,106,106],[106,146,92],[262,300,82]].map(([a,b,h])=>[a*k,b*k,base-h*k]),dome:[228*k,base-58*k,25*k]};}
const towerW=(t,k)=>(1.6+5*t+32*Math.pow(t,3.4))*k;
function scene(x,y,o,V){const{k,base,quay,tx,top,houses,dome}=V,q=y-o.cy,dx=x-o.cx,ds=Math.hypot(dx,q);
  if(y>quay){const g=y-quay;if(Math.abs(dx)<(20+g*.13)*k&&rnd2(x|0,y|0)<.62)return"shine";if(x<(95-g*.12)*k&&rnd2(y|0,x|0)<.6)return"willow";return g>120*k?"deep":"water";}
  if(y>base){const n=5,a=((x/o.w*n)%1+1)%1-.5,r=Math.sqrt(Math.max(0,1-(a/.36)**2))*20*k;return y>base+9*k&&y>quay-r?"water":"stone";} // the bridge
  const t=(y-top)/(base-top);if(t>0&&Math.abs(x-tx)<towerW(t,k)){if(!(t>.87&&Math.abs(x-tx)<(t-.87)/.13*19*k))return"iron";}
  if(y>base-(15+7*Math.sin(x/k/9)+5*Math.sin(x/k/4.3))*k&&(x>146*k||rnd2(x/14|0,3)<.5))return"tree";
  for(const[a,b,h]of houses)if(x>=a&&x<b&&y>h)return y<h+25*k?"roof":(b-x)<9*k?"shade":"wall";
  const[cx,cy,r]=dome;if(Math.abs(x-cx)<r*1.35&&y>cy+r*.55)return"wall";if(Math.hypot((x-cx),(y-cy)*.9)<r||(Math.abs(x-cx)<r*.2&&y>cy-r*1.6&&y<cy))return"dome";
  if(y>base-(44+9*Math.sin(x/k/31+1))*k)return"hill";
  if(ds<o.ro*1.2)return"glow";const c=Math.sin(x/k/47+y/k/19)+Math.sin(x/k/23-y/k/33);if(c>1.15)return"cloud";return y<o.cy-o.ro*.7?"high":"sky";}
const capsule=(x,y,l,r,a)=>{const c=Math.cos(a),s=Math.sin(a),px=-s*r,py=c*r,A=[x-c*l+px,y-s*l+py],B=[x+c*l+px,y+s*l+py],C=[x+c*l-px,y+s*l-py],D=[x-c*l-px,y-s*l-py],q=p=>NS(p[0])+" "+NS(p[1]),R=NS(r);return`M${q(A)}L${q(B)}A${R} ${R} 0 0 0 ${q(C)}L${q(D)}A${R} ${R} 0 0 0 ${q(A)}Z`;};
const petalP=(x,y,a,r0,r1,w)=>{const P=(r,b)=>NS(x+r*Math.cos(b))+" "+NS(y+r*Math.sin(b));return`M${P(r0,a)}Q${P((r0+r1)*.55,a-w)} ${P(r1,a)}Q${P((r0+r1)*.55,a+w)} ${P(r0,a)}Z`;};
const ST={metric:(x,y)=>y+1000,ring:1,gap:-4,bloom:(x,y,r)=>[0,1,2,3,4,5].map(i=>petalP(x,y,i*Math.PI/3,r*.15,r,.5)).join(""),flowers:()=>[],
 bounds:o=>[o.h*.468-o.cy+1000,o.h*.632-o.cy+1000,1e9],
 // lilies float in rows on the river, larger towards the viewer, around the voice button
 place(o,n){const y0=o.h*.655,y1=o.h-8,H=y1-y0;let best=null;for(let r=13.6*Math.sqrt(o.w*o.h/329160);r>7&&!best;r-=.5){const dy=r*1.86,m=Math.floor(H/dy);for(let c=Math.floor(o.w/(2.12*r));c>2&&!best;c--){if(o.w/c>r*3.1)break;const p=[];
    for(let j=0;j<m;j++){const s=.84+.16*j/Math.max(1,m-1),q=j%2?c-1:c;for(let i=0;i<q;i++){const x=o.w*(i+(j%2?1:.5))/c+(rnd2(i,j)-.5)*r*.14,y=y0+H*(j+.5)/m+(rnd2(j,i+9)-.5)*r*.22;if(Math.hypot(x-o.cx,y-o.voice[1])>o.voice[2]+r*s+4)p.push([x,y,s]);}}
    if(p.length>=n){while(p.length>n)p.splice(Math.floor(rnd2(p.length,3)*p.length),1);best={p,r};}}}
  o.rg=best.r;o.gp=best.p;},
 rank:(e,a,o)=>Math.round(Math.hypot(e.c[0]-o.cx,e.c[1]-o.cy)/(a*1.1)),
 cells(s,M,cx,cy,o,lo,hi,put){const a=1.0746,b=.9306;for(let j=-Math.ceil(cy/(b*s))-2;j*b*s+cy<o.h+2*s;j++)for(let i=-M;i<=M;i++){const u=(i+(j&1)/2)*a*s+(rnd2(i,j)-.5)*.34*s,v=j*b*s+(rnd2(j,i)-.5)*.3*s;if(Math.abs(u)>o.w/2+2*s)continue;const d=v+1000;if(d<lo||d>hi)continue;
   const x=cx+u,y=cy+v,h=rnd2(i*3+1,j*5+2),A=v+1000>o.b[1]?(h-.5)*.35:v+1000>o.b[0]?Math.PI/2+(h-.5)*.9:Math.atan2(v,u)+Math.PI/2+(h-.5)*.7,L=v+1000>o.b[1]?.5:v+1000>o.b[0]?.2:.47,W=v+1000>o.b[1]?.35:v+1000>o.b[0]?.46:.37;
   const c=Math.cos(A)*(L+W)*s,n=Math.sin(A)*(L+W)*s;put([[x-c,y-n],[x+c,y+n]],[x,y],h,u,v,[L*s,W*s,A],d);}},
 path:e=>capsule(e.c[0],e.c[1],e.q[0],e.q[1],e.q[2]),
 clip:(a,o)=>`<rect width="${o.w}" height="${NS(a+o.cy-1000+40)}"/>`,border:()=>"",
 tiles(b,o){const V=vue(o),dark=DARK(),bg=dark?"#141A2C":"#F3EAD6",g={};b.pos.forEach((e,i)=>{const w=b.w[i],q=w?band(w):0,P=PAL[scene(e.c[0],e.c[1],o,V)];let c=P[Math.floor(e.tn*P.length)];if(dark)c=mixc(c,"#101A3A",.22);
   c=q===3?c:q===1?mixc(c,bg,.5):q===5?(e.tn<.5?"#D5402B":"#E25B3A"):mixc(c,bg,.76);(g[c]=g[c]||[]).push(ST.path(e));});
  return Object.keys(g).map(c=>`<path fill="${c}" d="${g[c].join("")}"/>`).join("");},
 // the under-drawing: a few pen lines that hold the city together
 over(o){const{k,base,quay,tx,top,houses,dome}=vue(o),H=base-top;let d="";const M=(x,y)=>`M${NS(x)} ${NS(y)}`,T=(x,y)=>`L${NS(x)} ${NS(y)}`;
  for(const s of[1,-1]){for(let i=0;i<=20;i++){const t=i/20;d+=(i?T:M)(tx+s*towerW(t,k),top+t*H);}}
  for(const t of[.36,.62,.86]){const w=towerW(t,k)+2.5*k;d+=M(tx-w,top+t*H)+T(tx+w,top+t*H)+M(tx-w,top+t*H+3*k)+T(tx+w,top+t*H+3*k);}
  d+=M(tx,top)+T(tx,top-11*k)+M(tx-19*k,base)+`Q${NS(tx-17*k)} ${NS(top+.885*H)} ${NS(tx)} ${NS(top+.88*H)}Q${NS(tx+17*k)} ${NS(top+.885*H)} ${NS(tx+19*k)} ${NS(base)}`;
  for(let i=4;i<17;i++){const t=i/20,u=(i+1)/20,a=towerW(t,k),b=towerW(u,k);if(i%3)d+=M(tx-a,top+t*H)+T(tx+b,top+u*H)+M(tx+a,top+t*H)+T(tx-b,top+u*H);}
  for(const[a,b,h]of houses){d+=M(a,base)+T(a,h+25*k)+T(a+5*k,h)+T(b-5*k,h)+T(b,h+25*k)+T(b,base)+M(a,h+25*k)+T(b,h+25*k);const n=Math.max(2,Math.round((b-a)/k/14)),w=(b-a)/n;
    for(let i=0;i<n;i++){const x=a+w*(i+.5);d+=M(x-2.6*k,h+20*k)+T(x-2.6*k,h+10*k)+`Q${NS(x)} ${NS(h+5*k)} ${NS(x+2.6*k)} ${NS(h+10*k)}`+T(x+2.6*k,h+20*k)+"Z";for(let y=h+32*k;y<base-24*k;y+=18*k)d+=M(x-2.6*k,y)+T(x+2.6*k,y)+T(x+2.6*k,y+11*k)+T(x-2.6*k,y+11*k)+"Z"+M(x-4.6*k,y+11*k)+T(x+4.6*k,y+11*k);}
    d+=M(a+12*k,h)+T(a+12*k,h-9*k)+T(a+19*k,h-9*k)+T(a+19*k,h);}
  const[cx,cy,r]=dome;d+=M(cx-r,cy+r*.5)+`C${NS(cx-r*1.08)} ${NS(cy-r*.6)} ${NS(cx-r*.45)} ${NS(cy-r)} ${NS(cx)} ${NS(cy-r*1.08)}C${NS(cx+r*.45)} ${NS(cy-r)} ${NS(cx+r*1.08)} ${NS(cy-r*.6)} ${NS(cx+r)} ${NS(cy+r*.5)}Z`+M(cx-r*1.35,cy+r*.55)+T(cx+r*1.35,cy+r*.55)+M(cx-r*1.35,cy+r*.55)+T(cx-r*1.35,base)+M(cx+r*1.35,cy+r*.55)+T(cx+r*1.35,base)+M(cx,cy-r*1.08)+T(cx,cy-r*1.75);
  for(let i=-3;i<4;i++)d+=M(cx+i*r*.34,cy+r*.8)+T(cx+i*r*.34,base-22*k);
  d+=M(0,base)+T(o.w,base)+M(0,base+4*k)+T(o.w,base+4*k);const w=o.w/5;for(let i=0;i<5;i++){const x=w*(i+.5);d+=`${M(x-w*.36,quay+3*k)}A${NS(w*.36)} ${NS(20*k)} 0 0 1 ${NS(x+w*.36)} ${NS(quay+3*k)}`;}
  return`<path class="pen" d="${d}"/>`;},
 plate:(x,y,r)=>`<circle class="hl" cx="${NS(x)}" cy="${NS(y)}" r="${NS(r*1.1)}"/><circle class="pl" cx="${NS(x)}" cy="${NS(y)}" r="${NS(r)}"/>`,
 car:(o,e)=>{const[a,b,c,d]=o.cnt,r=9+e,x=NS(a-e),y=NS(b-e),w=c-a+2*e,h=d-b+2*e;return`M${NS(a-e+r)} ${y}h${NS(w-2*r)}a${r} ${r} 0 0 1 ${r} ${r}v${NS(h-2*r)}a${r} ${r} 0 0 1 -${r} ${r}h${NS(2*r-w)}a${r} ${r} 0 0 1 -${r} -${r}v${NS(2*r-h)}a${r} ${r} 0 0 1 ${r} -${r}Z`;},
 medal(x,y,r,f,used){const a0=rnd2(x|0,y|0)*6.28,A=a0+.16,B=a0-.16,P=(q,b)=>NS(x+q*Math.cos(b))+" "+NS(y+q*Math.sin(b)),R=NS(r);
  const pad=`<path class="pad" d="M${P(r*.12,a0)}L${P(r,A)}A${R} ${R} 0 1 1 ${P(r,B)}Z"/><path class="vein" d="${[1,2,3,4,5].map(i=>`M${P(r*.5,a0+i*1.047)}L${P(r*.93,a0+i*1.047)}`).join("")}"/>`;
  let on="",on2="",off="";for(const i of[0,2,4,6,8,10,1,3,5,7,9,11]){const d=petalP(x,y,-Math.PI/2+i*Math.PI/6,r*.1,r*(i%2?.72:.92),i%2?.5:.42);if(i<f){if(i%2)on2+=d;else on+=d;}else off+=d;}
  return pad+`<path class="po" d="${off}"/><path class="pg" d="${on}"/><path class="pg2" d="${on2}"/><circle class="${used||f?"ey":"ey0"}" cx="${NS(x)}" cy="${NS(y)}" r="${NS(r*.17)}"/>`;},
 centre({cx,cy,ro,ri}){const w=ro-ri,k=[...Array(24).keys()];let a="",b="",c="";
  for(let i=0;i<54;i++){const q=.74+.21*rnd2(i,1),t=i*.7+rnd2(i,2),l=.16+.2*rnd2(i,3),P=x=>NS(cx+ri*q*Math.cos(x))+" "+NS(cy+ri*q*Math.sin(x)),s=`M${P(t)}A${NS(ri*q)} ${NS(ri*q)} 0 0 1 ${P(t+l)}`;if(i%3===0)a+=s;else if(i%3===1)b+=s;else c+=s;}
  return`<circle class="halo" cx="${NS(cx)}" cy="${NS(cy)}" r="${NS(ro*1.02)}"/><circle class="sun" cx="${NS(cx)}" cy="${NS(cy)}" r="${NS(ri)}"/><path class="s1" d="${a}"/><path class="s2" d="${b}"/><path class="s3" d="${c}"/>`
   +`<g id="clk">${k.map(i=>{const t=-Math.PI/2+Math.PI*i/12,m=(ri+ro)/2+w*.04;return`<path d="${capsule(cx+m*Math.cos(t),cy+m*Math.sin(t),w*(i%2?.2:.3),ro*.075,t+(i%2?.12:-.08))}"/>`;}).join("")}</g>`;},
 leg:{3:"conic-gradient(#5B84C4 0 25%,#E6CC9A 0 50%,#4F8A4E 0 75%,#F4BE68 0)",1:"conic-gradient(#A7B7CD 0 25%,#EDDBB8 0 50%,#A1BA92 0 75%,#F4D49F 0)",5:"#D5402B",0:"#E4DFD2"}};
