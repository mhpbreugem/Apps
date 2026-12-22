// ---------- the mosaic: the whole page is one tiling ----------
// One tile per goal word: A1 large, A2 medium, B1 small, in nested regions. One medallion per grammar topic; its 12 petals fill as it is mastered.
// The centre is a 24-petal medallion: Start, the test and the hands-free lesson run inside it, and its petals are the clock.
// Shapes and ornament come from ST (src/style-*.js).
const MO={key:"",lv:[],gr:[]},NS=n=>n.toFixed(1).replace(/\.0$/,"");
const poly=p=>"M"+p.map(q=>NS(q[0])+" "+NS(q[1])).join("L")+"Z";
const starP=(n,r,q,x,y)=>Array.from({length:2*n},(_,i)=>{const a=-Math.PI/2+Math.PI*i/n,d=i%2?r*q:r;return[x+d*Math.cos(a),y+d*Math.sin(a)];});
const petal=(i,n,r0,rm,r1,f,x,y)=>{const a=-Math.PI/2+2*Math.PI*i/n,h=Math.PI/n*f,p=(r,b)=>[x+r*Math.cos(b),y+r*Math.sin(b)];return[p(r0,a),p(rm,a-h),p(r1,a),p(rm,a+h)];};
const S2=q=>q.map(NS).join();
function layout(w,h,kb){
  const cx=w/2,up=h*(1-kb/100),room=(up-30-50)/2,ro=Math.min(w*.345,room),ri=ro*.815,cy=50+room,o={w,h,cx,cy,ro,ri};
  o.gear=[28,30,20];o.cnt=[w-120,13,w-8,47];o.voice=[cx,h-42,31];
  // grammar: a symmetric diamond lattice with exactly one place per topic, as wide apart as it fits
  const n=Object.keys(SKILLS).length,base=Math.min(27,Math.sqrt(w*h)*.0445)*Math.min(1,Math.pow(23/n,.5));let best=null;
  const clear=(x,y,r,g)=>Math.hypot(x-cx,y-cy)>ro+r+g&&Math.hypot(x-o.gear[0],y-o.gear[1])>o.gear[2]+r+g&&Math.hypot(x-cx,y-o.voice[1])>o.voice[2]+r+g&&!(x>o.cnt[0]-r-g&&y<o.cnt[3]+r+g);
  // the search below takes a moment on a phone, so its outcome is kept for this screen size
  const ck=[w,h,kb,n,BLOCKS.map(b=>b.n),layout.toString().length,ST.cells.toString().length].join();let saved=null;try{const x=JSON.parse(localStorage.getItem(KEY+"lay")||"null");if(x&&x.k===ck)saved=x;}catch(e){}
  if(saved)best={p:saved.p,r:saved.r,sp:0};else if(ST.place)ST.place(o,n);else for(let r=base;r>9&&!best;r-=1.5)for(let dx=w*.55;dx>2.1*r;dx-=3)for(let f=.34;f<1.05;f+=.03)for(let ph=0;ph<2;ph++)for(let s=0;s<1;s+=.125){
    const dy=dx*f,p=[],sp=Math.min(dx,2*dy,Math.hypot(dx/2,dy));if(sp<2.25*r||(best&&sp<=best.sp))continue;
    for(let j=0,y=r+5+s*dy;y<h-r-5;y+=dy,j++)for(let i=-6;i<=6;i++){const x=cx+(i+((j+ph)%2)/2)*dx;if(x<r+4||x>w-r-4)continue;if(clear(x,y,r,5)&&clear(2*cx-x,y,r,5))p.push([x,y]);}
    if(p.length===n)best={sp,p,r};}
  if(saved){o.rg=saved.r;o.gp=saved.p;}else if(!ST.place)o.rg=best?best.r:12;if(!ST.place&&!saved)o.gp=(best?best.p:[]).sort((a,b)=>Math.round(Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy))||a[1]-b[1]||b[0]-a[0]);
  const rr=o.rg*1.09,free=(x,y)=>x>0&&y>0&&x<w&&y<h&&Math.hypot(x-cx,y-cy)>ro+2&&Math.hypot(x-o.gear[0],y-o.gear[1])>o.gear[2]+2&&Math.hypot(x-cx,y-o.voice[1])>o.voice[2]+2&&!(x>o.cnt[0]-2&&y<o.cnt[3]+2&&y>o.cnt[1]-2&&x<o.cnt[2]+2)&&!o.gp.some(g=>Math.hypot(x-g[0],y-g[1])<rr*(g[2]||1));
  // level borders: shares of the free area follow number x size of the tiles
  const m=[];for(let x=2;x<w;x+=4)for(let y=2;y<h;y+=4)if(free(x,y))m.push(ST.metric(x-cx,y-cy));m.sort((a,b)=>a-b);
  const wt=BLOCKS.map(b=>b.n*b.z*b.z),T=wt.reduce((a,b)=>a+b,0);let acc=0;o.b=wt.map(v=>{acc+=v;return acc>=T-1e-6?1e9:m[Math.floor(m.length*acc/T)];});
  if(ST.bounds)o.b=ST.bounds(o);
  const far=Math.hypot(w,h);
  o.t=BLOCKS.map((b,k)=>{const gap=ST.gap===undefined?2:ST.gap,lo=k?o.b[k-1]+gap:0,hi=o.b[k]-gap,ok=(x,y)=>{const q=ST.metric(x-cx,y-cy);return q>=lo&&q<=hi&&free(x,y);};
    const at=s=>{const full=[],cut=[],M=Math.ceil(far/s/2)+2;
      ST.cells(s,M,cx,cy,o,lo,hi,(p,c,tn,u,v,q,hm)=>{const good=ok(c[0],c[1])&&p.every(z=>ok(c[0]+(z[0]-c[0])*.6,c[1]+(z[1]-c[1])*.6));(good?full:cut).push({p,c,tn,d:hm,a:Math.atan2(u,-v),q});});
      return[full,cut];};
    let a=saved?saved.s[k]:3,z=40;if(!saved)for(let i=0;i<13;i++){const s=(a+z)/2;if(at(s)[0].length>=b.n)a=s;else z=s;}
    const[f,c]=at(a);f.forEach(e=>{e.rk=ST.rank?ST.rank(e,a,o):Math.round(e.d/(ST.ring*a));e.aa=Math.round(Math.abs(e.a)*50);});f.sort((x,y)=>x.rk-y.rk||x.aa-y.aa||x.a-y.a||x.q-y.q);return{s:a,fl:ST.flowers(f.slice(0,b.n)),full:f.slice(0,b.n),cut:c.concat(f.slice(b.n))};});
  if(!saved)try{localStorage.setItem(KEY+"lay",JSON.stringify({k:ck,p:o.gp,r:o.rg,s:o.t.map(x=>x.s)}));}catch(e){}
  return o;}
