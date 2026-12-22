// ---------- the mosaic: the whole page is one tiling ----------
// Kites (deltoidal trihexagonal tiling, six to a flower), one per goal word: A1 large, A2 medium, B1 small, in nested hexagons.
// 23 shamseh medallions (one per grammar topic) sit in it; 12 petals turn gold as the topic is mastered.
// The centre is a 24-petal shamseh: Start, the test and the hands-free lesson run inside it, and its petals are the clock.
const MO={key:"",lv:[],gr:[]},NS=n=>n.toFixed(1).replace(/\.0$/,"");
const poly=p=>"M"+p.map(q=>NS(q[0])+" "+NS(q[1])).join("L")+"Z";
const starP=(n,r,q,x,y)=>Array.from({length:2*n},(_,i)=>{const a=-Math.PI/2+Math.PI*i/n,d=i%2?r*q:r;return[x+d*Math.cos(a),y+d*Math.sin(a)];});
const petal=(i,n,r0,rm,r1,f,x,y)=>{const a=-Math.PI/2+2*Math.PI*i/n,h=Math.PI/n*f,p=(r,b)=>[x+r*Math.cos(b),y+r*Math.sin(b)];return[p(r0,a),p(rm,a-h),p(r1,a),p(rm,a+h)];};
const hexM=(x,y)=>Math.max(Math.abs(x),Math.abs(x/2+y*.8660254),Math.abs(x/2-y*.8660254)); // hexagon standing on a point
const S2=q=>q.map(NS).join();
function layout(w,h,kb){
  const cx=w/2,up=h*(1-kb/100),room=(up-30-50)/2,ro=Math.min(w*.345,room),ri=ro*.815,cy=50+room,o={w,h,cx,cy,ro,ri};
  o.gear=[28,30,20];o.cnt=[w-120,13,w-8,47];o.voice=[cx,h-42,31];
  // grammar: a symmetric diamond lattice with exactly one place per topic, as wide apart as it fits
  const n=Object.keys(SKILLS).length,base=Math.min(27,Math.sqrt(w*h)*.0445);let best=null;
  const clear=(x,y,r,g)=>Math.hypot(x-cx,y-cy)>ro+r+g&&Math.hypot(x-o.gear[0],y-o.gear[1])>o.gear[2]+r+g&&Math.hypot(x-cx,y-o.voice[1])>o.voice[2]+r+g&&!(x>o.cnt[0]-r-g&&y<o.cnt[3]+r+g);
  for(let r=base;r>9&&!best;r-=1.5)for(let dx=w*.55;dx>2.1*r;dx-=3)for(let f=.34;f<1.05;f+=.03)for(let ph=0;ph<2;ph++)for(let s=0;s<1;s+=.125){
    const dy=dx*f,p=[],sp=Math.min(dx,2*dy,Math.hypot(dx/2,dy));if(sp<2.25*r||(best&&sp<=best.sp))continue;
    for(let j=0,y=r+5+s*dy;y<h-r-5;y+=dy,j++)for(let i=-6;i<=6;i++){const x=cx+(i+((j+ph)%2)/2)*dx;if(x<r+4||x>w-r-4)continue;if(clear(x,y,r,5)&&clear(2*cx-x,y,r,5))p.push([x,y]);}
    if(p.length===n)best={sp,p,r};}
  o.rg=best?best.r:12;o.gp=(best?best.p:[]).sort((a,b)=>Math.round(Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy))||a[1]-b[1]||b[0]-a[0]);
  const rr=o.rg*1.09,free=(x,y)=>x>0&&y>0&&x<w&&y<h&&Math.hypot(x-cx,y-cy)>ro+2&&Math.hypot(x-o.gear[0],y-o.gear[1])>o.gear[2]+2&&Math.hypot(x-cx,y-o.voice[1])>o.voice[2]+2&&!(x>o.cnt[0]-2&&y<o.cnt[3]+2&&y>o.cnt[1]-2&&x<o.cnt[2]+2)&&!o.gp.some(g=>Math.hypot(x-g[0],y-g[1])<rr);
  // level borders: shares of the free area follow number x size of the tiles
  const m=[];for(let x=2;x<w;x+=4)for(let y=2;y<h;y+=4)if(free(x,y))m.push(hexM(x-cx,y-cy));m.sort((a,b)=>a-b);
  const wt=BLOCKS.map(b=>b.n*b.z*b.z),T=wt.reduce((a,b)=>a+b,0);let acc=0;o.b=wt.map(v=>{acc+=v;return acc>=T-1e-6?1e9:m[Math.floor(m.length*acc/T)];});
  const R=1.51967,ap=1.31607,far=Math.hypot(w,h);
  o.t=BLOCKS.map((b,k)=>{const lo=k?o.b[k-1]+2:0,hi=o.b[k]-2,ok=(x,y)=>{const q=hexM(x-cx,y-cy);return q>=lo&&q<=hi&&free(x,y);};
    const at=s=>{const full=[],cut=[],M=Math.ceil(far/s/2)+2;
      for(let i=-M;i<=M;i++)for(let j=-M;j<=M;j++){const u=1.5*R*i*s,v=ap*(i+2*j)*s;if(Math.abs(u)>w/2+2*s||cy+v<-2*s||cy+v>h+2*s)continue;const hm=hexM(u,v);if(hm<lo-3*s||hm>hi+3*s)continue;
        for(let q=0;q<6;q++){const a=q*Math.PI/3,P=(r,c)=>[cx+u+r*s*Math.cos(c),cy+v+r*s*Math.sin(c)],p=[[cx+u,cy+v],P(ap,a-Math.PI/6),P(R,a),P(ap,a+Math.PI/6)],c=P(.72*R*.86,a);
          const good=ok(c[0],c[1])&&p.every(z=>ok(c[0]+(z[0]-c[0])*.6,c[1]+(z[1]-c[1])*.6));
          const e={p,c,tn:((i-j)%3+3)%3===0?1:0,d:hm,a:Math.atan2(u,-v),q};(good?full:cut).push(e);}}
      return[full,cut];};
    let a=3,z=40;for(let i=0;i<13;i++){const s=(a+z)/2;if(at(s)[0].length>=b.n)a=s;else z=s;}
    const[f,c]=at(a);f.forEach(e=>{e.rk=Math.round(e.d/(2*ap*a));e.aa=Math.round(Math.abs(e.a)*50);});f.sort((x,y)=>x.rk-y.rk||x.aa-y.aa||x.a-y.a||x.q-y.q);const by={};f.slice(0,b.n).forEach(e=>{if(e.tn){const h=S2(e.p[0]);(by[h]=by[h]||{n:0,p:e.p[0]}).n++;}});return{s:a,fl:Object.values(by).filter(x=>x.n===6).map(x=>x.p),full:f.slice(0,b.n),cut:c.concat(f.slice(b.n))};});
  return o;}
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
// share of a topic mastered, 0..1: five ranks, each asking for more sentences, on more days, more often right
function skShare(k){const r=skRank(k),s=gs(k);if(r>=RANKS.length)return 1;if(!s.n)return 0;const n=RANKS[r],o=r?RANKS[r-1]:[0,0,0,0],p=(v,i)=>Math.max(0,Math.min(1,(v-o[i])/(n[i]-o[i]||1)));
  return(r+.95*Math.min(p(s.n,0),p(s.dc||0,2)))/RANKS.length;}
