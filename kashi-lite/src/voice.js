// ===================== voice: Persian speech, and the hands-free lesson + test =====================
// Persian: Azure if a key is saved (shared with the main app, cached, monthly cap), else a Persian voice on the device.
const ls=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const AZ={get key(){return ls("kashi-az");},get region(){return ls("kashi-azr")||"westeurope";},get cap(){return+ls("kashi-azcap")||400000;}};
const mon=()=>new Date().toISOString().slice(0,7);
function azUsed(){try{const x=JSON.parse(ls("kashi-azuse")||"null");return x&&x.m===mon()?x.c:0;}catch(e){return 0;}}
const player=new Audio();let stopSay=null,audioCtx=null;
function toast(m){const t=document.getElementById("toast");t.textContent=m;t.className="show";clearTimeout(toast.t);toast.t=setTimeout(()=>t.className="",4500);}
const devVoice=l=>{try{return speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().replace("_","-").startsWith(l));}catch(e){return null;}};
const canFa=()=>!!(AZ.key||devVoice(CFG.code));
async function azBlob(text,lang,voice){const url="https://kashi.local/tts/"+lang+"/"+encodeURIComponent(text);let c=null;
  try{c=await caches.open("kashi-tts");const h=await c.match(url);if(h)return h.blob();}catch(e){}
  if(azUsed()+text.length>AZ.cap)throw new Error("cap");
  const x=text.replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const r=await fetch(`https://${AZ.region}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:"POST",headers:{"Ocp-Apim-Subscription-Key":AZ.key,"Content-Type":"application/ssml+xml","X-Microsoft-OutputFormat":"audio-24khz-48kbitrate-mono-mp3"},
    body:`<speak version="1.0" xml:lang="${lang}"><voice xml:lang="${lang}" name="${voice}"><prosody rate="-8%">${x}</prosody></voice></speak>`});
  if(!r.ok)throw new Error(r.status===401||r.status===403?"key":"http");const b=await r.blob();
  try{localStorage.setItem("kashi-azuse",JSON.stringify({m:mon(),c:azUsed()+text.length}));if(c)await c.put(url,new Response(b,{headers:{"content-type":"audio/mpeg"}}));}catch(e){}
  return b;}
// each say resolves when the phrase has finished, was stopped, or could not be played; true = it was heard
function playBlob(b){return new Promise(res=>{const u=URL.createObjectURL(b);let d=false;const end=ok=>{if(d)return;d=true;clearTimeout(t);stopSay=null;player.onended=player.onerror=null;URL.revokeObjectURL(u);res(ok);};
  const t=setTimeout(()=>end(false),20000);stopSay=()=>{player.pause();end(false);};player.onended=()=>end(true);player.onerror=()=>end(false);player.src=u;player.play().catch(()=>end(false));});}
function devSay(text,l){return new Promise(res=>{const v=devVoice(l);if(!v&&l===CFG.code){res(false);return;}let d=false;const end=ok=>{if(d)return;d=true;clearTimeout(t);stopSay=null;res(ok);};
  try{const u=new SpeechSynthesisUtterance(text);if(v)u.voice=v;u.lang=v?v.lang:"en-US";u.rate=l===CFG.code?.85:1;u.onend=()=>end(true);u.onerror=()=>end(false);
    stopSay=()=>{speechSynthesis.cancel();end(false);};speechSynthesis.speak(u);}catch(e){res(false);return;}
  const t=setTimeout(()=>end(false),4000+text.length*130);});}
async function sayFa(text){if(stopSay)stopSay();
  if(AZ.key){try{return await playBlob(await azBlob(text,CFG.speech,CFG.az));}catch(e){
    if(devVoice(CFG.code))return devSay(text,"fa");
    toast(e.message==="cap"?"Monthly voice cap reached.":e.message==="key"?"Azure rejected the key or region (Settings).":"Could not reach the "+CFG.name+" voice.");return false;}}
  if(devVoice(CFG.code))return devSay(text,"fa");
  toast("No "+CFG.name+" voice on this phone. Add your Azure key in Settings.");return false;}
async function sayEn(text){if(stopSay)stopSay();if(devVoice("en")||!AZ.key)return devSay(text,"en");try{return await playBlob(await azBlob(text,"en-US","en-US-JennyNeural"));}catch(e){return false;}}
function tone(ok){try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
  o.frequency.setValueAtTime(ok?660:240,t);if(ok)o.frequency.setValueAtTime(880,t+.09);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+.26);}catch(e){}}
// ---------- listening ----------
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function listen(ms){return new Promise(res=>{if(!SR||V.noMic){res(null);return;}let d=false,r;const end=x=>{if(d)return;d=true;clearTimeout(t);V.rec=null;try{r.abort();}catch(e){}res(x);};
  const t=setTimeout(()=>end([]),ms);
  try{r=new SR();r.lang=CFG.speech;r.maxAlternatives=5;r.interimResults=false;r.onresult=e=>end([...e.results[0]].map(a=>a.transcript));
    r.onerror=e=>{if(/not-allowed|service-not-allowed|language-not-supported|audio-capture/.test(e.error)){V.noMic=true;end(null);}else end([]);};r.onend=()=>end([]);
    V.rec={stop:()=>end([])};r.start();}catch(e){V.noMic=true;end(null);}});}
const DIG=CFG.digits;
const spoken=t=>t.replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/\d+/g,n=>DIG[+n]||n);
async function playParts(t){for(const[i,p]of t.split("|").entries()){if(!V.on)return;await gate_();const x=p.trim();if(!x)continue;if(i%2){vShow(x,1);await sayFa(x);}else await sayEn(x);}}
// ---------- the session ----------
const V={on:false,paused:false,rec:null,noMic:false,wl:null,res:null};
const VSECS=150;
const gate_=()=>V.paused?new Promise(r=>V.res=r):Promise.resolve();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const vShow=(t,f)=>setQ(t,f);
function vState(c,label){const o=document.getElementById("vd");if(o)o.className="disc run v "+c;const b=document.getElementById("vs");if(b)b.textContent=label;const p=document.getElementById("orb");if(p)p.setAttribute("aria-label",label);}
async function wake(){try{V.wl=await navigator.wakeLock.request("screen");}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(V.on&&document.visibilityState==="visible")wake();});
function vPause(){V.paused=!V.paused;if(V.paused){V.p0=performance.now();if(stopSay)stopSay();if(V.rec)V.rec.stop();vState("pause",L("مکث","Paused"));}
  else{run.t0+=performance.now()-V.p0;vState("",L("ادامه","Go on"));if(V.res){V.res();V.res=null;}}}
async function drive(){
  if(!canFa()){speechSynthesis&&speechSynthesis.getVoices();await wait(250);if(!canFa()){toast("Hands-free needs a "+CFG.name+" voice: add your Azure key in Settings.");openSet();return;}}
  goFull();player.src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";player.play().catch(()=>{});wake();
  newRun();run.voice=1;V.on=true;V.paused=false;V.noMic=false;
  $("sheet").hidden=true;$("ctr").innerHTML=`<div class="disc run v" id="vd">${RING}<button class="orb" id="orb"></button><div class="hd"><span id="tl">${faN("2:30")}</span><b id="sc">${faN(0)}</b></div><div class="q" id="q"></div><span id="vs"></span><button class="pass" id="vend">${L("پایان","End")}</button></div>`;
  document.getElementById("orb").onclick=vPause;document.getElementById("vend").onclick=()=>finish();
  const my=run,alive=()=>V.on&&run===my;
  // lesson: grammar and five new words take turns
  syncP();const lv=gLevel(),nNew=NQ.filter(w=>S.s[w.id]===undefined).slice(0,5),weak=Object.keys(SKILLS).filter(k=>SK_LV(k)<=lv&&(!TPL[k]||tplSentence(k))).sort((a,b)=>skRank(a)-skRank(b)||gs(a).n-gs(b).n)[0];
  const words=nNew.length&&(Object.keys(S.s).length<15||!S.lastL||S.lastL==="g");S.lastL=words?"w":"g";save();
  vState("talk",words?L("پنج واژهٔ تازه","Five new words"):skName(weak));
  if(words){for(const w of nNew){if(!alive())return;await gate_();vShow(qOf(w));await sayEn(qOf(w));if(!alive())return;vShow(w.fa[0],1);await sayFa(w.fa[0]);await wait(350);}}
  else await playParts(lesson(weak));
  if(!alive())return;
  // test
  run.t0=performance.now();run.timed=1;run.tm=setInterval(tick,250);
  const plan=words?[...nNew]:[];let last=null;
  while(alive()){await gate_();if(!alive())return;
    let w=null;const due=RQ.findIndex(r=>--r.d<=0);
    if(due>=0)w=RQ.splice(due,1)[0].w;else if(plan.length&&Math.random()<.7)w=plan.shift();
    else if(!words&&Math.random()<.65)w=makeSentence(weak);
    if(!w)w=(Math.random()<.45&&makeSentence())||pick();
    if(w===last&&!w.s)w=pick();last=w;run.w=w;run.n++;
    let again=true;
    while(again&&alive()){again=false;vShow(qOf(w));vState("talk",L("گوش کن","Listen"));await sayEn(qOf(w));await gate_();if(!alive())return;
      vState("hear",V.noMic||!SR?L("بلند بگو","Say it aloud"):L("بگو","Say it"));
      const h=await listen(7000);if(!alive())return;if(V.paused){await gate_();again=true;continue;}
      if(h===null){await wait(2200+qOf(w).length*90);if(!alive())return;await gate_();vShow(w.fa[0],1);vState("talk",w.tr);await sayFa(w.fa[0]);await wait(900);break;}
      const hs=h.map(spoken),n0=norm(hs[0]||"");
      if(n0===norm(CFG.cmd.again)){again=true;continue;}if(n0===norm(CFG.cmd.stop)){finish();return;}
      let ok=hs.some(x=>match(w,x)>0||regOk(w,x));
      if(!ok&&n0&&n0!==norm(CFG.cmd.next)&&aiReady()){vState("think","…");const r=await judge(w,hs[0],1);if(!alive())return;ok=!!r&&r.v!=="wrong";if(ok)reg(w,hs[0]);}
      if(h.length){tone(ok);await wait(260);}if(!alive())return;
      if(ok){run.ok++;document.getElementById("sc").textContent=faN(run.ok);credit(w,1);}
      else{w.again=1;RQ.push({w,d:3});run.miss.push(w);} // a miss by ear repeats the question but costs no streak: the phone may have misheard
      if(!alive())return;vShow(w.fa[0],1);vState(ok?"yes":"no",w.tr);await sayFa(w.fa[0]);await wait(ok?350:900);}}
}
function vStop(){V.on=false;V.paused=false;if(V.res){V.res();V.res=null;}if(stopSay)stopSay();if(V.rec)V.rec.stop();try{V.wl&&V.wl.release();}catch(e){}V.wl=null;}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-say]");if(b)sayFa(b.dataset.say);});
