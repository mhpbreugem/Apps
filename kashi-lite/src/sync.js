// ===================== optional backup in a private GitHub gist (same token as the main app) =====================
const GF="kashi-lite.json",GT={get tok(){try{return localStorage.getItem("kashi-gh");}catch(e){return null;}},id:null,st:""};
try{GT.id=localStorage.getItem("kashi-lite-gist");}catch(e){}
async function ghc(path,o={}){const r=await fetch("https://api.github.com"+path,{cache:"no-store",...o,headers:{Authorization:"Bearer "+GT.tok,Accept:"application/vnd.github+json"}});if(!r.ok){const e=new Error("gh");e.status=r.status;throw e;}return r.json();}
const gSet=id=>{GT.id=id;try{id?localStorage.setItem("kashi-lite-gist",id):localStorage.removeItem("kashi-lite-gist");}catch(e){}};
// word by word the most recent answer wins; grammar: the longer record; days and best: the larger number
function mergeIn(o){if(!o||!o.s)return;S.at=S.at||{};S.d=S.d||{};const oa=o.at||{};
  for(const id in o.s)if(S.s[id]===undefined||(oa[id]||0)>(S.at[id]||0)){S.s[id]=o.s[id];if(oa[id])S.at[id]=oa[id];if((o.d||{})[id])S.d[id]=o.d[id];}
  S.g=S.g||{};for(const k in o.g||{})if((o.g[k].n||0)>((S.g[k]||{}).n||0))S.g[k]=o.g[k];
  S.cal=S.cal||{};for(const d in o.cal||{})S.cal[d]=Math.max(S.cal[d]||0,o.cal[d]);
  S.la=S.la||{};for(const k in o.la||{})S.la[k]=Object.assign({},o.la[k],S.la[k]||{});
  S.best=Math.max(S.best||0,o.best||0);S.stage=Math.max(S.stage||0,o.stage||0);}
let gBusy=false;
async function syncNow(){if(!GT.tok||gBusy||run)return;gBusy=true;GT.st="…";
  try{if(!GT.id){for(let p=1;p<=5&&!GT.id;p++){const l=await ghc(`/gists?per_page=100&page=${p}`),g=l.find(x=>x.files&&x.files[GF]);if(g)gSet(g.id);if(l.length<100)break;}}
    if(GT.id){const g=await ghc("/gists/"+GT.id),f=g.files[GF];if(f)mergeIn(JSON.parse(f.truncated?await(await fetch(f.raw_url)).text():f.content));}
    if(run){gBusy=false;return;}save(1);const {rej,...out}=S,body=JSON.stringify({description:"Kāshi progress",...(GT.id?{}:{public:false}),files:{[GF]:{content:JSON.stringify(out)}}});
    if(GT.id)await ghc("/gists/"+GT.id,{method:"PATCH",body});else gSet((await ghc("/gists",{method:"POST",body})).id);
    GT.st="ok";buildGoal();drawGrid();
  }catch(e){if(e.status===404)gSet(null);GT.st="err";}gBusy=false;}
let gT=null;const syncSoon=()=>{if(!GT.tok)return;clearTimeout(gT);gT=setTimeout(syncNow,4000);};