function medal(k,x,y,r){const f=Math.floor(12*skShare(k)+1e-6),lock=SK_LV(k)>gLevel()&&!gs(k).n,rs=(c,p)=>`<path class="${c}" d="${p.map(poly).join("")}"/>`,on=[],off=[],tip=[];
  for(let i=0;i<12;i++){(i<f?on:off).push(petal(i,12,r*.34,r*.66,r*.88,.86,x,y));const a=-Math.PI/2+Math.PI*(2*i+1)/12;tip.push([[x+r*.74*Math.cos(a-.05),y+r*.74*Math.sin(a-.05)],[x+r*.83*Math.cos(a),y+r*.83*Math.sin(a)],[x+r*.74*Math.cos(a+.05),y+r*.74*Math.sin(a+.05)]]);}
  return`<g class="md${lock?" lock":""}${f===12?" full":""}" data-sk="${k}" role="button" tabindex="0" aria-label="${skName(k)}, ${f}/12"><path class="hl" d="${poly(starP(12,r*1.11,.9,x,y))}"/><path class="pl" d="${poly(starP(12,r,.89,x,y))}"/>`+
    `<path class="ln" d="${poly(starP(12,r*.945,.89,x,y))}"/><circle class="lt" cx="${NS(x)}" cy="${NS(y)}" r="${NS(r*.31)}"/>`+rs("tp",tip)+(off.length?rs("po",off):"")+(on.length?rs("pg",on):"")+`<path class="${f===12?"pg":gs(k).n?"ps":"po"}" d="${poly(starP(6,r*.27,.6,x,y))}"/></g>`;}
