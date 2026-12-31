// Maşından düşüb piyada gəzmək: oyunçunun özü, kamerası, coystiki; və həbs — post-patrul sürücünü tutur, qandallayır, aparır
const Yaya = { on: false, cy: 0, cp: .16, fp: false };
{
  const Y = Yaya, z4 = () => [0, 0, 0, 0], cl = { s: [], c: [] }, V = () => new THREE.Vector3();
  // F maşınla eyni sahələri daşıyır: nəqliyyat, polis, xəritə onu "oyunçu" kimi görür
  const F = Y.f = { foot: true, id: 'yaya', own: null, s: { W: .6, L: .6, H: 1.75, hcg: 0, wb: .5, tr: .4, lock: 0, top: 5, red: 1, tank: 1, idle: 0 }, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, r: 0, f: 0, lat: 0, ax: 0, ay: 0, cv: 0, steer: 0, rpm: 0, gear: 0, pitch: 0, roll: 0, damage: 0, load: 0, thr: 0, plow: null, gnd: [{}, {}, {}, {}], flat: z4(), slip: z4(), w: z4(), rot: z4(), wx: z4(), wf: z4(), held: 0, cuff: 0, hide: 0, tire: 0, tr: [],
    circles() { const k = this._c || (this._c = [{ r: .28 }]); k[0].x = this.x; k[0].z = this.z; return k; }, impulse() { return 0; }, shift() {}, step() {}, reset() {} };
  const boxOf = c => c.s?.W ? c.s : CARS[c.type], lo = (c, x, z) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), dx = x - c.x, dz = z - c.z; return [dx * k - dz * s, dx * s + dz * k]; }, wo = (c, x, z) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); return [c.x + x * k + z * s, c.z - x * s + z * k]; };
  Y.lo = lo; Y.wo = wo;
  // maşının gövdəsinə qədər məsafə (içəridə mənfi) və ən qısa çıxış
  const boxD = (c, x, z) => { const s = boxOf(c), [a, b] = lo(c, x, z), p = Math.abs(a) - s.W / 2, q = Math.abs(b + (s.cz || 0)) - s.L / 2; return p > 0 && q > 0 ? Math.hypot(p, q) : Math.max(p, q); };
  Y.boxD = boxD;
  // divar, hasar, ağac, maşın: r radiuslu adamı kənara itələyir
  Y.push = function (o, r = .26) {
    const x0 = o.x, z0 = o.z; World.colliders(o.x, o.z, 2.5, cl); for (let n = 0; n < 2; n++) { for (const s of cl.s) { const d = segDist(o.x, o.z, s[0], s[1], s[2], s[3]); if (d < r && d > 1e-4) { const e = (r - d) / d; o.x += (o.x - segD.x) * e; o.z += (o.z - segD.z) * e; } } for (const t of cl.c) { const dx = o.x - t[0], dz = o.z - t[1], d = Math.hypot(dx, dz), R = r + t[2]; if (d < R && d > 1e-4) { o.x += dx / d * (R - d); o.z += dz / d * (R - d); } }
      for (const c of Traffic.cars) { if (Math.abs(c.x - o.x) > 5 || Math.abs(c.z - o.z) > 5) continue; const s = CARS[c.type], [a, b] = lo(c, o.x, o.z), W = s.W / 2 + r, L = s.L / 2 + r, zc = -(s.cz || 0), q = b - zc; if (Math.abs(a) >= W || Math.abs(q) >= L) continue; const [x, z] = W - Math.abs(a) < L - Math.abs(q) ? wo(c, W * (Math.sign(a) || 1), b) : wo(c, a, zc + L * (Math.sign(q) || 1)); o.x = x; o.z = z; } if (Tir.list.length) Tir.pushFoot(o, r); }
    return Math.hypot(o.x - x0, o.z - z0);
  };
  const free = (C, x, z) => { World.colliders(x, z, 3, cl); for (const s of cl.s) { if (segDist(x, z, s[0], s[1], s[2], s[3]) < .30) return false; const d1 = (s[2] - s[0]) * (z - s[1]) - (s[3] - s[1]) * (x - s[0]), d2 = (s[2] - s[0]) * (C.z - s[1]) - (s[3] - s[1]) * (C.x - s[0]), e1 = (C.x - x) * (s[1] - z) - (C.z - z) * (s[0] - x), e2 = (C.x - x) * (s[3] - z) - (C.z - z) * (s[2] - x); if (d1 * d2 < 0 && e1 * e2 < 0) return false; } for (const t of cl.c) if (Math.hypot(t[0] - x, t[1] - z) < t[2] + .28) return false; for (const c of Traffic.cars) if (!c.own && boxD(c, x, z) < .28) return false; if (Tir.list.length && Tir.dist(x, z) < .28) return false; return !Z.inBld(x, z, .2); };
  // qapının yanı: sürücü tərəfi, tutulubsa sağ tərəf, sonra arxa
  Y.spot = (C, ez = 0) => { const W = C.s.W / 2; for (const [a, b] of [[-W - .52, ez], [W + .52, ez], [-W - .52, C.s.L * .3], [W + .52, C.s.L * .3], [0, C.s.L / 2 + .6 - (C.s.cz || 0)], [0, -C.s.L / 2 - .6 - (C.s.cz || 0)]]) { const [x, z] = wo(C, a, b); if (free(C, x, z)) return [x, z, a < 0]; } return null; };
  Y.enter = function (C, ez) { // maşından düşdü
    const q = Y.spot(C, ez); if (!q) return false; F.own = C; F.x = q[0]; F.z = q[1]; F.yaw = C.yaw; F.cv = F.vx = F.vz = F.r = 0; F.held = F.cuff = F.hide = 0; F.y = Z.ground(F.x, F.z, F.gnd[0]).h; F.tr = [{ x: F.x, z: F.z }]; Y.on = true; Y.cy = C.yaw; Y.cp = .16; Y.lt = 0; Y.safe = [F.x, F.z]; ph = 0; fell = 0;
    if (!Y.p) { const A = People.cast.filter(a => a.s === 'm' && !a.cop).sort((a, b) => a.use - b.use)[0]; Y.p = { x: 0, z: 0 }; People.assign(Y.p, 'm'); Y.p.A = People.mine = A; Y.p.w = People.clips.m.w0; Y.p.h = 1; } Object.assign(Y.p, { rd: null, up: null, cg: 0, cv: 0, g: 0, rg: 0, wg: 0, tg: 0, lk: 0 }); return true;
  };
  Y.leave = function () { Y.on = false; if (Y.p) { Y.p.rd = Y.p.up = null; } F.held = F.cuff = F.hide = 0; if (cuffs) cuffs.visible = false; F.own = null; };
  Y.near = () => Y.on && !F.held && !Y.p.rd && !Y.p.up && boxD(F.own, F.x, F.z) < 1.35;
  let ph = 0, fell = 0;
  // jx sağa, jy irəli (−1..1); run: qaçış
  Y.update = function (dt, jx, jy, run, now, say) {
    const p = Y.p, x0 = F.x, z0 = F.z;
    if (p.rd) { F.x = p.x; F.z = p.z; F.cv = 0; if (p.rd.slp && p.rd.t > 2.4) Yixil.stand(p, F.y); }
    else if (p.up) F.cv = 0;
    else if (!F.held) {
      const m = Math.min(1, Math.hypot(jx, jy)), sp = m < .08 ? 0 : run ? 4.4 - 1.3 * (F.tire || 0) : lerp(.6, 1.6, clamp(m, 0, 1)), dy = m < .08 ? 0 : wrapPi(Y.cy + Math.atan2(-jx, jy) - F.yaw); F.r = dy; F.yaw = wrapPi(F.yaw + clamp(dy, -dt * 9, dt * 9)); F.cv += clamp(sp * Math.max(.25, Math.cos(dy)) - F.cv, -dt * 10, dt * (run ? 6.5 : 5)); F.x -= Math.sin(F.yaw) * F.cv * dt; F.z -= Math.cos(F.yaw) * F.cv * dt; Y.push(F);
      for (const q of Traffic.peds) { if (q.rd) continue; const dx = F.x - q.x, dz = F.z - q.z, d = Math.hypot(dx, dz); if (d < .5 && d > .01) { F.x += dx / d * (.5 - d) * .7; F.z += dz / d * (.5 - d) * .7; } }
      const g = Z.ground(F.x, F.z, F.gnd[0]), wet = Z.landAt(F.x, F.z) === 8 && !g.on; if (Z.inBld(F.x, F.z) || wet || !Z.inside(F.x, F.z, 20)) { [F.x, F.z] = Y.safe; F.cv *= .3; if (wet && now > (Y.wt || 0)) { Y.wt = now + 6; say('Su dərindir, burdan keçmək olmaz', 'warn', 2200); } } else { Y.safe[0] = F.x; Y.safe[1] = F.z; if (dt > 0) { const v = Math.hypot(F.x - x0, F.z - z0) / dt; if (v < F.cv * .5) F.cv = Math.max(v, F.cv - dt * 14); } }
      // maşın vurdu
      for (const c of Traffic.cars) { const v = c.mode === 'drive' || c.mode === 'cop' ? Math.abs(c.v) : c.mode === 'knocked' ? Math.hypot(c.vx, c.vz) : 0; if (v < 2.4 || Math.abs(c.x - F.x) > 5 || Math.abs(c.z - F.z) > 5 || boxD(c, F.x, F.z) > .34) continue; const [, b] = lo(c, F.x, F.z); if (b > 0 && c.v > 0) continue; p.x = F.x; p.z = F.z; p.yaw = F.yaw; Yixil.start(p, F.y - .02, [F.vx, F.vz]); Snd.body(clamp(v / 9, .3, 1)); fell = now; say('Maşın səni vurdu', 'bad', 2600); break; }
    }
    if (dt > 0) { F.vx = (F.x - x0) / dt; F.vz = (F.z - z0) / dt; const v = Math.hypot(F.vx, F.vz); if (v > 9) F.vx = F.vz = 0; } F.f = F.cv; const g = Z.ground(F.x, F.z, F.gnd[0]); for (let i = 1; i < 4; i++) F.gnd[i] = F.gnd[0]; F.y += (g.h - F.y) * Math.min(1, dt * 14); if (Math.abs(g.h - F.y) > 1.2) F.y = g.h;
    { const e = F.tr[F.tr.length - 1]; if (Math.hypot(F.x - e.x, F.z - e.z) > .8) { F.tr.push({ x: F.x, z: F.z }); if (F.tr.length > 260) F.tr.shift(); } }
    if (F.cv > .3 && !p.rd) { const q = p.rg > .5 ? p.rp : p.wp, k = Math.floor((q || 0) * 2); if (k !== ph) { ph = k; Snd.step(F.cv > 2.3 ? 1 : .55, g.surf === 4 || Sky.snow); } }
    // kamera yeriş istiqamətinə yavaş-yavaş çevrilir
    if (now - (Y.lt || 0) > 1.3 && F.cv > .6 && !F.held) { const d = wrapPi(F.yaw - Y.cy); if (Math.abs(d) < 2.3) Y.cy = wrapPi(Y.cy + d * Math.min(1, dt * (.7 + F.cv * .35))); Y.cp += (.16 - Y.cp) * Math.min(1, dt * .8); }
  };
  Y.look = (dx, dy, now) => { Y.cy = wrapPi(Y.cy - dx * .0062); Y.cp = clamp(Y.cp + dy * .0046, Y.fp ? -.9 : -.42, 1.0); Y.lt = now; };
  // kamera
  const T_ = V(), P_ = V(); let cd = 3.2; const hitT = (x0, z0, x1, z1, s) => { const ex = x1 - x0, ez = z1 - z0, dn = ex * (s[3] - s[1]) - ez * (s[2] - s[0]); if (Math.abs(dn) < 1e-6) return 9; const t = ((s[0] - x0) * (s[3] - s[1]) - (s[1] - z0) * (s[2] - s[0])) / dn, u = ((s[0] - x0) * ez - (s[1] - z0) * ex) / dn; return t > 0 && t < 1.12 && u >= 0 && u <= 1 ? t : 9; };
  Y.camera = function (dt, cam) {
    const s = Math.sin(Y.cy), c = Math.cos(Y.cy), h = Y.p.rd ? .9 : 1.55, fp = Y.fp && !Y.p.rd && !Y.p.up && !F.held; if (fp) { cam.position.set(F.x - s * .10, F.y + 1.66, F.z - c * .10); cam.rotation.set(-Y.cp + .10, Y.cy, 0, 'YXZ'); cam.fov = cam.aspect < .8 ? 74 : 64; return; }
    T_.set(F.x + c * .24, F.y + h, F.z - s * .24); const D = 3.3 + F.cv * .10, k = Math.cos(Y.cp), dx = s * k * D, dz = c * k * D; let m = 1; World.colliders(F.x, F.z, 5, cl); for (const q of cl.s) m = Math.min(m, hitT(T_.x, T_.z, T_.x + dx, T_.z + dz, q) - .10); for (let i = 1; i < 5; i++) if (Z.inBld(T_.x + dx * i / 4, T_.z + dz * i / 4)) { m = Math.min(m, (i - 1) / 4); break; }
    for (const q of Traffic.cars) { if (Math.abs(q.x - F.x) > 7 || Math.abs(q.z - F.z) > 7) continue; const H = CARS[q.type].H; for (let i = 2; i < 9; i++) { const t = i / 8, y = h + Math.sin(Y.cp) * D * t; if (y < H + .2 && boxD(q, T_.x + dx * t, T_.z + dz * t) < .2) { m = Math.min(m, t - .14); break; } } }
    const d = clamp(D * m, .75, D); cd += (d - cd) * Math.min(1, dt * (d < cd ? 16 : 3.2)); P_.set(T_.x + s * k * cd, T_.y + Math.sin(Y.cp) * cd, T_.z + c * k * cd); P_.y = Math.max(P_.y, Z.terr(P_.x, P_.z) + .28); cam.position.copy(P_); cam.lookAt(T_.x - s * 1.5, T_.y - Math.sin(Y.cp) * 1.0, T_.z - c * 1.5); cam.fov = (cam.aspect < .8 ? 66 : 56) + clamp(F.cv * 1.2, 0, 6);
  };
  // çəkilmə
  let cuffs = null; const bn = Y.bones = { 9: [0, 0, 0], 10: [0, 0, 0], 28: [0, 0, 0], 29: [0, 0, 0] }, a_ = V(), b_ = V(), Up = new THREE.Vector3(0, 0, 1);
  Y.put = function (dt) {
    if (cuffs) cuffs.visible = false; if (!Y.on || F.hide || Y.fp && !F.held && !Y.p.rd && !Y.p.up) return; const p = Y.p; if (!p.rd) { p.x = F.x; p.z = F.z; p.yaw = F.yaw; p.cv = F.cv; } People.put(p, F.y - .015, dt, { cuff: F.cuff, bones: F.cuff ? bn : undefined });
    if (F.cuff && p.cg > .92) { if (!cuffs) { cuffs = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: .28, metalness: .95 }), g = new THREE.TorusGeometry(.036, .0055, 8, 20); for (let i = 0; i < 2; i++) { const o = new THREE.Mesh(g, m); o.castShadow = true; cuffs.add(o); } const l = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, 1, 6), m); cuffs.add(l); World.scene.add(cuffs); }
      cuffs.visible = true; for (const [i, e, w] of [[0, 9, 10], [1, 28, 29]]) { a_.set(...bn[e]); b_.set(...bn[w]).sub(a_).normalize(); const o = cuffs.children[i]; o.quaternion.setFromUnitVectors(Up, b_); o.position.set(...bn[w]).addScaledVector(b_, -.012); } const l = cuffs.children[2], p1 = cuffs.children[0].position, p2 = cuffs.children[1].position; l.position.copy(p1).add(p2).multiplyScalar(.5); a_.copy(p2).sub(p1); l.scale.set(1, Math.max(.01, a_.length() - .06), 1); l.quaternion.setFromUnitVectors(b_.set(0, 1, 0), a_.normalize()); }
  };
}