// share of a topic mastered, 0..1: five ranks, each asking for more sentences, on more days, more often right
function skShare(k){const r=skRank(k),s=gs(k);if(r>=RANKS.length)return 1;if(!s.n)return 0;const n=RANKS[r],o=r?RANKS[r-1]:[0,0,0,0],p=(v,i)=>Math.max(0,Math.min(1,(v-o[i])/(n[i]-o[i]||1)));
  return(r+.95*Math.min(p(s.n,0),p(s.dc||0,2)))/RANKS.length;}
function medalG(k,x,y,r){const f=Math.floor(12*skShare(k)+1e-6),lock=!gs(k).n; // not practised yet: painted like a new word
  return`<g class="md${lock?" lock":""}${f===12?" full":""}" data-sk="${k}" role="button" tabindex="0" aria-label="${skName(k)}, ${f}/12">${ST.medal(x,y,r,f,!!gs(k).n)}</g>`;}
const shapeOf=e=>ST.path?ST.path(e):poly(e.p);
function drawTiles(k){if(ST.tiles){document.getElementById("lv"+k).innerHTML=ST.tiles(MO.lv[k],MO.o);return;}const b=MO.lv[k],c={};b.pos.forEach((e,i)=>{const w=b.w[i],q=w?band(w):0,id=q+"_"+e.tn;(c[id]=c[id]||[]).push(poly(e.p));});
  document.getElementById("lv"+k).innerHTML=Object.keys(c).map(id=>`<path class="w t${id}" d="${c[id].join("")}"/>`).join("");}
