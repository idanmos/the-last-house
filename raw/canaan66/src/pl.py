import re,json
from lxml import etree
N='{http://www.tei-c.org/ns/1.0}'
def parse(f,skip=('note','bibl','teiHeader')):
    t=etree.parse(f,etree.XMLParser(huge_tree=True,recover=True));cur={};D={}
    def add(x):
        k='.'.join(cur.get(u,'') for u in('book','chapter','section'));D[k]=D.get(k,'')+x
    def w(e):
        if not isinstance(e.tag,str):return
        if e.tag.replace(N,'') in skip:return
        s=(e.get('subtype') or e.get('unit') or '').lower()
        if s in('book','chapter','section'):
            cur[s]=e.get('n') or ''
            if s=='book':cur['chapter']=cur['section']=''
            if s=='chapter' and 'pliny' not in f:cur['section']=''
        if e.text:add(e.text)
        for c in e:
            w(c)
            if c.tail:add(c.tail)
    w(t.getroot().find(N+'text'));return {k:re.sub(r'\s+',' ',v) for k,v in D.items()}
json.dump({'pliny':parse('txt/pliny.perseus-lat2.xml'),'strabo':parse('txt/strabo.perseus-grc2.xml'),'strabo_en':parse('txt/strabo.perseus-eng3.xml')},open('geo.json','w'),ensure_ascii=False)
