// Sürücülərin davranışı: oyunçunun hara gedəcəyini 3,5 saniyə qabaqcadan hesablayır, vaxtında əyləc verir, yana çəkilir,
// marqat və sirenə yol verir, təhlükəli vəziyyətdə siqnal verib fara ilə xəbərdar edir
const Drv = { hear: false, horn: 0, lit: 0, say: null };
{
  const D = Drv, K = 46, NJ = 14, NI = 20, TS = .25, F = n => new Float32Array(n + 2);
  const X = F(K), Y = F(K), HX = F(K), HZ = F(K), o1 = {}, o2 = {}, rd = {}; let n = 0, st = 2, sayT = 0;
  const me = { r: .9, L: 4.5, h: 1.3, v: 0, a: 0, hx: 0, hz: -1, x: 0, z: 0, pv: 0, ok: 0 }, mk = m => ({ fx: F(m), fz: F(m), bx: F(m), bz: F(m), x: F(m), z: F(m), hx: F(m), hz: F(m) }), J = mk(NJ), I = mk(NI);
  D.me = me; D.reset = () => { me.ok = 0; D.horn = 0; sayT = 0; };
  const putJ = (B, j, x, z, hx, hz) => { B.x[j] = x; B.z[j] = z; B.hx[j] = hx; B.hz[j] = hz; const c = me.cz, h = me.h; B.fx[j] = x + hx * (h - c); B.fz[j] = z + hz * (h - c); B.bx[j] = x - hx * (h + c); B.bz[j] = z - hz * (h + c); };
  // oyunçunun yaxın 3,5 saniyəsi: yolla düz gedirsə yol boyu, dönürsə sükana görə
  D.look = function (P, dt) {
    const s = P.s, hx = -Math.sin(P.yaw), hz = -Math.cos(P.yaw), v = P.vx * hx + P.vz * hz, far = Math.hypot(P.x - me.x, P.z - me.z) > 12; const kt = P.plow ? Kotan.tail - .2 : P.tow ? Tir.tail(P) : 0; me.r = s.W / 2; me.L = s.L + kt; me.h = me.L / 2 - me.r; me.cz = (s.cz || 0) - kt / 2; me.hx = hx; me.hz = hz; me.x = P.x; me.z = P.z;
    if (!me.ok || far) { me.a = 0; me.ok = 1; } else if (dt > 0) me.a += (clamp((v - me.pv) / dt, -9, 3.5) - me.a) * Math.min(1, dt * 7); me.pv = me.v = v;
    let E = null, d = 1, s0 = 0, l0 = 0, lv = 0; if (v > 1.5) { Z.road(P.x, P.z, rd, true); const e = rd.e; if (e && rd.d < e.w / 2 + .8) { s0 = e.s[rd.k] + rd.t * (e.s[rd.k + 1] - e.s[rd.k]); Z.at(e, s0, o1); const q = o1.dx * hx + o1.dz * hz; d = q < 0 ? -1 : 1; Z.at(e, s0 + d * 7, o2); const cu = (o1.dz * o2.dx - o1.dx * o2.dz) * v / 7; // yolun öz döngəsi
      if (Math.abs(q) > .93 && Math.abs(P.r - cu) < .22) { E = e; l0 = ((P.x - o1.x) * -o1.dz + (P.z - o1.z) * o1.dx) * d; lv = (hx * -o1.dz + hz * o1.dx) * d * v; } } }
    let E2 = null, d2 = 1; if (E) { const ni = d > 0 ? E.b : E.a, rem = d > 0 ? E.len - s0 : s0; if (rem < v * 3.6 + 4) { Z.at(E, d > 0 ? E.len : 0, o1); let b = .72; for (const i of Z.nodes[ni].e) { const e = Z.edges[i]; if (e === E) continue; const k = e.a === ni ? 1 : -1; Z.at(e, k > 0 ? 0 : e.len, o2); const q = (o1.dx * o2.dx + o1.dz * o2.dz) * k * d; if (q > b) { b = q; E2 = e; d2 = k; } } } }
    let yw = P.yaw, x = P.x, z = P.z, u = v; for (let j = 0; j <= NJ; j++) { const t = j * TS;
      if (E) { const te = me.a < -.3 ? Math.min(t, v / -me.a) : t, S = v * te + .5 * clamp(me.a, -9, 1.5) * te * te, q = s0 + d * S, ov = q > E.len ? q - E.len : q < 0 ? -q : 0, lo = clamp(l0 + lv * Math.min(t, 1.3), -E.w / 2 - 1.2, E.w / 2 + 1.2); let dd = d; if (ov && E2) { Z.at(E2, d2 > 0 ? ov : E2.len - ov, o1); dd = d2; } else Z.at(E, q, o1); const ax = o1.dx * dd, az = o1.dz * dd, xs = ov && !E2 ? ov : 0; putJ(J, j, o1.x - az * lo + ax * xs, o1.z + ax * lo + az * xs, ax, az); }
      else { putJ(J, j, x, z, -Math.sin(yw), -Math.cos(yw)); u = v >= 0 ? Math.max(0, v + me.a * (t + TS)) : v; yw += P.r * Math.exp(-t / 1.6) * TS; x -= Math.sin(yw) * u * TS; z -= Math.cos(yw) * u * TS; } }
    if (E) putJ(J, 0, P.x, P.z, hx, hz);
    // niyyət: marqat vuranda yolun qabaqda ona lazım olan hissəsi
    if (D.want) { let y = P.yaw, a = P.x, b = P.z; const k = Math.tan(clamp(P.steer || 0, -.6, .6)) / s.wb; for (let j = 0; j <= NI; j++) { putJ(I, j, a, b, -Math.sin(y), -Math.cos(y)); const m = Math.max(1.4, v * TS); y += k * m * Math.exp(-j / 9); a -= Math.sin(y) * m; b -= Math.cos(y) * m; } }
  };
  // maşının qarşıdakı yolu (zolaq, növbəti küçə, sonra düz)
  D.path = function (c, soft) {
    const E = c.e, L = clamp(12 + c.v * 1.2 + c.v * c.v / 8, 16, 95), of = c.oft ?? c.off, ta = soft ? 1.4 : 3 + c.v * .7; st = Math.max(1.4, L / K); n = Math.min(K, Math.ceil(L / st)); const rem = c.d > 0 ? E.len - c.s : c.s; Z.at(E, c.s, o1); const ex = c.x - (o1.x - o1.dz * c.d * c.off), ez = c.z - (o1.z + o1.dx * c.d * c.off);
    for (let k = 0; k <= n; k++) { const u = k * st; let ax, az, x, z, q; if (u <= rem) { Z.at(E, c.s + c.d * u, o1); ax = o1.dx * c.d; az = o1.dz * c.d; q = of + (c.off - of) * Math.exp(-u / ta); x = o1.x - az * q; z = o1.z + ax * q; } else if (!c.nx) { n = Math.max(1, k - 1); break; } else { const N = c.nx, e = N.e, w = u - rem, m = Math.min(w, e.len); Z.at(e, N.d > 0 ? m : e.len - m, o1); ax = o1.dx * N.d; az = o1.dz * N.d; q = e.ow ? 0 : e.w / 4; x = o1.x - az * q + ax * (w - m); z = o1.z + ax * q + az * (w - m); } const f = Math.exp(-u / 5); X[k] = x + ex * f; Y[k] = z + ez * f; HX[k] = ax; HZ[k] = az; }
    return n * st;
  };
  // yolun hansı metrində bu cismə toxunur; -1: toxunmur
  let tk = 0, te = 0; const touch = (ax, az, bx, bz, w, end) => { let p = 1e9, pk = 0; for (let k = 0; k <= n;) { const d = segDist(X[k], Y[k], ax, az, bx, bz); if (d < w) { const a = k && pk === k - 1 && p < 1e8 ? (k - 1 + (p - w) / Math.max(1e-3, p - d)) * st : k * st; tk = k; if (end) { let q = k; while (q < n && segDist(X[q + 1], Y[q + 1], ax, az, bx, bz) < w) q++; te = q * st; } return a; } p = d; pk = k; k += Math.max(1, Math.floor((d - w) / st)); } return -1; };
  // qabaqdakına görə icazəli sürət: A ara məsafə, u onun sürəti
  const follow = (A, u, g0, b = 3) => { const q = A - g0 - .8 * u; return q > 0 ? Math.sqrt(u * u + 2 * b * q) : Math.max(0, u + q * .6); };
  // geri çəkilmək üçün arxada yer varmı
  const back = (c, h, fx, fz, rx, rz) => { const r = c.d > 0 ? c.s : c.e.len - c.s; if (r < 5) return false; for (const o of Traffic.cars) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z, f = dx * fx + dz * fz; if (f < 0 && f > -h * 2 - 6.5 && Math.abs(dx * rx + dz * rz) < 2) return false; } return true; };
  D.lim = (E, w) => E.w / 2 - w + (E.walk ? -.05 : .2);
  const clear = (c, t, w) => { if (c.e.ow || t - w > -.25) return true; for (const o of Traffic.cars) if (o !== c && o.mode === 'drive' && o.e === c.e && o.d !== c.d && (o.s - c.s) * c.d > -6 && (o.s - c.s) * c.d < 55) return false; return true; };

  D.clear = clear;
  // yol kənarında qoyulmuş kuzanın yanından keçmək üçün lazım olan yerdəyişmə
  const kzOff = (c, o, E, w) => { if (E.ow) return null; let m = 9; const s = Math.sin(o.yaw), k = Math.cos(o.yaw), dx = o.x - c.x, dz = o.z - c.z; if (Math.hypot(dx, dz) > 34 + c.v) return null; Z.at(E, c.s, o1); const ax = o1.dx * c.d, az = o1.dz * c.d; for (const f of [-5.5, 0, 5.5]) { const x = o.x + s * f - o1.x, z = o.z + k * f - o1.z; m = Math.min(m, x * -az + z * ax); } const t = m - o.sp.W / 2 - w - .35; return t < E.w / 4 && t > -D.lim(E, w) - .4 && clear(c, t, w) ? t : null; };
  // digər maşınlar
  D.others = function (c, R, w, h, Lp, fx, fz, rx, rz) {
    const E = c.e; for (const o of Tir.list.length ? Traffic.cars.concat(Tir.obs()) : Traffic.cars) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z; const kz = o.kz ? 6 : 0; if (Math.abs(dx) > Lp + 6 + kz || Math.abs(dz) > Lp + 6 + kz) continue; const f = dx * fx + dz * fz; if (f < .5 - kz) continue; const q = o.sp || CARS[o.type], wo = q.W / 2, ho = q.L / 2 - wo, l = dx * rx + dz * rz, mv = o.mode === 'drive' && o.po?.k !== 'stop' || o.mode === 'cop', ox = -Math.sin(o.yaw), oz = -Math.cos(o.yaw);
      if (kz && !mv) { const h = kzOff(c, o, E, w); if (h !== null) R.off = Math.min(R.off, h); }
      if (!mv && f < 15 + c.v * 1.7 && l > -.6 && l < 3) R.off = Math.min(R.off, E.ow ? -1.1 : .1);
      if (mv && E.w < 5.8 && f < 42 && Math.abs(l) < 3.2 && ox * fx + oz * fz < -.5) R.off = Math.max(R.off, Math.min(D.lim(E, w), E.w / 4 + .4)); // dar yolda qarşılaşanda hərə öz sağına sıxılır
      const jam = mv && (c.st > 4 && o.st > 3 && c.id > o.id || c.st > 9 && Math.abs(o.v) < .6 && !(o.st > 3)), a = touch(o.x + ox * ho, o.z + oz * ho, o.x - ox * ho, o.z - oz * ho, w + wo + (jam ? c.st > 9 ? -1.5 : -.6 : .1)); if (a < 0) continue; const u = mv ? (ox * HX[tk] + oz * HZ[tk]) * o.v : 0; R.vt = Math.min(R.vt, u < -.5 ? follow((a - h) * .5, 0, 1.6) : follow(a - h, Math.max(0, u), 1.7)); }
  };

  // oyunçu
  D.meet = function (c, R, now, dt, w, h, fx, fz, rx, rz) {
    const E = c.e, dx = me.x - c.x, dz = me.z - c.z, dist = Math.hypot(dx, dz), f = dx * fx + dz * fz, l = dx * rx + dz * rz, hd = me.hx * fx + me.hz * fz, lim = D.lim(E, w); R.need = 0; if (dist > 125) { c.wt = 0; c.yl = 0; return; }
    const hw = w + me.r + .2, by = c.by > now; let need = 0, jc = -1, kc = 0, A0 = -99, k0 = 0, av = 0; const ve = Math.max(c.v, 2.5);
    if (f > -.5) for (let j = 0; j <= NJ; j++) { const t = j * TS, xs = Math.abs(J.hx[j] * fz - J.hz[j] * fx), a = touch(J.fx[j], J.fz[j], J.bx[j], J.bz[j], by ? hw - .12 : hw + xs * .1 * t, true); if (a < 0) continue; const A = a - h; if (!j) { A0 = A; k0 = tk; } const x = ve * t, g = .5 + (xs > .4 ? .35 : .15) * t; if (x <= A - g || x >= te + h + .4 + .2 * t) continue; if (jc < 0) { jc = j; kc = tk; av = Math.max(.05, A - Math.min(g, 1)); } const q = hd < -.3 ? av : Math.max(.05, A - Math.min(g, 1)); let b = t > .05 ? 2 * (ve * t - q) / (t * t) : 99; if (ve - b * t < 0) b = ve * ve / (2 * q); if (b > need) need = b; }
    const still = Math.abs(me.v) < .6;
    if (A0 > -90 && f > .5) { const u = (me.hx * HX[k0] + me.hz * HZ[k0]) * me.v; if (!by) R.vt = Math.min(R.vt, u < -.5 ? follow(A0 * c.v / (c.v - u + .1), 0, 2.5) : follow(A0, Math.max(0, u), still ? c.go && c.wt < 9 || hd < .3 && c.wt > 4 ? 6 : 3.4 : 1.8, 3.4)); c.go = 0;
      if (still && A0 < 34) { // dayanmış oyunçunu qarşı tərəf boşdursa ehtiyatla dolanır
        const sx = -HZ[k0], sz = HX[k0], on = k0 * st <= (c.d > 0 ? E.len - c.s : c.s), pl = (me.x - X[k0]) * sx + (me.z - Y[k0]) * sz + (c.oft ?? c.off), hf = me.r + Math.abs(me.hx * sx + me.hz * sz) * me.h, a = pl - hf - w - .4, b = pl + hf + w + .4, t = b <= lim ? b : a >= -lim ? a : null; if (A0 < 8 && c.v < .6) c.wt = (c.wt || 0) + dt; c.go = on && t !== null; if (c.go && !by && (t > E.w / 4 - 1.3 && A0 > 5 || c.wt > (A0 > 5 ? 1.6 : 4)) && clear(c, t, w)) { if (A0 > 4.8) { c.by = now + .6; c.bo = t; c.bt = now + 14; } else if (!(c.rv > now) && back(c, h, fx, fz, rx, rz)) c.rv = now + 3.5; } else if (!c.go && hd < .3 && c.wt > 4 && A0 < 4.4 && !(c.rv > now) && back(c, h, fx, fz, rx, rz)) c.rv = now + 3; if (c.rv > now && A0 > 5.4) c.rv = 0; }
      if (c.v < .6 && Math.abs(u) < .5 && A0 < 8 && !by) { c.block += dt; if (c.block > 3.5) { D.toot(c, .28, 0, 1); c.block = -1.5 - Math.random() * 3; } } } else { c.block = Math.min(c.block, 0); if (!by) c.wt = 0; }
    if (c.by > now) { const al = Math.abs(f) < h + me.h + 1.8; if (f > -h - me.h - 2.2 && f < 26 && (still || al && Math.abs(me.v) < 5) && (al || clear(c, c.bo, w)) && now < c.bt) c.by = now + .4; if (al && f > 0 && D.gap(c.x, c.z, c.yaw, w, h) < .16 && c.v < .5 && !(c.rv > now) && back(c, h, fx, fz, rx, rz)) { c.rv = now + 1.3; c.bt += 2; } } if (c.by > now) { R.off = c.bo; R.vt = Math.min(R.vt, 3.2); c.ind = c.bo < c.off ? -1 : 1; }
    // yola çıxmağa hazırlaşan maşının yanından ehtiyatla keçir
    if (A0 < -90 && f > 0 && Math.abs(me.v) < 5 && dist < 60) { const e = 4.5 + Math.max(0, me.v) * 1.4, a = touch(J.fx[0], J.fz[0], J.fx[0] + me.hx * e, J.fz[0] + me.hz * e, w + me.r); if (a >= 0 && Math.abs(me.hx * HZ[tk] - me.hz * HX[tk]) > .45) R.vt = Math.min(R.vt, Math.max(6, Math.sqrt(12 * Math.max(0, a - h - 1)) * .92)); }
    if (hd < -.5 && f > 0 && f < 46 && E.w < 6.4 && Math.abs(l) < 4) R.off = Math.max(R.off, Math.min(lim, E.w / 4 + .45));
    // marqat və siren
    if (c.yl > now && now > c.yd) { const same = hd > .4; if (same && f > h + me.h + 4) c.yl = Math.min(c.yl, now + .3); else if (same && f < h + 6) { R.off = lim; c.ind = 1; if (!c.yr) R.vt = Math.min(R.vt, clamp(me.v * .5, 3.2, 7)); } else if (!c.yr) { if (hd < -.4) R.off = Math.max(R.off, lim - .05); if (f > -1) { let m = 1e9; for (let j = 0; j <= NI; j++) { const a = touch(I.fx[j], I.fz[j], I.bx[j], I.bz[j], hw); if (a >= 0) m = Math.min(m, a - h); } if (m < 1e8 && !(hd < -.7 && E.w > 5)) R.vt = Math.min(R.vt, Math.sqrt(7 * Math.max(0, m - 1.6))); else if (hd < -.4) R.vt = Math.min(R.vt, Math.max(5, c.v * .8)); } } if (!c.ys && c.v > 0) { c.ys = 1; if (same && !c.yr && f < 0 && D.say && now > sayT && !D.siren) { sayT = now + 8; D.say(); } } } else if (c.ys && now >= c.yl) { c.ys = 0; c.yr = 0; if (hd > .4) c.it = now + 1.4; }
    if (c.it > now) c.ind = -1;
    // təhlükə: sərt əyləc, yana çəkilmə, siqnal
    if (!by && !still && (need > 5 || jc >= 0 && hd < -.3 && jc < 12)) { const q = Math.min(NJ, jc + 2), la = (J.x[q] - X[kc]) * -HZ[kc] + (J.z[q] - Y[kc]) * HX[kc]; if (hd < -.3 || la < 0) c.sw = lim; else { const t = Math.max(-lim, c.off - 1.5); c.sw = clear(c, t, w) ? t : c.off; } c.swT = now + .9; } if (c.swT > now && c.by <= now) { R.off = c.sw; R.quick = 1; }
    R.need = need; const near = jc >= 0 && jc * TS < 2.3; if (near && (need > 4.3 && c.v > 2.5 || hd < -.3 && c.v > 1 && me.v > 3 && (need > 3 || jc < 6))) { c.hz = (c.hz || 0) + dt; if (c.hz > .1) D.toot(c, clamp(.4 + need * .07, .5, 1.1), hd < .5); } else c.hz = 0;
    if (c.v < 1 && dist < 10 && !still && D.gap(c.x, c.z, c.yaw, w, h, 3) < .12 && D.gap(c.x, c.z, c.yaw, w, h) > .1) D.toot(c, .6, hd < .5); // üstünə gələndə xəbərdar edir
  };
  // son sipər: maşın öz hərəkəti ilə oyunçuya toxunmur
  D.gap = function (x, z, yaw, w, h, j = 0) { const a = J.fx[j], b = J.fz[j], c = J.bx[j], d = J.bz[j], s = Math.sin(yaw), k = Math.cos(yaw); let m = 1e9; for (const f of [h, h * .33, -h * .33, -h]) m = Math.min(m, segDist(x - s * f, z - k * f, a, b, c, d)); m -= w + me.r; if (Tir.list.length) for (const f of [h, 0, -h]) m = Math.min(m, Tir.gap(x - s * f, z - k * f) - w); return m; };

  // marqat: qabaqdakı maşınlar gördükdən 0,4–0,9 s sonra yol verir
  D.flash = function (now, range = 75, siren) {
    D.want = now + 7; for (const c of Traffic.cars) { if (c.mode !== 'drive' || c.cop || c.po) continue; const dx = c.x - me.x, dz = c.z - me.z, f = dx * me.hx + dz * me.hz, l = Math.abs(dx * -me.hz + dz * me.hx); if (f < -3 || f > (siren && c.vio ? 28 : range) || l > 9 + f * .55) continue; // pozucu sireni yalnız yaxında başa düşür
      if (!(c.yl > now)) { c.yd = now + (siren ? .15 : .35 + Math.random() * .5); c.ys = 0; } c.yr = 0; c.yl = Math.max(c.yl || 0, now + (siren ? 2.4 : 6.5)); }
  };
  // siqnal: zolaqdakı ən yaxın maşın bir az sağa sıxılır
  D.beep = function (now) { let b = null, bd = 30; for (const c of Traffic.cars) { if (c.mode !== 'drive' || c.cop) continue; const dx = c.x - me.x, dz = c.z - me.z, f = dx * me.hx + dz * me.hz; if (f > 0 && f < bd && Math.abs(dx * -me.hz + dz * me.hx) < 2.2 && -Math.sin(c.yaw) * me.hx - Math.cos(c.yaw) * me.hz > .6) { bd = f; b = c; } } if (b && !(b.yl > now)) { b.yl = now + 3.5; b.yd = now + .4; b.yr = 1; b.ys = 0; } };
  // maşının siqnalı; fl: uzaq işıqla birlikdə, two: qısa-qısa
  D.toot = function (c, dur, fl, two) { const now = Traffic.t; if (now < (c.tt || 0)) return; c.tt = now + (two ? 1.2 : 2.4); D.n = (D.n || 0) + 1; if (fl) c.ff = now; if (!D.hear) return; const dx = c.x - me.x, dz = c.z - me.z, d = Math.hypot(dx, dz), g = Math.pow(clamp(1.08 - d / 95, 0, 1), 1.7), p = d > 1 ? clamp((dx * -me.hz + dz * me.hx) / d, -1, 1) * .8 : 0; if (g > .02) { Snd.toot(c.type, g, p, dur); if (two) Snd.toot(c.type, g, p, dur * 1.3, .42); } };
}
