#!/usr/bin/env python3
"""old.src (first A1-A2 list) + b1.src (B1) -> vocab.txt with exactly 500 A1, 500 A2, 1000 B1. Lines: english|french/alternatives|tag"""
import re,os,collections
os.chdir(os.path.dirname(os.path.abspath(__file__)))
DROP=set("""persan pistache safran brochette ragoût toman mosquée chameau datte grenade herbes lentille âne curcuma cardamome aneth griotte rossignol cyprès bassin dôme tombeau ruelle faire ses dents;ramper;landau;lait maternel;berceuse;table du petit-déjeuner;table de cuisine;livre d'histoires;poisson rouge;opinion;monnaie unique;bibliographie;triste à mourir;plusieurs langues;gros mangeur;œil au beurre noir;oncologue;bruitage;bijoutier;toit ouvrant;long-métrage;nom de famille;congrès;vernis;fuseau horaire;temps libre;chef;coup""".replace('\n',' ').split(';'))
DROP|=set("persan pistache safran brochette ragoût toman mosquée chameau datte grenade herbes lentille âne curcuma cardamome aneth griotte rossignol cyprès bassin dôme tombeau ruelle".split())
lv=None;L=collections.OrderedDict(A1=[],A2=[]);fr=set();en=set();dup=[]
key=lambda f:re.sub(r'\W','',f.split('/')[0].lower())
for l in open('old.src',encoding='utf-8'):
    l=l.strip()
    if l.startswith('#'):lv=l[1:].strip();continue
    if not l:continue
    e,f,t=l.split('|')
    if f.split('/')[0] in DROP:continue
    if f.split('/')[0] in('bon marché','allumé'):t='x' # not usable as an ordinary adjective
    if e in en:dup.append(l);continue
    L[lv].append((e,f,t));fr.add(key(f));en.add(e)
allw=L['A1']+L['A2'];A1=allw[:500];A2=allw[500:1000];B1=allw[1000:]
new=[]
for l in open('b1.src',encoding='utf-8'):
    tag,rest=l.strip().split(':',1);w=[]
    for it in rest.split(';'):
        f,e=it.strip().split('=',1);t=tag
        m=re.match(r'(.*):(mf|mpl|fpl|m|f|a)$',e)
        if m:e,t=m.groups()
        if f in DROP:continue
        if key(f) in fr or e in en:dup.append(e+'|'+f);continue
        fr.add(key(f));en.add(e);w.append((e,f,t))
    new.append(w)
# most frequent first (wordfreq: pip install wordfreq), then the word classes mixed evenly
from wordfreq import zipf_frequency as z
fq=lambda x:min(z(t,'fr') for t in re.sub(r"^(se |s')",'',x[1].split('/')[0]).split())
pool=sorted((x for w in new for x in w),key=fq,reverse=True)[:1000-len(B1)];keep=set(pool)
print('least frequent kept:',[x[1] for x in pool[-12:]])
new=[sorted((x for x in w if x in keep),key=fq,reverse=True) for w in new]
# mix the word classes: each class spread evenly over the level
mixed=sorted(((i+.5)/len(w),k,x) for k,w in enumerate(new) for i,x in enumerate(w))
B1+=[x for _,_,x in mixed]
print('A1',len(A1),'A2',len(A2),'B1',len(B1),'dropped as duplicates',len(dup));print('; '.join(dup)[:1500])
B1=B1[:1000]
with open('vocab.txt','w',encoding='utf-8') as o:
    for n,w in(('A1',A1),('A2',A2),('B1',B1)):o.write('#'+n+'\n'+''.join('|'.join(x)+'\n' for x in w))
