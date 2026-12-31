// Berlin Life — Palette: the colours of plaster, for the houses near you (CityWorker.js) and for the same houses far away (farMat in CityMaterials.js).
// Plaster colours per façade class (sRGB). Every house takes one by its own number.
export const PAL = [
  ['#d9c8a6', '#cdb48e', '#e3dacb', '#c9a384', '#bdb5a8', '#d6bd92', '#b0aaa0', '#d2c8b6', '#c4ae8a', '#c79f86', '#dcd3c0', '#b8a58c', '#a8b0a4', '#d8b79a', '#cfc6a8', '#e6ddc8'],
  ['#d6cbb0', '#c8b48e', '#d9d4c8', '#cda98a', '#c3bfae', '#dccba0', '#b9b7aa'], ['#d4d0c4', '#c9c3b0', '#dedbd0', '#c4c8c4', '#d6c7a4', '#cbb9a2'], ['#c6c4bc', '#d6d2c6', '#b9bbb8', '#d2c4a8', '#c8b8a8'],
  ['#eceae4', '#dcd8cc', '#c9c4ba', '#e4ddcc', '#b7b3ac', '#d8c4a4'], ['#c9cac8', '#b6bbbe', '#d8d6d0', '#a9aca8', '#c8bca8'], ['#c8b8a8', '#b8a898', '#d2c8bc', '#a89c92'], ['#e4dcc8', '#dcccaa', '#ece8dc', '#d8c0a0', '#c8ccc0', '#e0d0b0'],
  ['#e8d8cc', '#d8c8bc', '#f0e4d8'], ['#c8c4ba', '#b4b0a8', '#d4cec0', '#a8a49a'], ['#ecdcd0', '#dcccc0'], ['#e8dec8', '#dccfb4', '#d0c8b4'], [], [], [], [],
].map(l => l.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]));
/** The steep strip of tiles with dormers on old houses: red or slate, and how many of them have it. */
export const BAND = { red: [178, 70, 48], slate: [98, 100, 106], share: 0.68, redShare: 0.8 };
