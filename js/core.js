// Zaqatala — xəritə məlumatı, relyef, yol şəbəkəsi, naviqasiya
// Coordinates: metres from 46.642°E 41.632°N. x = east, z = south, y = up.
const Z = {
  X0: -2400, X1: 2400, Z0: -2700, Z1: 3300, CH: 240,
  ORG: [46.642, 41.632], MX: 111320 * Math.cos(41.632 * Math.PI / 180), MY: 111070,
  geo(lon, lat) { return [(lon - Z.ORG[0]) * Z.MX, -(lat - Z.ORG[1]) * Z.MY]; },
};
// ---------- sahələr: 0 = Zaqatala, 1–3 = Əliabad yolu, 4 = Əliabad (hamısı 240 m-lik hissə şəbəkəsinə oturur)
Z.G = { X0: -4800, X1: 2640, Z0: -2700, Z1: 19380 };
Z.AR = [[-2400, -2700, 2400, 3300], [0, 3300, 2640, 7620], [240, 7620, 2640, 11220], [-2160, 11220, 2160, 14820], [-4080, 14820, 480, 19380]].map(([X0, Z0, X1, Z1], i) => ({ i, X0, Z0, X1, Z1, W: X1 - X0, H: Z1 - Z0, a0: (X0 + 2400) / 240, b0: (Z0 + 2700) / 240, nc: (X1 - X0) / 240, nr: (Z1 - Z0) / 240, c0: 0, lg: null, sat: i ? 'sat_s' + i : 'sat', aer: i ? 'aer_s' + i : 'aer', ready: !i }));
{ let c = 0; for (const A of Z.AR) { A.c0 = c; c += A.nc * A.nr; } Z.NC = c; }
Z.area = (x, z) => { for (const A of Z.AR) if (x >= A.X0 && x < A.X1 && z >= A.Z0 && z < A.Z1) return A; return null; };
Z.areaC = (a, b) => { for (const A of Z.AR) if (a >= A.a0 && a < A.a0 + A.nc && b >= A.b0 && b < A.b0 + A.nr) return A; return null; };
Z.inside = (x, z, m) => { for (let k = 0; k < 4; k++) { const A = Z.area(x + (k & 1 ? m : -m), z + (k & 2 ? m : -m)); if (!A || !A.ready) return false; } return true; };
Z.dArea = (A, x, z) => Math.hypot(Math.max(A.X0 - x, 0, x - A.X1), Math.max(A.Z0 - z, 0, z - A.Z1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (a, b = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const rng = seed => { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const wrapPi = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

// ---------- yükləmə
Z.fetchAll = async function (onProg) {
  const list = [['height', 103], ['far', 354], ['trees', 1383], ['roads', 309], ['buildings', 867], ['land', 63], ['misc', 9], ['signs', 6], ['s_map', 573], ['s_bld', 658], ['t_yard', 985]];
  const total = list.reduce((a, b) => a + b[1], 0) * 1024; let got = 0; const out = {};
  await Promise.all(list.map(([n]) => Res.again(async () => {
    const r = await fetch('data/' + n + '.json');
    if (!r.ok) throw new Error(n + ' ' + r.status);
    if (r.body && r.body.getReader) {
      const rd = r.body.getReader(), parts = [];
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProg(Math.min(1, got / total)); }
      out[n] = JSON.parse(await new Blob(parts).text());
    } else out[n] = await r.json();
  })));
  return out;
};

Z.bytes = b => { const s = atob(b), n = s.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = s.charCodeAt(i); return a; };
// ---------- ağaclar: hər birinin yeri, hündürlüyü və çətir eni (Meta/WRI 1 m ağac hündürlüyü xəritəsi); 4 bayt/ağac
Z.initTrees = function (d) { Z.tr = { s: new Uint32Array(Z.NC + 1), x: new Float32Array(0), z: new Float32Array(0), h: new Float32Array(0), w: new Float32Array(0), f: new Uint8Array(0) }; Z.addTrees(d, Z.AR[0]); };
Z.addTrees = function (d, A) { const g = Z.treesG(d, A); while (!g.next().done); };
Z.treesG = function* (d, A) { // yeni ağaclar ayrıca massivdə açılır, sonda bir anda köhnələrə qoşulur
  const N = d.n.reduce((a, b) => a + b, 0), a = Z.bytes(d.b), t = Z.tr, M = t.x.length, o = {}, S = []; for (const k of 'xzhwf') { o[k] = new t[k].constructor(M + N); o[k].set(t[k]); } let i = 0; yield;
  for (let c = 0; c < d.n.length; c++) { const n = d.n[c], x0 = A.X0 + c % A.nc * Z.CH, z0 = A.Z0 + (c / A.nc | 0) * Z.CH; let q = 0; for (let k = 0; k < n; k++, i++) { const e = M + i; q += a[i]; const m = a[2 * N + i], h = a[3 * N + i]; o.x[e] = x0 + ((a[N + i] << 2 | m >> 6) + .5) * Z.CH / 1024; o.z[e] = z0 + ((q << 2 | m >> 4 & 3) + .5) * Z.CH / 1024; o.w[e] = 1.5 + (m & 15) * .9; o.h[e] = 2 + (h >> 2) * .5; o.f[e] = h & 3; } S.push(M + i); yield; }
  for (const k of 'xzhwf') t[k] = o[k]; S.forEach((v, c) => { t.s[A.c0 + c + 1] = v; }); for (let c = A.c0 + d.n.length + 1; c <= Z.NC; c++) t.s[c] = M + N;
};
// ağacın növü və ölçüsü: hündürlük, çətir və işarələrdən (2 = qışda yaşıl, 1 = nazik uca)
Z.TH = [11.9, 7.3, 15.9, 12.5, 2.4, 18, 18, 4.9, 6.0]; Z.TW = [11.7, 5.2, 4.1, 8.8, 3.5, 14, 14, 5.6, 6.2];
// şəhər həyətləri (data/t_yard.json): eyvanın tərəfi, hasarlar, darvazalar, real sahələr
Z.grad = (x, z) => { Z.base(x, z); return [G.dx, G.dz]; };
Z.initYard = Y => { Z.yt = Y; for (const s of Y.i) s.T = 1; Z.yard = { c: Y.c, i: Y.i }; };
Z.isT = b => b.i < Z.nB || b.i >= Z.nE; // şəhər binası (nE-dən sonrakılar: sonradan tapılmış izlər)
Z.yf = b => !Z.isT(b) ? Z.yv ? Z.yv(b.i - Z.nB) : 0 : (Z.yt.v.charCodeAt(b.i < Z.nB ? b.i : b.i - Z.nE + Z.nB) - 48 || 0) + 2 * (hash(b.i, 41) * 4 | 0);
Z.inVil = (x, z) => z < 3300 && x > -2400 && x < 2400 && z > -2700 || Z.inAli(x, z);
Z.rural = (x, z) => Z.inAli(x, z) || z < 3300 && Math.hypot(x - 350, (z + 150) * 1.1) > 1500; // toyuq, inək: şəhər mərkəzindən kənarda
Z.inAli = (x, z) => { const A = Z.AR[4]; return x >= A.X0 && z >= A.Z0 && x < A.X0 + A.W && z < A.Z0 + A.H; };
// Əliabad: həyət və bağlarda fındıq, xurma, qoz; bir bağda eyni növ üstün olur
Z.aliTree = (x, z, h, w, k) => { const g = hash(Math.floor(x / 44), Math.floor(z / 44)); return h < 2.7 ? (k < .55 ? 4 : 7) : h < 5.8 ? (k < (g < .62 ? .82 : .30) ? 7 : k < (g < .62 ? .90 : .80) ? 8 : k < .92 ? 1 : 4) : h < 8.2 ? (k < (g > .62 ? .60 : .30) ? 8 : k < .78 ? 1 : 0) : h < 11 ? (k < .30 ? 1 : k < .62 ? 0 : 5 + (k * 50 & 1)) : k < .52 ? 0 : k < .62 ? 1 : 5 + (k * 50 & 1); };
Z.treeAt = function (i, wide) {
  const t = Z.tr, h = t.h[i], w = t.w[i] * wide, f = t.f[i], k = hash(i, 21), sp = f & 2 ? 3 : f & 1 ? 2 : Z.inAli(t.x[i], t.z[i]) ? Z.aliTree(t.x[i], t.z[i], h, w, k) : h < 3.3 ? 4 : h < 5.6 ? (w > h * .95 || k < .4 ? 4 : 1) : h < 10 ? (k < .62 ? 1 : 0) : h < 13 ? (k < .3 ? 1 : 0) : 0, sy = h / Z.TH[sp];
  return [sp, clamp(w / Z.TW[sp], sy * .5, sy * 1.5), sy];
};

// ---------- relyef: kubik B-spline (yolların altı hamar olsun)
Z.initHeight = function (rows) {
  const [x0, z0, s, nx, nz] = rows[0]; const h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = rows[j + 1][i] / 10;
  Z.hg = { x0, z0, s, nx, nz, h };
};
Z.initHeightS = function ([x0, z0, s, nx, nz, ne, b]) { // cənub: sətirdən-sətrə fərq
  const D = Z.bytes(b), dv = new DataView(D.buffer), h = new Float32Array(nx * nz), up = new Int32Array(nx); let e = nz * 2, k = e + ne * 2;
  for (let j = 0; j < nz; j++) { let v = dv.getInt16(j * 2, true); h[j * nx] = v / 10; for (let i = 1; i < nx; i++) { let d = D[k++]; if (d === 128) { d = dv.getInt16(e, true); e += 2; } else if (d > 127) d -= 256; up[i] += d; v += up[i]; h[j * nx + i] = v / 10; } }
  Z.hs = { x0, z0, s, nx, nz, h };
};
const G = { h: 0, dx: 0, dz: 0 };
Z.base = function (x, z) { // sets G
  const g = z > 3300 ? Z.hs : Z.hg; let u = (x - g.x0) / g.s, v = (z - g.z0) / g.s;
  u = clamp(u, 1, g.nx - 2.001); v = clamp(v, 1, g.nz - 2.001);
  const i = u | 0, j = v | 0; u -= i; v -= j;
  const u2 = u * u, u3 = u2 * u, v2 = v * v, v3 = v2 * v;
  const a0 = (1 - 3 * u + 3 * u2 - u3) / 6, a1 = (4 - 6 * u2 + 3 * u3) / 6, a2 = (1 + 3 * u + 3 * u2 - 3 * u3) / 6, a3 = u3 / 6;
  const b0 = (1 - 3 * v + 3 * v2 - v3) / 6, b1 = (4 - 6 * v2 + 3 * v3) / 6, b2 = (1 + 3 * v + 3 * v2 - 3 * v3) / 6, b3 = v3 / 6;
  const c0 = (-1 + 2 * u - u2) / 2, c1 = (-4 * u + 3 * u2) / 2, c2 = (1 + 2 * u - 3 * u2) / 2, c3 = u2 / 2;
  const e0 = (-1 + 2 * v - v2) / 2, e1 = (-4 * v + 3 * v2) / 2, e2 = (1 + 2 * v - 3 * v2) / 2, e3 = v2 / 2;
  const H = g.h, n = g.nx; let k = (j - 1) * n + i - 1;
  const r0 = H[k] * a0 + H[k + 1] * a1 + H[k + 2] * a2 + H[k + 3] * a3, q0 = H[k] * c0 + H[k + 1] * c1 + H[k + 2] * c2 + H[k + 3] * c3; k += n;
  const r1 = H[k] * a0 + H[k + 1] * a1 + H[k + 2] * a2 + H[k + 3] * a3, q1 = H[k] * c0 + H[k + 1] * c1 + H[k + 2] * c2 + H[k + 3] * c3; k += n;
  const r2 = H[k] * a0 + H[k + 1] * a1 + H[k + 2] * a2 + H[k + 3] * a3, q2 = H[k] * c0 + H[k + 1] * c1 + H[k + 2] * c2 + H[k + 3] * c3; k += n;
  const r3 = H[k] * a0 + H[k + 1] * a1 + H[k + 2] * a2 + H[k + 3] * a3, q3 = H[k] * c0 + H[k + 1] * c1 + H[k + 2] * c2 + H[k + 3] * c3;
  G.h = r0 * b0 + r1 * b1 + r2 * b2 + r3 * b3;
  G.dx = (q0 * b0 + q1 * b1 + q2 * b2 + q3 * b3) / g.s;
  G.dz = (r0 * e0 + r1 * e1 + r2 * e2 + r3 * e3) / g.s;
  return G.h;
};

// ---------- seqment indeksi (CSR hash)
class SegGrid {
  constructor(segs, stride, cell, pad) { // segs: flat [x0,z0,x1,z1,...stride]; pad: number | fn(i)
    this.s = segs; this.st = stride; this.c = cell; this.x0 = Z.G.X0 - 300; this.z0 = Z.G.Z0 - 300;
    this.nx = Math.ceil((Z.G.X1 - Z.G.X0 + 600) / cell); this.nz = Math.ceil((Z.G.Z1 - Z.G.Z0 + 600) / cell);
    const n = segs.length / stride, cnt = new Uint32Array(this.nx * this.nz + 1);
    const each = f => { for (let i = 0; i < n; i++) { const o = i * stride, p = typeof pad === 'function' ? pad(i) : pad;
      const a = clamp(((Math.min(segs[o], segs[o + 2]) - p - this.x0) / cell) | 0, 0, this.nx - 1), b = clamp(((Math.max(segs[o], segs[o + 2]) + p - this.x0) / cell) | 0, 0, this.nx - 1);
      const c = clamp(((Math.min(segs[o + 1], segs[o + 3]) - p - this.z0) / cell) | 0, 0, this.nz - 1), d = clamp(((Math.max(segs[o + 1], segs[o + 3]) + p - this.z0) / cell) | 0, 0, this.nz - 1);
      for (let z = c; z <= d; z++) for (let x = a; x <= b; x++) f(z * this.nx + x, i); } };
    each(k => cnt[k + 1]++); for (let i = 1; i < cnt.length; i++) cnt[i] += cnt[i - 1];
    this.start = cnt; this.items = new Uint32Array(cnt[cnt.length - 1]); const pos = cnt.slice();
    each((k, i) => { this.items[pos[k]++] = i; });
  }
  cell(x, z) { const a = ((x - this.x0) / this.c) | 0, b = ((z - this.z0) / this.c) | 0; return a < 0 || b < 0 || a >= this.nx || b >= this.nz ? -1 : b * this.nx + a; }
}
const segD = { d: 0, t: 0, x: 0, z: 0 };
function segDist(x, z, x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz; const t = l ? clamp(((x - x0) * dx + (z - z0) * dz) / l, 0, 1) : 0;
  segD.t = t; segD.x = x0 + dx * t; segD.z = z0 + dz * t; const a = x - segD.x, b = z - segD.z; return segD.d = Math.sqrt(a * a + b * b);
}

// ---------- yollar
Z.CLS = ['magistral', 'prospekt', 'küçə', 'küçə', 'küçə', 'məhəllə yolu', 'giriş yolu', 'torpaq yol', 'cığır'];
Z.initRoads = function (rows, misc, S2) {
  const nT = rows.length - 2; Z.names = rows[0].slice(1).concat(S2[0].slice(1)); const P = rows[1].slice(1).concat(S2[1].slice(1)); Z.nT = nT; rows = rows.concat(S2.slice(2));
  Z.nodes = []; for (let i = 0; i < P.length; i += 2) Z.nodes.push({ x: P[i], z: P[i + 1], e: [], res: null, rt: 0 });
  // çaylar əvvəl — körpüləri tapmaq üçün
  const rs = []; Z.rivers = [];
  for (const m of misc) if (m[0] === 'river') { Z.rivers.push(m); for (let i = 3; i + 3 < m.length; i += 2) rs.push(m[i], m[i + 1], m[i + 2], m[i + 3], m[2]); }
  Z.riv = new SegGrid(new Float32Array(rs), 5, 50, 45);
  Z.edges = []; const S = [];
  for (let r = 2; r < rows.length; r++) {
    const e = rows[r], c = e.slice(9), pts = [];
    for (let i = 0; i + 1 < c.length; i += 2) { // hər 7 m-dən bir nöqtə
      if (i) { const ax = c[i - 2], az = c[i - 1], L = Math.hypot(c[i] - ax, c[i + 1] - az), n = Math.max(1, Math.ceil(L / 7)); for (let k = 1; k <= n; k++) pts.push([lerp(ax, c[i], k / n), lerp(az, c[i + 1], k / n)]); }
      else pts.push([c[0], c[1]]);
    }
    const n = pts.length, E = { i: Z.edges.length, a: e[0], b: e[1], c: e[2], ow: e[3], sp: e[4], w: e[5] / 10, nm: e[6], ok: e[8], n, x: new Float32Array(n), z: new Float32Array(n), nx: new Float32Array(n), nz: new Float32Array(n), s: new Float32Array(n), br: new Uint8Array(n) };
    pts.forEach((p, i) => { E.x[i] = p[0]; E.z[i] = p[1]; if (i) E.s[i] = E.s[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); });
    E.len = E.s[n - 1];
    for (let i = 0; i < n; i++) { // sağ tərəfə baxan normal (miter)
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = E.x[b] - E.x[a], dz = E.z[b] - E.z[a]; const l = Math.hypot(dx, dz) || 1; E.nx[i] = -dz / l; E.nz[i] = dx / l;
    }
    const far = Math.hypot(E.x[n >> 1] - 0, E.z[n >> 1] + 100);
    E.surf = E.c === 7 ? 2 : E.c === 8 ? 1 : (E.c === 5 || E.c === 6) && far > 1100 && hash(E.i, 5) < .42 ? 1 : 0; // 0 asfalt 1 çınqıl 2 torpaq
    E.walk = E.c <= 3 && far < 1500 ? 2 : 0;
    if (r - 2 >= nT) { const f = e[7]; E.S = 1; E.surf = f & 3; E.walk = f & 4 ? 2 : 0; E.pop = f >> 3 & 1; E.lamp = f >> 4 & 1; } // cənub: örtük, səki, yaşayış yeri, işıq
    E.V = E.S ? E.pop : E.c >= 3 && E.c <= 6 && !E.walk; // həyətli küçə
    Z.edges.push(E); Z.nodes[E.a].e.push(E.i); Z.nodes[E.b].e.push(E.i);
    for (let i = 0; i + 1 < n; i++) {
      let br = 0; const mx = (E.x[i] + E.x[i + 1]) / 2, mz = (E.z[i] + E.z[i + 1]) / 2, k = Z.riv.cell(mx, mz);
      if (k >= 0) for (let q = Z.riv.start[k]; q < Z.riv.start[k + 1]; q++) { const o = Z.riv.items[q] * 5, R = Z.riv.s; if (segDist(mx, mz, R[o], R[o + 1], R[o + 2], R[o + 3]) < R[o + 4] / 2 + 6) {
        const a = Math.atan2(R[o + 3] - R[o + 1], R[o + 2] - R[o]) - Math.atan2(E.z[i + 1] - E.z[i], E.x[i + 1] - E.x[i]); if (Math.abs(Math.sin(a)) > .55) br = 1; } }
      E.br[i] = br; S.push(E.x[i], E.z[i], E.x[i + 1], E.z[i + 1], E.i, i);
    }
  }
  Z.rd = new SegGrid(new Float32Array(S), 6, 24, 20);
  for (const E of Z.edges) if (!E.S && E.c === 8) { const q = Z.at(E, E.len / 2, {}); if (Z.yt.i.some(s => 'kzmx'.includes(s[0]) && Z.inPoly(s[3], q.x, q.z))) { E.pk = 1; E.w = Math.max(E.w, 2.4); } } // parkdakı real cığırlar daş döşəmədir
};
// ən yaxın yol (≈20 m-ə qədər); kənar məsafəsi = d - w/2
Z.road = function (x, z, out, drive) {
  out.d = 1e9; out.e = null; out.edge = 1e9; const g = Z.rd, k = g.cell(x, z); if (k < 0) return out; const s = g.s;
  for (let q = g.start[k]; q < g.start[k + 1]; q++) {
    const o = g.items[q] * 6, E = Z.edges[s[o + 4]]; if (drive && !E.ok) continue;
    const d = segDist(x, z, s[o], s[o + 1], s[o + 2], s[o + 3]), ed = d - E.w / 2;
    if (ed < out.edge) { out.edge = ed; out.d = d; out.e = E; out.k = s[o + 5]; out.t = segD.t; out.x = segD.x; out.z = segD.z; out.br = E.br[out.k]; }
  }
  return out;
};
Z.nearRoad = function (x, z, drive = true, f) { // qlobal axtarış
  let best = null, bd = 1e9; for (const E of Z.edges) { if (drive && !E.ok || f && !f(E)) continue; if (Math.abs(E.x[0] - x) > bd + E.len || Math.abs(E.z[0] - z) > bd + E.len) continue;
    for (let i = 0; i + 1 < E.n; i++) { const d = segDist(x, z, E.x[i], E.z[i], E.x[i + 1], E.z[i + 1]); if (d < bd) { bd = d; best = { e: E, k: i, t: segD.t, x: segD.x, z: segD.z, d, s: E.s[i] + segD.t * (E.s[i + 1] - E.s[i]) }; } } }
  return best;
};
const _r = {};
Z.carve = function (x, z) {
  const g = Z.riv, k = g.cell(x, z); if (k < 0) return 0; const s = g.s; let c = 0;
  for (let q = g.start[k]; q < g.start[k + 1]; q++) { const o = g.items[q] * 5, w = s[o + 4], d = segDist(x, z, s[o], s[o + 1], s[o + 2], s[o + 3]); const v = (w > 7 ? 3.4 : w > 4 ? 2.3 : 1.2) * (1 - sstep(w * .55, w * .55 + (w > 7 ? 26 : 11), d)); if (v > c) c = v; }
  return c;
};
Z.terr = function (x, z, r) { // yolsuz səth; r: Z.road nəticəsi (varsa)
  let h = Z.base(x, z); const c = Z.carve(x, z);
  if (c > 0) { const q = r || Z.road(x, z, _r); h -= c * (q.e && !q.br ? sstep(1, 13, q.edge) : 1); }
  return h - .07;
};
// fizika üçün: hündürlük + səth növü
Z.ground = function (x, z, o) {
  const r = Z.road(x, z, o);
  if (r.e && r.edge < .25) { o.h = Z.base(x, z) + .02; o.wr = 0; if (Z.bump && !r.e.surf && r.e.c < 5) { o.h += Z.bump(r.e, r.k, r.t, x, z, r.x, r.z); o.wr = r.e.wr || 0; } o.dx = G.dx; o.dz = G.dz; o.surf = r.e.surf; o.on = true; return o; }
  o.on = false; o.wr = 0; const pd = Z.pad(x, z); if (pd) { o.h = Z.base(x, z) + .03; o.dx = G.dx; o.dz = G.dz; o.surf = pd.sf ?? 3; return o; }
  if (r.e && r.e.walk && r.edge < r.e.walk + .2) { o.h = Z.base(x, z) + .02 + .11 * sstep(.25, .42, r.edge); o.dx = G.dx; o.dz = G.dz; o.surf = 3; return o; }
  const c = Z.carve(x, z); o.h = Z.terr(x, z, r);
  if (c > .02) { const h1 = Z.terr(x + .6, z), h2 = Z.terr(x, z + .6); o.dx = clamp((h1 - o.h) / .6, -1, 1); o.dz = clamp((h2 - o.h) / .6, -1, 1); } else { o.dx = G.dx; o.dz = G.dz; }
  const l = Z.landAt(x, z); o.surf = l === 11 ? 3 : l === 7 || l === 8 ? 5 : 4; // 3 səki/meydan 4 ot 5 çay daşı
  o.wet = c > 1.6; return o;
};

// ---------- torpaq örtüyü
Z.initLand = function (rows) {
  const [x0, z0, cs, nx, nz] = rows[0], a = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) { const r = rows[j + 1]; let p = j * nx; for (let i = 0; i < r.length; i += 2) { a.fill(r[i], p, p + r[i + 1]); p += r[i + 1]; } }
  return { x0, z0, cs, nx, nz, a };
};
Z.landAt = (x, z) => { const A = z < 3300 ? Z.AR[0] : Z.area(x, z); if (!A) return 1; const g = A.lg, i = ((x - g.x0) / g.cs) | 0, j = ((z - g.z0) / g.cs) | 0; return i < 0 || j < 0 || i >= g.nx || j >= g.nz ? 1 : g.a[j * g.nx + i]; };

// ---------- binalar: toqquşma və nöqtə testi
Z.initBuildings = function (rows) {
  Z.bld = []; const S = [];
  rows.forEach((r, i) => {
    const Y = Z.ydmOf(i), yp = Y && (Y.poly ? Ydm.poly(Y) : Ydm.rect(Y)), n = Y ? yp.length / 2 : (r.length - 3) / 2, p = new Float32Array(n * 2); let cx = 0, cz = 0, a = 0; // yanacaqdoldurmada yalnız mağaza divardır, örtüyün altı açıqdır
    for (let k = 0; k < n; k++) { p[k * 2] = Y ? yp[k * 2] : r[3 + k * 2] / 10; p[k * 2 + 1] = Y ? yp[k * 2 + 1] : r[4 + k * 2] / 10; cx += p[k * 2]; cz += p[k * 2 + 1]; }
    for (let k = 0; k < n; k++) { const m = (k + 1) % n; a += p[k * 2] * p[m * 2 + 1] - p[m * 2] * p[k * 2 + 1]; S.push(p[k * 2], p[k * 2 + 1], p[m * 2], p[m * 2 + 1], i); }
    const q = r[2] >> 1, col = [q >> 10, q >> 5 & 31, q & 31].map(v => (v / 31) ** 2 * .7); // damın peykdən ölçülmüş rəngi
    Z.bld.push({ i, t: r[0], f: r[1], old: r[2] & 1, col, red: col[0] / ((col[1] + col[2]) / 2 + 1e-3), p, n, cx: cx / n, cz: cz / n, a: Math.abs(a / 2), cw: a }); if (Y?.poly) Z.bld[i].ye = Y; else if (Y) Object.assign(Z.bld[i], { y: Y, sg: 1, t: 3, f: 1, col: [.42, .43, .43], red: 1 });
  });
  Z.bg = new SegGrid(new Float32Array(S), 5, 16, 3);
};
Z.bldAt = function (x, z) { const g = Z.bg, k = g.cell(x, z); if (k < 0) return null; for (let q = g.start[k]; q < g.start[k + 1]; q++) { const b = Z.bld[g.s[g.items[q] * 5 + 4]]; if (Z.inPoly(b.p, x, z)) return b; } return null; };
Z.inBld = function (x, z, pad = 0) { // nöqtə binanın içində / pad məsafədə
  const g = Z.bg, k = g.cell(x, z); if (k < 0) return false; const s = g.s; const seen = Z._seen || (Z._seen = new Set()); seen.clear();
  for (let q = g.start[k]; q < g.start[k + 1]; q++) { const o = g.items[q] * 5; if (pad && segDist(x, z, s[o], s[o + 1], s[o + 2], s[o + 3]) < pad) return true; seen.add(s[o + 4]); }
  for (const b of seen) if (Z.inPoly(Z.bld[b].p, x, z)) return true;
  return false;
};
Z.inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };

// ---------- yol boyu nöqtə
Z.at = function (E, s, o) {
  s = clamp(s, 0, E.len); let a = 0, b = E.n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (E.s[m] <= s) a = m; else b = m; }
  const l = E.s[b] - E.s[a] || 1, t = (s - E.s[a]) / l; o.x = lerp(E.x[a], E.x[b], t); o.z = lerp(E.z[a], E.z[b], t);
  o.dx = (E.x[b] - E.x[a]) / l; o.dz = (E.z[b] - E.z[a]) / l; return o;
};

