import json,base64
h={};b=b''
for n in['rocks.bin','kit.bin','nplants.bin','rock_d.webp','rock_n.webp','ground_d.webp','ground_n.webp','plant_d.webp','plant_ds.webp','plant_n.webp','nplant.webp','hor0.webp','hor1.webp','hor2.webp']:
  d=open(n,'rb').read();h[n.split('.')[0]]=[len(b),len(d)];b+=d+b'\0'*(-len(d)%4)
h['meta']=json.load(open('rocks.json'));h['kitm']=json.load(open('kit.json'));h['np']=json.load(open('nplants.json'));h['hor']=json.load(open('hor.json'))
s=json.dumps(h,separators=(',',':'))+'\n'+base64.b64encode(b).decode();open('../game/wild.pack.txt','w').write(s);print({k:v[1]//1000 for k,v in h.items() if isinstance(v,list) and len(v)==2 and isinstance(v[1],int)},len(s)/1e6)
