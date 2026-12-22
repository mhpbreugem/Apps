// ---------- extra grammar topics from sentence patterns (grammar-fa.js, grammar-fr.js) ----------
const TPL={},BASE_SK=new Set();
// "[a|b (c)] d" -> every sentence it stands for, the preferred one first; long lists are cut
function forms(s){const i=s.search(/[\[(]/);if(i<0)return[s];const o=s[i],c=o==="["?"]":")";let d=0,j=i;for(;j<s.length;j++){if(s[j]==="["||s[j]==="(")d++;else if(s[j]==="]"||s[j]===")"){d--;if(!d)break;}}
  const inner=s.slice(i+1,j),alts=[];if(o==="["){let k=0,b="";for(const x of inner){if(x==="["||x==="(")k++;if(x==="]"||x===")")k--;if(x==="|"&&!k){alts.push(b);b="";}else b+=x;}alts.push(b);}else alts.push("",inner);
  const out=[],rest=forms(s.slice(j+1));for(const a of alts)for(const x of forms(a))for(const y of rest)if(out.length<400)out.push(s.slice(0,i)+x+y);return out;}
const tidy=s=>s.replace(/\s+/g," ").trim();
function addGrammar(){Object.keys(SKILLS).forEach(k=>BASE_SK.add(k));let c=null;
  for(const l of (CFG.grammar||"").split("\n")){if(!l.trim())continue;if(l[0]==="@"){const[k,lv,en,own,note]=l.slice(1).split("|");SKILLS[k]=[lv,en,note];c=TPL[k]={own,p:[],s:[]};continue;}
    const pair=x=>{const i=x.indexOf("=");return[x.slice(0,i).trim(),x.slice(i+1).trim()];};
    if(l[0]==="#"&&l[1]!==" "&&!/^#[^=;]*#|^# ?=/.test(l))c.s=l.slice(1).split(";").map(pair);else c.p.push(pair(l));}
  // words by their written form, to respect "at most one new word in a sentence"
  for(const w of W)for(const f of w.fa){const n=norm(f);if(n&&!/\s/.test(f.trim())&&!TOK.has(n))TOK.set(n,w.id);}}
const TOK=new Map();
function tplPair(k,i,j){const t=TPL[k],[en,fa]=t.p[i];return en.includes("#")||fa.includes("#")?[en.replace(/#/g,t.s[j][0]),fa.replace(/#/g,/[|]/.test(t.s[j][1])?t.s[j][1]:t.s[j][1])]:[en,fa];}
function tplAll(k){const t=TPL[k],o=[];t.p.forEach((p,i)=>{if((p[0]+p[1]).includes("#"))t.s.forEach((_,j)=>o.push([i,j]));else o.push([i,0]);});return o;}
function tplMake(k,i,j){const[e0,f]=tplPair(k,i,j),e=e0.replace(/\b([Aa]) (?=[aeio])/g,"$1n "),en=/[?!]$/.test(e)||/^[A-Z]/.test(e)?cap(e):e,all=forms(f).map(tidy).filter(Boolean),acc=new Set();
  for(const x of all){acc.add(norm(x));let y=x;for(const[a,b]of CFG.spoken||[]){if(a==="است")continue;if(y.includes(a))y=y.split(a).join(b);if(x.includes(a))acc.add(norm(x.split(a).join(b)));}
    if(y!==x)acc.add(norm(y));if(CFG.code==="fa"&&/ است$/.test(y)){const z=y.replace(/ است$/,"");acc.add(norm(/[هاو]$/.test(z)?z+"ست":z+"ه"));}}
  const words=[...new Set(all[0].split(/[\s'،,]+/).map(t=>TOK.get(norm(t))).filter(Boolean))];return{en,fa:all[0],acc,words};}
// a sentence for topic k from words already met (at most one new), or null
function tplSentence(k){const o=tplAll(k);for(let n=0;n<8;n++){const[i,j]=rnd(o),q=tplMake(k,i,j);if(run&&run.seenS.has(q.en))continue;const nw=q.words.filter(id=>S.s[id]===undefined);if(nw.length>1)continue;return Object.assign(q,{nw:nw[0]||null});}return null;}
const tplExamples=k=>TPL[k].p.slice(0,3).map((_,i)=>{const q=tplMake(k,i,Math.min(i,Math.max(0,TPL[k].s.length-1)));return[q.en,q.fa];});
// the 20-second spoken lesson for a topic
const lesson=k=>CFG.les[k]||(TPL[k]?SKILLS[k][1]+". "+tplExamples(k).map(([e,f])=>e.replace(/[.?!]$/,"")+": |"+f+"|").join(" "):"");
// pronunciation line of a pattern sentence
function tplSay(fa){if(!PK.translit)return"";const out=[];let b=[];const put=()=>{if(b.length)out.push(PK.translit(b.join(" ")).replace(/^./,c=>c.toLowerCase()));b=[];};
  for(const t of fa.split(" ")){const x=(CFG.pron||{})[t];if(x){put();out.push(x);}else b.push(t);}put();return cap(out.join(" "));}
