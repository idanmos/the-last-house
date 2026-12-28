s=open('yodfat.src.js').read(); open('/home/user/w/yod/yodfat.js','w').write(s.replace('/*PLAN*/0',open('plan.json').read()))
