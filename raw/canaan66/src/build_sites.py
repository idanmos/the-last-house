import json,re,unicodedata,math,sys
from lxml import etree
D='/home/user/w/data/'
J=json.load(open(D+'jos.json'));P=json.load(open(D+'pl.json'));geo=json.load(open(D+'geo.json'));M=json.load(open(D+'mish/mishnah.json'))
G={s['id']:s for s in (lambda d:d if isinstance(d,list) else d['sites'])(json.load(open('/mnt/project-files/regions/sites.json')))}
def st(s): return ''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))
W={'B':J['BJ_grc'],'V':J['Vita_grc'],'A':J['AJ_grc']}
W={k:{a:st(b) for a,b in v.items()} for k,v in W.items()}
HEB={'B':'מלחמת היהודים','V':'חיי יוסף','A':'קדמוניות היהודים'}
NTB={'nt01':'מתי','nt02':'מרקוס','nt03':'לוקס','nt04':'יוחנן','nt05':'מעשי השליחים'}
NT={}
for f,b in NTB.items():
    t=etree.parse(D+f'txt/{f}.xml',etree.XMLParser(recover=True));c=v=''
    for e in t.getroot().iter():
        if not isinstance(e.tag,str):continue
        s=(e.get('subtype') or e.get('unit') or '').lower();n=e.get('n')
        if s=='chapter':c=n
        elif s=='verse':v=n
        if v: NT[f'{b} {c}:{v}']=NT.get(f'{b} {c}:{v}','')+st((e.text or '')+' ')
        if v and e.tail: NT[f'{b} {c}:{v}']+=st(e.tail+' ')
MN=json.load(open('/home/user/w/src/tractates.json'))
def heb(n):
    u=['','א','ב','ג','ד','ה','ו','ז','ח','ט'];t=['','י','כ','ל','מ','נ']
    s='טו' if n==15 else 'טז' if n==16 else t[n//10]+u[n%10]
    return s
strip_n=lambda s:re.sub(r'[\u0591-\u05C7]|<[^>]+>','',s)
Mp={k:strip_n(v) for k,v in M.items()}
pl={k:v for k,v in geo['pliny'].items() if k.startswith('5.')}
sb={k:st(v) for k,v in geo['strabo'].items() if k.startswith('16.2') or k.startswith('16.4')}
bad=[]
def ev(id,e):
    refs=[];oth=[]
    for p in e.split(';') if e else []:
        p=p.strip()
        if not p: continue
        if p[0]=='=':
            for r in p[1:].split(','):
                if r[1:] not in W[r[0]]: bad.append((id,'missing',r))
                refs.append((r[0],r[1:]))
        elif p[1:2]=='@':
            k,q=p[0],p[2:];key,_,tx=q.partition('~')
            src={'M':Mp,'N':NT,'S':sb}.get(k)
            if k=='P':
                x=[a for a in pl if a.split('.')[2]==key]
                if not x: bad.append((id,'P@',key))
                oth.append(f"פליניוס, תולדות הטבע ה׳ {key}")
            elif key not in src or (tx and tx not in src[key]): bad.append((id,k+'@',q))
            elif k=='M':
                t,cv=key.rsplit(' ',1);c,v=cv.split(':');oth.append(f"משנה, {MN.get(t,t)} {heb(int(c))}, {heb(int(v))}")
            else: oth.append(('סטרבון ' if k=='S' else '')+key)
        elif p[1:2]==':' and p[0] in 'JNMPSX':
            k,s=p[0],p[2:]
            if k=='X': oth.append(s);continue
            if k=='J':
                h=[(w,a) for w in 'BVA' for a,x in W[w].items() if re.search(r'(?<![Α-Ωα-ω])'+s,x)]
                h=h[:3] if any(w=='B' for w,_ in h) else h[:3]
                if not h: bad.append((id,'J',s))
                refs+=h
            if k=='N':
                h=[a for a,x in NT.items() if s in x]
                if not h: bad.append((id,'N',s))
                oth+=h[:2]
            if k=='M':
                h=[a for a,x in Mp.items() if re.search(r'(?<![א-ת])[ובלמשהכ]{0,3}'+s,x)]
                if not h: bad.append((id,'M',s))
                for a in h[:2]:
                    t,cv=a.rsplit(' ',1);c,v=cv.split(':');oth.append(f"משנה, {MN.get(t,t)} {heb(int(c))}, {heb(int(v))}")
            if k=='P':
                h=[a for a,x in pl.items() if s in x]
                if not h: bad.append((id,'P',s))
                oth+=[f"פליניוס, תולדות הטבע ה׳ {a.split('.')[2]}" for a in h[:1]]
            if k=='S':
                h=[a for a,x in sb.items() if s in x]
                if not h: bad.append((id,'S',s))
                oth+=[f"סטרבון {a}" for a in h[:1]]
        else: bad.append((id,'fmt',p))
    seen=[];[seen.append(r) for r in refs if r not in seen]
    by={}
    for w,a in seen: by.setdefault(w,[]).append(a)
    out=[f"יוספוס, {HEB[w]} {', '.join(a)}" for w,a in by.items()]
    return out+list(dict.fromkeys(oth)),seen
S=[]
for f in 'abc':
    for l in open(f'/home/user/w/src/sites_{f}.txt'):
        l=l.rstrip('\n')
        if not l or l[0]=='#':continue
        a=l.split('|')
        if len(a)!=11: bad.append((a[0],'cols',len(a)));continue
        id,he,anc,loc,unit,ppl,ty,tier,cert,e,note=a
        if loc[0]=='P':
            p=P[loc[1:]];la,lo=p['la'],p['lo'];ps='Pleiades '+loc[1:];pt=p['t']
            if p['prec']!='precise': bad.append((id,'rough',p['t']))
        elif loc[0]=='G': g=G[loc[2:]];la,lo=g['lat'],g['lon'];ps='מאגר האתרים של המשחק';pt=g['en']
        else: la,lo=map(float,loc.split(','));ps='קואורדינטה ידנית';pt=''
        r,s=ev(id,e)
        S.append(dict(id=id,he=he,anc=anc,lat=round(la,5),lon=round(lo,5),unit=unit,people=ppl,type=ty,tier=int(tier),cert=cert,src=r,note=note,pos=ps,_pt=pt,_s=s))
ids=[s['id'] for s in S];assert len(ids)==len(set(ids))
json.dump(S,open('/home/user/w/sites.json','w'),ensure_ascii=False,indent=0)
print(len(S));print('BAD');[print(b) for b in bad]
if len(sys.argv)>1:
    for s in S:
        print(s['id'],s['_pt'],'|',s['_s'][:6],'|',[x for x in s['src'] if not x.startswith('יוספוס')])
