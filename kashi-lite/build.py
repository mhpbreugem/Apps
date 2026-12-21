#!/usr/bin/env python3
"""Kashi lite: src/app.html + ../src/lang/fa/vocab.txt -> index.html (A1-B2 words only, no phrases)."""
import json,os
R=os.path.dirname(os.path.abspath(__file__))
lines=[];keep=False
for l in open(os.path.join(R,'../src/lang/fa/vocab.txt'),encoding='utf-8').read().split('\n'):
    if l.startswith('#'):keep=l[1:].strip() in('A1','A2','B1','B2','C1');
    if l.strip() and (keep or l.startswith('#')) and (not l.startswith('#') or keep):lines.append(l)
html=open(os.path.join(R,'src/app.html'),encoding='utf-8').read().replace('__VOCAB__',json.dumps('\n'.join(lines),ensure_ascii=False))
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(html)
print('built',len(html)//1024,'KB',len([l for l in lines if not l.startswith('#')]),'words')
