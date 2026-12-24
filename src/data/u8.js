// Berlin Life — U8: the stops from north to south and where they lie in the metro world. The U8 runs along x, through the same place as Alexanderplatz of the U2.
const NAMES = ['Wittenau', 'Rathaus Reinickendorf', 'Karl-Bonhoeffer-Nervenklinik', 'Lindauer Allee', 'Paracelsus-Bad', 'Residenzstraße', 'Franz-Neumann-Platz', 'Osloer Straße', 'Pankstraße', 'Gesundbrunnen', 'Voltastraße', 'Bernauer Straße',
  'Rosenthaler Platz', 'Weinmeisterstraße', 'Alexanderplatz', 'Jannowitzbrücke', 'Heinrich-Heine-Straße', 'Moritzplatz', 'Kottbusser Tor', 'Schönleinstraße', 'Hermannplatz', 'Boddinstraße', 'Leinestraße', 'Hermannstraße'];
export const U8_STOPS = NAMES.map((name, id) => ({ id, name }));
export const U8_ALEX_INDEX = 14;
export const U8_SPACING = 84;
/** The middle of the U8 platforms, seen from the U2 station Alexanderplatz (z), and the height of their floor. */
export const U8_Z_REL = 49, U8_Y = -4;
/** The edges of a U8 platform for your feet, seen from Alexanderplatz (z). */
export const U8_PLATFORM_MIN_Z = 42.35, U8_PLATFORM_MAX_Z = 55.65;
export const stopX = i => 61 + (i - U8_ALEX_INDEX) * U8_SPACING;
