import json,urllib.request,urllib.parse,concurrent.futures as cf
B='https://storage.googleapis.com/'
names=[];tok=''
while 1:
    u=B+'storage/v1/b/sefaria-export/o?prefix=json/Mishnah/Seder&maxResults=1000&fields=items/name,nextPageToken'+('&pageToken='+tok if tok else '')
    d=json.load(urllib.request.urlopen(u));names+=[i['name'] for i in d.get('items',[])];tok=d.get('nextPageToken')
    if not tok: break
L=[n for n in names if n.endswith('Hebrew/merged.json') and '/Mishnah ' in n or n.endswith('Avot/Hebrew/merged.json')]
print(len(L))
def g(n): 
    d=json.load(urllib.request.urlopen(B+'sefaria-export/'+urllib.parse.quote(n)));return n.split('/')[-3],d['text']
M={}
with cf.ThreadPoolExecutor(12) as ex:
    for t,x in ex.map(g,L):
        if not isinstance(x,list):continue
        for i,c in enumerate(x,1):
            if not isinstance(c,list):continue
            for j,m in enumerate(c,1):
                if isinstance(m,str): M[f'{t} {i}:{j}']=m
json.dump(M,open('mishnah.json','w'),ensure_ascii=False);print(len(M))
