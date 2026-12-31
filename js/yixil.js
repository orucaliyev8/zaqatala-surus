// Vurulan adamın yıxılması: oynaqları olan bədən (17 nöqtə), maşının real forması ilə toqquşma, yerdə sürtünmə, sonra ayağa qalxma
const Yixil = { list: [] };
{
  const Y = Yixil, BN = 53, V3 = () => new THREE.Vector3(), Q4 = () => new THREE.Quaternion();
  // nöqtələr: sümük, radius, 1/kütlə
  const H = 0, N = 1, M = 2, LS = 3, LE = 4, LW = 5, RS = 6, RE = 7, RW = 8, LH = 9, LK = 10, LA = 11, LT = 12, RH = 13, RK = 14, RA = 15, RT = 16, NP = 17;
  const BO = [6, 5, 3, 8, 9, 10, 27, 28, 29, 45, 46, 47, 48, 49, 50, 51, 52], RD = [.115, .075, .105, .088, .052, .045, .088, .052, .045, .102, .062, .052, .036, .102, .062, .052, .036], IM = [.9, .6, .42, .6, 1.3, 1.9, .6, 1.3, 1.9, .5, .95, 1.4, 2, .5, .95, 1.4, 2];
  const ROD = [[LS, LE], [LE, LW], [RS, RE], [RE, RW], [LH, LK], [LK, LA], [RH, RK], [RK, RA], [LA, LT], [RA, RT], [LS, RS], [LH, RH], [N, LS], [N, RS], [N, H], [M, LH], [M, RH], [M, LS], [M, RS], [M, N]];
  const SOFT = [[LS, LH, .10], [RS, RH, .10], [LS, RH, .08], [RS, LH, .08], [H, M, .10], [LK, LT, .06], [RK, RT, .06]];
  const MIN = [[H, LS, .20], [H, RS, .20], [H, M, .40], [LE, M, .22], [RE, M, .22], [LW, M, .19], [RW, M, .19], [LW, LS, .24], [RW, RS, .24], [LK, RK, .15], [LA, RA, .13], [LA, LH, .40], [RA, RH, .40], [LK, N, .40], [RK, N, .40], [LW, H, .17], [RW, H, .17], [LE, RE, .30], [LW, RW, .10]], MAX = [[LK, RK, .74], [LA, RA, 1.06], [LE, LH, .62], [RE, RH, .62], [LK, LS, .98], [RK, RS, .98]];
  const W = () => People.dbg.W, X = () => People.dbg.X, q0 = Q4(), q1 = Q4(), q2 = Q4(), a = V3(), b = V3(), c = V3(), Up = new THREE.Vector3(0, 1, 0), m4 = new THREE.Matrix4();
  const at = (r, i, o) => o.set(r.p[i * 3], r.p[i * 3 + 1], r.p[i * 3 + 2]);
  // iki istiqamətdən dönmə: sol tərəf x, yuxarı y
  const ex = V3(), ey = V3(), ez = V3(), basis = (l, r, up, q) => { ex.copy(l).sub(r).normalize(); ez.copy(ex).cross(up).normalize(); ey.copy(ez).cross(ex); return q.setFromRotationMatrix(m4.makeBasis(ex, ey, ez)); };
  const t0 = V3(), t1 = V3(), t2 = V3(), t3 = V3(), frames = (r, P, C) => { at(r, LH, t0); at(r, RH, t1); at(r, M, t2); c.copy(t0).add(t1).multiplyScalar(-.5).add(t2); basis(t0, t1, c, P); at(r, LS, t0); at(r, RS, t1); at(r, N, t3); c.copy(t3).sub(t2); basis(t0, t1, c, C); };

  // p: adam {x,z,yaw,A,h}; y: yerin hündürlüyü; v: başlanğıc sürəti [vx, vz]
  Y.start = function (p, y, v = [0, 0], F = 0) {
    const A = p.A, K = People, h = p.h; if (p.rd) { p.rd.slp = 0; p.rd.t = Math.min(p.rd.t, 1); return p.rd; } K.now(p, A); const w = W(), x = X(), r = { o: new THREE.Vector3(p.x, y, p.z), p: new Float64Array(NP * 3), q: new Float64Array(NP * 3), w0: Float32Array.from(w), h, t: 0, tm: 0, slp: 0, still: 0, s: null, out: null, g: new Float32Array(NP), gt: 0, dh: 0, hit: 0, P: Q4(), C: Q4(), F };
    q0.setFromAxisAngle(Up, p.yaw + Math.PI); for (let i = 0; i < BN; i++) { q1.set(w[i * 4], w[i * 4 + 1], w[i * 4 + 2], w[i * 4 + 3]).premultiply(q0); r.w0.set([q1.x, q1.y, q1.z, q1.w], i * 4); }
    const dt = 1 / 120; BO.forEach((bn, i) => { a.set(x[bn * 3], x[bn * 3 + 1], x[bn * 3 + 2]); if (!i) a.add(b.set(0, .10, .02)); if (i === LT || i === RT) a.y = Math.max(a.y, .035); a.applyQuaternion(q0).multiplyScalar(h); r.p.set([a.x, a.y, a.z], i * 3); r.q.set([a.x - v[0] * dt, a.y, a.z - v[1] * dt], i * 3); });
    a.set(x[0], x[1], x[2]).applyQuaternion(q0).multiplyScalar(h); at(r, LH, b); at(r, RH, c); b.add(c).multiplyScalar(.5); r.root = a.sub(b).clone(); // çanağın kökü omba oynaqlarına nisbətən
    const len = (i, j) => Math.hypot(r.p[i * 3] - r.p[j * 3], r.p[i * 3 + 1] - r.p[j * 3 + 1], r.p[i * 3 + 2] - r.p[j * 3 + 2]); r.rod = ROD.map(([i, j]) => len(i, j)); r.sf = SOFT.map(([i, j]) => len(i, j)); frames(r, r.P, r.C); r.Pi = r.P.clone().invert(); r.Ci = r.C.clone().invert(); r.d0 = {}; for (const [k, i, j] of [['hd', N, H], ['la', LS, LE], ['lf', LE, LW], ['ra', RS, RE], ['rf', RE, RW], ['lt', LH, LK], ['lc', LK, LA], ['lo', LA, LT], ['rt', RH, RK], ['rc', RK, RA], ['ro', RA, RT]]) { at(r, i, a); at(r, j, b); r.d0[k] = b.sub(a).normalize().clone(); }
    r.cl = { s: [], c: [] }; r.cx = p.x; r.cz = p.z; World.colliders(p.x, p.z, 9, r.cl); p.rd = r; p.up = null; if (!Y.list.includes(p)) Y.list.push(p); return r;
  };

  // maşının yan görünüşü: qabaqdan f metr geridə üstünün hündürlüyü (kapot, şüşə, dam, baqaj)
  const top = (s, f) => { const h = s.H, L = s.L, van = s.H / s.L > .39 && !s.trk && !s.tir; if (s.trk) return f < 1.7 ? 1.25 : f < 2.6 ? h : 1.2; if (s.tir) return f < 2.45 ? h : 1.05; const b = L * (van ? .20 : .27), w = L * (van ? .32 : .44); if (f < .12) return .74 + f; if (f < b) return lerp(.84, .98, f / b) * (van ? 1.08 : 1); if (f < w) return lerp(.98, h, (f - b) / (w - b)); const e = L - f, k = van ? .25 : L * .22; return e < k ? lerp(van ? 1.0 : .98, h, clamp(e / k, 0, 1)) : h; };
  const pushCar = (r, C, dt) => { // C: {x,z,yaw,s,vx,vz,r,y}
    const s = C.s, sy = Math.sin(C.yaw), cy = Math.cos(C.yaw), W2 = s.W / 2, L2 = s.L / 2, dx0 = r.o.x - C.x, dz0 = r.o.z - C.z, gy = C.y - r.o.y; let hit = 0, tc = 0;
    for (let i = 0; i < NP; i++) { const k = i * 3, wx = r.p[k] + dx0, wz = r.p[k + 2] + dz0, R = RD[i], x = wx * cy - wz * sy, f = -(wx * sy + wz * cy) - (s.cz || 0); if (Math.abs(x) > W2 + R || Math.abs(f) > L2 + R) continue; const u = clamp(L2 - f, 0, s.L), H1 = top(s, u) + gy, py = r.p[k + 1]; if (py - R > H1) continue;
      const pf = L2 + R - f, pb = L2 + R + f, pl = W2 + R - Math.abs(x), pt = H1 + R - py; let nx = 0, ny = 0, nf = 0, d; if (pt < pf && pt < pb && pt < pl && py > .35) { d = pt; const g = (top(s, Math.min(u + .1, s.L)) - top(s, Math.max(u - .1, 0))) / .2, l = Math.hypot(1, g); ny = 1 / l; nf = g / l; d /= l; } else if (pf <= pb && pf < pl + .25) { d = pf; nf = 1; } else if (pb < pl) { d = pb; nf = -1; } else { d = pl; nx = Math.sign(x) || 1; }
      if (i === M || i === LH || i === RH || i === LK || i === RK) tc = 1; d = Math.min(d, .22); const ax = nx * cy - nf * sy, az = -nx * sy - nf * cy; r.p[k] += ax * d; r.p[k + 1] += ny * d; r.p[k + 2] += az * d;
      // təmas sürəti: nöqtə maşının səthi ilə birlikdə gedir
      const cvx = C.vx + (C.r || 0) * -wz * -1, cvz = C.vz - (C.r || 0) * wx, vx = (r.p[k] - r.q[k]) / dt, vy = (r.p[k + 1] - r.q[k + 1]) / dt, vz = (r.p[k + 2] - r.q[k + 2]) / dt, rx = vx - cvx, rz = vz - cvz, vn = rx * ax + vy * ny + rz * az; let ux = rx - ax * vn, uy = vy - ny * vn, uz = rz - az * vn; const fr = Math.min(.10, .32 * (9.81 * dt * (r.on > .7 ? .3 : 2) + Math.max(0, -vn)) / (Math.hypot(ux, uy, uz) + 1e-6)); ux *= 1 - fr; uy *= 1 - fr; uz *= 1 - fr; const vn1 = clamp(Math.max(vn, 0), 0, .9); if (vn < -hit) hit = -vn;
      r.q[k] = r.p[k] - (cvx + ux + ax * vn1) * dt; r.q[k + 1] = r.p[k + 1] - (uy + ny * vn1) * dt; r.q[k + 2] = r.p[k + 2] - (cvz + uz + az * vn1) * dt; }
    // maşının üstündə ilişib qalmır: qabağa, yana və ya arxaya sürüşüb düşür
    const lo = Math.max(r.p[M * 3 + 1], r.p[LH * 3 + 1]) - r.g[M]; if (tc && lo > .5) { r.on = Math.min((r.on || 0) + dt, 3); if (r.on > .7) { const wx = (r.p[M * 3] + r.p[LH * 3]) / 2 + dx0, wz = (r.p[M * 3 + 2] + r.p[LH * 3 + 2]) / 2 + dz0, x = wx * cy - wz * sy, f = -(wx * sy + wz * cy), sp = Math.hypot(C.vx, C.vz), gf = L2 - f, gb = L2 + f, gs = W2 - Math.abs(x); let nx = 0, nf = 0; if (sp < 2.5 && gf < s.L * .3 && gf < gs + .7) nf = 1; else if (sp < 2.5 && gb < gs + .2) nf = -1; else nx = Math.sign(x) || 1; const A = Math.min(1, (r.on - .7) * 2) * 4.2 * dt * dt, ax = (nx * cy - nf * sy) * A, az = (-nx * sy - nf * cy) * A; for (let i = 0; i < NP; i++) { r.q[i * 3] -= ax; r.q[i * 3 + 2] -= az; } } } else if (lo < .4) r.on = 0;
    r.vc = Math.max(r.vc || 0, Math.hypot(C.vx, C.vz)); return hit;
  };
  const rod = (p, i, j, L, k) => { i *= 3; j *= 3; const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], d = Math.hypot(dx, dy, dz) || 1e-6, wi = IM[i / 3], wj = IM[j / 3], e = (d - L) / d * k / (wi + wj); p[i] += dx * e * wi; p[i + 1] += dy * e * wi; p[i + 2] += dz * e * wi; p[j] -= dx * e * wj; p[j + 1] -= dy * e * wj; p[j + 2] -= dz * e * wj; };
  const dst = (p, i, j) => Math.hypot(p[i * 3] - p[j * 3], p[i * 3 + 1] - p[j * 3 + 1], p[i * 3 + 2] - p[j * 3 + 2]);
  function step(r, dt, cars) {
    const p = r.p, q = r.q; let mv = 0; for (let i = 0; i < NP * 3; i++) { let v = (p[i] - q[i]) * .9985; const m = (i % 3 === 1 && r.t > .5 ? Math.max(2.4, (r.vc || 0) * .4) : i % 3 === 1 ? 6.6 : 15) * dt; if (v > m) v = m; else if (v < -15 * dt) v = -15 * dt; q[i] = p[i]; p[i] += v; if (i % 3 === 1) p[i] -= 9.81 * dt * dt; }
    r.vc = 0; for (const C of cars) { const h = pushCar(r, C, dt); if (h > r.hit) r.hit = h; }
    // oynaqlar
    const h = r.h; frames(r, r.P, r.C); a.set(0, 0, 1).applyQuaternion(r.P);
    for (let n = 0; n < 7; n++) {
      for (let i = 0; i < ROD.length; i++) rod(p, ROD[i][0], ROD[i][1], r.rod[i], 1); for (let i = 0; i < SOFT.length; i++) rod(p, SOFT[i][0], SOFT[i][1], r.sf[i], SOFT[i][2]);
      for (const [i, j, d] of MIN) if (dst(p, i, j) < d * h) rod(p, i, j, d * h, .6); for (const [i, j, d] of MAX) if (dst(p, i, j) > d * h) rod(p, i, j, d * h, .5);
      // diz yalnız irəli bükülür, bud arxaya çox getmir
      for (const [A, K, F] of [[LH, LK, LA], [RH, RK, RA]]) { let e = 0; for (let k = 0; k < 3; k++) e += (p[K * 3 + k] - (p[A * 3 + k] + p[F * 3 + k]) / 2) * a.getComponent(k); if (e < .012) { const g = (.012 - e) * .45; for (let k = 0; k < 3; k++) { p[K * 3 + k] += a.getComponent(k) * g; p[F * 3 + k] -= a.getComponent(k) * g * .7; } } e = 0; for (let k = 0; k < 3; k++) e += (p[K * 3 + k] - p[A * 3 + k]) * a.getComponent(k); if (e < -.14) { const g = (-.14 - e) * .4; for (let k = 0; k < 3; k++) { p[K * 3 + k] += a.getComponent(k) * g; p[A * 3 + k] -= a.getComponent(k) * g * .5; } } }
      if (n % 3 === 2 || n === 6) for (let i = 0; i < NP; i++) { const g = r.g[i] + RD[i]; if (p[i * 3 + 1] < g) p[i * 3 + 1] = g; }
    }
    // divar, hasar, ağac
    for (let i = 0; i < NP; i++) { const k = i * 3, x = p[k] + r.o.x, z = p[k + 2] + r.o.z, R = RD[i] + .02; for (const s of r.cl.s) { const d = segDist(x, z, s[0], s[1], s[2], s[3]); if (d < R && d > 1e-4) { const e = (R - d) / d; p[k] += (x - segD.x) * e; p[k + 2] += (z - segD.z) * e; } } for (const t of r.cl.c) { const dx = x - t[0], dz = z - t[1], d = Math.hypot(dx, dz), T = R + t[2]; if (d < T && d > 1e-4) { p[k] += dx / d * (T - d); p[k + 2] += dz / d * (T - d); } } }
    // yer: sürtünmə, zəif sıçrayış
    for (let i = 0; i < NP; i++) { const k = i * 3, g = r.g[i] + RD[i]; if (p[k + 1] > g + .006) { const v = Math.hypot(p[k] - q[k], p[k + 1] - q[k + 1], p[k + 2] - q[k + 2]) / dt; mv = Math.max(mv, v); continue; } const vy = p[k + 1] - q[k + 1]; if (vy < 0) q[k + 1] = p[k + 1] + vy * .12; let vx = p[k] - q[k], vz = p[k + 2] - q[k + 2]; const v = Math.hypot(vx, vz), f = v > 0 ? Math.max(0, 1 - ((r.sk ? .32 : .74) * 9.81 * dt * dt * 1.25) / v - .010) : 0; vx *= f; vz *= f; q[k] = p[k] - vx; q[k + 2] = p[k + 2] - vz; mv = Math.max(mv, v * f / dt); }
    r.mv = mv; if (mv < .16) r.still += dt; else r.still = 0;
  }
  Y.box = c => ({ x: c.x, z: c.z, yaw: c.yaw, s: c.s?.W ? c.s : CARS[c.type], vx: c.vx || 0, vz: c.vz || 0, r: c.r ?? c.w ?? 0, y: c.s?.W ? c.y - c.s.hcg : Z.base(c.x, c.z) + .03 });
  // hər kadr: fizika; P oyunçunun maşını (və ya piyada oyunçu)
  Y.update = function (dt, P, now) {
    for (const p of Y.list) { const r = p.rd; if (!r) continue; r.t += dt; const ox = r.o.x + r.p[LH * 3], oz = r.o.z + r.p[LH * 3 + 2], cars = []; for (const C of [P, ...Traffic.cars]) { if (C.foot || Math.abs(C.x - ox) > 5 || Math.abs(C.z - oz) > 5) continue; if (C.mode === 'drive') { C.vx = -Math.sin(C.yaw) * C.v; C.vz = -Math.cos(C.yaw) * C.v; } cars.push(Y.box(C)); }
      if (r.slp) { let w = 0; for (const C of cars) if (Math.hypot(C.vx, C.vz) > .3) { const s = Math.sin(C.yaw), k = Math.cos(C.yaw); for (const i of [H, M, LK, RK, LA, RA, LW, RW]) { const dx = r.p[i * 3] + r.o.x - C.x, dz = r.p[i * 3 + 2] + r.o.z - C.z; if (Math.abs(dx * k - dz * s) < C.s.W / 2 + .12 && Math.abs(dx * s + dz * k) < C.s.L / 2 + .12) w = 1; } } if (!w) continue; r.slp = 0; r.still = 0; r.out = null; r.up = 0; }
      if (Math.hypot(ox - r.cx, oz - r.cz) > 4) { World.colliders(ox, oz, 9, r.cl); r.cx = ox; r.cz = oz; } if ((r.gt -= dt) <= 0) { r.gt = .05; const e = Z.road(ox, oz, {}), dh = e.e && e.e.walk && e.edge > .2 && e.edge < e.e.walk ? .13 : .02; for (let i = 0; i < NP; i++) r.g[i] = Z.base(r.o.x + r.p[i * 3], r.o.z + r.p[i * 3 + 2]) + dh - r.o.y; r.sk = Sky.snow; }
      r.tm = Math.min(r.tm + dt, .1); const h = 1 / 120; const ns = Math.floor(r.tm / h + 1e-6); for (const C of cars) { C.x -= C.vx * ns * h; C.z -= C.vz * ns * h; } for (let n = 0; n < ns; n++) { r.tm -= h; for (const C of cars) { C.x += C.vx * h; C.z += C.vz * h; } step(r, h, cars); } p.x = r.o.x + (r.p[LH * 3] + r.p[RH * 3]) / 2; p.z = r.o.z + (r.p[LH * 3 + 2] + r.p[RH * 3 + 2]) / 2; if (r.hit > 1.5 && now > (r.sn || 0)) { r.sn = now + .5; Snd.body(clamp(r.hit / 9, .2, 1)); } r.hit = 0; { const y = r.p[M * 3 + 1] - r.g[M]; if (!r.dn && y < .24 && r.t > .15) { r.dn = 1; Snd.body(.35); } } if (r.still > .45 && r.t > .8 || r.t > 9 && r.mv < .5) { r.slp = 1; r.out = null; }
    }
    Y.list = Y.list.filter(p => p.rd && !p.gone);
  };

  // ---- skelet: nöqtələrdən sümüklərin dönməsi
  const dP = Q4(), dC = Q4(), dM = Q4(), dH = Q4(), dN = Q4(), L1 = Q4(), L2 = Q4(), T1 = Q4(), T2 = Q4(), T3 = Q4(), swing = (r, par, k, i, j, o) => { a.copy(r.d0[k]).applyQuaternion(par); at(r, i, b); at(r, j, c); c.sub(b).normalize(); return o.setFromUnitVectors(a, c).multiply(par); };
  const setW = (r, d, i) => { const w = W(), o = i * 4; q1.set(r.w0[o], r.w0[o + 1], r.w0[o + 2], r.w0[o + 3]).premultiply(d); w[o] = q1.x; w[o + 1] = q1.y; w[o + 2] = q1.z; w[o + 3] = q1.w; };
  function solve(r, A) {
    frames(r, r.P, r.C); dP.copy(r.P).multiply(r.Pi); dC.copy(r.C).multiply(r.Ci); dM.copy(dP).slerp(dC, .5); swing(r, dC, 'hd', N, H, dH); dN.copy(dC).slerp(dH, .5);
    setW(r, dP, 0); setW(r, dP, 1); setW(r, dM, 2); setW(r, dM, 3); setW(r, dC, 4); setW(r, dN, 5); setW(r, dH, 6);
    for (const [cl, S, E, Wr, ka, kf] of [[7, LS, LE, LW, 'la', 'lf'], [26, RS, RE, RW, 'ra', 'rf']]) { setW(r, dC, cl); swing(r, dC, ka, S, E, L1); setW(r, L1, cl + 1); swing(r, L1, kf, E, Wr, L2); for (let i = cl + 2; i < cl + 19; i++) setW(r, L2, i); }
    for (const [t, Hp, Kn, An, To, kt, kc, ko] of [[45, LH, LK, LA, LT, 'lt', 'lc', 'lo'], [49, RH, RK, RA, RT, 'rt', 'rc', 'ro']]) { swing(r, dP, kt, Hp, Kn, T1); setW(r, T1, t); swing(r, T1, kc, Kn, An, T2); setW(r, T2, t + 1); swing(r, T2, ko, An, To, T3); setW(r, T3, t + 2); setW(r, T3, t + 3); }
    const x = X(), w = W(), h = r.h; at(r, LH, b); at(r, RH, c); b.add(c).multiplyScalar(.5).add(a.copy(r.root).applyQuaternion(dP)).multiplyScalar(1 / h); x[0] = b.x; x[1] = b.y; x[2] = b.z; const L = A.loc; for (let i = 1; i < BN; i++) { const p = A.par[i], j = p * 4, t = i * 3; q2.set(w[j], w[j + 1], w[j + 2], w[j + 3]); a.set(L[t], L[t + 1], L[t + 2]).applyQuaternion(q2); x[t] = x[p * 3] + a.x; x[t + 1] = x[p * 3 + 1] + a.y; x[t + 2] = x[p * 3 + 2] + a.z; }
  }
  // People.put çağırır: out massivini doldurur
  Y.pose = function (p, A) { const r = p.rd, D = People.dbg; if (r.slp && r.out) { D.out.set(r.out); return; } solve(r, A); People.skin(A); if (r.slp) r.out = Float32Array.from(D.out); };

  // ---- ayağa qalxma: uzanmış poza çömbəlmiş pozaya keçir, sonra real qalxma hərəkəti
  Y.stand = function (p, y) {
    const r = p.rd, A = p.A, k = People.clips[A.s].k; if (!r || !k) return false; solve(r, A); const w = W(), x = X(); at(r, LH, a); at(r, RH, b); a.add(b).multiplyScalar(.5); at(r, N, c); const ux = c.x - a.x, uz = c.z - a.z, fy = b.set(0, 0, 1).applyQuaternion(r.C).y, s = fy > 0 ? -1 : 1; // arxası üstə: ayaqlara tərəf oturur; üzü üstə: başa tərəf dizlənir
    p.yaw = Math.hypot(ux, uz) > .15 ? Math.atan2(-ux * s, -uz * s) : p.yaw; const q = new Float32Array(BN * 4), rt = [0, 0, 0]; T1.setFromAxisAngle(Up, -(p.yaw + Math.PI)); for (let i = 0; i < BN; i++) { q1.set(w[i * 4], w[i * 4 + 1], w[i * 4 + 2], w[i * 4 + 3]); if (i) { const j = A.par[i] * 4; q2.set(w[j], w[j + 1], w[j + 2], w[j + 3]).invert(); q1.premultiply(q2); } else q1.premultiply(T1); q.set([q1.x, q1.y, q1.z, q1.w], i * 4); }
    p.x = r.o.x + x[0] * r.h; p.z = r.o.z + x[2] * r.h; rt[1] = (x[1] + (r.o.y - y) / r.h) / (A.loc[1] / .905); p.up = { q, r: rt, t: 0, b: 1.15, f: 0 }; p.rd = null; p.cv = 0; p.g = 0; p.rg = 0; p.wg = p.tg = 0; return true;
  };
  // People.put içində: q1/r1-ə qalxma pozasını yazır
  const qk = new Float32Array(BN * 4), rk = [0, 0, 0]; Y.rise = function (p, A, k, yo, dt) { const u = p.up, D = People.dbg, e = t => t * t * (3 - 2 * t); u.t += dt; const T = k.d * .82, t = u.t - u.b; if (t < 0) { D.sample(k, 0, D.q1, D.r1); const w = 1 - e(clamp(u.t / u.b, 0, 1)); D.mix(D.q1, D.r1, u.q, u.r, w); return A.yo.k * (1 - w); }
    u.f = Math.min(t / T * (k.n - 1.02), k.n - 1.02); const w = e(clamp((T + .1 - t) / .5, 0, 1)); D.sample(k, u.f, qk, rk); D.mix(D.q1, D.r1, qk, rk, w); if (t > T + .1) p.up = null; return lerp(yo, A.yo.k, w); };
}
