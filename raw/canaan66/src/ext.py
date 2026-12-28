import csv,json,re,collections
csv.field_size_limit(10**9)
G='pl/data/gis/'
B=(33.9,29.4,36.95,33.95)
P={}
for r in csv.DictReader(open(G+'places.csv',encoding='utf-8-sig')):
    try: la,lo=float(r['representative_latitude']),float(r['representative_longitude'])
    except: continue
    if B[0]<=lo<=B[2] and B[1]<=la<=B[3]: P[r['id']]=dict(id=r['id'],t=r['title'],la=la,lo=lo,d=r['description'],prec=r['location_precision'],names=[],types=[],per=[],lp=[])
for r in csv.DictReader(open(G+'places_place_types.csv',encoding='utf-8-sig')):
    if r['place_id'] in P: P[r['place_id']]['types'].append(r['place_type'])
for r in csv.DictReader(open(G+'names.csv',encoding='utf-8-sig')):
    if r['place_id'] in P: P[r['place_id']]['names'].append((r['attested_form'],r['romanized_form_1'],r['language_tag'],r['year_after_which'],r['year_before_which']));P[r['place_id']]['per'].append((r['year_after_which'],r['year_before_which']))
for r in csv.DictReader(open(G+'location_points.csv',encoding='utf-8-sig')):
    if r['place_id'] in P:
        P[r['place_id']]['per'].append((r['year_after_which'],r['year_before_which']));P[r['place_id']]['lp'].append((r['title'],r['accuracy_radius'],r['association_certainty'],r['geometry_wkt'],r['location_precision']))
json.dump(P,open('pl.json','w'),ensure_ascii=False)
def act(p):
    for a,b in p['per']:
        try:
            if float(a or -9999)<=66<=float(b or 9999): return True
        except: pass
    return not p['per']
A=[p for p in P.values() if act(p)]
print(len(P),len(A)); print(collections.Counter(t for p in A for t in p['types']).most_common(60))
print(collections.Counter(p['prec'] for p in A))