// Həbs: piyada vurulandan sonra post-patrul gəlir (ov), maşına yaxınlaşır (tut), düşürür (qapi), qandallayır (qol), aparır (apar), oturdur (min), gedir (get)
const Hebs = { on: 0 };
{
  const S = Hebs, F = Yaya.f, mk = () => ({ x: 0, z: 0, yaw: 0, cv: 0, on: false, h: 1, g: 0, wp: 0, it: 0, lk: 0 }), A1 = S.a1 = mk(), A2 = S.a2 = mk(), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z); let K, t = 0, tt = 0, stopT = 0, D = null, seat = 0, step = 0, run = 0, hide = 0, tr = [], ci = 0, sit = null, wait = 0, vk = '';
  S.reset = () => { S.on = 0; S.n = S.w = S.v = 0; D = null; A1.on = A2.on = false; A1.clip = A2.clip = ''; seat = t = tt = stopT = step = run = wait = hide = 0; vk = ''; tr = []; F.held = F.cuff = F.hide = F.tire = 0; };
  const go = (st) => { Polis.st = st; t = 0; step = 0; }, doorOf = i => K.glo(i * (K.half(D) + .50), -.15, D), rear = () => K.glo(-(K.half(D) + .46), .92, D);
  S.hit = (p, v) => { S.n = (S.n || 0) + 1; S.v = Math.max(S.v || 0, v); if (S.on) { if (S.n === 2 && S.on > 1) { Polis.why = Polis.why.filter(w => w.k !== 'ped'); K.note('peds'); } return; } S.on = 1; };
  function begin(v) {
    S.on = 2; const C = K.cop; if (C) { if (C.post) { if (Polis.st !== 'gez') K.stand(); } else { K.release(C); K.cop = null; K.post = null; K.O.on = false; } } Polis.why = Polis.why.filter(w => w.k !== 'ped' && w.k !== 'peds').slice(0, 3); K.note(S.n > 1 ? 'peds' : 'ped'); K.lead = null; if (!K.px.car) K.px.reset(); tt = 0; stopT = 0; go('ov'); K.cx.toast(v > 1 ? 'Adamı vurdun! Dayan, post-patrul çağırıldı' : 'Adamı vurdun! Post-patrul çağırıldı', 'bad', 5200); Snd.bad();
  }
  const lost = () => { const f = K.take(); K.cx.toast(`Qaçdın, amma nömrən axtarışdadır. ${f} ₼ cərimə tutuldu`, 'bad', 6500); Polis.why = []; Polis.st = 'gez'; K.ui(''); K.px.end(); K.grace = K.now + 60; S.reset(); };
  const out = () => { for (const [a, i] of [[A1, -1], [A2, 1]]) { [a.x, a.z] = doorOf(i); a.yaw = D.yaw; a.cv = 0; a.on = true; a.clip = ''; a.hg = 0; } Snd.door(); D.v = 0; D.brk = 0; K.lead = D; tr = [{ x: A1.x, z: A1.z }]; ci = 0; go('tut'); };
  const clear = (ax, az, bx, bz) => { const C = { s: [], c: [] }, L = Math.hypot(bx - ax, bz - az); World.colliders((ax + bx) / 2, (az + bz) / 2, L / 2 + .5, C); for (const s of C.s) { const d1 = (s[2] - s[0]) * (az - s[1]) - (s[3] - s[1]) * (ax - s[0]), d2 = (s[2] - s[0]) * (bz - s[1]) - (s[3] - s[1]) * (bx - s[0]), e1 = (bx - ax) * (s[1] - az) - (bz - az) * (s[0] - ax), e2 = (bx - ax) * (s[3] - az) - (bz - az) * (s[2] - ax); if (d1 * d2 < 0 && e1 * e2 < 0) return false; } return true; };
  // piyada qaçanı izləyir: görünürsə düz, görünmürsə onun izi ilə; ilişəndə izə qayıdır (oyunçunun görmədiyi yerdə)
  function pursue(a, dt, sp, keep = 0) {
    const L = F.tr, x0 = a.x, z0 = a.z, d0 = dist(a, F); let q = F; if ((a.ct = (a.ct || 0) - dt) <= 0) { a.ct = .15; a.tg = null; if (!clear(a.x, a.z, F.x, F.z)) { for (let i = L.length - 1; i >= 0 && i > L.length - 60; i--) if (Math.hypot(L[i].x - a.x, L[i].z - a.z) < 40 && clear(a.x, a.z, L[i].x, L[i].z)) { a.tg = L[i]; break; } a.tg = a.tg || L[Math.max(0, L.length - 12)]; } } if (a.tg) q = a.tg;
    K.go(q.x, q.z, d0 < keep ? 0 : sp, dt, .3, a, [F.own, D].filter(Boolean)); Yaya.push(a, .24); const m = Math.hypot(a.x - x0, a.z - z0); a.sk = d0 > 3 + keep && m < sp * dt * .35 ? (a.sk || 0) + dt : Math.max(0, (a.sk || 0) - dt * .5);
    if (a.sk > 1.5 || d0 > 60) { const s = Math.sin(Yaya.cy), c = Math.cos(Yaya.cy); for (let i = L.length - 1; i >= 0; i--) { const dx = L[i].x - F.x, dz = L[i].z - F.z, d = Math.hypot(dx, dz); if (d < 11 || (-s * dx - c * dz) / d > -.1 && d < (t > 45 ? 18 : 50)) continue; if (d < d0 + 30) { a.x = L[i].x; a.z = L[i].z; a.ct = a.sk = 0; } break; } a.sk = Math.min(a.sk, 1); }
  }
  S.update = function (dt, P, v) {
    K = Polis.kit; if (!S.on) return; if (S.on === 1) { if ((S.w = (S.w || 0) + dt) < .2) return; begin(v); } if (Polis.st === 'gez') { S.reset(); return; } t += dt; tt += dt; const px = K.px, own = P.foot ? P.own : P, st = Polis.st, foot = P.foot && !F.held; if (D && !Traffic.cars.includes(D)) { D = null; if (/tut|qapi|geri/.test(st)) { A1.on = A2.on = false; go('ov'); } }
    if (st === 'ov') {
      const rem = px.update(dt, v), c = px.car, d = c ? dist(c, P) : 1e9; stopT = v < .6 ? stopT + dt : 0; K.ui('stop', foot ? d < 70 ? 'Dayan, yerindən tərpənmə! Post-patrul gəldi' : 'Adamı vurdun. Post-patrul səni axtarır' : v > 1 ? px.hits ? px.text(v) : d < 80 ? 'Post-patrul: maşını saxla!' : 'Adamı vurdun! Sağda dayan və gözlə' : c ? d < 45 ? 'Post-patrul gəldi. Yerindən tərpənmə' : `Gözlə, post-patrul gəlir: ${Math.round(d / 10) * 10} m` : 'Gözlə, post-patrul yoldadır');
      wait = !c && v < 1 ? wait + dt : 0; if (wait > 14) { wait = 9; px.near?.(); }
      if (c && (P.foot ? c.v < 1.4 && (d < 17 || c.ft && rem < 10) : stopT > .5 && c.v < .3 && (rem < 13 || d < 13))) { D = c; out(); } else if (d > 330 && !px.more && v > 2 || tt > 330) lost(); return;
    }
    px.wait(dt, D); const fast = !P.foot && v > 2.4; run = fast ? run + dt : 0;
    if (st === 'tut') {
      if (P.foot) { const d = dist(A1, P); F.tire = clamp((t - 28) / 22, 0, 1); K.ui('stop', d < 14 ? 'Dayan! Sən həbs olunursan' : 'Post-patrul arxanca qaçır'); pursue(A1, dt, d > 2.4 ? 4.9 : 3.2); pursue(A2, dt, 4.3, 1.5); { const e = tr[tr.length - 1]; if (Math.hypot(e.x - A1.x, e.z - A1.z) > .9) tr.push({ x: A1.x, z: A1.z }); } if (d < 1.05 && !Yaya.p.rd && !Yaya.p.up) { F.held = 1; F.cv = 0; Snd.body(.25); go('qol'); } else if (d > 110) go('geri'); return; }
      if (run > .5) { K.cx.toast('Post-patrul: “Dayan!”', 'bad', 3200); go('geri'); return; } K.ui('stop', 'Post-patrul yaxınlaşır. Maşında gözlə'); const [x, z] = K.win(), d = Math.hypot(x - A1.x, z - A1.z), sp = d > 8 ? 3.4 : d > 3 ? 2.6 : 1.5, W = own.s.W / 2, L = own.s.L / 2, [x2, z2] = K.glo(W + 1.1, -L + .5); if (Math.hypot(x2 - A2.x, z2 - A2.z) > .3) K.go(x2, z2, sp, dt, .25, A2, [D]); else K.turn(own.x, own.z, dt, A2);
      if (K.go(x, z, sp, dt, .18, A1, [D]) || t > 16) { K.turn(own.x, own.z, dt, A1); if (A1.cv < .08 || t > 16) go('qapi'); } return;
    }
    if (st === 'qapi') { if (P.foot) { go('tut'); return; } if (run > .5) { K.cx.toast('Post-patrul: “Dayan!”', 'bad', 3200); go('geri'); return; }
      K.ui('stop', S.n > 1 ? 'Bir neçə adamı vurmusan. Maşından düş, həbs olunursan!' : 'Adamı vurmusan. Maşından düş, həbs olunursan!'); K.turn(own.x, own.z, dt, A2); if (t < 2.4) { K.turn(...K.glo(-.36, -.1), dt, A1); A1.clip = 't'; } else { A1.clip = ''; const [x, z] = K.glo(-own.s.W / 2 - 1.25, 1.15); if (K.go(x, z, 1.4, dt, .15, A1) || t > 4) { K.turn(own.x, own.z, dt, A1); if (!step) { step = t; Snd.door(false); } if (t > step + .45) { if (K.cx.exit()) { F.held = 1; Snd.door(); go('qol'); } else { K.cx.jail(); } } } } return; }
    if (st === 'geri') { let n = 0; for (const [a, i] of [[A1, -1], [A2, 1]]) { a.clip = ''; if (!a.on) { n++; continue; } const [x, z] = doorOf(i); if (K.go(x, z, 4.6, dt, .35, a, [own, D]) || t > 6) { a.on = false; Snd.door(); } } if (n === 2 || t > 6.2) { A1.on = A2.on = false; px.again(); stopT = 0; go('ov'); } return; }
    // tutulub: oyunçu maşından kənardadır, idarə etmir
    if (st === 'qol') { K.ui('stop', 'Əllərini arxaya qoy! Həbs olunursan'); F.cv = 0; const c = own && Yaya.boxD(own, F.x, F.z) < 1.3; if (c && t < 1.6) { const s = Yaya.lo(own, F.x, F.z)[0] < 0 ? 1 : -1; F.yaw = wrapPi(F.yaw + clamp(wrapPi(own.yaw - s * Math.PI / 2 - F.yaw), -dt * 4, dt * 4)); } const sy = Math.sin(F.yaw), cy = Math.cos(F.yaw), bx = F.x + sy * .50, bz = F.z + cy * .50, d = Math.hypot(bx - A1.x, bz - A1.z);
      if (d > .16 && t < 4.5) K.go(bx, bz, d > 2 ? 2.2 : 1.1, dt, .10, A1); else { A1.cv = Math.max(0, A1.cv - dt * 5); A1.yaw = wrapPi(A1.yaw + clamp(wrapPi(F.yaw - A1.yaw), -dt * 5, dt * 5)); if (!step) step = t; if (!F.cuff && t > step + .25) { F.cuff = 1; Snd.cuff(); } if (F.cuff && t > step + 2.3) { S.far = dist(F, D) > 34; go('apar'); } } K.turn(F.x, F.z, dt, A2); return; }
    if (st === 'apar') { K.ui('stop', 'Post-patrul səni aparır'); let [x, z] = rear(), end = 1; if (tr.length > 3 && !clear(F.x, F.z, x, z)) { let b = 0; for (let i = tr.length - 1; i >= 0; i--) if (clear(F.x, F.z, tr[i].x, tr[i].z)) b = i; x = tr[b].x; z = tr[b].z; end = 0; } const x0 = F.x, z0 = F.z, ok = K.go(x, z, 1.35, dt, .16, F, [own, D]) && end; Yaya.push(F, .22); hide = Math.hypot(F.x - x0, F.z - z0) < dt * .4 ? hide + dt : Math.max(0, hide - dt); const sy = Math.sin(F.yaw), cy = Math.cos(F.yaw), ax = F.x + cy * .47 + sy * .26, az = F.z - sy * .47 + cy * .26, m = Math.hypot(ax - A1.x, az - A1.z), k = Math.min(1, dt * (m > .8 ? 3 : 7)); A1.x += (ax - A1.x) * k; A1.z += (az - A1.z) * k; A1.cv = Math.max(F.cv, Math.min(1.8, m * 2)); A1.yaw = wrapPi(A1.yaw + clamp(wrapPi(F.yaw - A1.yaw), -dt * 6, dt * 6)); const q = Yaya.bones[28]; A1.grab = q[1] && m < .5 ? q : null;
      { const [x, z] = doorOf(1); if (A2.on && K.go(x, z, 1.7, dt, .25, A2, [own, D])) { A2.cv = 0; K.turn(F.x, F.z, dt, A2); } } if (ok) { A1.grab = null; go('min'); Snd.door(false); } else if (t > (S.far ? 6 : 26) || hide > 2.2) K.cx.jail(); return; }
    if (st === 'min') { if (t < .7) { K.turn(D.x, D.z, dt, F); K.turn(D.x, D.z, dt, A1); } else if (!step) { step = 1; F.hide = 1; seat = 1; } if (t > 1.05 && step === 1) { step = 2; Snd.door(); } if (t > 1.2) for (const [a, i] of [[A1, -1], [A2, 1]]) if (a.on) { const [x, z] = doorOf(i); if (K.go(x, z, 1.6, dt, .2, a, [D]) || t > 5.5) { a.on = false; Snd.door(); } } if (!A1.on && !A2.on && t > 2.4) { K.release(D); if (D.rm) D.rm = false; go('get'); } return; }
    if (st === 'get') { K.ui(''); if (t > 3.8 && !step) { step = 1; K.cx.jail(); } }
  };
  S.out = (c, i) => c === D && (i < 0 ? A1.on : A2.on);
  S.put = function (put, dt) {
    if (!S.on) return; const A = People.copA, C = People.clips.m; if (!A) return; for (const a of [A1, A2]) if (a.on) { a.A = A; a.w = C.w0; const f = Polis.st; put(a, { ppx: true, clip: a.clip, grab: a.grab && a === A1 && f === 'apar' ? a.grab : undefined, look: Yaya.on ? [F.x, F.z] : Polis.kit.O && F.own ? [F.own.x, F.own.z] : undefined }); }
    if (seat && D && C.a) { const hd = K.hd(), q = K.SEAT.doblo; if (!hd) return; if (!sit || sit.A !== Yaya.p.A) sit = { A: Yaya.p.A, w: C.w0, h: 1, v: 0, g: 0, cv: 0, wp: 0, it: 0, lk: 0, tc: 'a', tt: 0, tg: 1 }; const s = Math.sin(D.yaw), k = Math.cos(D.yaw), x = -q[0] - hd[0], z = q[2] + .86 + hd[2]; sit.x = D.x + x * k + z * s; sit.z = D.z - x * s + z * k; sit.yaw = D.yaw; People.put(sit, Z.base(D.x, D.z) + .03 - hd[1] + q[1] - .05, dt, { clip: 'a', cut: q[3] + hd[1] - q[1] + .05 }); }
  };
  // səhnənin kamerası: divar və maşın kəsməyən bucaq seçilir
  const cam = { a: new THREE.Vector3(), b: new THREE.Vector3(), x: 0, z: 0 };
  function pick(fx, fz, R, px, pz) { let bs = -1e9; const l = Math.hypot(px, pz) || 1; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, x = fx + Math.sin(a) * R, z = fz + Math.cos(a) * R; let sc = (Math.sin(a) * px + Math.cos(a) * pz) / l * 2; if (!clear(fx, fz, x, z) || Z.inBld(x, z, .5)) sc -= 12; for (const c of [F.own, D]) if (c) for (let q = 2; q < 9; q++) if (Yaya.boxD(c, fx + (x - fx) * q / 8, fz + (z - fz) * q / 8) < .15) { sc -= 5; break; } if (sc > bs) { bs = sc; cam.x = x; cam.z = z; } } }
  S.view = function (a, b) {
    const st = Polis.st; if (!S.on || !F.held || !D || !/qol|apar|min|get/.test(st)) { vk = ''; return false; } const ph = st === 'qol' ? 'q' : st === 'apar' ? dist(F, D) < 5.5 ? 'd' : 'q' : 'd'; if (vk !== ph) { const first = !vk; vk = ph; if (ph === 'q') { const o = F.own, c = o && Yaya.boxD(o, F.x, F.z) < 1.4, s = c ? Yaya.lo(o, F.x, F.z)[0] < 0 ? -1 : 1 : 0, ux = c ? Math.cos(o.yaw) * s * .75 - Math.sin(o.yaw) * .85 : F.x - D.x, uz = c ? -Math.sin(o.yaw) * s * .75 - Math.cos(o.yaw) * .85 : F.z - D.z; pick(F.x, F.z, 3.7, ux, uz); } else { const [x, z] = rear(); pick(x, z, 5.4, -Math.cos(D.yaw) + Math.sin(D.yaw) * .75, Math.sin(D.yaw) + Math.cos(D.yaw) * .75); } if (first) { cam.a.set(0, -99, 0); } }
    const f = ph === 'q' ? F : st === 'get' ? D : F, y = Z.base(f.x, f.z), ty = Math.max(y + (ph === 'q' ? 1.75 : 2.0), Z.terr(cam.x, cam.z) + 1.2); a.set(cam.x, ty, cam.z); b.set(f.x, y + (st === 'get' ? 1.0 : 1.15), f.z); if (cam.a.y < -50) { cam.a.copy(a); cam.b.copy(b); } const k = Math.min(1, (S.dt || .016) * 2.6); cam.a.lerp(a, k); cam.b.lerp(b, k * 1.6 > 1 ? 1 : k * 1.6); a.copy(cam.a); b.copy(cam.b); return true;
  };
}
