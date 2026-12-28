import re,json,unicodedata,collections
from lxml import etree
W={'j001':'AJ','j002':'Vita','j003':'Ap','j004':'BJ'}
N='{http://www.tei-c.org/ns/1.0}'
out={}
def strip(s): return ''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))
for f,w in W.items():
  for lang in ('grc2','eng2'):
    t=etree.parse(f'{f}.perseus-{lang}.xml',etree.XMLParser(huge_tree=True,recover=True)); cur=['','',''];D=collections.defaultdict(str)
    def walk(e):
        if not isinstance(e.tag,str): 
            return
        g=e.tag.replace(N,'')
        if g in('teiHeader','note','bibl'): return
        st=(e.get('subtype') or e.get('unit') or '').lower(); n=e.get('n') or ''
        if g in('div','milestone','div1','div2','div3'):
            if st=='book': cur[0]=n
            elif st in('section','whiston section','niese'): cur[2]=n
        if e.text: D[(cur[0],cur[2])]+=e.text
        for c in e:
            walk(c)
            if c.tail: D[(cur[0],cur[2])]+=c.tail
    walk(t.getroot().find(N+'text'))
    out[w+'_'+lang[:3]]={f'{a}.{b}' if a else b:re.sub(r'\s+',' ',x) for (a,b),x in D.items()}
json.dump(out,open('../jos.json','w'),ensure_ascii=False)
for k,v in out.items(): print(k,len(v),list(v.items())[5:7] and str(list(v.items())[5])[:200])
