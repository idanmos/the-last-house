s=open('yodfat.src.js').read(); open('yodfat.js','w').write(s.replace('/*PLAN*/0',open('plan.json').read()))
