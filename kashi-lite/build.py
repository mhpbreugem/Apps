#!/usr/bin/env python3
"""One engine, one app per language: Persian -> kashi-lite/ (look: Isfahan), French -> vitrail/ (look: an Impressionist painting of Paris).
src/app.html, mosaic.js, sent.js, voice.js, sync.js are shared; lang-XX.js holds the texts and rules of a language, style-*.js (+ .css) its look."""
import json,os,re,hashlib,sys
R=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(os.path.join(R,p),encoding='utf-8').read()
opt=lambda p:rd(p) if os.path.exists(os.path.join(R,p)) else ''
core=rd('../src/core.js')
def grab(a,b): # a block of the main app's core, from the line starting with a up to the line starting with b
    i=core.index('\n'+a)+1;return core[i:core.index('\n'+b,i)+1]
FONT='https://fonts.googleapis.com/css2?family=%s&display=swap'
APPS={
 'fa':dict(out='.',title='کاشی',dir='rtl',theme='#122E5E',style='isfahan',cache='klite',fonts=FONT%'Lalezar&family=Vazirmatn:wght@400;500;600;700;800;900'),
 'fr':dict(out='../vitrail',title='Tableau',dir='ltr',theme='#F3EAD6',bg='#F3EAD6',style='tableau',cache='vitrail',fonts=FONT%'Alegreya+Sans:wght@400;500;700;800;900&family=Playfair+Display:wght@800'),
}
def build(code,a):
    vocab=rd(f'../src/lang/{code}/vocab.txt')
    pack=rd(f'../src/lang/{code}/pack.js').replace('__VOCAB__',json.dumps(vocab,ensure_ascii=False)).replace('__TOPICS__','[]').replace('__MORPH__',opt(f'../src/lang/{code}/morph.js'))
    engine='\n'.join([rd(f'src/lang-{code}.js'),rd(f'src/grammar-{code}.js'),'const PACKS={},MAXL=8,LEVELS=["A1","A2","B1","B2","C1"];let P={p:{}},CARDS=[],BYID={},PK=null,SKILLS={};',
      grab('const today=','const LDEF'),grab('function accepts(','function gradeSet('),grab('const cap=','// ---------- scheduling'),
      grab('const CORE_N=','document.addEventListener("pointerover"'),pack,
      '''{let lvl="A1";PACKS[CFG.code].raw.trim().split("\\n").forEach(l=>{if(!l.trim())return;if(l[0]==="#"){lvl=l.slice(1).trim();return;}const[en,t,tr]=l.split("|");CARDS.push({id:lvl+":"+en,deck:lvl,en,fa:t.split("/"),tr:tr||""});});}
BYID=Object.fromEntries(CARDS.map(c=>[c.id,c]));'''])
    mos=rd('src/mosaic.js');i=mos.index('function layout(')  # the look comes after the small drawing helpers it uses
    more='\n'.join([mos[:i],rd(f'src/style-{a["style"]}.js'),mos[i:],rd('src/grammar.js'),rd('src/sent.js'),rd('src/voice.js'),rd('src/sync.js'),'PK=PACKS[CFG.code].build();SKILLS=PK.skills;if(CFG.after)CFG.after();addGrammar();keepLevel();'])
    h=rd('src/app.html')
    for k,v in dict(TITLE=a['title'],LANG=code,DIR=a['dir'],THEME=a['theme'],FONTS=a['fonts'],CSS=opt(f'src/style-{a["style"]}.css'),ENGINE=engine,MORE=more).items():h=h.replace(f'__{k}__',v)
    out=os.path.join(R,a['out']);os.makedirs(out,exist_ok=True)
    open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(h)
    c=a['cache'];sw=rd('../src/sw.js').replace('kashi-shell',c+'-shell').replace('kashi-libs',c+'-libs').replace('"kashi-__VER__"',f'"{c}-__VER__"').replace('startsWith("kashi-")',f'startsWith("{c}-")')
    open(os.path.join(out,'sw.js'),'w',encoding='utf-8').write(sw.replace('__VER__',hashlib.sha1(h.encode()).hexdigest()[:10]))
    if 'bg' in a:json.dump({"name":a['title'],"short_name":a['title'],"lang":code,"dir":a['dir'],"start_url":"./","scope":"./","display":"fullscreen","orientation":"portrait","background_color":a['bg'],"theme_color":a['theme']},open(os.path.join(out,'manifest.json'),'w',encoding='utf-8'),ensure_ascii=False)
    print(code,'built',len(h)//1024,'KB')
for c in sys.argv[1:] or APPS:build(c,APPS[c])
