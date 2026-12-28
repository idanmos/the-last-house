import zlib,base64
z=zlib.compressobj(9,8,-15);d=open('camel.json','rb').read();b=base64.b64encode(z.compress(d)+z.flush()).decode()
s=open('core.js').read().replace('//WORLD',open('world.js').read())
open('../g/caravan.js','w').write("window.__CARAVAN_DATA='"+b+"';\n"+s);print(len(d),len(b))
