// ===================== sentences + grammar (generator from ../src/lang/fa/pack.js) =====================
// The pack reads P.p (words met so far); here it is rebuilt from the one progress record S.s before each question.
function syncP(){const p={},t=today();for(const id in S.s)if(BYID[id])p[id]={l:Math.max(0,Math.min(MAXL,S.s[id])),due:wDue(id)?t:t+1};P.p=p;}
// words come back after a gap that grows with the streak (days)
const GAPS=[0,0,1,3,7,16,35];
function wDue(id){const s=S.s[id];if(!(s>1))return true;return today()-((S.d||{})[id]||0)>=GAPS[Math.min(s,GAPS.length-1)];}
// ---------- grammar mastery: 5 dots per skill; thresholds as in the main app ----------
const SK_LV=k=>SKILLS[k]?LEVELS.indexOf(SKILLS[k][0]):-1;
const gs=k=>(S.g=S.g||{})[k]||{n:0,r:[],dc:0,ld:0};
function sAcc(k){const r=gs(k).r;if(!r.length)return null;let n=0,d=0;r.forEach((x,i)=>{const w=Math.pow(.96,r.length-1-i);n+=w*x;d+=w;});return n/d;}
const RANKS=[[15,.65,2,0],[40,.78,4,5],[80,.86,7,10],[150,.92,12,17],[300,.96,20,26]]; // sentences, recent accuracy, days, perfect answers among the last 40
function skRank(k){const s=gs(k),a=sAcc(k);if(a==null)return 0;let r=0;RANKS.forEach(([n,ac,d,ru],i)=>{if(s.n>=n&&a>=ac&&(s.dc||1)>=d&&s.r.filter(x=>x>=1).length>=ru)r=i+1;});
  return Math.max(0,r-Math.floor(Math.max(0,(s.ld?today()-s.ld:0)-7)/7));}
function gLevel(){if(S.gmax&&S.gmax!=="auto")return Math.max(0,LV.indexOf(S.gmax));let lv=0;
  for(let l=0;l<LV.length-1;l++){const ks=Object.keys(SKILLS).filter(k=>SK_LV(k)===l),a=ks.map(sAcc);
    if(ks.every(k=>skRank(k)>=3)&&a.reduce((x,y)=>x+(y||0),0)/ks.length>=.88)lv=l+1;else break;}
  return lv;}
function recSkills(ks,score){S.g=S.g||{};ks.forEach(k=>{if(!SKILLS[k])return;const s=S.g[k]||(S.g[k]={n:0,ok:0,r:[],dc:0,ld:0});
  s.n++;s.ok=(s.ok||0)+score;s.r.push(score);if(s.r.length>40)s.r.shift();if(s.ld!==today()){s.dc=(s.dc||0)+1;s.ld=today();}});}
// ---------- making a sentence: words already met, at most one new one ----------
function makeSentence(only){syncP();const lv=gLevel(),ks=only?[only]:Object.keys(SKILLS).filter(k=>SK_LV(k)<=lv&&!run.lastK.slice(-2).includes(k));
  const wt=ks.map(k=>{const n=gs(k).n,a=sAcc(k);return(n<8?3:.6+2.5*(1-a))*(SK_LV(k)===lv&&lv?1.5:1);});
  for(let t=0;t<40;t++){let k=ks[0],x=wt.reduce((a,b)=>a+b,0)*Math.random();for(let i=0;i<ks.length;i++){x-=wt[i];if(x<=0){k=ks[i];break;}}
    const ctx={nw:null,newRate:.12,lv,has:q=>SK_LV(q)<=lv};let r=null;
    if(!only&&Math.random()<.4){const ids=Object.keys(P.p);if(ids.length)r=PK.askFor(rnd(ids),lv);if(r)ctx.nw=r.newId||null;}else r=PK.genFor(k,ctx);
    if(!r||!r.skills.length||run.seenS.has(r.en))continue;
    if(/^(these|those) /.test(r.en)&&!/(s|people|children|men|women|teeth|feet|mice)$/.test(r.en))continue; // "these tea"
    const canonT=canon(r.seqs);if(!canonT||canonT.split(" ").length>5)continue;
    run.seenS.add(r.en);run.lastK.push(k);
    const en=r.en.replace(/ \((person|thing)\)/g,"");return{s:1,id:"s:"+en,en,fa:[canonT],tr:PK.translit(canonT),acc:accepts(r.seqs),skills:r.skills,words:r.words,newId:ctx.nw};}
  return null;}
// letters that sound the same count as a spelling slip; a different ending or a missing negation does not
const FOLD={"ص":"س","ث":"س","ذ":"ز","ض":"ز","ظ":"ز","ط":"ت","ح":"ه","غ":"ق","ع":"ا"};
const fold=x=>[...x].map(c=>FOLD[c]||c).join("");
function match(w,v){ // 1 right, .5 spelling slip, 0 no match
  if(!w.s)return correct(w,v)?1:0;const x=norm(v);if(!x)return 0;if(w.acc.has(x))return 1;
  const f=fold(x);for(const a of w.acc)if(fold(a)===f)return .5;return 0;}
