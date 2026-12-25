# Berlin Life — adds the S1 branch (roadmap 29) to public/assets/city/stations.json. Coordinates from OpenStreetMap in city metres; running it twice changes nothing.
import json, math
F = 'public/assets/city/stations.json'; P = json.load(open(F)); by = {p['n']: p for p in P}
def line(n, i, x, z):
    if not any(l[0] == 'S1' for l in by[n]['l']): by[n]['l'].append(['S1', i, x, z])
def place(n, i, x, z, E):
    if n in by: return
    by[n] = {'n': n, 'x': x, 'z': z, 'l': [['S1', i, x, z]], 'e': [[a, b, round(math.atan2(a - x, b - z), 2), 1, '', 2.6] for a, b in E]}; P.append(by[n])
line('Anhalter Bahnhof', 0, -1866.5, 1735.0); place('Yorckstraße (Großgörschenstraße)', 1, -2851.9, 3016.5, [(-2771.0, 2870.0), (-2864.5, 3045.7)]); place('Julius-Leber-Brücke', 2, -3286.7, 3592.0, [(-3313.0, 3583.0)]); line('Schöneberg', 3, -3970.1, 4410.1)
json.dump(P, open(F, 'w'), ensure_ascii=False, separators=(',', ':'))
