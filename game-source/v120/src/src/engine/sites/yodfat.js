// Yodfat in 66-67 CE. yodfat.txt holds the town as short records; stone-town-*.js lays it, gamla.js explains the fields of TOWN.
// states: siege = the wall raised behind raw hides and the Roman bank before it; breach = the ram has opened the wall.
(() => {
  const TOWN = { id: 'yodfat', data: 'yodfat.txt', at: [32.83227, 35.27762], row: [32.83227, 35.27762], arrive: [-20.5, -92, 3.1], folk: [-22, -80, 230, 90], states: { siege: 2, breach: 4 }, empty: 4, soil: ['0.40, 0.315, 0.225', '0.33, 0.26, 0.185'] };
//@include engine/sites/stone-town-worker.js
//@include engine/sites/stone-town-page.js
})();