// words that are plainly missing from a wrong answer lose their streak; a new word is never held against you
function missedWords(w,v){const x=fold(norm(v||""));return w.words.filter(id=>id!==w.newId&&BYID[id]&&!BYID[id].en.startsWith("to ")&&!BYID[id].fa.some(f=>x.includes(fold(norm(f)).slice(0,4))));}
// ---------- the grammar page of the panel ----------
const SKFA={ezafe:"اضافه",demo:"این / آن",plural:"جمع",poss:"مالکیت",be:"بودن",pres:"حال ساده",neg:"منفی",ra:"را",prep:"حرف اضافه",ques:"پرسش",num:"عدد",to:"به + مکان",past:"گذشته",prog:"حال جاری",fut:"آینده",imp:"امری",comp:"تر / ترین",pastprog:"گذشتهٔ استمراری",perf:"ماضی نقلی",subj:"التزامی",pluperf:"ماضی بعید",pastsubj:"التزامی گذشته",passive:"مجهول"};
const SKEN={ezafe:"Ezafe",demo:"This / that",plural:"Plural",poss:"My, your…",be:"To be",pres:"Present",neg:"Negation",ra:"Object rā",prep:"Prepositions",ques:"Questions",num:"Numbers",to:"Going to",past:"Past",prog:"-ing now",fut:"Future",imp:"Imperative",comp:"More / most",pastprog:"Was -ing",perf:"Have done",subj:"Want to, must",pluperf:"Had done",pastsubj:"May have",passive:"Passive"};
const skName=k=>L(SKFA[k],SKEN[k])||k;
function grammarPage(pip){const lv=gLevel(),ks=Object.keys(SKILLS);
  return`<section class="pg gpg"><div class="pgt"><span>${L("دستور زبان","Grammar")}</span>${pip}<span>${faN(ks.reduce((a,k)=>a+skRank(k),0))}/${faN(ks.length*5)}</span></div><div class="gl">${ks.map(k=>{const r=skRank(k);
    return`<button class="gk${SK_LV(k)>lv?" off":""}" data-sk="${k}"><span>${skName(k)}</span><span class="gd" aria-label="${r}/5">${[1,2,3,4,5].map(i=>`<i class="${i<=r?"on":i===r+1&&gs(k).n?"half":""}"></i>`).join("")}</span></button>`;}).join("")}</div></section>`;}
function openSkill(k){const s=gs(k),a=sAcc(k),r=skRank(k),sh=document.getElementById("sheet"),n=RANKS[r];
  const tp=(PACKS.fa.topics||[]).find(t=>t.t===(PACKS.fa.skillTopic||{})[k]);
  sh.innerHTML=`<div class="sheet-in" dir="ltr"><div class="sheet-top"><div class="en">${esc(SKILLS[k][1])}</div><button class="x" id="sx" aria-label="${L("بستن","Close")}">×</button></div>
    <p class="sn">${esc(SKILLS[k][2])}</p>${tp?tp.d.slice(0,3).map(([e,f])=>`<button class="ex" data-say="${esc(f.split("/")[0])}"><span>${esc(e)}</span><b dir="rtl">${esc(f.split("/")[0])}</b></button>`).join(""):""}
    <div class="st">${s.n?`${s.n} sentences · ${Math.round(a*100)}% recent · ${s.dc||0} days`:"Not practised yet"}${n?` · next dot: ${n[0]} sentences, ${Math.round(n[1]*100)}%, ${n[2]} days${n[3]?`, ${n[3]} of the last 40 perfect`:""}`:""}</div></div>`;
  sh.hidden=false;document.getElementById("sx").onclick=()=>{sh.hidden=true;};}
// ---------- first run: bring over what the main Kāshi app already knows ----------
function seedMain(){if(S.seed)return;S.seed=1;try{const x=JSON.parse(localStorage.getItem("kashi-v2")||"null"),m=x&&x.L&&x.L.fa;if(m){S.d=S.d||{};
    for(const id in m.p||{})if(BYID[id]&&S.s[id]===undefined&&LV.includes(BYID[id].deck)){const l=m.p[id].l||0;S.s[id]=l>0?Math.min(l,3):-1;S.d[id]=today();}
    if(!S.g||!Object.keys(S.g).length)S.g=JSON.parse(JSON.stringify(m.g||{}));for(const k in S.g)S.g[k].r=S.g[k].r||[];}}catch(e){}save();}
// ---------- the week, one dot a day ----------
function weekHTML(){const t=today(),mon=t-((t+3)%7),c=S.cal||{};
  return`<div class="wk" aria-label="${L("این هفته","This week")}">${[0,1,2,3,4,5,6].map(i=>{const n=c[mon+i]||0;return`<i class="${n?"on":""}${mon+i===t?" now":""}">${n?faN(n):""}</i>`;}).join("")}</div>`;}
function countDay(){S.cal=S.cal||{};S.cal[today()]=(S.cal[today()]||0)+1;}
