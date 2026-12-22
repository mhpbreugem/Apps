#!/usr/bin/env python3
"""Kashi lite: one page. src/app.html + src/{sent,voice,sync}.js + sentence generator and vocabulary of the main app -> index.html, sw.js"""
import json,os,re,hashlib
R=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(os.path.join(R,p),encoding='utf-8').read()
core=rd('../src/core.js')
def grab(a,b): # a block of the main app's core, from the line starting with a up to the line starting with b
    i=core.index('\n'+a)+1;return core[i:core.index('\n'+b,i)+1]
vocab=rd('../src/lang/fa/vocab.txt')
pack=rd('../src/lang/fa/pack.js').replace('__VOCAB__',json.dumps(vocab,ensure_ascii=False))
engine='\n'.join(['const PACKS={},MAXL=8,LEVELS=["A1","A2","B1","B2","C1"];let P={p:{}},CARDS=[],BYID={},PK=null,SKILLS={};',
  grab('const today=','const LDEF'),grab('function accepts(','function gradeSet('),grab('const cap=','// ---------- scheduling'),
  grab('const CORE_N=','document.addEventListener("pointerover"'),pack,
  '''{let lvl="A1";PACKS.fa.raw.trim().split("\\n").forEach(l=>{if(!l.trim())return;if(l[0]==="#"){lvl=l.slice(1).trim();return;}const[en,t,tr]=l.split("|");CARDS.push({id:lvl+":"+en,deck:lvl,en,fa:t.split("/"),tr:tr||""});});}
BYID=Object.fromEntries(CARDS.map(c=>[c.id,c]));'''])
more='\n'.join([rd('src/mosaic.js'),rd('src/sent.js'),rd('src/voice.js'),rd('src/sync.js'),'PK=PACKS.fa.build();SKILLS=PK.skills;'])
html=rd('src/app.html').replace('__ENGINE__',engine).replace('__MORE__',more)
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(html)
open(os.path.join(R,'sw.js'),'w',encoding='utf-8').write(rd('../src/sw.js').replace('kashi-shell','klite-shell').replace('kashi-libs','klite-libs').replace('"kashi-__VER__"','"klite-__VER__"').replace('startsWith("kashi-")','startsWith("klite-")').replace('__VER__',hashlib.sha1(html.encode()).hexdigest()[:10]))
print('built',len(html)//1024,'KB')
