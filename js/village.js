// Əliabad və yol boyu kəndlər: kənd evləri, həyətlər, hasarlar, qəbiristanlıqlar.
// Yer və ölçü: açıq xəritə (Overture/OSM + Microsoft izləri), hündürlük: GlobalBuildingAtlas, dam rəngi: Sentinel-2. Görünüş: rayonun real foto nümunələri üzrə.
{
  const W = World, L = Tex.L, WHITE = [1, 1, 1], CON = [.74, .72, .68], SL = .42;
  const PAINT = [[1.02, .82, .80], [1, .96, .86], [1.02, 1.01, .97], [.82, .92, .97], [.98, .90, .68], [.88, .96, .84], [.96, .95, .92], [1, .88, .74], [1.02, 1, .94]]; // çəhrayı suvaq (foto), krem, ağ, mavi, sarı, yaşılımtıl …
  const GATE = [[.20, .34, .28], [.16, .28, .42], [.36, .17, .12], [.52, .53, .52], [.30, .22, .15], [.62, .62, .58], [.12, .22, .18]], SHEET = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [.42, .62, .48], [.62, .30, .22], [.40, .56, .72], [.80, .74, .62]];
  W.isV = b => b.i >= Z.nB && !b.sg && !b.y && (b.t < 2 || b.t === 4 && b.a < 260);
  // çoxbucaqlı izi düzbucaqlı hissələrə bölür: əsas ev + qanadlar; hər hissə {x,z,ux,uz,a,b}, a ≥ b
  W.rects = function (b) {
    if (b.rc) return b.rc; const o = b.o, F = (i0, i1, k0, k1) => { const i = (i0 + i1) / 2, k = (k0 + k1) / 2, a = (i1 - i0) / 2, c = (k1 - k0) / 2, x = o.x + o.ux * i - o.uz * k, z = o.z + o.uz * i + o.ux * k; return a >= c ? { x, z, ux: o.ux, uz: o.uz, a, b: c } : { x, z, ux: -o.uz, uz: o.ux, a: c, b: a }; };
    if (b.n < 6 || b.fill > .93) return b.rc = [F(-o.a, o.a, -o.b, o.b)];
    const X = [], K = []; for (let q = 0; q < b.n; q++) { const dx = b.p[q * 2] - o.x, dz = b.p[q * 2 + 1] - o.z; X.push(dx * o.ux + dz * o.uz); K.push(-dx * o.uz + dz * o.ux); }
    const cl = A => { A.sort((p, q) => p - q); const R = [A[0]]; for (const v of A) if (v - R[R.length - 1] > 1.1) R.push(v); R[R.length - 1] = Math.max(R[R.length - 1], A[A.length - 1]); return R; }, I = cl(X), J = cl(K), n = I.length - 1, m = J.length - 1, C = [];
    for (let i = 0; i < n; i++) { C.push([]); for (let j = 0; j < m; j++) { const a = (I[i] + I[i + 1]) / 2, k = (J[j] + J[j + 1]) / 2; C[i].push(Z.inPoly(b.p, o.x + o.ux * a - o.uz * k, o.z + o.uz * a + o.ux * k) ? 1 : 0); } }
    const R = []; for (let t = 0; t < 3; t++) { let bs = t ? 9 : 0, br = null; for (let i = 0; i < n; i++) for (let i2 = i; i2 < n; i2++) for (let j = 0; j < m; j++) for (let j2 = j; j2 < m; j2++) { let A = 0, ok = 1; for (let p = i; p <= i2 && ok; p++) for (let q = j; q <= j2; q++) { const c = C[p][q]; if (!c) { ok = 0; break; } if (c === 1) A += (I[p + 1] - I[p]) * (J[q + 1] - J[q]); } if (ok && A > bs && Math.min(I[i2 + 1] - I[i], J[j2 + 1] - J[j]) > 1.8) { bs = A; br = [i, i2, j, j2]; } } if (!br) break; for (let p = br[0]; p <= br[1]; p++) for (let q = br[2]; q <= br[3]; q++) C[p][q] = 2; R.push(F(I[br[0]], I[br[1] + 1], J[br[2]], J[br[3] + 1])); }
    return b.rc = R.length ? R : [F(-o.a, o.a, -o.b, o.b)];
  };

  // ---------- yerli ox: i uzununa, k həyət tərəfə (s = ±1)
  const P = (o, s, i, k) => [o.x + o.ux * i - o.uz * k * s, o.z + o.uz * i + o.ux * k * s];
  const wq = (g, o, s, i0, k0, i1, k1, y0, y1, nb, v0, v1, l, c, a0 = .8, a1 = 1) => { let A = P(o, s, i0, k0), B = P(o, s, i1, k1); if (s < 0) [A, B] = [B, A]; g.q([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], [0, v0, nb, v1], l, c, a0, a1); };
  const hq = (g, o, s, i0, i1, k0, k1, y, l, c, dn) => { const A = P(o, s, i0, k0), B = P(o, s, i1, k0), C = P(o, s, i1, k1), D = P(o, s, i0, k1), v = p => [p[0], y, p[1]], q = [v(A), v(D), v(C), v(B)]; if (s < 0 !== !!dn) q.reverse(); g.q(...q, [0, 0, 1, 1], l, c, dn ? .6 : 1, dn ? .6 : 1); };
  const post = (g, x, y, z, ux, uz, h, w, l, c) => { const p = (i, k) => [x + ux * i * w - uz * k * w, z + uz * i * w + ux * k * w], C = [p(-1, 1), p(1, 1), p(1, -1), p(-1, -1)]; for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) & 3]; g.q([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], [0, 0, .1, 1], l, c, .75, 1); } };
  const wallK = [L.plain, L.vwin, L.vdoor];

  // dam: çardaq qırağı, alt taxtası, alın taxtası; hip = dördyamaclı
  function vroof(g, o, e, pitch, l, c, hip, wl, wc, in0) {
    const a = o.a, b = o.b, h = b * pitch, rg = hip ? Math.max(0, a - b) : a, p = (i, k, y) => { const q = P(o, 1, i, k); return [q[0], y, q[1]]; }, S = 2.6, sl = Math.hypot(b, h) / S, w = a * 2 / S, wr = (a - rg) / S;
    const A = p(-a, b, e), B = p(a, b, e), C = p(a, -b, e), D = p(-a, -b, e), R0 = p(-rg, 0, e + h), R1 = p(rg, 0, e + h), quad = (q0, q1, q2, q3) => { const n = g.p.length / 3; g.q(q0, q1, q2, q3, [0, 0, w, sl], l, c); g.u[(n + 2) * 2] = w - wr; g.u[(n + 3) * 2] = wr; };
    quad(A, B, R1, R0); quad(C, D, R0, R1); const fc = [[.30, .19, .12], [.42, .30, .20], [.80, .79, .75], [.26, .22, .20]][Math.abs(o.x * 3 | 0) & 3];
    if (hip) { const u = b * 2 / S; g.t(B, C, R1, [0, 0, u, 0, u / 2, sl], l, c); g.t(D, A, R0, [0, 0, u, 0, u / 2, sl], l, c); g.q(D, C, B, A, [0, 0, 1, 1], L.planks, [.55, .50, .46]); }
    else { const j = a - in0, k = b - in0, y = e + in0 * pitch; g.t(p(j, k, y), p(j, -k, y), p(j, 0, e + h - .04), [0, 0, 2, 0, 1, 1], wl, wc); g.t(p(-j, -k, y), p(-j, k, y), p(-j, 0, e + h - .04), [0, 0, 2, 0, 1, 1], wl, wc); g.q(B, A, R0, R1, [0, 0, 1, 1], L.planks, [.5, .46, .42]); g.q(D, C, R1, R0, [0, 0, 1, 1], L.planks, [.5, .46, .42]); }
    if (hip) for (const [i0, k0, i1, k1] of [[-a, b, a, b], [a, b, a, -b], [a, -b, -a, -b], [-a, -b, -a, b]]) wq(g, o, 1, i0, k0, i1, k1, e - .1, e + .05, 2, 0, .05, L.white, fc, .9);
    else { wq(g, o, 1, -a, b, a, b, e - .1, e + .04, 2, 0, .05, L.white, fc, .9); wq(g, o, 1, a, -b, -a, -b, e - .1, e + .04, 2, 0, .05, L.white, fc, .9); hq(g, o, 1, in0 - a, a - in0, .05 - b, b - .05, e + .03, L.planks, [.55, .50, .46], 1); }
    if (rg > .5) { const [x, z] = [o.x, o.z]; g.box(x, e + h - .05, z, o.ux, o.uz, rg, .09, .13, l, c.map(v => v * .85), .4); }
  }
  // damın növü və rəngi peykdən: qırmızımtıl → kirəmit / rəngli dəmir, boz → şifer, parlaq → sink
  function roofOf(b, r) {
    let C = b.col.slice(), m = (C[0] + C[1] + C[2]) / 3; if (C[1] > C[0] * 1.02 && C[1] > C[2] * 1.05) C = [m * 1.03, m, m * .95]; m = Math.max(m, .035);
    if (b.red > 1.32) { const k = clamp(C[0] / .24, .45, 1.25); return r() < (b.old ? .6 : .34) ? [L.tile, [.84 * k, .42 * k, .30 * k]] : [L.corr, [.95 * k, .38 * k, .27 * k]]; }
    if (C[2] > C[0] * 1.25 && m > .08) return [L.corr, C.map(v => clamp(v / SL, .12, 1.3))];
    const s = clamp(m / .16, .55, 1.5); return r() < .72 ? [L.corr, [.60 * s, .58 * s, .55 * s]] : [L.metal, C.map(v => clamp(v / .55, .12, 1.1))];
  }
  const seat = (o) => { let lo = 1e9, hi = -1e9, av = 0; for (const [i, k] of [[-o.a, -o.b], [o.a, -o.b], [o.a, o.b], [-o.a, o.b]]) { const p = P(o, 1, i, k), h = Z.terr(...p); lo = Math.min(lo, h); hi = Math.max(hi, h); av += h / 4; } return [lo - .3, Math.min(hi, av + .5, lo + 1.6) + .05]; };

  W.vhouse = function (g, b) {
    const r = rng(b.i * 31 + 7), R = W.rects(b), fl = Z.yv ? Z.yv(b.i - Z.nB) : 0, big = Math.max(...R.map(o => o.a * o.b * 4)); if (b.a < 42 || R[0].b < 2.2) return shed(g, b, R[0], r, fl);
    const barn = b.a < 78 && r() < .55, m0 = r(), mt = barn ? m0 < .5 ? 2 : m0 < .75 ? 4 : 5 : b.red > 1.32 && b.old ? m0 < .5 ? 4 : 1 : m0 < .27 ? 2 : m0 < .56 ? 0 : m0 < .74 ? 1 : m0 < .87 ? 3 : 4; g.seed = 200 + mt * 100 + b.i % 97; // 0 suvaq 1 köhnə suvaq 2 kubik 3 kərpic 4 çay daşı 5 beton blok
    const wc = mt < 2 ? PAINT[(r() * PAINT.length) | 0] : mt === 2 ? [1, .97, .92] : mt === 5 ? [.8, .78, .75] : [.98, .95, .9], [rl, rc] = roofOf(b, r), f = barn ? 1 : Math.min(2, b.f), ph = barn ? .15 : [.3, .5, .75, 1.05][fl >> 1 & 3], s = fl & 1 ? -1 : 1, hip = r() < .62, pit = .34 + r() * .16, gw = r() < .5 ? L.planks : r() < .5 ? L.corr : L.plain;
    let y0 = -1e9, lo = 1e9; for (const o of R) { const q = seat(o); y0 = Math.max(y0, q[1]); lo = Math.min(lo, q[0]); } y0 += ph; const top = y0 + 2.85 * f + (barn ? -.25 : 0), sd = g.seed; if (!barn) b.hv = { o: R[0], s, y0, lo, top, f };
    R.forEach((o, n) => body(g, b, o, n, { r, s: n ? 1 : s, f, y0, lo, ph, top, wc, barn }));
    R.forEach((o, n) => { g.seed = sd; vroof(g, o, top + (n ? -.02 * n : 0), pit, rl, rc, hip && !barn, gw, gw === L.plain ? wc : gw === L.corr ? rc : WHITE, .4); });
    const o = R[0]; g.seed = 2; if (!barn) { // soba bacası, qaz borusu, peyk antenası
      if (r() < .55) { const q = P(o, s, o.a * (r() - .5) * .8, -o.b * .35); g.box(q[0], top + .3, q[1], o.ux, o.uz, .24, o.b * pit * .7 + .9, .24, L.stone, [.92, .78, .7], .4); }
      if (r() < .6) { const q = P(o, s, o.a * (r() - .5), -o.b + .32); post(g, q[0], y0 + 1.9, q[1], o.ux, o.uz, top - y0 - 1.2 + o.b * pit * .25, .05, L.white, [.78, .78, .76]); }
      if (r() < .42) { const q = P(o, s, o.a * .75, o.b * .55), y = top + o.b * pit * .5 + .5, c = [q[0] + .25, y - .12, q[1] - .2]; post(g, q[0], y - .7, q[1], 1, 0, .7, .025, L.white, [.5, .5, .5]); for (let i = 0; i < 8; i++) { const a = i * .7854, d = a + .7854, V = t => [q[0] - .12 + Math.cos(t) * .30, y + Math.sin(t) * .42, q[1] + .12 + Math.cos(t) * .34], A = V(a), B = V(d); g.t(A, B, c, [0, 0, 1, 0, .5, 1], L.white, [.7, .7, .68]); g.t(B, A, c, [0, 0, 1, 0, .5, 1], L.white, [.6, .6, .58]); } }
    }
  };
  function body(g, b, o, n, H) {
    const { r, s, f, y0, lo, ph, top, wc, barn } = H, sd = g.seed = 200 + (g.seed / 100 - 2 | 0) * 100 + b.i % 97, ov = .4, A = Math.max(.8, o.a - ov), B = Math.max(.8, o.b - ov), vd = n || barn || o.b < 2.7 ? 0 : o.b < 3.2 ? 1.5 : Math.min(2.4, o.b * .5), gl = vd && f === 1 && r() < .3, K = gl ? B : B - vd, nb = Math.max(2, Math.round(2 * A / 2.9)), ns = Math.max(1, Math.round((K + B) / 3.4)), di = nb >> 1, fh = (top - y0) / f, base = r() < .6 ? L.stone : L.plain;
    // özül
    if (base === L.plain) g.seed = 700; const pc = base === L.stone ? [.86, .84, .8] : CON; for (const [i0, k0, i1, k1] of [[-A, K, A, K], [A, K, A, -B], [A, -B, -A, -B], [-A, -B, -A, K]]) wq(g, o, s, i0, k0, i1, k1, lo, y0, 1, 0, 1, base, pc, .6, .9);
    g.seed = sd; for (let q = 0; q < f; q++) {
      const y = y0 + q * fh, y1 = y + fh, up = q === f - 1;
      // arxa və yan divarlar: seyrək pəncərə
      const bw = r() < .5 ? L.vwin : L.plain, sw = r() < .72 ? L.vwin : L.plain, sw2 = r() < .5 ? L.vwin : L.plain; wq(g, o, s, A, -B, -A, -B, y, y1, Math.max(1, nb >> 1), 0, 1, bw, wc, q ? 1 : .74);
      wq(g, o, s, A, K, A, -B, y, y1, ns, 0, 1, sw, wc, q ? 1 : .74); wq(g, o, s, -A, -B, -A, K, y, y1, ns, 0, 1, sw2, wc, q ? 1 : .74);
      // ön divar
      if (barn) { const w = Math.min(1.35, A * .5); wq(g, o, s, -A, K, -w, K, y, y1, 1, 0, 1, L.plain, wc, .74); wq(g, o, s, w, K, A, K, y, y1, 1, 0, 1, r() < .5 ? L.vwin : L.plain, wc, .74); wq(g, o, s, -w, K, w, K, y + 2.2, y1, 1, .8, 1, L.plain, wc); wq(g, o, s, -w, K, w, K, y, y + 2.2, 1, 0, 1, r() < .5 ? L.gate : L.planks, GATE[(r() * 7) | 0], .8); continue; }
      const bay = i => -A + 2 * A * i / nb, dr = gl ? L.vdoor : f > 1 && !up && r() < .4 ? L.vwin : L.vdoor, wn = gl ? L.vglaz : f > 1 && !up && r() < .35 ? L.plain : L.vwin, tc = gl ? H.gt || (H.gt = [[1, 1, 1], [.75, .95, 1.1], [1.1, .8, .55], [.8, 1, .8]][(r() * 4) | 0]) : wc;
      if (di) wq(g, o, s, bay(0), K, bay(di), K, y, y1, di, 0, 1, wn, tc, vd ? .8 : .74); wq(g, o, s, bay(di), K, bay(di + 1), K, y, y1, 1, 0, 1, dr, wc, .8); if (di + 1 < nb) wq(g, o, s, bay(di + 1), K, bay(nb), K, y, y1, nb - di - 1, 0, 1, wn, tc, vd ? .8 : .74);
    }
    g.seed = 700; const st = P(o, s, -A + 2 * A * (di + .5) / nb, B); let nst = Math.min(6, Math.round((y0 - Z.terr(...st)) / .17));
    if (vd && !gl) { // eyvan: döşəmə, dirəklər, tir, sürahi
      const pt = r(), pk = pt < .45 ? [.045, L.white, [[.24, .13, .09], [.42, .42, .42], [.16, .26, .20]][(r() * 3) | 0]] : pt < .75 ? [.07, L.planks, [1.25, .95, .7]] : [.15, L.plain, [1, .99, .95]], V = B - .1, Y = f > 1 ? y0 + fh : y0, rail = f > 1 || ph > .6 && r() < .7 || r() < .25, rcC = [[1, 1, 1], [.55, .85, 1.3], [1.9, 2.1, 2.2], [.8, 1.4, 1]][(r() * 4) | 0];
      hq(g, o, s, -A, A, K, B, y0, L.plain, CON); wq(g, o, s, -A, B, A, B, lo, y0, 1, 0, .2, base, pc, .6, .9); wq(g, o, s, A, B, A, K, lo, y0, 1, 0, .2, base, pc, .6, .9); wq(g, o, s, -A, K, -A, B, lo, y0, 1, 0, .2, base, pc, .6, .9);
      if (f > 1) { hq(g, o, s, -A, A, K, B, Y, L.planks, [1, .9, .8]); hq(g, o, s, -A, A, K, B, Y - .16, L.planks, [.8, .72, .64], 1); wq(g, o, s, -A, B, A, B, Y - .16, Y, 2, 0, .1, L.planks, [1, .9, .8]); wq(g, o, s, A, B, A, K, Y - .16, Y, 1, 0, .1, L.planks, [1, .9, .8]); wq(g, o, s, -A, K, -A, B, Y - .16, Y, 1, 0, .1, L.planks, [1, .9, .8]); }
      const np = Math.max(2, Math.round(2 * A / 2.8)); for (let i = 0; i <= np; i++) { const q = P(o, s, lerp(-A + .1, A - .1, i / np), V); post(g, q[0], y0, q[1], o.ux, o.uz, top - y0, pk[0], pk[1], pk[2]); }
      { const q = P(o, s, 0, V); g.box(q[0], top - .24, q[1], o.ux, o.uz, A, .2, .07, L.planks, [1.1, .9, .72], 1, true); }
      if (rail) { const w = .85, rq = (i0, i1) => { if (i1 - i0 < .6) return; const n1 = (i1 - i0) / 1.6; wq(g, o, s, i0, V, i1, V, Y + .06, Y + w, n1, 0, 1, L.rail, rcC); wq(g, o, s, i1, V - .03, i0, V - .03, Y + .06, Y + w, n1, 0, 1, L.rail, rcC); }, d0 = -A + 2 * A * di / nb + .4, d1 = -A + 2 * A * (di + 1) / nb - .4; if (f > 1) rq(-A, A); else { rq(-A, d0); rq(d1, A); } for (const i of [-A, A]) { wq(g, o, s, i, V, i, K, Y + .06, Y + w, vd / 1.6, 0, 1, L.rail, rcC); wq(g, o, s, i, K, i, V, Y + .06, Y + w, vd / 1.6, 0, 1, L.rail, rcC); } }
      if (f > 1) { const e = r() < .5 ? -1 : 1, q0 = P(o, s, e * (A + .55), K - .4); if (!Z.inBld(...P(o, s, e * (o.a + 1), 0), .2) && Z.road(...P(o, s, e * (o.a + 1.2), 0), {}).edge > 1.5) { const N = 13, dz = .27; for (let i = 0; i < N; i++) { const q = P(o, s, e * (A + .55), K - (i + .5) * dz + .3); g.box(q[0], lerp(Y - .1, y0 - ph, (i + 1) / N), q[1], o.ux, o.uz, .5, .07, .15, L.plain, CON, 1, true); } } }
    }
    if (nst > 0) for (let i = 0; i < nst; i++) { const q = P(o, s, -A + 2 * A * (di + .5) / nb, (vd && !gl ? B : K) + .16 + i * .3), h = y0 - (i + 1) * (y0 - Z.terr(...st)) / (nst + 1); g.box(q[0], lo, q[1], o.ux, o.uz, .85, h - lo, .16, L.plain, CON, .5); }
  }
  // kiçik tikili: hinlik, odunluq, yay mətbəxi, talvar
  function shed(g, b, o, r, fl) {
    const k = r(), s = fl & 1 ? -1 : 1, mt = k < .34 ? 6 : k < .6 ? 2 : k < .74 ? 7 : k < .88 ? 5 : 8; g.seed = 200 + (mt === 2 || mt === 5 ? mt : 0) * 100 + b.i % 97; const [lo, hi] = seat(o), y = hi + .06, H = 2.05 + r() * .45 + (b.a > 25 ? .3 : 0), A = Math.max(.5, o.a - .18), B = Math.max(.5, o.b - .18), hf = H + B * 2 * .16, [rl, rc] = roofOf(b, r), l = mt === 6 ? L.planks : mt === 7 ? L.corr : L.plain, c = mt === 6 ? WHITE : mt === 7 ? SHEET[(r() * 7) | 0] : mt === 2 ? [.98, .95, .9] : mt === 5 ? [.78, .76, .73] : PAINT[(r() * 9) | 0];
    const V = (i, q, h) => { const p = P(o, s, i, q); return [p[0], h, p[1]]; }, qd = (a, e, d, f, ly, cl, k0 = .75, k1 = 1) => s > 0 ? g.q(a, e, d, f, [0, 0, 1, 1], ly, cl, k0, k1) : g.q(e, a, f, d, [0, 0, 1, 1], ly, cl, k0, k1);
    const open = mt === 8 || b.a > 22 && r() < .3;
    qd(V(A, -B, lo), V(-A, -B, lo), V(-A, -B, y + H), V(A, -B, y + H), l, c); qd(V(A, B, lo), V(A, -B, lo), V(A, -B, y + H), V(A, B, y + hf), l, c); qd(V(-A, -B, lo), V(-A, B, lo), V(-A, B, y + hf), V(-A, -B, y + H), l, c);
    if (open) { qd(V(-A, -B + .02, y), V(A, -B + .02, y), V(A, -B + .02, y + H), V(-A, -B + .02, y + H), l, c.map(v => v * .5)); for (const e of [-1, 1]) if (e > 0) qd(V(A - .02, -B, y), V(A - .02, B, y), V(A - .02, B, y + hf), V(A - .02, -B, y + H), l, c.map(v => v * .5)); else qd(V(-A + .02, B, y), V(-A + .02, -B, y), V(-A + .02, -B, y + H), V(-A + .02, B, y + hf), l, c.map(v => v * .5));
      hq(g, o, s, -A, A, -B, B, y, L.plain, [.5, .45, .38]); const n = Math.max(1, Math.round(A * 2 / 3)); for (let i = 0; i <= n; i++) { const p = P(o, s, lerp(-A + .08, A - .08, i / n), B - .08); post(g, p[0], y, p[1], o.ux, o.uz, hf - .05, .06, L.planks, WHITE); }
      const h = r(); if (B > 1) { const p = P(o, s, A * .35, -B + .75), w = A * .55; g.seed = 1; if (h < .6) wood(g, p[0], y, p[1], o.ux, o.uz, w, 1.2, .5); else g.box(p[0], y, p[1], o.ux, o.uz, w, 1.3, .65, L.veg, [2.3, 1.75, .9], .6); } }
    else { qd(V(-A, B, lo), V(A, B, lo), V(A, B, y + hf), V(-A, B, y + hf), l, c); const w = Math.min(.5, A * .5); qd(V(-w, B + .03, y), V(w, B + .03, y), V(w, B + .03, y + 1.9), V(-w, B + .03, y + 1.9), L.planks, mt === 6 ? [.6, .55, .5] : [1.1, .85, .65]); }
    const e = .22, a0 = V(-o.a - .05, o.b + e, y + hf + .06), a1 = V(o.a + .05, o.b + e, y + hf + .06), a2 = V(o.a + .05, -o.b - .1, y + H - .02), a3 = V(-o.a - .05, -o.b - .1, y + H - .02); if (s > 0) { g.q(a0, a1, a2, a3, [0, 0, 1, 1], rl === L.tile ? L.corr : rl, rc); g.q(a1, a0, a3, a2, [0, 0, 1, 1], L.planks, [.45, .42, .38]); } else { g.q(a1, a0, a3, a2, [0, 0, 1, 1], rl === L.tile ? L.corr : rl, rc); g.q(a0, a1, a2, a3, [0, 0, 1, 1], L.planks, [.45, .42, .38]); }
  }
  // odun qalağı
  const wood = (g, x, y, z, ux, uz, a, h, b) => { g.box(x, y, z, ux, uz, a, h, b, L.planks, [1.25, .98, .74], .6); g.box(x + ux * a * .2, y + h, z + uz * a * .2, ux, uz, a * .7, .18, b * .9, L.planks, [1.15, .92, .72], .6); };

  // ---------- hasarlar. Yazı a→b elədir ki, küçə sol tərəfdə (dz,−dx) qalır
  const lin = (w, a, b) => w.push(...a, ...b);
  function fence(g, C, wires, st, hs, x0, z0, x1, z1) {
    const l0 = Math.hypot(x1 - x0, z1 - z0); if (l0 < .3) return; const n = Math.max(1, Math.round(l0 / 11)), ux = (x1 - x0) / l0, uz = (z1 - z0) / l0, hk = hash(hs, 3), ox = uz, oz = -ux; g.seed = 1; C.segs.push([x0, z0, x1, z1]); C.fn.push([x0, z0, x1, z1, st, st === 6 ? 1.3 : [1.65, 1.85, 1.85, 1.45, 1.6, 1.7][st] + hash(hs, 7) * .3, hs]);
    const lay = [L.plain, L.corr, L.corr, L.planks, L.plain, L.plain][st], col = st === 1 ? [1.05, 1.08, 1.12] : st === 2 ? SHEET[3 + (hk * 4 | 0)] : st === 3 ? WHITE : st === 5 ? PAINT[(hk * 9) | 0] : st === 4 ? [.95, .92, .86] : [.97, .95, .91], h = [1.65, 1.85, 1.85, 1.45, 1.6, 1.7][st] + hash(hs, 7) * .3; if (st === 0) g.seed = 400 + hs % 50; else if (st === 4) g.seed = 600; else if (st === 5) g.seed = 300 + hs % 50;
    if (st === 6) { const m = Math.max(1, Math.round(l0 / 3.2)); let p; for (let i = 0; i <= m; i++) { const x = lerp(x0, x1, i / m), z = lerp(z0, z1, i / m), y = Z.terr(x, z) - .1; post(g, x, y, z, ux, uz, 1.35, .05, L.planks, WHITE); const q = [x, y, z]; if (p) for (const k of [.45, .8, 1.15, 1.35]) lin(wires, [p[0], p[1] + k, p[2]], [q[0], q[1] + k, q[2]]); p = q; } return; }
    for (let i = 0; i < n; i++) {
      const ax = lerp(x0, x1, i / n), az = lerp(z0, z1, i / n), bx = lerp(x0, x1, (i + 1) / n), bz = lerp(z0, z1, (i + 1) / n), ya = Z.terr(ax, az), yb = Z.terr(bx, bz), lo = -.3, U = [0, 0, l0 / n / 3.2, h / 3.2]; g.q([bx, yb + lo, bz], [ax, ya + lo, az], [ax, ya + h, az], [bx, yb + h, bz], U, lay, col, .75, 1); const t = st === 0 || st === 4 || st === 5 ? .1 : .02, cx = ax - ox * t * 2, cz = az - oz * t * 2, dx = bx - ox * t * 2, dz = bz - oz * t * 2; g.q([cx, ya + lo, cz], [dx, yb + lo, dz], [dx, yb + h, dz], [cx, ya + h, cz], U, lay, col, .7, .95);
      if (t > .05) { const sd = g.seed; g.seed = 700; const e = .05, P0 = (x, z, k, y) => [x + ox * k, y, z + oz * k], A = P0(ax, az, e, ya + h), B = P0(bx, bz, e, yb + h), c = P0(bx, bz, -.25, yb + h), d = P0(ax, az, -.25, ya + h), up = p => [p[0], p[1] + .07, p[2]]; g.q(up(B), up(A), up(d), up(c), [0, 0, 2, .1], L.plain, [.84, .82, .78]); g.q(B, A, up(A), up(B), [0, 0, 2, .1], L.plain, [.8, .78, .74]); g.q(d, c, up(c), up(d), [0, 0, 2, .1], L.plain, [.8, .78, .74]); g.seed = sd; }
    }
    if (st === 1 || st === 2) { const m = Math.max(1, Math.round(l0 / 2.6)), c = st === 1 && hk < .7 ? [.40, .23, .15] : [.5, .5, .48]; for (let i = 0; i <= m; i++) { const x = lerp(x0, x1, i / m) + ox * .05, z = lerp(z0, z1, i / m) + oz * .05; post(g, x, Z.terr(x, z) - .2, z, ux, uz, h + .27, .035, L.white, c); } }
    if (st === 3) { for (const k of [.35, 1.1]) { const mx = (x0 + x1) / 2 - ox * .06, mz = (z0 + z1) / 2 - oz * .06; if (l0 < 14) g.box(mx, Z.terr(mx, mz) + k, mz, ux, uz, l0 / 2, .08, .03, L.planks, [.8, .75, .7]); } }
  }
  // alçaq qaz/su borusu, beton dayaqlarda (foto)
  function pipe(g, x0, z0, x1, z1) { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, ox = uz * .45, oz = -ux * .45, n = Math.max(1, Math.round(l / 3.6)); let p; g.seed = 1; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n) + ox, z = lerp(z0, z1, i / n) + oz, y = Z.terr(x, z); if (i < n) post(g, x, y - .1, z, ux, uz, .52, .07, L.plain, [.86, .85, .82]); if (p) { const c = [.50, .36, .17], r = .045, A = [p[0], p[1] + .47, p[2]], B = [x, y + .47, z], v = (q, a, h) => [q[0] + uz * a, q[1] + h, q[2] - ux * a]; g.q(v(B, r, -r), v(A, r, -r), v(A, r, r), v(B, r, r), [0, 0, 1, .1], L.white, c); g.q(v(A, -r, -r), v(B, -r, -r), v(B, -r, r), v(A, -r, r), [0, 0, 1, .1], L.white, c); g.q(v(B, r, r), v(A, r, r), v(A, -r, r), v(B, -r, r), [0, 0, 1, .1], L.white, c); } p = [x, y, z]; } }
  // yerə yatan zolaq: araba girişi, cığır, ləklər
  const mat = (G, x, z, dx, dz, l, w, lay) => { const n = Math.max(1, Math.round(l / 4)), nx = -dz, nz = dx; G.seed = w * 2; for (let i = 0; i < n; i++) { const p = (t, k) => { const X = x + dx * l * t + nx * k * w, Y = z + dz * l * t + nz * k * w; return [X, Z.terr(X, Y) + .075, Y]; }, a = i / n, b = (i + 1) / n; G.q(p(a, -1), p(a, 1), p(b, 1), p(b, -1), [0, 0, 1, 1], lay, WHITE, 1, 1, [0, 1, 0]); const u = G.u, q = u.length - 8; [0, a * l, 1, a * l, 1, b * l, 0, b * l].forEach((v, j) => { u[q + j] = v; }); } };
  // müəssisəyə girən yol üstündə açıq darvaza
  function openGate(g, C, x0, z0, x1, z1, hs) { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, ix = -uz, iz = ux, c = GATE[hs % 7], w = l / 2 - .2; for (const [x, z, s] of [[x0, z0, -1], [x1, z1, 1]]) { const y = Z.terr(x, z); g.seed = 424; g.box(x + ux * s * .22, y - .3, z + uz * s * .22, ux, uz, .22, 2.75, .22, L.plain, [1, .97, .92]); g.seed = 1; const a = [x - ux * s * .06, z - uz * s * .06], b = [a[0] + ix * w, a[1] + iz * w]; if (Z.inBld(...b, .2) || Z.road(...b, {}).edge < .3) continue; for (const [p, q, e] of [[a, b, 0], [b, a, .04 * s]]) g.q([p[0] + ux * e, y + .08, p[1] + uz * e], [q[0] + ux * e, y + .08, q[1] + uz * e], [q[0] + ux * e, y + 2, q[1] + uz * e], [p[0] + ux * e, y + 2, p[1] + uz * e], [0, 0, 1, 1], L.gate, c, .8, 1); C.segs.push([...a, ...b]); } }
  function gate(g, road, C, x0, z0, x1, z1, dep, hs, off) {
    const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, ox = uz, oz = -ux, k = hash(hs, 11), c = GATE[(k * 7) | 0], h = 2.05 + hash(hs, 13) * .3, ya = Z.terr(x0, z0), yb = Z.terr(x1, z1), y = Math.max(ya, yb), pl = hash(hs, 17) < .62; g.seed = 1; C.segs.push([x0, z0, x1, z1]); C.gates.push({ x0, z0, x1, z1, ux, uz, ox, oz, y, h, off, hs });
    const cl = [.92 * c[0] + .02, .92 * c[1] + .02, .92 * c[2] + .02]; g.q([x1, yb + .06, z1], [x0, ya + .06, z0], [x0, y + h, z0], [x1, y + h, z1], [0, 0, 1, 1], L.gate, cl, .8, 1); g.q([x0 - ox * .05, ya + .06, z0 - oz * .05], [x1 - ox * .05, yb + .06, z1 - oz * .05], [x1 - ox * .05, y + h, z1 - oz * .05], [x0 - ox * .05, y + h, z0 - oz * .05], [0, 0, 1, 1], L.gate, cl, .7, .9);
    if (pl) g.seed = 400 + hs % 50; for (const [x, z, s, yy] of [[x0, z0, -1, ya], [x1, z1, 1, yb]]) { const q = pl ? .2 : .05; g.box(x + ux * s * q, yy - .3, z + uz * s * q, ux, uz, q, y - yy + h + (pl ? .55 : .35), pl ? .2 : .05, pl ? L.plain : L.white, pl ? [1, .97, .92] : c, 1); }
    if (hash(hs, 19) < .22) { const e = .55, a = l / 2 + .5, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, t = y + h + .3, p = (i, o, yy) => [mx + ux * i + ox * o, yy, mz + uz * i + oz * o]; g.seed = 1; const R = SHEET[3 + (k * 40 | 0) % 3]; g.q(p(a, e, t), p(-a, e, t), p(-a, 0, t + .35), p(a, 0, t + .35), [0, 0, 1, 1], L.corr, R); g.q(p(-a, -e, t), p(a, -e, t), p(a, 0, t + .35), p(-a, 0, t + .35), [0, 0, 1, 1], L.corr, R); g.q(p(-a, e, t), p(a, e, t), p(a, -e, t), p(-a, -e, t), [0, 0, 1, 1], L.planks, [.6, .55, .5]); }
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; mat(road, mx + ox * off, mz + oz * off, -ox, -oz, off + dep, l / 2 + .25, 9);
  }
  // tərəvəz ləki: şırımlar
  function bed(g, base, x, z, a, w, l, ty) { const dx = Math.cos(a), dz = Math.sin(a), nx = -dz, nz = dx; mat(base, x - dx * l / 2, z - dz * l / 2, dx, dz, l, w / 2, 6); const n = Math.max(2, Math.round(w / .85)); g.seed = 1; const H = [.28, .5, .85, .18][ty], c = [[1.0, 1.25, .75], [.75, 1.05, .6], [1.15, 1.2, .7], [.85, 1.2, .9]][ty], hw = [.24, .2, .22, .28][ty]; for (let i = 0; i < n; i++) { const k = (i + .5) / n * w - w / 2, cx = x + nx * k, cz = z + nz * k, A = [cx - dx * l * .46, cz - dz * l * .46], B = [cx + dx * l * .46, cz + dz * l * .46], ya = Z.terr(...A), yb = Z.terr(...B), v = (p, q, y) => [p[0] + nx * q, y, p[1] + nz * q]; g.q(v(A, hw, ya), v(B, hw, yb), v(B, .03, yb + H), v(A, .03, ya + H), [0, 0, 1, 1], L.veg, c, .6, 1.1); g.q(v(B, -hw, yb), v(A, -hw, ya), v(A, -.03, ya + H), v(B, -.03, yb + H), [0, 0, 1, 1], L.veg, c, .6, 1.1); } }
  // üzüm talvarı: dörd dirək, üstü yarpaq
  function vine(g, x, z, ux, uz, a, b) { const y = Z.terr(x, z), h = 2.35; g.seed = 1; for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) post(g, x + ux * i * a - uz * k * b, y - .1, z + uz * i * a + ux * k * b, ux, uz, h, .035, L.white, [.35, .33, .3]); for (const k of [-1, 0, 1]) g.box(x - uz * k * b, y + h - .05, z + ux * k * b, ux, uz, a + .15, .04, .02, L.white, [.35, .33, .3], 1, true); for (const i of [-1, 0, 1]) g.box(x + ux * i * a, y + h - .01, z + uz * i * a, -uz, ux, b + .15, .035, .018, L.white, [.35, .33, .3], 1, true); }

  W.vk = { P, wq, hq, post, vroof, seat, wood }; // restoran da bunlardan istifadə edir

  // ---------- hissənin həyət işləri (data/s_yard.json)
  W.yards = function (C, key, g, base, road, wires) {
    const D = Z.yard && Z.yard.c[key], [ix, iz] = key.split(',').map(Number), X = Z.X0 + ix * Z.CH, Zz = Z.Z0 + iz * Z.CH; if (D) {
      const f = D.f || [], G = D.g || [], B = D.b || [], V = D.v || []; let x, z;
      for (let i = 0; i < f.length; i += 5) { const s = f[i], st = s & 7, x0 = X + f[i + 1] / 10, z0 = Zz + f[i + 2] / 10, x1 = x0 + f[i + 3] / 10, z1 = z0 + f[i + 4] / 10; fence(g, C, wires, st, s >> 4, x0, z0, x1, z1); if (s & 8) { pipe(g, x0, z0, x1, z1); C.pipes.push([x0, z0, x1, z1]); } }
      for (let i = 0; i < G.length; i += 7) { x = X + G[i + 1] / 10; z = Zz + G[i + 2] / 10; if (!G[i + 5]) openGate(g, C, x, z, x + G[i + 3] / 10, z + G[i + 4] / 10, G[i]); else gate(g, road, C, x, z, x + G[i + 3] / 10, z + G[i + 4] / 10, G[i + 5] / 10, G[i], G[i + 6] / 10); }
      for (let i = 0; i < B.length; i += 6) bed(g, base, X + B[i + 1] / 10, Zz + B[i + 2] / 10, B[i + 3] / 57.3, B[i + 4] / 10, B[i + 5] / 10, B[i]);
      for (let i = 0; i < V.length; i += 4) { x = X + V[i + 1] / 10; z = Zz + V[i + 2] / 10; const a = V[i + 3] / 57.3; if (V[i]) wood(g, x, Z.terr(x, z), z, Math.cos(a), Math.sin(a), 1.5, 1.15, .45); else { vine(g, x, z, Math.cos(a), Math.sin(a), 2.2, 1.5); C.ex.push([x, Z.terr(x, z), z, .92, -a, hash(x | 0, z | 0), 9, 1]); } }
    }
    if (Z.yard) for (const s of Z.yard.i) { const [kd, bx, , p] = s; if (bx[0] > X + Z.CH || bx[2] < X || bx[1] > Zz + Z.CH || bx[3] < Zz) continue; if (kd === 'q') graves(g, p, bx, X, Zz); else if (kd === 'p') pitch(g, base, s, X, Zz); else if (kd === 't') station(g, C, p, bx, X, Zz); }
  };
  const nearE = (p, x, z) => { let d = 1e9; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ax = p[j], az = p[j + 1], dx = p[i] - ax, dz = p[i + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return d; };
  // qəbiristanlıq (xəritədəki real sərhəd): baş daşları qibləyə görə düzülür
  function graves(g, p, bx, X, Zz) {
    const q = 195 * Math.PI / 180, ux = Math.sin(q), uz = -Math.cos(q), vx = -uz, vz = ux, SX = 4.4, SZ = 2.7, cx = X + Z.CH / 2, cz = Zz + Z.CH / 2, a0 = cx * ux + cz * uz, b0 = cx * vx + cz * vz, R = Z.CH * .71, low = W.q === W.Q.low ? .62 : 1; g.seed = 3;
    for (let i = Math.floor((a0 - R) / SZ); i <= (a0 + R) / SZ; i++) for (let j = Math.floor((b0 - R) / SX); j <= (b0 + R) / SX; j++) {
      const h = hash(i, j), h2 = hash(j, i + 7); if (h > (.35 + .75 * hash(i >> 2, j >> 1)) * low) continue; const a = i * SZ + (h2 - .5) * 1.1 + (hash(i >> 3, j) - .5) * 1.2, b = j * SX + (hash(i + 3, j) - .5) * 1.5, x = a * ux + b * vx, z = a * uz + b * vz; if (x < X || x >= X + Z.CH || z < Zz || z >= Zz + Z.CH || x < bx[0] || x > bx[2] || z < bx[1] || z > bx[3] || !Z.inPoly(p, x, z) || nearE(p, x, z) < 2.4 || Z.inBld(x, z, 1.2) || Z.road(x, z, {}).edge < 2) continue;
      const y = Z.terr(x, z) - .12, k = h2 * 5 | 0, c = [[.24, .24, .25], [.42, .41, .39], [.60, .58, .54], [.52, .48, .42], [.13, .13, .14]][k], t = .55 + hash(i, j + 5) * .85; g.box(x, y, z, vx, vz, .05 + (k === 3 ? .05 : 0), t + .12, .28 + (k === 3 ? -.05 : .04), k === 3 ? L.stone : L.white, c, .5); // baş daşı
      if (h2 < .62) g.box(x - vx * 1.15, y, z - vz * 1.15, vx, vz, .98, .26, .40, L.plain, h2 < .3 ? [.55, .54, .52] : [.44, .40, .34], .5);
    }
  }
  // stadion: xətt və qapılar, xəritədəki real sərhəd üzrə
  function pitch(g, base, s, X, Zz) { const [, , o] = s, [x, z, ux, uz, a, b] = o; if (x < X || x >= X + Z.CH || z < Zz || z >= Zz + Z.CH) return; const P2 = (i, k) => [x + ux * i - uz * k, z + uz * i + ux * k]; g.seed = 1; const ln = (i0, k0, i1, k1) => { const A = P2(i0, k0), B = P2(i1, k1), l = Math.hypot(B[0] - A[0], B[1] - A[1]); mat(base, A[0], A[1], (B[0] - A[0]) / l, (B[1] - A[1]) / l, l, .07, 8); }; for (const e of [-1, 1]) { ln(-a, e * b, a, e * b); ln(e * a, -b, e * a, b); const w = Math.min(3.6, b * .5), [gx, gz] = P2(e * a, 0), y = Z.terr(gx, gz); for (const k of [-1, 1]) { const q = P2(e * a, k * w); post(g, q[0], y - .1, q[1], ux, uz, 2.5, .055, L.white, [.95, .95, .93]); const q2 = P2(e * (a + 1.2), k * w); post(g, q2[0], y - .1, q2[1], ux, uz, 1.3, .035, L.white, [.8, .8, .8]); } g.box(gx, y + 2.35, gz, -uz, ux, w + .05, .11, .055, L.white, [.95, .95, .93], 1, true); } ln(0, -b, 0, b); }
  // elektrik yarımstansiyası: portallar, transformatorlar, idarə binası xəritədədir
  function station(g, C, p, bx, X, Zz) { const cx = (bx[0] + bx[2]) / 2, cz = (bx[1] + bx[3]) / 2; if (cx < X || cx >= X + Z.CH || cz < Zz || cz >= Zz + Z.CH) return; g.seed = 1; const ok = (x, z) => Z.inPoly(p, x, z) && nearE(p, x, z) > 4 && !Z.inBld(x, z, 2.5), m = [.60, .62, .63]; for (let i = -2; i <= 2; i++) { const x = cx + i * 9, z = cz; for (const k of [-10, 6]) if (ok(x, z + k)) { const y = Z.terr(x, z + k); post(g, x, y - .1, z + k, 1, 0, 8, .14, L.white, m); g.box(x, y + 7.6, z + k, 1, 0, 4.4, .25, .12, L.white, m, 1, true); for (const e of [-3, 0, 3]) post(g, x + e, y + 6.5, z + k, 1, 0, 1.1, .07, L.white, [.42, .26, .18]); C.trunks.push([x, z + k, .2]); } if (i % 2 === 0 && ok(x, z - 2)) { const y = Z.terr(x, z - 2); g.box(x, y, z - 2, 1, 0, 1.5, .5, 1.1, L.plain, CON); g.box(x, y + .5, z - 2, 1, 0, 1.15, 2, .75, L.white, [.46, .50, .50]); for (const e of [-1.4, 1.4]) g.box(x + e, y + .7, z - 2, 1, 0, .16, 1.5, .7, L.corr, [.9, .95, .95]); for (const e of [-.6, 0, .6]) post(g, x + e, y + 2.5, z - 2, 1, 0, .8, .06, L.white, [.45, .25, .17]); C.segs.push([x - 1.6, z - 2, x + 1.6, z - 2]); } } }
}