function drawTiles(k){const b=MO.lv[k],c={};b.pos.forEach((e,i)=>{const w=b.w[i],q=w?band(w):0,id=q+"_"+e.tn;(c[id]=c[id]||[]).push(poly(e.p));});
  document.getElementById("lv"+k).innerHTML=Object.keys(c).map(id=>`<path class="w t${id}" d="${c[id].join("")}"/>`).join("");}
function drawGrammar(){const o=MO.o;if(!o)return;const ks=Object.keys(SKILLS).map((k,i)=>[SK_LV(k),i,k]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  document.getElementById("mgr").innerHTML=o.gp.map((g,i)=>medal(ks[i][2],g[0],g[1],o.rg)).join("");}
function clock(f){document.querySelectorAll("#clk path").forEach((p,i)=>p.classList.toggle("off",i<Math.round(24*(1-f))));}
function drawAll(){const el=document.getElementById("mos"),w=el.clientWidth,h=el.clientHeight,kb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--kb"))||43;if(!w||!h)return;
  const key=[w,h,kb,goalSize()].join();if(key!==MO.key||!MO.o){MO.key=key;MO.o=layout(w,h,kb);}
  const o=MO.o,st=document.documentElement.style,hex=a=>poly([0,1,2,3,4,5].map(i=>{const r=a/.8660254,t=Math.PI/6+i*Math.PI/3;return[o.cx+r*Math.cos(t),o.cy+r*Math.sin(t)];}));
  st.setProperty("--hole",Math.round(2*o.ri-6)+"px");st.setProperty("--cy",o.cy+"px");
  MO.lv=BLOCKS.map((b,k)=>({pos:o.t[k].full,w:b.w.slice().sort((x,y)=>RANK[band(x)]-RANK[band(y)]||x.i-y.i)}));
  const n=BLOCKS.length;let s=`<defs>${BLOCKS.map((_,k)=>k<n-1?`<clipPath id="cp${k}"><path d="${hex(o.b[k])}"/></clipPath>`:"").join("")}</defs>`;
  for(let k=n-1;k>=0;k--)s+=`<g${k<n-1?` clip-path="url(#cp${k})"`:""}>${k<n-1?`<rect class="gt" width="${w}" height="${h}"/>`:""}<path class="cut" d="${o.t[k].cut.map(e=>poly(e.p)).join("")}"/><g id="lv${k}"></g><path class="bl" d="${o.t[k].fl.map(q=>bloom(q[0],q[1],o.t[k].s*.86)).join("")}"/></g>${k<n-1?`<path class="sw1" d="${hex(o.b[k])}"/><path class="sw2" d="${hex(o.b[k])}"/><path class="sw3" d="${rope(o.b[k],o)}"/>`:""}`;
  const pl=(x,y,r)=>`<path class="hl" d="${poly(starP(12,r*1.12,.9,x,y))}"/><path class="pl" d="${poly(starP(12,r,.89,x,y))}"/><path class="ln" d="${poly(starP(12,r*.93,.89,x,y))}"/>`,[a,b,c,d]=o.cnt,car=e=>poly([[a-e+2,30],[a+12,b-e],[c-12,b-e],[c+e-2,30],[c-12,d+e],[a+12,d+e]]);
  s+=`<g id="mgr"></g><path id="msel" class="sel"/>`+pl(...o.gear)+pl(...o.voice)+`<path class="hl" d="${car(2.5)}"/><path class="pl" d="${car(0)}"/><path class="ln" d="${car(-2.5)}"/>`;
  const{cx,cy,ro,ri}=o,mid=(ri+ro)/2;
  s+=`<path class="hl" d="${poly(starP(24,ro*1.035,.95,cx,cy))}"/><path class="pl" d="${poly(starP(24,ro,.945,cx,cy))}"/><circle class="ln" cx="${cx}" cy="${cy}" r="${ri}"/>${eslimi(cx,cy,ri)}<g id="clk">${Array.from({length:24},(_,i)=>`<path d="${poly(petal(i,24,ri+2,mid+1,ro*.965,.8,cx,cy))}"/>`).join("")}</g>`;
  el.innerHTML=s;for(let k=0;k<n;k++)drawTiles(k);drawGrammar();goalCount();}
const drawGrid=drawAll;
function paint(w){buildGoal();const k=MO.lv.findIndex(b=>b.w.includes(w));if(k>=0)drawTiles(k);}
document.getElementById("mos").onclick=e=>{if(run)return;const m=e.target.closest("[data-sk]"),sel=document.getElementById("msel");sel.setAttribute("d","");e.stopPropagation();if(m){openSkill(m.dataset.sk);return;}
  const b=document.getElementById("mos").getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let d0=12,hit=null;
  MO.lv.forEach(l=>l.pos.forEach((q,i)=>{const d=Math.hypot(q.c[0]-x,q.c[1]-y);if(d<d0&&l.w[i]){d0=d;hit=[l.w[i],q];}}));
  if(hit){sel.setAttribute("d",poly(hit[1].p));openSheet(hit[0]);}else document.getElementById("sheet").hidden=true;};
document.getElementById("mos").onkeydown=e=>{const m=(e.key==="Enter"||e.key===" ")&&e.target.closest("[data-sk]");if(m&&!run){e.preventDefault();openSkill(m.dataset.sk);}};
// the count opens a card: words per level, what the colours mean, this week
function openCount(){const n={0:0,1:0,3:0,5:0};GW.forEach(w=>n[band(w)]++);const sh=document.getElementById("sheet"),full=Object.keys(SKILLS).filter(k=>skShare(k)>=1).length;
  sh.innerHTML=`<div class="sheet-in"><div class="sheet-top"><b class="hd2">${faN(n[3])} / ${faN(goalSize())}</b><button class="x" id="sx" aria-label="${L("بستن","Close")}">×</button></div>
    ${BLOCKS.map(b=>{const k=b.w.filter(known).length;return`<div class="lvr"><b>${b.lv}</b><span class="bar"><i style="width:${100*k/b.n}%"></i></span><span>${faN(k)} / ${faN(b.n)}</span></div>`;}).join("")}
    <div class="key">${LEG.map(([k,t,c])=>`<span><i style="background:${c}"></i>${L(...t)} <b>${faN(n[k])}</b></span>`).join("")}<span><i style="background:var(--gold)"></i>${L("دستور","Grammar")} <b>${faN(full)} / ${faN(Object.keys(SKILLS).length)}</b></span></div>${weekHTML()}</div>`;
  sh.hidden=false;document.getElementById("sx").onclick=()=>{sh.hidden=true;};}
document.getElementById("cnt").onclick=()=>{if(!run)openCount();};
