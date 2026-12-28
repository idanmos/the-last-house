// Magdala (Taricheae) in 66-67 CE. magdala.txt holds the town as short records; stone-town-*.js lays it, gamla.js explains the fields of TOWN.
// state war = the wall that Josephus threw round the town on the land side.
(() => {
  const boats = (v, X0, Z0) => v.map(([e, n, turn]) => [X0 + n, Z0 + e, turn]);
  const TOWN = { id: 'magdala', data: 'magdala.txt', at: [32.8253, 35.5163], row: [32.8253, 35.5163], arrive: [-2, -10, 3.1], folk: [-60, 10, 230, 90], states: { war: 2 }, empty: 0, soil: ['0.33, 0.26, 0.19', '0.27, 0.215, 0.16'], kit: { boats } };
//@include engine/sites/stone-town-worker.js
//@include engine/sites/stone-town-page.js
})();
