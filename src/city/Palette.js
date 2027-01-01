// Berlin Life — Palette: the colours of plaster, for the houses near you (CityWorker.js) and for the same houses far away (farMat in CityMaterials.js).
// Plaster colours per façade class (sRGB). Every house takes one by its own number.
export const PAL = [
  // 0 old houses, 24: cream, ochre, grey render, salmon, sage, brick red, blue. The shader takes a good part of every colour away (wallsMat: vT and `ts`), so they are stronger here than on the wall
  ['#dccba4', '#cfaa7c', '#a39c90', '#d8a07d', '#d9b582', '#8f887c', '#e6ddc8', '#c9906d', '#9aa886', '#c7a377', '#b0a795', '#d4b383', '#b57762', '#e2c388', '#cfc4ae', '#bd9871', '#8c9eaa', '#d3b17f', '#e4d6b8', '#9b9184', '#c5b394', '#c7876b', '#b4b58e', '#ddb385'],
  // 1 rows of the twenties and thirties: render in yellow, brown, rust and grey
  ['#d8ba85', '#c4a576', '#dcd4c0', '#b97f64', '#b3ab98', '#d9bb82', '#a88e6f', '#cfc2a2', '#a2ab8c', '#c9926e', '#948c80', '#e0c892'],
  // 2 the fifties and sixties: light, some of them pastel
  ['#dcd6c6', '#dcbf84', '#b9bdb6', '#c9a480', '#a9b89a', '#d9cdb0', '#c3b9a6', '#9fb0b8', '#d6a982', '#e2dccc'],
  // 3 slabs: concrete, and the colours they got when they were insulated
  ['#bdbbb4', '#d9be82', '#d9d4c6', '#b8aa98', '#a9b8a6', '#cfc8b6', '#c99073', '#aab4bc', '#a5a39c', '#dcb786'],
  ['#eceae4', '#dcd8cc', '#c9c4ba', '#e4ddcc', '#b7b3ac', '#d8c4a4'], ['#c9cac8', '#b6bbbe', '#d8d6d0', '#a9aca8', '#c8bca8'], ['#c8b8a8', '#b8a898', '#d2c8bc', '#a89c92'],
  // 7 family houses
  ['#e4dcc8', '#dcba84', '#ece8dc', '#d09c75', '#b9c0a4', '#e0c591', '#c9bfae', '#e6d6b0', '#a9b2b4', '#c7886f', '#ded2ba', '#d9ba86'],
  ['#e8d8cc', '#d8c8bc', '#f0e4d8'], ['#c8c4ba', '#b4b0a8', '#d4cec0', '#a8a49a'], ['#ecdcd0', '#dcccc0'], ['#e8dec8', '#d8b782', '#d0c8b4', '#cb9d7d', '#b9b3a4', '#dccfb4'], [], [], [], [],
].map(l => l.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]));
/** The steep strip of tiles with dormers on old houses: red or slate, and how many of them have it. */
export const BAND = { red: [178, 70, 48], slate: [98, 100, 106], share: 0.68, redShare: 0.8 };
