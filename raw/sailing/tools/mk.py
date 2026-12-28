import json,math,re
ships=json.load(open('/root/w/ships_g.json'))
import subprocess
stat=json.loads([l for l in subprocess.run(['python3','ships.py'],cwd='/root/w/cae',capture_output=True,text=True).stdout.splitlines() if l.startswith('STAT')][0][5:])
ships+=[[x,z,0,6.4,6.4] for x,z in stat]
X0,Z0=116245.2,26533.533
def P(t): a=-.2+t*2; return X0+64-44*t-8*math.sin(a*2)+.5, Z0+16+46*math.sin(min(1.57,t*2.1))+.9
br=[]
for i in range(12):
    a,b=P(i/12),P((i+1)/12); br.append([round((a[0]+b[0])/2,1),round((a[1]+b[1])/2,1),round(math.atan2(b[0]-a[0],-(b[1]-a[1])),3),round(math.hypot(b[0]-a[0],b[1]-a[1])+.6,1),3.4])
beach=[[X0+n,Z0+e,round(math.pi/2-r,3),8.4,2.3] for n,e,r in((100,7,1.2),(112,4,.9),(-128,5,1.5))]
B=json.load(open('/root/w/berths.json'))
row=lambda b:"  ['%s', %s, %s, %s, %d]"%tuple(b)
j=lambda L:json.dumps(L,separators=(',',':'))
open('/root/g/src/content/berths.js','w').write('''//@include shared/sail.js
// Where a boat waits for the player: [name, x, z, heading, 1 = its men are Jews and do not sail on the Sabbath]. Found on the built game: water deep enough under the whole hull,
// no other boat in the way, and a place to stand beside it. Quays and moles where the game has them, otherwise the beach, where one wades to the boat.
// Harbours are known at Caesarea, Dora, Ptolemais, Magdala, Capernaum, Tiberias, Gergesa and below Hippos, and Josephus speaks of boats on the Dead Sea (War 4.439, 4.481).
// The exact spots, and boats at Sycaminum, En Gedi, Ein Feshkha and the shore below Bethsaida, are guesses.
__sail.berths = [
%s
];
// What stands in the water and is only drawn, so that nothing else knows of it: [x, z, heading, length, width]
__sail.ships = [
  ...%s, // the ships and the six pillars with statues at Caesarea (caesarea/build/gen.py)
  ...%s, // the breakwater of Magdala (north/towns/magdala.py)
];
'''%(',\n'.join(row(b) for b in B),j(ships),j(br)))
