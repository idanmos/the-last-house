//@include shared/ship.js
//@include shared/sail.js
// Where a boat waits for the player: [name, x, z, heading, 1 = its men are Jews and do not sail on the Sabbath]. Found on the built game: water deep enough under the whole hull,
// no other boat in the way, and a place to stand beside it. Quays and moles where the game has them, otherwise the beach, where one wades to the boat.
// Harbours are known at Caesarea, Dora, Ptolemais, Magdala, Capernaum, Tiberias, Gergesa and below Hippos, and Josephus speaks of boats on the Dead Sea (War 4.439, 4.481).
// The exact spots, and boats at Sycaminum, En Gedi, Ein Feshkha and the shore below Bethsaida, are guesses.
__sail.berths = [
  ['caesarea', 80350.6, -32455.6, 2.112, 0],
  ['ptolemais', 126664.5, -14782.5, 1.823, 0],
  ['dora', 92951.1, -30084.8, 1.9, 0],
  ['sycaminum', 116084.5, -26513.5, 1.309, 1],
  ['magdala', 116236.2, 26550.4, 1.571, 1],
  ['tiberias', 111900.5, 29118, 1.309, 1],
  ['capernaum', 122372.5, 32198, 2.356, 1],
  ['bethsaida', 124000, 37033.5, 0, 1],
  ['gergesa', 116034.4, 38706.3, 1.309, 0],
  ['hippos', 110544.6, 38172.1, 1.047, 0],
  ['feshkha', -7045.2, 20705.5, 1.309, 1],
  ['engedi', -35259.9, 15180.5, 2.356, 1]
];
// What stands in the water and is only drawn, so that nothing else knows of it: [x, z, heading, length, width]
__sail.ships = [
  ...[[80784.0,-32809.0,0,6.4,6.4],[80797.0,-32819.0,0,6.4,6.4],[80808.0,-32831.0,0,6.4,6.4],[80757.0,-32758.0,0,6.4,6.4],[80769.0,-32747.0,0,6.4,6.4],[80778.0,-32734.0,0,6.4,6.4]], // the six pillars with statues in the harbour of Caesarea (caesarea/build/gen.py)
  ...[[116309.7,26554.4,-2.479,10.8,3.4],[116303.4,26562.3,-2.459,10.6,3.4],[116297.2,26569.8,-2.446,10.1,3.4],[116291.4,26576.8,-2.438,9.2,3.4],[116286.2,26582.9,-2.432,8.1,3.4],[116281.7,26588.0,-2.422,6.7,3.4],[116278.1,26592.0,-2.391,5.2,3.4],[116275.4,26594.7,-2.294,3.7,3.4],[116273.4,26596.1,-1.956,2.4,3.4],[116272.0,26596.4,-1.571,1.8,3.4],[116270.9,26596.4,-1.571,1.6,3.4],[116269.8,26596.4,-1.571,1.7,3.4]], // the breakwater of Magdala (north/towns/magdala.py)
];
// The ships in the harbour of Caesarea, where caesarea/build/gen.py put them: [x, z, heading, length], ships from 19 m, open cargo boats below. The town's own stones leave them out (cut in baked/caesarea.js).
__sail.fleet = [[80333.4,-32469.5,2.112,24],[80370.9,-32446.5,5.254,21],[80395.8,-32429.6,2.112,11],[80407.8,-32422.4,2.112,10],[80422.4,-32415.7,2.112,19],[80365.8,-32546.6,5.254,22],[80392.5,-32532.9,2.112,10],[80320.1,-32539.8,3.683,20],[80404.7,-32699.2,0.14,26],[80413.6,-32746.2,3.466,22],[80434.7,-32785.4,0.601,30],[80457.4,-32818.2,0.73,12],[80498.3,-32857.7,0.828,25],[80544.6,-32888.6,1.192,20],[80569.7,-32897.8,1.354,11],[80633.0,-32897.8,1.737,24],[80676.4,-32881.7,2.134,28],[80522.0,-32665.0,2.771,12],[80612.0,-32615.0,3.971,11],[80647.0,-32730.0,0.571,13],[80552.0,-32755.0,2.071,27],[80832.0,-32787.0,4.271,24]];
__sail.fleet.forEach(([x, z, h, len], i) => __sail.moor(i ? 'caesarea-' + i : 'caesarea-ship', x, z, h, len < 16 ? 'coaster' : 'ship', len, 0, 0, true));