// ---------- marşrut (Dijkstra)
Z.route = function (sx, sz, hx, hz, tx, tz) {
  let A = Z.nearRoad(sx, sz); const B = Z.nearRoad(tx, tz, true, e => e.c < 7); if (!A || !B) return null;
  // tır enli və açıq yoldan başlayır: yanındakı həyət yolu və dalan yox
  if (Z.truck && (A.e.c >= 5 || A.e.w < 5.2 || Z.nodes[A.e.a].e.length < 2 || Z.nodes[A.e.b].e.length < 2)) { const q = Z.nearRoad(sx, sz, true, e => e.c < 5 && e.w >= 5.2 && Z.nodes[e.a].e.length > 1 && Z.nodes[e.b].e.length > 1); if (q && q.d < A.d + 14) A = q; }
  const N = Z.nodes.length, D = new Float64Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), heap = [];
  const push = (n, d) => { heap.push([d, n]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r; };
  const E = A.e, vel = e => (e.sp + 8) * (e.surf ? .6 : 1) * (e.c >= 5 ? .7 : 1) * (Z.truck ? (e.w < 5.2 ? .22 : e.w < 6 ? .6 : 1) * (e.surf ? .6 : 1) : 1), bk = Z.truck ? 60 : 14, o = {}; Z.at(E, A.s, o); const f = o.dx * hx + o.dz * hz; // istiqamət
  const same = E === B.e && (A.s <= B.s || !E.ow);
  const init = (n, len, pen) => { D[n] = len / vel(E) + pen; push(n, D[n]); };
  init(E.b, E.len - A.s, f < -.2 ? bk : 0); if (!E.ow) init(E.a, A.s, f > .2 ? bk : 0);
  const T = B.e, end = n => { let c = Infinity; if (n === T.a) c = B.s / vel(T); if (n === T.b && !T.ow) c = Math.min(c, (T.len - B.s) / vel(T)); return c; };
  let path = null;
  if (Z.truck) { // istiqamətli axtarış: qoşqulu tır yerindəcə geri dönə bilmir, iti döngə də baha başa gəlir
    const M = Z.edges.length * 2, G = new Float64Array(M).fill(Infinity), P = new Int32Array(M).fill(-1), v = i => { const e = Z.edges[i]; if (!e.hd) { const p = {}, q = {}, l = Math.min(6, e.len * .5); Z.at(e, l, p); Z.at(e, e.len - l, q); e.hd = [Math.atan2(p.dz, p.dx), Math.atan2(q.dz, q.dx)]; } return e.hd; }, si = Z.edges.indexOf(E), ti = Z.edges.indexOf(T), ini = (k, c) => { G[k] = c; push(k, c); }; heap.length = 0;
    let bs = same && (B.s - A.s) * f >= 0 ? Math.abs(A.s - B.s) / vel(E) : Infinity, bk_ = -1; ini(si * 2 + 1, (E.len - A.s) / vel(E) + (f < -.2 ? bk : 0)); if (!E.ow) ini(si * 2, A.s / vel(E) + (f > .2 ? bk : 0));
    while (heap.length) { const [d, k] = pop(); if (d > G[k]) continue; if (d >= bs) break; const i = k >> 1, w = k & 1, e = Z.edges[i], n = w ? e.b : e.a, a0 = w ? v(i)[1] : v(i)[0] + Math.PI;
      for (const j of Z.nodes[n].e) { const u = Z.edges[j]; if (!u.ok || u.c > 7) continue; for (const y of [1, 0]) { if (y ? u.a !== n : u.b !== n || u.ow) continue; if (j === i && y === w && u.a !== u.b) continue; const an = Math.abs(wrapPi((y ? v(j)[0] : v(j)[1] + Math.PI) - a0)), tc = j === i && y !== w ? 70 : an > 2.3 ? 45 : an > 1.9 ? 9 : an > 1.1 ? 1.6 : .15, d0 = d + tc;
        if (j === ti) { const c = d0 + (y ? B.s : T.len - B.s) / vel(T); if (c < bs) { bs = c; bk_ = k; P.t = y; } } const nd = d0 + u.len / vel(u), m = j * 2 + y; if (nd < G[m]) { G[m] = nd; P[m] = k; push(m, nd); } } } }
    if (bs === Infinity) return null; path = []; if (bk_ >= 0) { let k = bk_, g = 0; while (k >= 0 && g++ < 9000) { path.push([Z.edges[k >> 1], !!(k & 1)]); k = P[k]; } path.reverse(); path[0][2] = A.s; path.push([T, !!P.t, null]); }
    heap.length = 0;
  }
  let best = path ? 0 : same ? Math.abs(A.s - B.s) / vel(E) + ((B.s - A.s) * f < 0 ? 4 : 0) : Infinity, bn = -1;
  while (heap.length) { const [d, n] = pop(); if (d > D[n]) continue; if (d >= best) break; const q = d + end(n); if (q < best) { best = q; bn = n; }
    for (const i of Z.nodes[n].e) { const e = Z.edges[i]; if (!e.ok || e.c > 7) continue; let m; if (e.a === n) m = e.b; else if (!e.ow) m = e.a; else continue; const nd = d + e.len / vel(e) + .15; if (nd < D[m]) { D[m] = nd; from[m] = i; push(m, nd); } } }
  if (best === Infinity) return null;
  const R = { x: [], z: [], s: [], w: [], turns: [], len: 0, dest: [B.x, B.z] };
  const add = (x, z, w) => { const n = R.x.length; if (n) { const d = Math.hypot(x - R.x[n - 1], z - R.z[n - 1]); if (d < .3) return; R.len += d; } R.x.push(x); R.z.push(z); R.s.push(R.len); R.w.push(w); };
  const run = (e, s0, s1) => { const p = {}; Z.at(e, s0, p); add(p.x, p.z, e.ow ? 0 : e.w / 4); if (s1 > s0) { for (let i = 0; i < e.n; i++) if (e.s[i] > s0 && e.s[i] < s1) add(e.x[i], e.z[i], e.ow ? 0 : e.w / 4); } else for (let i = e.n - 1; i >= 0; i--) if (e.s[i] < s0 && e.s[i] > s1) add(e.x[i], e.z[i], e.ow ? 0 : e.w / 4); Z.at(e, s1, p); add(p.x, p.z, e.ow ? 0 : e.w / 4); };
  if (path ? !path.length : bn < 0) { run(E, A.s, B.s); return R; }
  if (!path) { path = []; let n = bn, g = 0; while (from[n] >= 0 && g++ < 9000) { const e = Z.edges[from[n]]; const fwd = e.b === n; path.push([e, fwd]); n = fwd ? e.a : e.b; }
  path.reverse(); path.unshift([E, n === E.b, A.s]); path.push([T, bn === T.a, null]); }
  path.forEach(([e, fwd, s0], i) => {
    const last = i === path.length - 1, a = i === 0 ? s0 : fwd ? 0 : e.len, b = last ? B.s : fwd ? e.len : 0;
    if (i) { const [pe, pf] = path[i - 1], p = {}, q = {}; Z.at(pe, pf ? pe.len - 4 : 4, p); Z.at(e, fwd ? 4 : e.len - 4, q); const m = pf ? 1 : -1, k = fwd ? 1 : -1;
      const an = wrapPi(Math.atan2(q.dz * k, q.dx * k) - Math.atan2(p.dz * m, p.dx * m)), nd = Z.nodes[fwd ? e.a : e.b]; if (nd.e.length > 2 && (Math.abs(an) > .5 || e.nm !== pe.nm && e.nm >= 0 && Math.abs(an) > .25)) R.turns.push({ s: R.len, an, nm: e.nm }); }
    run(e, a, b);
  });
  return R;
};

