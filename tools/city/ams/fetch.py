import sys, os, json, time, requests, pyogrio
from concurrent.futures import ThreadPoolExecutor
from squares import SQ
S = requests.Session()
def get(url, f, **k):
    if os.path.exists(f): return 0
    for a in range(5):
        try:
            r = S.get(url, timeout=180, **k)
            if r.status_code == 200 and len(r.content) > 500: open(f + '.part', 'wb').write(r.content); os.rename(f + '.part', f); return len(r.content)
            e = r.status_code
        except Exception as x: e = repr(x)[:100]
        time.sleep(3 * (a + 1))
    print('FAIL', url, e, flush=True); return -1
what = sys.argv[1]
if what == 'bag':
    m, _, g, f = pyogrio.raw.read('tile_index.fgb', bbox=(109900, 478900, 127100, 491100)); L = [(u, 'bag/' + t.replace('/', '-') + '.json.gz') for t, u in zip(f[0], f[4])]
    with ThreadPoolExecutor(4) as p: r = list(p.map(lambda q: get(*q), L)); print('bag', len(L), sum(max(0, x) for x in r) / 1e6, sum(x < 0 for x in r))
if what == 'dop':
    U = 'https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0?service=WMS&version=1.3.0&request=GetMap&layers=Actueel_orthoHR&styles=&crs=EPSG:28992&bbox={},{},{},{}&width=1000&height=1000&format=image/jpeg'
    with ThreadPoolExecutor(4) as p: r = list(p.map(lambda q: get(U.format(q[0] * 1000, q[1] * 1000, q[0] * 1000 + 1000, q[1] * 1000 + 1000), f'dop/{q[0]}_{q[1]}.jpg'), SQ)); print('dop', len(r), sum(max(0, x) for x in r) / 1e6, sum(x < 0 for x in r))
if what == 'bgt':
    B = 'https://api.pdok.nl'; ft = 'wegdeel ondersteunendwegdeel begroeidterreindeel onbegroeidterreindeel waterdeel ondersteunendwaterdeel overbruggingsdeel spoor paal straatmeubilair bak bord kast mast scheiding overigbouwwerk openbareruimtelabel tunneldeel'.split()
    r = S.post(B + '/lv/bgt/download/v1_0/full/custom', json=dict(featuretypes=ft, format='gmllight', geofilter='POLYGON((109800 478800,117000 478800,117000 481800,127200 481800,127200 491200,116800 491200,116800 486200,109800 486200,109800 478800))'), timeout=60); print(r.status_code, r.text[:300], flush=True); u = r.json()['_links']['status']['href']
    while True:
        q = S.get(B + u, timeout=60); j = q.json(); print(q.status_code, j.get('status'), j.get('progress'), flush=True)
        if j.get('status') == 'COMPLETED' or q.status_code == 201: break
        time.sleep(15)
    with S.get(B + j['_links']['download']['href'], stream=True, timeout=900) as r, open('bgt.zip', 'wb') as f:
        for c in r.iter_content(1 << 20): f.write(c)
    print('bgt', os.path.getsize('bgt.zip') / 1e6)
if what == 'trees':
    p = 1; n = 0
    def page(p): f = f'trees/{p}.json'; get(f'https://api.data.amsterdam.nl/v1/bomen/stamgegevens/?_format=json&_pageSize=5000&page={p}&_fields=geometrie,boomhoogteklasseActueel,soortnaamKort,stamdiameterklasse', f); return len(json.load(open(f))['_embedded']['stamgegevens']) if os.path.exists(f) else 0
    with ThreadPoolExecutor(3) as P:
        while True:
            r = list(P.map(page, range(p, p + 6))); n += sum(r); p += 6
            if min(r) < 5000: break
    print('trees', n)