function drawGrammar(){const o=MO.o;if(!o)return;const ks=Object.keys(SKILLS).map((k,i)=>[SK_LV(k),i,k]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  document.getElementById("mgr").innerHTML=o.gp.map((g,i)=>medalG(ks[i][2],g[0],g[1],o.rg*(g[2]||1))).join("");}
function clock(f){document.querySelectorAll("#clk path").forEach((p,i)=>p.classList.toggle("off",i<Math.round(24*(1-f))));}
function drawAll(){const el=document.getElementById("mos"),w=el.clientWidth,h=el.clientHeight,kb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--kb"))||43;if(!w||!h)return;
  const key=[w,h,kb,goalSize()].join();if(key!==MO.key||!MO.o){MO.key=key;MO.o=layout(w,h,kb);}
  const o=MO.o,st=document.documentElement.style;
  st.setProperty("--hole",Math.round(2*o.ri-6)+"px");st.setProperty("--cy",o.cy+"px");
  MO.lv=BLOCKS.map((b,k)=>({pos:o.t[k].full,w:b.w.slice().sort((x,y)=>RANK[band(x)]-RANK[band(y)]||x.i-y.i)}));
  const n=BLOCKS.length;let s=`<defs>${BLOCKS.map((_,k)=>k<n-1?`<clipPath id="cp${k}">${ST.clip(o.b[k],o)}</clipPath>`:"").join("")}</defs>`;
  for(let k=n-1;k>=0;k--)s+=`<g${k<n-1?` clip-path="url(#cp${k})"`:""}>${k<n-1?`<rect class="gt" width="${w}" height="${h}"/>`:""}<path class="cut" d="${o.t[k].cut.map(shapeOf).join("")}"/><g id="lv${k}"></g><path class="bl" d="${o.t[k].fl.map(q=>ST.bloom(q[0],q[1],o.t[k].s*.86)).join("")}"/></g>${k<n-1?`${ST.border(o.b[k],o)}`:""}`;
  const pl=ST.plate,[a,b,c,d]=o.cnt,car=e=>ST.car?ST.car(o,e):poly([[a-e+2,30],[a+12,b-e],[c-12,b-e],[c+e-2,30],[c-12,d+e],[a+12,d+e]]);
  if(ST.over)s+=ST.over(o);
  s+=`<g id="mgr"></g><path id="msel" class="sel"/>`+pl(...o.gear)+pl(...o.voice)+`<path class="hl" d="${car(2.5)}"/><path class="pl" d="${car(0)}"/><path class="ln" d="${car(-2.5)}"/>`;
  s+=ST.centre(o);
  el.innerHTML=s;for(let k=0;k<n;k++)drawTiles(k);drawGrammar();goalCount();}
const drawGrid=drawAll;
function paint(w){buildGoal();const k=MO.lv.findIndex(b=>b.w.includes(w));if(k>=0)drawTiles(k);}
document.getElementById("mos").onclick=e=>{if(run)return;const m=e.target.closest("[data-sk]"),sel=document.getElementById("msel");sel.setAttribute("d","");e.stopPropagation();if(m){openSkill(m.dataset.sk);return;}
  const b=document.getElementById("mos").getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let d0=12,hit=null;
  MO.lv.forEach(l=>l.pos.forEach((q,i)=>{const d=Math.hypot(q.c[0]-x,q.c[1]-y);if(d<d0&&l.w[i]){d0=d;hit=[l.w[i],q];}}));
  if(hit){sel.setAttribute("d",shapeOf(hit[1]));openSheet(hit[0]);}else document.getElementById("sheet").hidden=true;};
document.getElementById("mos").onkeydown=e=>{const m=(e.key==="Enter"||e.key===" ")&&e.target.closest("[data-sk]");if(m&&!run){e.preventDefault();openSkill(m.dataset.sk);}};
// the count opens a card: words per level, what the colours mean, this week
function openCount(){const n={0:0,1:0,3:0,5:0};GW.forEach(w=>n[band(w)]++);const sh=document.getElementById("sheet"),full=Object.keys(SKILLS).filter(k=>skShare(k)>=1).length;
  sh.innerHTML=`<div class="sheet-in"><div class="sheet-top"><b class="hd2">${faN(n[3])} / ${faN(goalSize())}</b><button class="x" id="sx" aria-label="${L("بستن","Close")}">×</button></div>
    ${BLOCKS.map(b=>{const k=b.w.filter(known).length;return`<div class="lvr"><b>${b.lv}</b><span class="bar"><i style="width:${100*k/b.n}%"></i></span><span>${faN(k)} / ${faN(b.n)}</span></div>`;}).join("")}
    <div class="key">${LEG.map(([k,t,c])=>`<span><i style="background:${ST.leg&&ST.leg[k]||c}"></i>${L(...t)} <b>${faN(n[k])}</b></span>`).join("")}<span><i style="background:var(--gram,var(--gold))"></i>${L("دستور","Grammar")} <b>${faN(full)} / ${faN(Object.keys(SKILLS).length)}</b></span></div>${weekHTML()}</div>`;
  sh.hidden=false;document.getElementById("sx").onclick=()=>{sh.hidden=true;};}
document.getElementById("cnt").onclick=()=>{if(!run)openCount();};
