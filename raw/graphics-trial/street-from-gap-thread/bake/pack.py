import json,base64
h={};b=b''
for n in['rocks.bin','rock_d.webp','rock_n.webp','ground_d.webp','ground_n.webp','plant_d.webp','plant_n.webp','gi.bin','height.webp']:
  d=open(n,'rb').read();h[n.split('.')[0]]=[len(b),len(d)];b+=d+b'\0'*(-len(d)%4)
h['meta']=json.load(open('rocks.json'))
s=json.dumps(h,separators=(',',':'))+'\n'+base64.b64encode(b).decode();open('../game/wild.pack.txt','w').write(s);print({k:v[1]//1000 for k,v in h.items() if k!='meta'},len(s)/1e6)
