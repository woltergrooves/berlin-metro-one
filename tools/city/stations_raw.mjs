// Berlin Life — station list of all lines for build_rails.py:  node tools/city/stations_raw.mjs <data>/st_raw.json
import fs from 'node:fs';
const R=new URL('../../src/data/',import.meta.url).pathname, out=[];
for (const f of ['u1','u3','u4','u5','u6','u7','u9','s5','s41','s2','s1']) { const m=await import(R+f+'.js'); const L=Object.values(m).find(v=>Array.isArray(v)&&v[0]?.lat&&v[0]?.name); const line=Object.values(m).find(v=>v?.color&&v?.id); if(!L){console.log('no',f,Object.keys(m));continue;} L.forEach((s,i)=>out.push({line:line.id,i:s.index??i,id:s.id,name:s.name,lat:s.lat,lon:s.lon,ex:s.exit||null,kind:s.kind,shared:!!s.shared,elev:s.elev})); console.log(line.id,L.length,line.color); }
const u2=await import(R+'u2.js'); const u8=await import(R+'u8.js');
u2.createU2Stations(180).forEach((s,i)=>out.push({line:'U2',i,id:s.id,name:s.name}));
u8.U8_STOPS.forEach((s,i)=>out.push({line:'U8',i,id:s.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:s.name}));
fs.writeFileSync(process.argv[2],JSON.stringify(out)); console.log(out.length, out[0], out.find(s=>s.line==='S41'));