// ---------- real yerlər
Z.places = [
  ['Zaqatala Qalası', 'Qala', 46.6519, 41.6366], ['Meydan', 'Meydan', 46.65225, 41.6355], ['Qala Düzü', 'Park', 46.65445, 41.63845], ['Heydər Əliyev Mərkəzi', 'Mədəniyyət', 46.6535, 41.6399],
  ['Olimpiya İdman Kompleksi', 'İdman', 46.65173, 41.64033], ['1 nömrəli məktəb', 'Məktəb', 46.65569, 41.63685], ['Humanitar Gimnaziya', 'Məktəb', 46.6522, 41.6414], ['Tarix-Diyarşünaslıq Muzeyi', 'Muzey', 46.65065, 41.63445],
  ['Rəsulzadə parkı', 'Park', 46.6504, 41.6333], ['Turqut Hotel', 'Otel', 46.65454, 41.63268], ['Zaqatala bazarı', 'Bazar', 46.64763, 41.63085], ['3 nömrəli məktəb', 'Məktəb', 46.6449, 41.6292],
  ['Mərkəzi Məscid', 'Məscid', 46.6420, 41.6316], ['Zaqatala Hotel', 'Otel', 46.6401, 41.63134], ['Mədəniyyət Evi', 'Mədəniyyət', 46.6387, 41.63073], ['Avtovağzal', 'Nəqliyyat', 46.63881, 41.6294],
  ['Mərkəzi Xəstəxana', 'Xəstəxana', 46.6419, 41.6298], ['Zərifə Əliyeva parkı', 'Park', 46.643, 41.6284], ['Çayqırağı Ticarət Mərkəzi', 'Bazar', 46.6374, 41.6245], ['Bakı Ticarət Mərkəzi', 'Mağaza', 46.63525, 41.62915],
  ['Doğum evi', 'Xəstəxana', 46.6317, 41.6292], ['İS Otel', 'Otel', 46.6246, 41.631], ['Zərifə Əliyeva Liseyi', 'Məktəb', 46.6211, 41.6301], ['Diaqnostika Mərkəzi', 'Xəstəxana', 46.61793, 41.62999],
  ['Fındıq zavodu', 'Zavod', 46.6198, 41.6317], ['Azpetrol', 'YDM', 46.62086, 41.6313], ['Luxoil', 'YDM', 46.6449, 41.47712], ['İS Oyl', 'YDM', 46.6237, 41.63083], ['ER Oil', 'YDM', 46.64643, 41.62232], ['Mədəniyyət Mərkəzi', 'Mədəniyyət', 46.65282, 41.62886], ['Talaçay Şadlıq Sarayı', 'Restoran', 46.65449, 41.62645],
  ['Körpü Dairəsi', 'Dairə', 46.6488, 41.6209], ['Car 2 saylı məktəb', 'Məktəb', 46.6615, 41.6489], ['Car kəndi', 'Kənd', 46.6590, 41.6455], ['Kebeloba', 'Məhəllə', 46.6427, 41.642],
  ['Yuxarı Tala', 'Kənd', 46.66056, 41.62333], ['Aşağı Tala', 'Kənd', 46.6484, 41.6065], ['5 nömrəli məktəb', 'Məktəb', 46.6618, 41.6345], ['Çökəkoba məktəbi', 'Məktəb', 46.6218, 41.6262],
  ['Əliabad', 'Qəsəbə', 46.61786, 41.47926], ['Əliabad girişi', 'Qəsəbə', 46.6277, 41.4949], ['Əliabad xəstəxanası', 'Xəstəxana', 46.62032, 41.4797], ['Əliabad 1 saylı məktəb', 'Məktəb', 46.61637, 41.47741], ['Əliabad 2 saylı məktəb', 'Məktəb', 46.62476, 41.48544], ['Əliabad 3 saylı məktəb', 'Məktəb', 46.62841, 41.47666], ['Əliabad stadionu', 'İdman', 46.62607, 41.48529], ['Uşaq poliklinikası', 'Xəstəxana', 46.62056, 41.48275], ['Çinar kafe', 'Kafe', 46.64642, 41.4747], ['Kəndimiz restoranı', 'Restoran', 46.64008, 41.48256],
  ['Bəhmətli', 'Kənd', 46.63805, 41.46034], ['Bazar kəndi', 'Kənd', 46.6627, 41.5407], ['Zaqatala Hava Limanı', 'Nəqliyyat', 46.6643, 41.56224], ['Zaqatala Avtovağzalı', 'Nəqliyyat', 46.65796, 41.60186],
];
// uzaqdan görünən yaşayış yerləri (xəritədə böyük yazı)
Z.towns = [['Zaqatala', 300, -60], ['Əliabad', -2006, 16970], ['Car', 1415, -1500], ['Aşağı Tala', 420, 2850], ['Bazar kəndi', 1836, 10200], ['Bəhmətli', -330, 19040]];
Z.initPlaces = function () {
  Z.towns = Z.towns.map(([n, x, z]) => ({ n, x, z })); Z.places = Z.places.map(([n, k, lo, la]) => { const [x, z] = Z.geo(lo, la); const ys = k === 'YDM' ? Z.ydm.find(s => s.n === n) : n === Z.rst.n && Z.rst; if (ys) { const e = Z.nearRoad(ys.x - ys.uz * ys.bf, ys.z + ys.ux * ys.bf, true, e => e.c < 7), o = Z.at(e.e, e.s, {}); return { n, k, x, z, rx: e.x, rz: e.z, ex: e.x + o.dz * 3, ez: e.z - o.dx * 3, sx: e.x, sz: e.z }; } let r = Z.nearRoad(x, z, true, e => e.c <= 5 && e.nm >= 0 && e.len > 25); if (!r || r.d > 130) r = Z.nearRoad(x, z, true, e => e.c < 7); // yol kənarında dayanacaq nöqtəsi
    const E = r.e, o = Z.at(E, r.s, {}), side = (x - r.x) * -o.dz + (z - r.z) * o.dx >= 0 ? 1 : -1; return { n, k, x, z, rx: r.x, rz: r.z, ex: r.x - o.dz * side * (E.w / 2 + 1), ez: r.z + o.dx * side * (E.w / 2 + 1), sx: r.x - o.dz * side * E.w * .3, sz: r.z + o.dx * side * E.w * .3 }; });
};

