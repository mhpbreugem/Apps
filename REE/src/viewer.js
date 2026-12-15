const BPV=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>typeof x==='number'?(x===0?'0':Math.abs(x)<1e-3||Math.abs(x)>=1e5?x.toExponential(3):x.toFixed(6)):esc(x);
const ST={pass:'Check passes',issue:'Issue',fail:'Check fails',open:'Open'};
const tex=s=>{try{return window.katex.renderToString(s,{throwOnError:false,displayMode:true})}catch(e){return '<code>'+esc(s)+'</code>'}};
function mount(root,BP,opt={}){
  let VI=0,SEL=null,ROW=null,ALL=false,FOLD={},SHEET=null; // SHEET: null | 'block' | 'stage:k' | 'checks'
  root.classList.add('bpv');
  root.innerHTML=`<div class="bpv-bar"></div><p class="bpv-kpi"></p><div class="bpv-body"><div><div class="mx"></div><div class="bpv-leg"><span><i class="mk def"></i>defined</span><span><i class="mk use"></i>used</span><span><i class="mk sol"></i>solved</span><span>Tap a row, a mark or a stage.</span></div></div><div class="sheet" hidden></div></div>`;
  const $=s=>root.querySelector(s),ver=()=>BP.versions[VI],blk=id=>ver().blocks.find(b=>b.id===id),sidx=k=>BP.sections.findIndex(s=>s[0]===k);
  const ordered=v=>v.blocks.map((b,i)=>({b,i})).sort((p,q)=>(sidx(p.b.section)-sidx(q.b.section))||(p.i-q.i)).map(p=>p.b);
  function rows(){const v=ver(),U=v.unknowns||[];let out;
    if(!ALL)out=U.map((g,i)=>({key:'g'+i,name:g.name,size:g.size,role:g.role,def:g.block,sol:g.solved_by,g:i}));
    else{const seen={};out=[];ordered(v).forEach(b=>(b.out||[]).forEach(s=>{if(seen[s])return;seen[s]=1;const gi=U.findIndex(g=>g.name===s),g=U[gi];
      out.push({key:'s'+s,name:s,size:g?.size,role:g?g.role:sidx(b.section)===0?'param':'derived',def:b.id,sol:g?.solved_by,g:gi>=0?gi:null})}))}
    const o=['unknown','param','derived'];return out.sort((a,b)=>o.indexOf(a.role)-o.indexOf(b.role))}
  function validate(v){const out=[],order=ordered(v),made={};order.forEach((b,i)=>(b.out||[]).forEach(s=>(made[s]=made[s]||[]).push(i)));
    order.forEach((b,i)=>{(b.in||[]).forEach(s=>{const m=made[s];if(!m)out.push(['e',b.id,`${b.name}: uses ${s}, which no block defines`]);else if(Math.min(...m)>=i)out.push(['e',b.id,`${b.name}: uses ${s} before it is defined (in ${order[Math.min(...m)].name})`])});
      if(!b.check||!b.check.text||b.check.text==='—')out.push(['i',b.id,`${b.name}: no check`]);
      if(sidx(b.section)!==BP.sections.length-1)(b.out||[]).forEach(s=>{if(!order.some((c,j)=>j>i&&(c.in||[]).includes(s)))out.push(['i',b.id,`${b.name}: ${s} is never used later`])})});
    Object.entries(made).forEach(([s,m])=>m.length>1&&out.push(['e',order[m[1]].id,`${s} is defined twice: ${m.map(i=>order[i].name).join(' and ')}`]));
    BP.sections.forEach(([k,t])=>{if(!v.blocks.some(b=>b.section===k))out.push(['i',null,`Section ${k} ${t} has no block`])});
    (v.unknowns||[]).forEach(g=>{if(!blk(g.block))out.push(['e',null,`Unknown ${g.name} points to a missing block`])});
    return out.sort((a,b)=>a[0]===b[0]?0:a[0]==='e'?-1:1)}
  function bar(){const v=validate(ver()),ne=v.filter(x=>x[0]==='e').length,nb=ver().blocks.filter(b=>['issue','fail'].includes(b.check?.status)).length;
    $('.bpv-bar').innerHTML=(BP.versions.length>1?BP.versions.map((x,i)=>`<button class="v" data-v="${i}" aria-pressed="${i===VI}">${esc(x.label)}</button>`).join(''):'')+
      `<span class="sp"></span><button data-checks>Checks${ne+nb?` <span class="bad">${ne+nb}</span>`:''}<span class="hint">${v.length-ne} notes</span></button><button data-all aria-pressed="${ALL}">All symbols</button>${opt.file?'<label class="btn">Open<input type="file" accept=".json,application/json"></label>':''}`;
    const U=ver().unknowns||[],n=t=>U.filter(g=>g.role===t).reduce((a,g)=>a+g.size,0);
    $('.bpv-kpi').innerHTML=`<b class="u">${n('unknown')}</b> unknowns · <b>${n('derived')}</b> derived · <b>${ver().blocks.length}</b> blocks · ${esc(ver().source||'')}`}
  function map(){const v=ver(),N=BP.sections.length,mx=$('.mx');mx.style.setProperty('--n',N);
    let h=`<div class="sh first">stage</div>`+BP.sections.map(([k,t],i)=>{const bs=v.blocks.filter(b=>b.section===k);
      return `<button class="sh${i%2?'':' z'}${SHEET==='stage:'+k?' cur':''}" data-stage="${esc(k)}" title="${esc(t)}"><b>${esc(k)}</b><span>${esc(t)}</span><div class="d">${bs.map(b=>`<i class="${esc(b.check?.status||'open')}"></i>`).join('')}</div></button>`}).join('');
    const GN={unknown:'Unknowns',derived:'Derived',param:'Parameters'},R=rows();let prev=null;
    R.forEach(r=>{
      if(r.role!==prev){prev=r.role;const c=R.filter(x=>x.role===r.role).length;h+=`<button class="gh" data-fold="${r.role}"><i class="chv${FOLD[r.role]?' r':''}"></i>${GN[r.role]} (${c})</button>`}
      if(FOLD[r.role])return;
      const d=blk(r.def),ds=d?sidx(d.section):-1,sol=r.sol&&blk(r.sol),ss=sol?sidx(sol.section):-1,uses={};
      v.blocks.forEach(b=>{if(b.id!==r.def&&(b.in||[]).includes(r.name)){const k=sidx(b.section);(uses[k]=uses[k]||[]).push(b.id)}});
      const last=Math.max(ds,ss,...Object.keys(uses).map(Number)),on=ROW===r.key?' on':'';
      h+=`<button class="rl r-${r.role}${on}" data-r="${esc(r.key)}" title="${esc(r.name)}"><b>${esc(r.name)}</b>${r.size?`<small>${r.size}</small>`:''}</button>`;
      for(let k=0;k<N;k++){const ln=ds>=0&&k>=ds&&k<=last&&last>ds?` ln${k===ds?' s':''}${k===last?' e':''}`:'',z=k%2?'':' z';let mk='',id='';
        if(k===ds){mk='def';id=r.def}else if(k===ss){mk='sol';id=r.sol}else if(uses[k]){mk='use';id=uses[k].includes(SEL)?SEL:uses[k][0]}
        const hit=SHEET==='block'&&id===SEL?' hit':'';
        h+=mk?`<button class="cl r-${r.role}${ln}${on}${hit}${z}" data-b="${esc(id)}" data-r2="${esc(r.key)}" title="${esc(blk(id)?.name)}"><i class="mk ${mk}"></i></button>`:`<span class="cl r-${r.role}${ln}${on}${z}"></span>`}});
    mx.innerHTML=h}
  function sheet(){const el=$('.sheet');el.hidden=!SHEET;let h='<button class="x" data-close aria-label="Close">✕</button>';
    if(!SHEET){el.innerHTML='<p class="hint">Tap a row, a mark or a stage.</p>';return}
    if(SHEET==='checks'){const v=validate(ver()),bad=ver().blocks.filter(b=>['issue','fail'].includes(b.check?.status));
      h+=`<h2>Checks</h2><p class="ref">Block checks with a problem, then what the blueprint's own structure shows.</p>`+bad.map(b=>`<button class="li" data-b="${esc(b.id)}"><em class="${esc(b.check.status)}">${esc(b.check.status)}</em><span><b>${esc(b.name)}.</b> ${esc(b.check.text)}</span></button>`).join('')+
        (v.length?v.map(([t,id,m])=>`<button class="li" data-b="${esc(id||'')}"><em class="${t}">${t==='e'?'error':'note'}</em><span>${esc(m)}</span></button>`).join(''):'<p>No structural problems.</p>')+`<p><button class="sym" data-copy>Copy blueprint JSON</button> <span class="hint" data-copied></span></p>`}
    else if(SHEET.startsWith('stage:')){const k=SHEET.slice(6),s=BP.sections[sidx(k)],bs=ver().blocks.filter(b=>b.section===k);
      h+=`<h2>${esc(k)} · ${esc(s[1])}</h2><p class="ref">${bs.length} block${bs.length===1?'':'s'}</p>`+(bs.length?bs.map(b=>`<button class="li" data-b="${esc(b.id)}"><em class="${esc(b.check?.status||'open')}">${esc(b.check?.status||'open')}</em><span><b>${esc(b.name)}</b><br><span class="hint">${esc((b.in||[]).join(', ')||'—')} → ${esc((b.out||[]).join(', ')||'—')}</span></span></button>`).join(''):'<p>No block in this stage.</p>')}
    else{const b=blk(SEL);if(!b){el.innerHTML=h;return}const r=ROW&&rows().find(x=>x.key===ROW),g=r&&r.g!=null?ver().unknowns[r.g]:null,s=b.check?.status||'open';
      const sy=a=>a&&a.length?a.map(x=>`<button class="sym" data-y="${esc(x)}">${esc(x)}</button>`).join(''):'<span class="hint">none</span>';
      h+=`${g?`<div class="gc"><b>${esc(g.name)}</b> · ${esc(g.meaning)} · ${esc(g.role)}${g.solved_by?', solved in '+esc(blk(g.solved_by)?.name):''}${g.note?'. '+esc(g.note):''}<table>${(g.values||[]).map((x,i)=>`<tr><td>${esc(g.name)}[${i+1}]</td><td>${num(x)}</td></tr>`).join('')}</table></div>`:''}
      <h2>${esc(b.name)}</h2><p class="ref">Stage ${esc(b.section)} · ${esc(b.ref)}</p><p style="margin:0">${esc(b.what)}</p>${b.tex?`<div class="eq">${tex(b.tex)}</div>`:''}
      <div class="io"><span>in</span><div>${sy(b.in)}</div><span>out</span><div>${sy(b.out)}</div></div>
      ${b.values?.length?`<table>${b.values.map(([a,v])=>`<tr><td>${esc(a)}</td><td>${esc(v)}</td></tr>`).join('')}</table>`:''}
      <div class="ck ${esc(s)}"><b>${ST[s]||esc(s)}.</b> ${esc(b.check?.text)}</div>${b.code?`<pre><code>${esc(b.code)}</code></pre>`:''}`}
    el.innerHTML=h;el.scrollTop=0}
  // on a narrow screen the sheet is docked above the nav: the map gets room below it and the chosen mark is kept above it
  const pad=()=>{const el=$('.sheet');root.style.setProperty('--shh',!el.hidden&&getComputedStyle(el).position==='fixed'?el.offsetHeight+'px':'0px')};
  const keep=()=>{const el=$('.sheet');if(el.hidden||getComputedStyle(el).position!=='fixed')return;const c=$('.cl.hit')||$('.rl.on');if(!c)return;
    const top=el.getBoundingClientRect().top,r=c.getBoundingClientRect();if(r.bottom>top-6)window.scrollBy(0,r.bottom-top+12)};
  const draw=()=>{bar();map();sheet();pad();keep()};
  if(window.ResizeObserver)new ResizeObserver(pad).observe($('.sheet'));
  root.addEventListener('click',async e=>{const q=s=>e.target.closest(s);let t;
    if(t=q('[data-close]')){SHEET=null}
    else if(t=q('[data-v]')){VI=+t.dataset.v;SEL=ROW=SHEET=null}
    else if(q('[data-all]')){ALL=!ALL;ROW=null}
    else if(q('[data-checks]')){SHEET=SHEET==='checks'?null:'checks'}
    else if(t=q('[data-fold]')){FOLD[t.dataset.fold]=!FOLD[t.dataset.fold]}
    else if(t=q('[data-stage]')){SHEET='stage:'+t.dataset.stage;ROW=null}
    else if(t=q('[data-r]')){const r=rows().find(x=>x.key===t.dataset.r);ROW=r.key;SEL=r.def;SHEET='block'}
    else if(t=q('[data-b]')){if(!t.dataset.b)return;SEL=t.dataset.b;ROW=t.dataset.r2||null;SHEET='block'}
    else if(t=q('[data-y]')){const y=t.dataset.y;if(!rows().some(r=>r.name===y))ALL=true;const r=rows().find(r=>r.name===y);if(r){ROW=r.key;FOLD[r.role]=false;SEL=r.def;SHEET='block'}}
    else if(q('[data-copy]')){try{await navigator.clipboard.writeText(JSON.stringify(BP,null,1));$('[data-copied]').textContent='Copied.'}catch(x){$('[data-copied]').textContent='Copy was blocked here.'}return}
    else return;
    draw()});
  root.addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{const j=JSON.parse(await f.text());if(!j.versions||!j.sections)throw 0;api.set(j)}catch(x){$('.bpv-kpi').textContent='That file is not a blueprint/1 JSON file.'}});
  const api={set(b){BP=b;VI=0;SEL=ROW=null;if(SHEET&&SHEET!=='checks')SHEET=null;const n=rows().length;FOLD={derived:n>14&&matchMedia('(max-width:899px)').matches};if(opt.onset)opt.onset(b);draw()},get:()=>BP};
  api.set(BP);return api}
return {mount};
})();
