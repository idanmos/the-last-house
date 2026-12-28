// Gamla in 66-67 CE. gamla.txt holds the town as short records: rectangles of masonry with openings, sheets, placed models and a small
// grid of traced light on each. The town itself is laid by stone-town-*.js; here is only what is Gamla's own.
// This file is also its own worker: outside a page it only unpacks and lays stones.
(() => {
  // data: file; at: latitude, longitude of the town's zero; row: the place in sites.json; arrive: metres east, north, and the turn of the view;
  // folk: middle (east, north), radius and number of the distant crowd; states: words of window.__siteState[id] and the bit each one shows
  // (1 is the town in peace; a record with state 0 is always there, any other shows when one of its bits is on); empty: bits without townspeople;
  // soil: two colours of the trodden earth; kit: { name: (value, X0, Z0, yOff) => ... } for places that are not plain points
  const TOWN = { id: 'gamla', data: 'gamla.txt?v=2', at: [32.9019, 35.7406], row: [32.9014, 35.73789], arrive: [190, 50, 5.85], folk: [-120, -20, 330, 90], states: { breached: 2 }, empty: 2, soil: ['0.27, 0.20, 0.135', '0.21, 0.16, 0.115'] };
//@include engine/sites/stone-town-worker.js
//@include engine/sites/stone-town-page.js
})();
