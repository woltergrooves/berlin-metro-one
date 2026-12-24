// Berlin Life — walk/LatLon: latitude and longitude ⇄ metres in the city (UTM 33N, GRS80).


export function cityOf(lat, lon) {
  const r = Math.PI / 180, a = 6378137, f = 1 / 298.257222101, k0 = 0.9996, n = f / (2 - f), A = a / (1 + n) * (1 + n * n / 4 + n ** 4 / 64), al = [n / 2 - 2 * n * n / 3 + 5 * n ** 3 / 16, 13 * n * n / 48 - 3 * n ** 3 / 5, 61 * n ** 3 / 240], ph = lat * r, dl = (lon - 15) * r, s = Math.sin(ph), q = 2 * Math.sqrt(n) / (1 + n), t = Math.sinh(Math.atanh(s) - q * Math.atanh(q * s)), xi = Math.atan2(t, Math.cos(dl)), et = Math.atanh(Math.sin(dl) / Math.sqrt(1 + t * t)); let N = xi, E = et;
  for (let j = 1; j <= 3; j++) { N += al[j - 1] * Math.sin(2 * j * xi) * Math.cosh(2 * j * et); E += al[j - 1] * Math.cos(2 * j * xi) * Math.sinh(2 * j * et); } return [500000 + k0 * A * E - 392000, 5820000 - k0 * A * N];
}
export function latLonOf(x, z) { const lat0 = 52.5200066 - (z + 0) / 111250, c = cityOf(lat0, 13.4), lon0 = 13.4 + (x - c[0]) / 67770; let la = lat0, lo = lon0; for (let i = 0; i < 4; i++) { const q = cityOf(la, lo); la += (q[1] - z) / 111250; lo += (x - q[0]) / 67770; } return [la, lo]; }
