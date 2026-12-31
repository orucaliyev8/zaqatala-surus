// Əsas yolların kənarındakı ağaclar: sayı və yerləri peyk xəritəsindəki kimidir, hamısı hündür qozdur.
{
  const W = World, Q0 = 5, r3 = {};
  let G = null;
  const grid = () => { const S = []; for (const E of Z.edges) if (E.c <= 2) for (let i = 0; i + 1 < E.n; i++) S.push(E.x[i], E.z[i], E.x[i + 1], E.z[i + 1], E.i); G = new SegGrid(new Float32Array(S), 5, 40, 24); G.N = Z.edges.length; };
  // ən yaxın əsas yol və onun kənarına məsafə (24 m-ə qədər)
  Z.mainRoad = function (x, z) { if (!G || G.N !== Z.edges.length) grid(); const k = G.cell(x, z), s = G.s; r3.e = null; r3.d = 1e9; if (k >= 0) for (let q = G.start[k]; q < G.start[k + 1]; q++) { const o = G.items[q] * 5, E = Z.edges[s[o + 4]], d = segDist(x, z, s[o], s[o + 1], s[o + 2], s[o + 3]) - E.w / 2; if (d < r3.d) { r3.d = d; r3.e = E; } } return r3; };
  // xəritədəki ağac əsas yolun kənarındadırsa: [növ, en, hündürlük]; 0 = olduğu kimi qalır (kol və alçaq ağac da). Gövdənin diametri 1,3 m-də 0,70 m × en, enin ortası 1-dir
  Z.toWalnut = function (i) {
    const h = Z.tr.h[i]; if (h < 5.6) return 0; const x = Z.tr.x[i], z = Z.tr.z[i], m = Z.mainRoad(x, z); if (!m.e || m.d > 17) return 0;
    const n = hash(i, 23) + hash(i, 25) + hash(i, 27) - 1.5, k = Z.inBld(x, z, 3) ? .8 : 1.32; // evin yanında çətir dardır
    return [Q0 + (hash(i, 29) < .5 ? 0 : 1), clamp(1 + n * .30, .74, k), Math.min(k, clamp(.86 + Math.min(1, (h - 5.6) / 14) * .16 + hash(i, 33) * .14 + n * .05, .85, 1.17))];
  };
  Z.kerb = (x, z) => { const m = Z.mainRoad(x, z); return !!m.e && m.d < (m.e.walk ? m.e.walk + 1 : 1.5); }; // əsas yolun səkisi və çiyni: burada kol bitmir
  // gövdə yola, səkiyə, hasara, dirəyə, dayanacağa və park yerinə düşməsin: lazım olanda yoldan bir az aralanır. [x, z, növ, en, hündürlük]; 0 = yer yoxdur, ağac əvvəlki kimi qalır
  const free = (C, d, x, z, R) => { const q = Z.road(x, z, {}); return !(q.e && q.edge < (q.e.walk ? q.e.walk + .5 : q.e.c >= 7 ? .9 : 1.7) || Z.inBld(x, z, .8) || C.segs.some(s => segDist(x, z, s[0], s[1], s[2], s[3]) < R + .3) || C.trunks.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + R + .5) || C.parked.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.6) || d && (d.t && d.t.some(t => segDist(x, z, t[0], t[1], t[3], t[4]) < 7) || d.m.some(m => (m[0] === 'stop' || m[0] === 'pylon') && Math.hypot(m[1] - x, m[2] - z) < 4))); };
  W.walnut = function (C, d, i) {
    const w = Z.toWalnut(i); if (!w) return 0; const x = Z.tr.x[i], z = Z.tr.z[i], D = (a, b) => Z.mainRoad(a, b).d, gx = D(x + .4, z) - D(x - .4, z), gz = D(x, z + .4) - D(x, z - .4), l = Math.hypot(gx, gz) || 1;
    for (const e of [0, 1.4, -1.4, 2.8, -2.8]) for (const o of [0, .6, 1.2, 1.8, 2.5, 3.3, 4.2]) { const X = x + (gx * o - gz * e) / l, Y = z + (gz * o + gx * e) / l; if (free(C, d, X, Y, .36 * w[1])) return [X, Y, ...w]; }
    return 0;
  };
}
