// Berlin Life — CityGML LoD2 (Geoportal Berlin) → small binary records, streaming from stdin.
//   g++ -O3 -o lod2bin lod2bin.cpp ;  unzip -p LoD2_392_5817.zip | ./lod2bin > 392_5817.bin
// Record: char id[16] | u16 function | u16 roofType | u16 surfaces | per surface: u8 type (0 ground, 1 roof, 2 wall) u8 rings, per ring: u16 n, f64 e,n,h × n
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
using namespace std;
struct Surf { unsigned char type; vector<vector<double>> rings; };
struct Obj { string id; int fn = 0, roof = 0; vector<Surf> s; };
static void put(const void* p, size_t n) { fwrite(p, 1, n, stdout); }
static void flush(Obj& o) {
  if (o.s.empty()) return; char id[16] = {0}; memcpy(id, o.id.data(), min<size_t>(16, o.id.size())); put(id, 16);
  unsigned short a = o.fn, b = o.roof, c = o.s.size(); put(&a, 2); put(&b, 2); put(&c, 2);
  for (auto& s : o.s) { unsigned char r = s.rings.size(); put(&s.type, 1); put(&r, 1); for (auto& v : s.rings) { unsigned short n = v.size() / 3; put(&n, 2); put(v.data(), n * 24); } }
  o.s.clear();
}
int main() {
  string d; { static char buf[1 << 20]; size_t n; while ((n = fread(buf, 1, sizeof buf, stdin)) > 0) d.append(buf, n); }
  vector<Obj> st; int cur = -1; const char *p = d.data(), *e = p + d.size(); bool interior = false;
  auto starts = [&](const char* q, const char* w) { size_t n = strlen(w); return size_t(e - q) >= n && !memcmp(q, w, n); };
  while (p < e) {
    const char* q = (const char*)memchr(p, '<', e - p); if (!q) break; ++q;
    const char* g = (const char*)memchr(q, '>', e - q); if (!g) break; p = g + 1;
    if (starts(q, "bldg:Building ") || starts(q, "bldg:BuildingPart ")) {
      Obj o; const char* i = (const char*)memmem(q, g - q, "gml:id=\"", 8); if (i) { i += 8; o.id.assign(i, (const char*)memchr(i, '"', g - i) - i); }
      if (!st.empty()) { o.fn = st.back().fn; if (o.id.size() < 16 || o.id.compare(0, 4, "DEBE")) o.id = st.back().id; } st.push_back(o);
    } else if (starts(q, "/bldg:Building>") || starts(q, "/bldg:BuildingPart>")) { if (!st.empty()) { flush(st.back()); st.pop_back(); } }
    else if (starts(q, "bldg:function>")) { const char* u = (const char*)memchr(p, '_', 12); if (u && !st.empty()) st.back().fn = atoi(u + 1); }
    else if (starts(q, "bldg:roofType>")) { if (!st.empty()) st.back().roof = atoi(p); }
    else if (starts(q, "bldg:RoofSurface")) cur = 1; else if (starts(q, "bldg:WallSurface")) cur = 2; else if (starts(q, "bldg:GroundSurface")) cur = 0;
    else if (starts(q, "/bldg:boundedBy")) cur = -1;
    else if (starts(q, "gml:Polygon") && cur >= 0 && !st.empty()) { st.back().s.push_back({(unsigned char)cur, {}}); }
    else if (starts(q, "gml:posList") && cur >= 0 && !st.empty() && !st.back().s.empty()) {
      vector<double> v; char* c = (char*)p; while (*c != '<') { char* n; double x = strtod(c, &n); if (n == c) break; v.push_back(x); c = n; while (*c == ' ' || *c == '\n') ++c; }
      if (v.size() >= 12) { v.resize(v.size() - 3); st.back().s.back().rings.push_back(v); } p = c;
    }
  }
}
