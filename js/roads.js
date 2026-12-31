// Əsas yolların yararsız asfaltı: yamaqlar, çuxurlar, qırıq kənarlar.
// Eyni siyahı həm çəkilir (W.scars), həm də maşının asqısına təsir edir (Z.bump).
{
  const W = World, wave = (s, k) => { const i = Math.floor(s), f = s - i, u = f * f * (3 - 2 * f); return lerp(hash(i, k), hash(i + 1, k), u); };
  // yolun yararsızlıq dərəcəsi 0..1: Zaqatala–Əliabad və cənub yolları tam, şəhərin əsas küçələri mərkəzə doğru azalır
  Z.wear = function (E, x, z) {
    if (E.surf || E.c > 4) return 0; if (E.S) return E.c <= 2 ? 1 : E.c === 3 ? .8 : .7; if (E.c > 2) return 0;
    return clamp(.4 + (Math.hypot(x - 300, z + 60) - 450) / 1500 * .5, .4, .9);
  };
  // siyahı: [növ 20 yamaq | 21 çuxur | 22 qırıq kənar, s, o, yarım en, yarım uzunluq, toxum 0..1, dərinlik m]
  Z.scars = function (E) {
    if (E.sc) return E.sc; const L = E.sc = [], b0 = E.wr = Z.wear(E, E.x[E.n >> 1], E.z[E.n >> 1]); if (!b0 || E.len < 14) return L;
    const r = rng(E.i * 7919 + 13), hw = E.w / 2, two = !E.ow && E.w > 5.2, ln = two ? hw / 2 : 0, e0 = hw + 1.5, k = E.i & 1023, br = s => { let a = 0, b = E.n - 1; while (b - a > 1) { const m = a + b >> 1; if (E.s[m] <= s) a = m; else b = m; } return E.br[a] || E.br[Math.max(0, a - 1)] || E.br[Math.min(E.n - 2, a + 1)]; };
    const put = (t, s, o, a, l, d = 0) => { if (s - l < e0 || s + l > E.len - e0) return; if (t > 20 && br(s)) return; L.push([t, s, o, a, l, r(), d]); };
    const track = () => (two ? (r() < .5 ? -1 : 1) * ln : 0) + (r() < .5 ? -.78 : .78) + (r() - .5) * .5;
    for (let s = e0; s < E.len - e0; s += 10) {
      const bad = b0 * (.25 + 1.5 * wave(s / 85 + k * 3.7, 41) * wave(s / 31 + k, 43) * 2), n = q => Math.floor(q * bad + r());
      if (r() < .13 * bad) put(20, s + r() * 10, two ? (r() < .5 ? -1 : 1) * ln : 0, (two ? hw / 2 : hw) - .12, 5 + r() * 11); // zolaq boyu köhnə örtük
      if (r() < .07 * bad) put(20, s + r() * 10, 0, hw - .05, .4 + r() * .5); // köndələn qazıntı
      for (let i = n(2.7); i > 0; i--) { const big = r() < .3, a = big ? .7 + r() * .8 : .3 + r() * .45, l = big ? 1.2 + r() * 3.2 : .35 + r() * .9; put(20, s + r() * 10, clamp(track(), -hw + a, hw - a), a, l); }
      if (r() < .85 * bad) { const c = s + r() * 10, o = track(), m = 1 + Math.floor(r() * r() * 5); for (let i = 0; i < m; i++) { const a = i ? .12 + r() * .16 : .2 + r() * .32; put(21, c + (i ? (r() - .5) * 2.6 : 0), clamp(o + (i ? (r() - .5) * 1.1 : 0), -hw + a + .2, hw - a - .2), a, a * (.85 + r() * .8), .028 + a * .09); } }
      if (!E.walk) for (const g of [-1, 1]) for (let i = n(.55); i > 0; i--) put(22, s + r() * 10, g * (hw - .04 - r() * .06), .18 + r() * .42, .4 + r() * 1.5, .03);
    }
    L.sort((a, b) => a[0] - b[0]); const B = E.sb = []; for (const q of L) { const R = q[4] + .4; for (let i = Math.floor((q[1] - R) / 4); i <= Math.floor((q[1] + R) / 4); i++) (B[i] || (B[i] = [])).push(q); }
    return L;
  };
  // təkərin altındakı hündürlük fərqi (m): çuxur aşağı, yamaq bir az yuxarı, ümumi dalğalanma
  Z.bump = function (E, k, t, x, z, px, pz) {
    const L = Z.scars(E); if (!E.wr) return 0; const s = E.s[k] + t * (E.s[k + 1] - E.s[k]), o = (x - px) * E.nx[k] + (z - pz) * E.nz[k]; let h = E.wr * ((wave(s / 2.6 + (o > 0 ? 40 : 0), 45) - .5) * .014 + (wave(s / .9 + (o > 0 ? 90 : 0), 46) - .5) * .005);
    const B = E.sb && E.sb[Math.floor(s / 4)]; if (B) for (const q of B) { const a = Math.abs(o - q[2]), l = Math.abs(s - q[1]); if (q[0] === 20) { const e = Math.min(q[3] - a, q[4] - l); if (e > -.15) h += .010 * clamp((e + .15) / .3, 0, 1); } else { const u = Math.hypot(a / (q[3] + .2), l / (q[4] + .2)); if (u < 1) h -= q[6] * (.5 + .5 * Math.cos(Math.PI * u * u)); } }
    return h;
  };
  // hissədəki seqmentlərə düşən zədələri yol səthinin üstünə çəkir (hər hissə yalnız öz seqmentlərini)
  W.scars = function (g, E, l, L = Z.scars(E)) {
    if (!L.length) return; const s0 = E.s[l[0]], s1 = E.s[l[l.length - 1] + 1], G = Z.G || {};
    for (const q of L) { const m = q[0] === 20 ? 1 : 1.4, a = q[3] * m, h = q[4] * m; if (q[1] + h < s0 || q[1] - h > s1) continue;
      for (const i of l) { const A = E.s[i], B = E.s[i + 1], v0 = Math.max(A, q[1] - h), v1 = Math.min(B, q[1] + h); if (v1 - v0 < .01) continue; const D = B - A, P = (v, o) => { const t = (v - A) / D, x = lerp(E.x[i], E.x[i + 1], t) + lerp(E.nx[i], E.nx[i + 1], t) * o, z = lerp(E.z[i], E.z[i + 1], t) + lerp(E.nz[i], E.nz[i + 1], t) * o; return [x, Z.base(x, z) + .034, z]; };
        const o0 = q[0] === 22 ? Math.max(q[2] - a, -E.w / 2 - .02) : q[2] - a, o1 = q[0] === 22 ? Math.min(q[2] + a, E.w / 2 + .02) : q[2] + a, p = [P(v0, o0), P(v0, o1), P(v1, o1), P(v1, o0)], e = [(p[1][1] - p[0][1]) / (o1 - o0), (p[3][1] - p[0][1]) / (v1 - v0)], nx = E.nx[i], nz = E.nz[i], fx = (E.x[i + 1] - E.x[i]) / D, fz = (E.z[i + 1] - E.z[i]) / D, X = -(nx * e[0] + fx * e[1]), Y = -(nz * e[0] + fz * e[1]), n = Math.hypot(X, 1, Y), N = [X / n, 1 / n, Y / n], b = g.p.length / 3, c = [q[3], q[4], q[5]], U = [[o0, v0], [o1, v0], [o1, v1], [o0, v1]];
        g.seed = E.w; p.forEach((w, k) => g.v(...w, ...N, U[k][0] - q[2], U[k][1] - q[1], q[0], c)); g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    }
  };
}