// ---------- cənubun ağır faylları oyun açılandan sonra arxa planda gəlir
Z.southDone = false;
Z.loadSouth = () => Z.sP || (Z.sP = (async () => {
  const js = async n => { for (let k = 0; ; k++) try { const r = await fetch('data/' + n + '.json'); if (!r.ok) throw new Error(n + ' ' + r.status); return await r.json(); } catch (e) { if (k > 2) throw e; await new Promise(r => setTimeout(r, 900 << k)); } };
  const im = async n => { for (let k = 0; ; k++) try { return Res.img[n] = await Res.pic('tex/' + n + '.webp', 1); } catch (e) { if (k > 2) throw e; await new Promise(r => setTimeout(r, 900 << k)); } };
  const [T, F, Y, H] = await Promise.all([js('s_trees'), js('s_far'), js('s_yard'), js('s_hgt').catch(() => null), im('sat_s1'), im('sat_s2'), im('sat_s3'), im('sat_s4'), im('mid2_c'), im('mid2_n')]);
  // ölçülmüş hündürlük: mərtəbə və kürsü (data/s_hgt.json ayrıca lisenziyalıdır, olmasa təxmini mərtəbə qalır)
  if (H) for (let i = 0; i < H.v.length; i++) { const c = H.v.charCodeAt(i) - 48; if (c > 3) Z.bld[Z.nB + i].f = c >> 2; }
  Z.yv = i => Y.v.charCodeAt(i) - 48 + (H ? (H.v.charCodeAt(i) - 48 & 3) * 2 : 0); Z.yard = { c: Object.assign({}, Z.yt.c, Y.c), i: Z.yt.i.concat(Y.i) };
  for (let k = 0; k < 4; k++) { await Gfx.slow(Z.treesG(T[k], Z.AR[k + 1])); T[k] = null; }
  for (let k = 1; k < 5; k++) Z.AR[k].ready = true; await Sky.farSouth(F); Z.southDone = true;
})().catch(e => { console.error(e); Z.sP = null; throw e; }));
