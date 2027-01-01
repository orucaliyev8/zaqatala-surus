// Tır: yarımqoşqu (kuza) – modeli, yedəkçi ilə bükülən birləşməsi, dəymələri, açılıb qoyulması, qoşulması
const Tir = { list: [], S: { W: 2.55, L: 13.62, H: 4 }, dock: null, un: null };
{
  const T = Tir, HS = 1.78, HY = 1.15, AX = [6.35, 7.66, 8.97], LA = 7.66, F0 = 1.62, B1 = 12, HW = 1.275, RT = .505, XT = 1.02, LC = 5.5, G9 = 9.81, CZ = (B1 - F0) / 2;
  // dairələr: gövdə boyu (şkvorendən geri, metr); alt: yalnız ayaqlar və arabacıq
  const CB = [.345, 2.20, 4.05, 5.90, 7.75, 9.60, 10.725], CL = [3.55, 5.4, 7.2, 9.0, 10.8], EM = 6500;
  T.HS = HS; T.HY = HY; T.CB = CB; T.col = { s: [], c: [] }; T.cols = ['#24508f', '#c9cdcf', '#7e1c20', '#2f6b46', '#3a3f45', '#d8772a']; T.gnd = {};
  let scene = null, uid = 0, lamp = null, mt = null, geo = null;

  // ---------- model: bütün boz hissələr bir şəbəkədə, tent, fənərlər, ayaqlar və təkərlər ayrıca
  const TB = { kwh: [0xe9ebea, .42, 0], alu: [0xaeb3b7, .36, .88], frm: [0x1b1d20, .52, .35], sured: [0x9a1a16, .5, 0], suyel: [0xb98a14, .5, 0], dark: [0x101112, .55, 0], strp: [0x26292d, .82, 0], tapeW: [0xe4e5e2, .34, 0], tapeR: [0xa80f14, .34, 0], rubber: [0x0e0e0f, .82, 0], gloss: [0x07080a, .08, 0], refR: [0x7c0b0d, .22, 0], plas: [0x17181a, .62, 0], leg: [0x2a2d30, .5, .4], kt: [0x111112, .86, 0], kr: [0x8d9195, .46, .7], kh: [0x25272a, .5, .5] }, LP = { lampR: [0x8c1217, 1], ind: [0xb4560c, 2], revL: [0xc9ccce, 4], lampW: [0xe3e6e7, 5] };
  function join(B, L) { // [ad, rəng, kələ-kötür, metal, növ]
    let nv = 0, ni = 0; L = L.filter(e => B[e[0]]); for (const [k] of L) { nv += B[k].attributes.position.count; ni += B[k].index.count; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), A = new Float32Array(nv), C = new Float32Array(nv * 3), R = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, i = 0;
    for (const [k, h, r, m, f] of L) { const g = B[k], c = new THREE.Color(h), n = g.attributes.position.count, x = g.attributes.position; P.set(x.array, v * 3); N.set(g.attributes.normal.array, v * 3); A.set(g.attributes.ao.array, v); for (let j = 0; j < n; j++) { C.set([c.r, c.g, c.b], (v + j) * 3); R.set([m, r, f === 2 ? x.getX(j) > 0 ? 3 : 2 : f || 0], (v + j) * 3); } const q = g.index.array; for (let j = 0; j < q.length; j++) I[i + j] = q[j] + v; v += n; i += q.length; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('ao', new THREE.BufferAttribute(A, 1)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('mr', new THREE.BufferAttribute(R, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
  }
  function mats() {
    if (mt) return mt; const LM = [], CU = new Map(), H = CarModel.hook, SM = o => new THREE.MeshStandardMaterial(o), vh = 'attribute vec3 mr; varying vec3 vMr;\n', vb = 'vMr=mr;', fh = 'varying vec3 vMr;\n'; lamp = { uL: { value: new THREE.Vector4() }, uW: { value: 0 } };
    return mt = { rest: H(SM({ vertexColors: true }), { vh, vb, fh, rough: 'roughnessFactor=vMr.y;', metal: 'metalnessFactor=vMr.x;', dust: 1 }), /* materiallar atılmır, növbəti kuzaya verilir: şeyder sürərkən yenidən tərcümə olunmasın */ cur: c => { let q = CU.get(c); if (!q) CU.set(c, q = H(new THREE.MeshPhysicalMaterial({ color: c, roughness: .50, clearcoat: .22, clearcoatRoughness: .42 }), { dust: 1.1, map: 'diffuseColor.rgb*=.93+.14*texture2D(tNz,vLp.zy*vec2(.31,.9)).r;' })); return q; }, free: q => { if (!LM.includes(q)) LM.push(q); }, lamp: () => { if (LM.length) return LM.pop(); const u = { uL: { value: new THREE.Vector4() }, uW: { value: 0 } }, m = H(SM({ vertexColors: true, roughness: .16 }), { vh, vb, fh: fh + 'uniform vec4 uL; uniform float uW;\n', uni: u, em: 'totalEmissiveRadiance+=vMr.z<1.5?uL.x*vec3(1.,.05,.025):vMr.z<2.5?uL.y*vec3(1.,.36,.03):vMr.z<3.5?uL.z*vec3(1.,.36,.03):vMr.z<4.5?uL.w*vec3(1.,.97,.9):uW*vec3(1.,.93,.8);' }); m.userData.u = u; return m; } };
  }
  const HL = [['sured', 0x9a1a16, -.30], ['suyel', 0xb98a14, -.10], ['dark', 0x101112, .10], ['dark', 0x101112, .28]], HN = 90, HK = 5;
  function build(K) {
    const B = Res.bin.kuza; if (!B || !scene) return; const m = mats(); if (!geo) { const r = (...k) => k.map(q => [q, ...TB[q], 0]); geo = { rest: join(B, r('kwh', 'alu', 'frm', 'sured', 'suyel', 'dark', 'strp', 'tapeW', 'tapeR', 'rubber', 'gloss', 'refR', 'plas')), leg: join(B, r('leg')), wh: join(B, r('kt', 'kr', 'kh')), lamp: join(B, Object.entries(LP).map(([k, [c, f]]) => [k, c, .16, 0, f])) }; }
    const g = new THREE.Group(), o = K.o = { g }, add = (n, G, M, sh = true) => { const x = new THREE.Mesh(G, M); x.castShadow = sh; x.receiveShadow = true; g.add(x); return o[n] = x; }; add('rest', geo.rest, m.rest); add('cur', B.cur, m.cur(K.col)); add('leg', geo.leg, m.rest); add('lamp', geo.lamp, m.lamp(), false);
    const w = o.wh = new THREE.InstancedMesh(geo.wh, m.rest, 6); w.castShadow = w.receiveShadow = true; w.frustumCulled = false; g.add(w);
    const pm = CarModel.plate(K.plate), p = new THREE.Mesh(new THREE.PlaneGeometry(.52, .112), pm); p.position.set(0, .985, 12.013); g.add(p); o.pl = p;
    { const b = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 * 1.5, 13.62 * 1.13), new THREE.MeshBasicMaterial({ map: CarModel.blob(), color: 0, transparent: true, opacity: .66, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 })); b.rotation.x = -Math.PI / 2; b.position.set(0, .035, CZ); b.renderOrder = 5; g.add(b); o.blob = b; }
    scene.add(g); K.pd = 1; pose(K);
  }
  const drop = K => { if (K.o) { scene.remove(K.o.g); mats().free(K.o.lamp.material); K.o.pl.material.map?.dispose(); K.o.pl.material.dispose(); K.o.wh.dispose(); K.o.blob.geometry.dispose(); K.o.blob.material.dispose(); K.o = null; } };

  // kuza hələ yoxdursa da («Tək», «Yük daşıma») onun şeyderləri yükləmə pərdəsi arxasında hazırlanır
  const anchor = () => { if (T.anc || !scene || !Res.bin.kuza || T.list.length) return; const K = { col: T.cols[0], plate: '62-ZT-417', x: 0, z: 0, y: 0, yaw: 0, rl: 0, pt: 0, leg: 1, rot: [0, 0, 0, 0, 0, 0], h: [0, 0, 0, 0, 0, 0] }; build(K); K.o.g.visible = false; T.anc = K; };

  // ---------- kuzanın özü: x, z – şkvorenin yeri; irəli (−sin, −cos)
  T.make = function (x, z, yaw, o = {}) {
    const K = { id: ++uid, x, z, yaw, y: 0, yr: 0, rl: 0, pt: 0, vx: 0, vz: 0, r: 0, load: 0, cargo: null, col: T.cols[0], plate: '62-ZT-417', leg: 1, lt: 1, car: null, rot: [0, 0, 0, 0, 0, 0], h: [0, 0, 0, 0, 0, 0], gx: 0, gz: 0, sf: 0, rr: .009, ox: 0, oz: 0, dv: 0, v: 0, type: 'kuza', sp: T.S, mode: 'parked', kz: 1, ...o }; K.m = EM + K.load; ground(K, 1); T.list.push(K); if (Res.bin.kuza) build(K); else T.need(); return K;
  };
  T.need = () => Res.bin.kuza ? (anchor(), Promise.resolve()) : T.pr || (T.pr = Res.car('kuza').then(() => { for (const K of T.list) if (!K.o) build(K); anchor(); }).catch(() => { T.pr = null; }));
  T.kill = K => { drop(K); T.list = T.list.filter(q => q !== K); if (T.dock && T.dock.K === K) T.dock = null; if (T.un && T.un.K === K) T.un = null; }; T.clear = keep => { for (const K of T.list.slice()) if (K !== keep) { if (K.car) free(K); T.kill(K); } };
  T.setLoad = (K, kg) => { K.load = kg; K.m = EM + kg; };
  const Wk = K => K.m * G9 * (LA - LC) / LA, fw = a => [-Math.sin(a), -Math.cos(a)];
  T.hitch = (c, o = {}) => { o.x = c.x + Math.sin(c.yaw) * HS; o.z = c.z + Math.cos(c.yaw) * HS; o.y = c.y - c.s.hcg + HY - c.pitch * HS; return o; };
  const H = {};
  // yer: üç oxun təkərləri altında; kadrda bir dəfə
  const g0 = {};
  function ground(K, snap, dt = 0) {
    const s = Math.sin(K.yaw), c = Math.cos(K.yaw); let gx = 0, gz = 0, sf = 0, rr = 0, L = 0, R = 0, dr = 0; for (let i = 0; i < 6; i++) { const x = K.x + s * AX[i >> 1] + c * (i & 1 ? XT : -XT), z = K.z + c * AX[i >> 1] - s * (i & 1 ? XT : -XT); Z.ground(x, z, g0); K.h[i] = g0.h; gx += g0.dx / 6; gz += g0.dz / 6; if (g0.surf) sf++; dr = Math.max(dr, g0.surf || 0); rr += SURF[g0.surf].rr * (g0.surf ? .42 : 1) / 6; if (i & 1) R += g0.h / 3; else L += g0.h / 3; }
    K.gx = gx; K.gz = gz; K.sf = sf > 2 ? dr : 0; K.rr = rr; const y = (L + R) / 2, rl = (R - L) / 2 / XT, k = snap ? 1 : Math.min(1, dt * 11); K.yr += (y - K.yr) * k; const ay = K.car ? clamp(K.v * K.r, -5, 5) : 0; K.rl += (clamp(rl - ay * .0075 * (.5 + K.load / 26000), -.2, .2) - K.rl) * (snap ? 1 : Math.min(1, dt * 7));
    if (!K.car) { let m = -1e9; for (const w of [-.8, .8]) m = Math.max(m, Z.ground(K.x + s * 2.35 + c * w, K.z + c * 2.35 - s * w, g0).h); K.y = m + HY - .012; }
    K.pt = Math.atan2(K.y - HY - K.yr, LA);
  }
  const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E4 = new THREE.Euler(), V4 = new THREE.Vector3(), O1 = new THREE.Vector3(1, 1, 1), YF = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  function pose(K) {
    const o = K.o; if (!o) return; const far = K.car ? 0 : K.pd ? 0 : 1; if (far) return; K.pd = 0; o.g.position.set(K.x, K.y - HY, K.z); o.g.rotation.set(K.pt, K.yaw, K.rl, 'YXZ'); o.leg.position.y = (1 - K.leg) * .40;
    for (let i = 0; i < 6; i++) { const zz = AX[i >> 1], xx = i & 1 ? XT : -XT, pl = K.y - HY - Math.sin(K.pt) * zz + K.rl * xx; Q4.setFromEuler(E4.set(-K.rot[i], 0, 0)); if (!(i & 1)) Q4.multiply(YF); M4.compose(V4.set(xx, RT + clamp(K.h[i] - pl, -.13, .13), zz), Q4, O1); o.wh.setMatrixAt(i, M4); } o.wh.instanceMatrix.needsUpdate = true;
  }

  // ---------- birləşmə: hər addımda iki cismin şkvorendəki sürəti bərabərləşir
  // körpülərin payı: yük həm ön, həm arxa körpüyə düşür, pnevmatik asqı hündürlüyü saxlayır
  const share = c => { const s = c.s, ra = s.wb - s.fa; return [(ra - HS) / s.wb / 2, (s.fa + HS) / s.wb / 2]; };
  function carLoad(c, dt) {
    const b = c.nb || (c.nb = c.N0.slice()), K = c.tow, W = K ? Wk(K) : 0, q = share(c); c.tw = W; c.ts = c.ts === undefined ? W : c.ts + (W - c.ts) * Math.min(1, dt * 1.6); for (let i = 0; i < 4; i++) c.N0[i] = b[i] + c.ts * q[i < 2 ? 0 : 1];
  }
  T.force = function (c, dt) { const K = c.tow; carLoad(c, dt); if (!K) return 0; return Math.max(0, c.tw + clamp(-K.m * (K.dv || 0) * .85 / LA, -c.tw * .5, c.tw * .7)); }; // əyləcdə yük önə keçir
  const imp = (b, I, m, rx, rz, jx, jz) => { b.vx += jx / m; b.vz += jz / m; b.r += (rz * jx - rx * jz) / I; };
  T.pull = function (c, dt, inp) {
    const K = c.tow, m = K.m, I = m * 17.5, s = Math.sin(K.yaw), k = Math.cos(K.yaw), fx = -s, fz = -k, qx = k, qz = -s, gx = K.x + s * LC, gz = K.z + k * LC, W = c.tw, Na = Math.max(0, m * G9 - W) / 3, vF = K.vx * fx + K.vz * fz, vR = K.vx * qx + K.vz * qz, sf = SURF[K.sf], mu = .74 * sf.mu * (Sky.snow ? K.sf ? .74 : .62 : Sky.wet ? K.sf ? .85 : .76 : 1), Bm = inp.brk * 5.2 * m / 3 + (inp.hb || 0) * m * 3.2 / 3; let X = 0, Y = 0, Mz = 0; const hold = m / 3 / dt * .7;
    for (let i = 0; i < 3; i++) { const l = LC - AX[i], b = vR - K.r * l, lim = mu * Na, fb = clamp(-vF * hold, -Math.min(Bm, lim * .96), Math.min(Bm, lim * .96)) - clamp(vF * 9, -1, 1) * Na * K.rr * (Sky.snow ? 1.7 : 1), cap = Math.sqrt(Math.max(.05, lim * lim - fb * fb)), sa = b / Math.max(Math.abs(vF), 3) / (.13 * sf.sl), fy = -cap * Math.sin(1.42 * Math.atan(2 * sa)); X += fb; Y += fy; Mz -= fy * l; }
    K.vx += (fx * X + qx * Y - 3 * Na * K.gx * .98) / m * dt; K.vz += (fz * X + qz * Y - 3 * Na * K.gz * .98) / m * dt; K.r += Mz / I * dt; K.r *= 1 - .25 * dt;
    // sıxılma həddi: kabinə ilə 105°-dən artıq bükülmür
    const ar = wrapPi(K.yaw - c.yaw); if (Math.abs(ar) > 1.83 && (K.r - c.r) * ar > 0) { const j = -(K.r - c.r) / (1 / I + 1 / c.Iz); K.r += j / I; c.r -= j / c.Iz; K.jk = 1; }
    const hx = c.x + Math.sin(c.yaw) * HS, hz = c.z + Math.cos(c.yaw) * HS, ax = hx - c.x, az = hz - c.z, bx = K.x - gx, bz = K.z - gz, im = 1 / c.s.m + 1 / m, i1 = 1 / c.Iz, i2 = 1 / I, a = im + az * az * i1 + bz * bz * i2, d = im + ax * ax * i1 + bx * bx * i2, o = -ax * az * i1 - bx * bz * i2, ex = (K.vx + K.r * bz) - (c.vx + c.r * az), ez = (K.vz - K.r * bx) - (c.vz - c.r * ax), D = a * d - o * o, jx = (d * ex - o * ez) / D, jz = (a * ez - o * ex) / D;
    imp(c, c.Iz, c.s.m, ax, az, jx, jz); imp(K, I, m, bx, bz, -jx, -jz); K.fh = (jx * fx + jz * fz) / dt; if (!c.vx && !c.vz && !c.r && Math.abs(vF) < .12) K.vx = K.vz = K.r = 0;
    K.yaw = wrapPi(K.yaw + K.r * dt); const kd = Math.exp(-dt * 7); K.ox *= kd; K.oz *= kd; K.v = vF;
  };
  // yedəkçi yerini dəyişəndən sonra şkvoren yenidən yəhərə oturur
  T.seat = function (c) { const K = c.tow; K.x = c.x + Math.sin(c.yaw) * HS + K.ox; K.z = c.z + Math.cos(c.yaw) * HS + K.oz; };
  const vsync = (c, K) => { K.r = c.r; K.vx = c.vx; K.vz = c.vz; };

  // ---------- qoşmaq və açmaq
  T.attach = function (c, K, soft) { const h = T.hitch(c, H); K.car = c; c.tow = K; K.mode = 'cop'; K.lt = 0; if (soft) { K.ox = K.x - h.x; K.oz = K.z - h.z; } else { K.ox = K.oz = 0; K.leg = 0; } K.y = h.y; T.seat(c); vsync(c, K); T.dock = null; if (!soft) c.ts = undefined; K.jk = 0; K.pd = 1; return K; };
  const free = K => { const c = K.car; if (c) { c.tow = null; } K.car = null; K.mode = 'parked'; K.vx = K.vz = K.r = K.v = 0; K.dv = 0; K.ox = K.oz = 0; K.lt = 1; K.pd = 1; K.hold = 0; };
  T.detach = c => { const K = c.tow; if (K) { free(K); K.leg = 1; ground(K, 1); } return K; };
  // düz arxaya düzülür; yol əyridirsə və ya arxada maneə varsa ən uyğun bucaq seçilir
  const cA = { s: [], c: [] };
  T.align = function (c) {
    const K = c.tow, h = T.hitch(c, H); World.colliders(h.x + Math.sin(c.yaw) * 6, h.z + Math.cos(c.yaw) * 6, 16, cA); let best = 0, bs = 1e9; for (let i = 0; i <= 12; i++) for (const sg of i ? [1, -1] : [1]) { const a = c.yaw + sg * i * .1, s = Math.sin(a), k = Math.cos(a); let q = i * .55; for (const f of CB) { const x = h.x + s * f, z = h.z + k * f; let m = 9; for (const e of cA.s) m = Math.min(m, segDist(x, z, e[0], e[1], e[2], e[3])); for (const t of cA.c) m = Math.min(m, Math.hypot(x - t[0], z - t[1]) - t[2]); if (m < HW + .08) q += 5 + (HW - m) * 4; if (Z.inBld(x, z, .3)) q += 14; const r = Z.road(x, z, g0, true); if (f > 3) q += clamp((r.edge ?? 9) + 1.1, 0, 5) * .13; } if (q < bs) { bs = q; best = a; } }
    K.yaw = wrapPi(best); K.x = h.x; K.z = h.z; K.y = h.y; K.ox = K.oz = 0; K.vx = K.vz = K.r = K.v = K.dv = 0; K.rot.fill(0); ground(K, 1); K.pd = 1; K.bad = bs > 5; c.ts = undefined;
  };

  // ---------- dəymələr
  const circ = (K, L, o) => { const s = Math.sin(K.yaw), k = Math.cos(K.yaw), R = L === CL ? 1.18 : HW; for (let i = 0; i < L.length; i++) { const c = o[i] || (o[i] = {}); c.x = K.x + s * L[i]; c.z = K.z + k * L[i]; c.r = R; c.f = L[i]; } o.length = L.length; return o; };
  const c1 = [], c2 = [], c3 = [];
  // arxa künclər (yalnız divar və ağac üçün)
  const E2 = [{ r: .16 }, { r: .16 }], ends = (K, a) => { const s = Math.sin(K.yaw), k = Math.cos(K.yaw), f = 11.84, w = HW - .16; for (let i = 0; i < 2; i++) { const e = i ? w : -w, c = E2[i]; c.x = K.x + s * f + k * e; c.z = K.z + k * f - s * e; c.f = f; } return a.concat(E2); };
  T.circles = K => circ(K, CB, K.cc || (K.cc = []));
  const velAt = (K, x, z) => { const gx = K.x + Math.sin(K.yaw) * LC, gz = K.z + Math.cos(K.yaw) * LC; return [K.vx + K.r * (z - gz), K.vz - K.r * (x - gx)]; };
  // qoşulu kuzaya kənardan təkan: sürət kuzaya, sürüşdürmə həm bucağa, həm yedəkçiyə bölünür
  function push(K, px, pz, nx, nz, dep, e = .12, mo = Infinity, ov) {
    const c = K.car, dx = px - K.x, dz = pz - K.z, a = dz * nx - dx * nz, w = a * a / (a * a + 7), al = clamp(dep * w / (Math.abs(a) > .05 ? a : 1e9), -.05, .05); K.yaw = wrapPi(K.yaw + al); const t = dep * (1 - w); c.x += nx * t; c.z += nz * t; T.seat(c);
    const v = velAt(K, px, pz), vx = v[0] - (ov ? ov[0] : 0), vz = v[1] - (ov ? ov[1] : 0), vn = vx * nx + vz * nz; if (vn >= 0) return 0; const m = K.m, I = m * 17.5, rx = px - K.x - Math.sin(K.yaw) * LC, rz = pz - K.z - Math.cos(K.yaw) * LC, rn = rz * nx - rx * nz, j = -(1 + e) * vn / (1 / m + rn * rn / I + (mo === Infinity ? 0 : 1 / mo)); let tx = vx - vn * nx, tz = vz - vn * nz; const tl = Math.hypot(tx, tz); let jt = 0; if (tl > .01) { tx /= tl; tz /= tl; const rt = rz * tx - rx * tz; jt = -Math.min(.3 * j, tl / (1 / m + rt * rt / I)); } const X = nx * j + tx * jt, Y = nz * j + tz * jt; imp(K, I, m, rx, rz, X, Y); K.Jx = X; K.Jz = Y; K.sc = Math.max(K.sc || 0, tl); return -vn;
  }
  function walls(K) {
    const C = T.col, s = Math.sin(K.yaw), k = Math.cos(K.yaw); let hit = 0; World.colliders(K.x + s * CZ, K.z + k * CZ, 9.5, C); for (let n = 0; n < 2; n++) for (const c of ends(K, circ(K, CB, c1))) { for (const q of C.s) { const d = segDist(c.x, c.z, q[0], q[1], q[2], q[3]); if (d < c.r && d > 1e-4) hit = Math.max(hit, push(K, segD.x, segD.z, (c.x - segD.x) / d, (c.z - segD.z) / d, Math.min(.35, c.r - d))); } for (const t of C.c) { const dx = c.x - t[0], dz = c.z - t[1], d = Math.hypot(dx, dz), R = c.r + t[2]; if (d < R && d > 1e-4) hit = Math.max(hit, push(K, t[0] + dx / d * t[2], t[1] + dz / d * t[2], dx / d, dz / d, Math.min(.35, R - d))); } } return hit;
  }
  // küçədəki maşınlar: qoşulu kuza vurur, qoyulmuş kuza dayaq olur
  function cars(K, P) {
    let hit = 0; const at = !!K.car; for (const c of Traffic.cars) { if (c.own) continue; if (!at && c.mode !== 'knocked') continue; const bx = K.x + Math.sin(K.yaw) * CZ - c.x, bz = K.z + Math.cos(K.yaw) * CZ - c.z; if (bx * bx + bz * bz > 110) continue; const s = CARS[c.type], r = s.W / 2, o = s.L / 2 - r, sy = Math.sin(c.yaw), cy = Math.cos(c.yaw);
      for (const a of circ(K, CB, c1)) for (const f of [o, 0, -o]) { const x = c.x - sy * f, z = c.z - cy * f, dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz), R = a.r + r; if (d >= R || d < 1e-4) continue; const nx = dx / d, nz = dz / d; if (!at) { c.x -= nx * (R - d); c.z -= nz * (R - d); const vn = c.vx * nx + c.vz * nz; if (vn > 0) { c.vx -= 1.3 * vn * nx; c.vz -= 1.3 * vn * nz; } continue; }
        if (c.mode === 'drive') { c.vx = -sy * c.v; c.vz = -cy * c.v; } const qx = x + nx * r, qz = z + nz * r, lx = qx - c.x, lz = qz - c.z, ov = [c.vx + c.w * lz, c.vz - c.w * lx], v = velAt(K, qx, qz), pv = -(v[0] * nx + v[1] * nz), own = pv > 1.2 && pv > ov[0] * nx + ov[1] * nz, M = s.trk ? 3300 : 1250, h = push(K, qx, qz, nx, nz, (R - d) * .15, .2, M, ov); c.x -= nx * (R - d) * .85; c.z -= nz * (R - d) * .85;
        if (h > 0 && h < .7 && c.mode === 'drive') { Drv.toot(c, .7, 1); c.v *= .4; hit = Math.max(hit, h); } else if (h > 0) { if (c.cop) Polis.ram(h, own); Zede.other(c, qx, qz, nx, nz, h); c.vx -= K.Jx / M; c.vz -= K.Jz / M; c.w -= (lz * K.Jx - lx * K.Jz) / (M * 2.1); if (c.mode === 'cop') { c.v *= .5; c.vx = c.vz = c.w = 0; } else if (c.mode !== 'knocked') { if (c.mode === 'drive') { c.tt = 0; Drv.toot(c, 1.1, 1); } c.mode = 'knocked'; c.kt = 0; } hit = Math.max(hit, h); } } } return hit;
  }
  // oyunçunun maşını qoyulmuş kuzaya dəyir; tır üçün şassi kuzanın altına girə bilir
  T.block = function (P) {
    if (P.foot) return 0; let hit = 0; for (const K of T.list) { if (K.car) continue; if (Math.hypot(K.x + Math.sin(K.yaw) * CZ - P.x, K.z + Math.cos(K.yaw) * CZ - P.z) > 14) continue; const low = P.s.tir; P._k = 0; const Ps = P.circles(); for (let i = 0; i < Ps.length; i++) { const under = low && i > 0, L = circ(K, under ? CL : CB, under ? c2 : c1), a = L[0], b = L[L.length - 1], p = Ps[i], d = segDist(p.x, p.z, a.x, a.z, b.x, b.z), R = p.r + a.r; if (d >= R || d < 1e-4) continue; const nx = (p.x - segD.x) / d, nz = (p.z - segD.z) / d; hit = Math.max(hit, P.impulse(segD.x + nx * a.r, segD.z + nz * a.r, nx, nz, R - d, .12)); } } return hit;
  };
  // piyadalar (yolda və kuzanın yanında)
  T.peds = o => { for (const K of T.list) for (const c of T.circles(K)) { const v = K.car ? velAt(K, c.x, c.z) : [0, 0]; c.vx = v[0]; c.vz = v[1]; o.push(c); } return o; };
  T.pushFoot = (o, r) => { for (const K of T.list) { const a = circ(K, CB, c3), p = a[0], q = a[a.length - 1]; const d = segDist(o.x, o.z, p.x, p.z, q.x, q.z), R = HW + r; if (d < R && d > 1e-4) { o.x += (o.x - segD.x) / d * (R - d); o.z += (o.z - segD.z) / d * (R - d); } } };
  T.dist = (x, z) => { let m = 1e9; for (const K of T.list) { const a = circ(K, CB, c3), p = a[0], q = a[a.length - 1]; m = Math.min(m, segDist(x, z, p.x, p.z, q.x, q.z) - HW); } return m; };

  // ---------- sürücülər üçün: düz gedən qoşqu yedəkçinin davamıdır, bükülən və qoyulan ayrıca maneədir
  T.tail = P => P.tow && Math.abs(wrapPi(P.tow.yaw - P.yaw)) < .10 ? HS + B1 - (P.s.L / 2 - (P.s.cz || 0)) : 0;
  const obs = []; T.obs = P => { obs.length = 0; for (const K of T.list) { if (K.car && T.tail(K.car)) continue; const o = K.ob || (K.ob = { kz: K, type: 'kuza', sp: T.S }), s = Math.sin(K.yaw), k = Math.cos(K.yaw); o.x = K.x + s * CZ; o.z = K.z + k * CZ; o.yaw = K.yaw; o.v = K.car ? K.v : 0; o.mode = K.car && Math.abs(K.v) > .3 ? 'cop' : 'parked'; obs.push(o); } return obs; };
  T.gap = (x, z) => { let m = 1e9; for (const K of T.list) { const a = circ(K, CB, c3), p = a[0], q = a[a.length - 1]; m = Math.min(m, segDist(x, z, p.x, p.z, q.x, q.z) - HW); } return m; };

  // ---------- qoşmaq üçün vəziyyət: yəhərin şkvorenə görə yeri
  T.rel = function (c, K) { const h = T.hitch(c, H), [fx, fz] = fw(K.yaw), dx = h.x - K.x, dz = h.z - K.z; return { d: dx * fx + dz * fz, e: dx * -fz + dz * fx, a: wrapPi(c.yaw - K.yaw) }; };
  T.near = function (c, far = 15) { if (c.tow || !c.s.tir) return null; let b = null; for (const K of T.list) { const q = T.rel(c, K); if (q.d > -.6 && q.d < far && Math.abs(q.e) < 1.2 + q.d * .45 && Math.abs(q.a) < .95 && (!b || q.d < b.q.d)) b = { K, q }; } return b; };
  // özü geri gedib qoşulan köməkçi: arxa oxu kuzanın ortasına gətirir, alınmasa irəli çıxıb təkrar edir
  T.auto = function (c, inp, dt) {
    const D = T.dock, K = D.K, q = T.rel(c, K), er = q.e + Math.sin(q.a) * .57, v = c.f; D.t += dt; if (D.t > 80 || Math.abs(q.e) > 9 || q.d > 42) { T.dock = null; return 'Qoşulma alınmadı. Kuzanın qabağına düz dur'; }
    if (D.ph === undefined) D.ph = q.d < 2.2 + 3.4 * Math.abs(er) + 4.2 * Math.abs(q.a) ? 1 : 0; const L = c.s.wb; let st, vd;
    if (D.ph) { const td = Math.atan(.42 * er), k = -(1.1 * (q.a - clamp(td, -.6, .6))); st = Math.atan(L * k); vd = 1.7; if (q.d > (D.far || 9.5) || D.bl > 1.2) { D.ph = 0; D.n = (D.n || 0) + 1; D.far = 12.5; D.bl = 0; if (D.n > 4) { T.dock = null; return 'Yer dardır. Kuzanın qabağına özün düz dur'; } } }
    else { const td = -Math.atan(.50 * er), k = 1.15 * (q.a - clamp(td, -.55, .55)); st = Math.atan(L * k); vd = -clamp(.38 + q.d * .30, .42, q.d > 14 ? 2.6 : 1.6); if (q.d < 1.7 && q.d > .35 && (Math.abs(q.e) > .30 || Math.abs(q.a) > .20) || D.bl > 1.6) { D.ph = 1; D.far = 11; D.bl = 0; } }
    if (Math.abs(v) < .06 && D.t > 2) D.bl = (D.bl || 0) + dt; else D.bl = 0;
    inp.steer = clamp(st / (c.s.lock * .01745), -1, 1); const dir = Math.sign(vd), sp = v * dir, er2 = Math.abs(vd) - sp; if (sp < -.15) { inp.thr = 0; inp.brk = .5; } else { if (dir > 0 !== c.gear > 0) c.gear = dir > 0 ? c.s.g0 || 1 : -1; D.i = clamp((D.i || 0) + er2 * dt * .22, 0, .5); inp.thr = clamp(er2 * .35 + D.i, 0, .8); inp.brk = er2 < -.25 ? clamp(-er2 * .5, 0, .5) : 0; } inp.hb = 0; inp.stop = inp.brk > .04; return '';
  };

  // ---------- kadr
  let ta = 0; const say = { hz: 0 };
  T.frame = function (dt, P, X) { // X: {toast, act} – yalnız sürəndə
    const c = P.s && P.s.tir ? P : null; let hit = 0; if (c && !c.tow) carLoad(c, dt);
    for (const K of T.list) {
      const at = K.car; if (at) { const h = T.hitch(at, H); K.y += (h.y - K.y) * Math.min(1, dt * 14 || 1); const v0 = K.pv ?? K.v; if (dt > 0) K.dv += (clamp((K.v - v0) / dt, -8, 4) - K.dv) * Math.min(1, dt * 6); K.pv = K.v; if (X) { hit = Math.max(hit, walls(K), cars(K, at)); } for (let i = 0; i < 6; i++) K.rot[i] = (K.rot[i] + (K.v + K.r * (i & 1 ? 1 : -1) * XT) * dt / RT) % 6.28318; ground(K, 0, dt); } else { const d = Math.hypot(K.x - P.x, K.z - P.z), n = d < 300; if (n && !K.nr) { ground(K, 1); K.pd = 1; } K.nr = n; if (K.o) K.o.g.visible = d < 900; K.pv = 0; if (X && n) cars(K, P); }
      if (K.leg !== K.lt) { K.leg = clamp(K.leg + Math.sign(K.lt - K.leg) * dt / 1.7, 0, 1); K.pd = 1; } pose(K);
    }
    // sürücü özü geri verib qoşulur
    if (X && c && !c.tow && !T.un) { const n = T.near(c); T.nr = n; /* açılandan sonra yerində duran tır öz-özünə təzədən qoşulmur: əvvəl 1 m aralanmalı və ya «Qoş» basılmalıdır */ if (n && n.K.hold && (n.q.d > 1 || T.dock)) n.K.hold = 0; if (n && !n.K.hold && now2() - ta > 1.6 && fits(n.q) && c.f <= .05) { const v = Math.abs(c.f); T.attach(c, n.K, 1); X.on(n.K, v); if (v > 1.6) hit = Math.max(hit, v * .8); } } else T.nr = null;
    if (T.un && X) { const u = T.un, K = u.K; u.t += dt; if (!K.car) T.un = null; else if (u.t > 1.75) { T.un = null; free(K); K.hold = 1; ta = now2(); X.off(K); } }
    return hit;
  };
  const now2 = () => Traffic.t; T.undo = () => { ta = now2(); }; const fits = q => q.d < .16 && q.d > -.5 && Math.abs(q.e) < .42 && Math.abs(q.a) < .60;
  // tır hələ kuzanın altındadırsa, düymə onu yerindəcə qoşur
  T.inplace = (n, c) => { if (!fits(n.q) || Math.abs(c.f) > .3) return false; n.K.hold = 0; ta = -9; return true; };
  T.release = c => { if (!c.tow || T.un) return false; T.un = { K: c.tow, t: 0 }; c.tow.lt = 1; return true; };
  // işıqlar: r – stop/qabarit, l/r dönmə, geri
  T.lights = function (K, red, li, ri, rv, wt) { const u = K.o && K.o.lamp.material.userData.u; if (u) { u.uL.value.set(red, li, ri, rv); u.uW.value = wt; } };

  // ---------- kabinə ilə kuza arasındakı şlanqlar
  const hose = { m: null, k: '' };
  T.hoses = function (c, mdl) {
    const K = c.tow, on = !!(K && K.o && K.leg < .5); for (const x of mdl.ext.children) if (/^hq/.test(x.userData.k || '')) x.visible = !on; if (hose.m) hose.m.visible = on; if (!on) return; if (!hose.m) { const n = HL.length * HN * HK, g = new THREE.BufferGeometry(), I = []; for (const [a, s] of [['position', 3], ['normal', 3], ['color', 3], ['ao', 1], ['mr', 3]]) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * s).fill(a === 'ao' ? .8 : 0), s)); HL.forEach(([, h], l) => { const q = new THREE.Color(h); for (let i = 0; i < HN * HK; i++) { g.attributes.color.setXYZ(l * HN * HK + i, q.r, q.g, q.b); g.attributes.mr.setXYZ(l * HN * HK + i, 0, .45, 0); } for (let i = 0; i + 1 < HN; i++) for (let j = 0; j < HK; j++) { const a = l * HN * HK + i * HK + j, b = l * HN * HK + i * HK + (j + 1) % HK; I.push(a, b, a + HK, b, b + HK, a + HK); } }); g.setIndex(I); hose.m = new THREE.Mesh(g, mats().rest); hose.m.frustumCulled = false; hose.m.castShadow = true; }
    if (hose.m.parent !== mdl.body) { mdl.body.add(hose.m); hose.k = ''; } const ar = wrapPi(K.yaw - c.yaw), dp = K.pt - c.pitch, k = (ar * 200 | 0) + ',' + (dp * 300 | 0); if (k === hose.k) return; hose.k = k;
    const P = hose.m.geometry.attributes.position, N = hose.m.geometry.attributes.normal, s = Math.sin(ar), q = Math.cos(ar), A = V4.set(0, 0, 0), a = [0, 0, 0], b = [0, 0, 0]; void A; const at = (l, t, o) => { const w = HL[l][2], x0 = [-.20, -.02, .16, .30][l], y0 = 1.46, z0 = -.30, fx = -F0 - .06, x1 = w * q + fx * s, z1 = HS + fx * q - w * s, y1 = 1.46 + dp * -F0 * -1, sg = .16 + .10 * Math.sin(l * 2.1), u = 4 * t * (1 - t), c0 = .036, ph = t * 15 * 6.2832 + l, dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1; o[0] = x0 + dx * t + -dz / L * c0 * Math.cos(ph); o[1] = y0 + (y1 - y0) * t - sg * u + c0 * Math.sin(ph); o[2] = z0 + dz * t + dx / L * c0 * Math.cos(ph); };
    for (let l = 0; l < HL.length; l++) for (let i = 0; i < HN; i++) { const t = i / (HN - 1); at(l, t, a); at(l, Math.min(1.01, t + .002), b); let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const m = Math.hypot(tx, ty, tz) || 1; tx /= m; ty /= m; tz /= m; let ux = -tz, uz = tx; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n; const wx = ty * uz, wy = tz * ux - tx * uz, wz = -ty * ux; for (let j = 0; j < HK; j++) { const g = j / HK * 6.2832, e = Math.cos(g), f = Math.sin(g), nx = ux * e + wx * f, ny = wy * f, nz = uz * e + wz * f, v = (l * HN + i) * HK + j; P.setXYZ(v, a[0] + nx * .0068, a[1] + ny * .0068, a[2] + nz * .0068); N.setXYZ(v, nx, ny, nz); } } P.needsUpdate = N.needsUpdate = true;
  };
  T.init = s => { scene = s; }; T.scene = () => scene;
}
// Yük daşıma: yüklü kuza bir yerdə gözləyir, tır onu qoşub ünvana aparır, göstərilən yerdə açır, haqqını alır
const Yuk = { st: '', cond: 100 };
{
  const Y = Yuk, CZ = 5.19;
  // boş meydançalar: [ad, şkvorenin yeri x, z, kuzanın istiqaməti, 1 – Əliabad tərəfi]
  Y.yards = [['Fındıq zavodu', -1840.7, 129.3, 5.498], ['Zaqatala Avtovağzalı', 1400.7, 3327.1, 2.618], ['ER Oil', 354.1, 1127, 4.538], ['Körpü Dairəsi', 538.4, 1178, 4.189], ['Bakı Ticarət Mərkəzi', -570.8, 312.2, 4.887], ['Aşağı Tala', 548.2, 2803.8, 5.934], ['Çayqırağı Ticarət Mərkəzi', -375, 774.4, .698], ['Luxoil, Əliabad', 226.1, 17209.2, .698, 1], ['Kəndimiz restoranı', -210.6, 16608.6, .349, 1], ['Çinar kafe', 406.7, 17469.8, 1.396, 1], ['Əliabad stadionu', -1384, 16298.1, 5.585, 1]].map(([n, x, z, yaw, s]) => ({ n, x, z, yaw, s: !!s }));
  // [ad, ən az t, ən çox t, tentin rəngi]
  const CARGO = { 'Fındıq zavodu': [['Fındıq', 14, 19, 0]], 'ER Oil': [['Motor yağı', 16, 21, 4]] }, ANY = [['Un', 18, 23, 1], ['Meyvə-tərəvəz', 12, 18, 3], ['Sement', 22, 24, 4], ['Kərpic', 21, 24, 2], ['Taxta', 15, 21, 3], ['Meyvə şirəsi', 17, 21, 5], ['Mebel', 6, 9, 0], ['Boş yeşiklər', 3, 5, 1], ['Mal-qara yemi', 16, 22, 3], ['Plitə', 20, 24, 2]];
  const pick = a => a[(Math.random() * a.length) | 0], dq = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), t1 = kg => (kg / 1000).toFixed(kg % 1000 ? 1 : 0).replace('.', ',');
  const spot = (y, f) => { const x = y.x - Math.sin(y.yaw) * f, z = y.z - Math.cos(y.yaw) * f; const r = Z.nearRoad(x, z, true, e => e.c <= 5 && e.w >= 5); return { n: y.n, k: 'Yük', rx: x, rz: z, x, z, rd: r && { x: r.x, z: r.z } }; };

  // ---------- kuzanın qoyulacağı yer: yerdə yarımşəffaf çərçivə
  let zone = null; const ZC = new THREE.Color();
  function mark(X, y) {
    if (!y) { if (zone) zone.visible = false; return; } if (!zone) { const [c, x] = Tex.mk(128, 512); x.fillStyle = 'rgba(255,255,255,.20)'; x.fillRect(0, 0, 128, 512); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 9; x.strokeRect(5, 5, 118, 502); x.lineWidth = 8; x.lineJoin = 'round'; for (const v of [150, 240, 330]) { x.beginPath(); x.moveTo(34, v + 26); x.lineTo(64, v); x.lineTo(94, v + 26); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const g = new THREE.PlaneGeometry(1, 1, 3, 14); zone = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -9, fog: false })); zone.frustumCulled = false; zone.renderOrder = 3; Tir.scene().add(zone); }
    const P = zone.geometry.attributes.position, U = zone.geometry.attributes.uv, s = Math.sin(y.yaw), k = Math.cos(y.yaw); for (let i = 0; i < P.count; i++) { const l = (U.getX(i) - .5) * 3.7, f = (1 - U.getY(i)) * 14.6 - 2.1, x = y.x + s * f + k * l, z = y.z + k * f - s * l; P.setXYZ(i, x, Z.base(x, z) + .06, z); } P.needsUpdate = true; zone.visible = true;
  }
  Y.zone = () => zone;
  // kuzanın yerə düşməsi: uzununa ±3 m, eninə ±1,3 m, bucaq ±20°
  const inZone = (K, y) => { const a = wrapPi(K.yaw - y.yaw), b = Math.abs(a) > 1.57 ? Math.abs(a) - Math.PI : a, s = Math.sin(y.yaw), k = Math.cos(y.yaw), dx = K.x + Math.sin(K.yaw) * CZ - y.x - s * CZ, dz = K.z + Math.cos(K.yaw) * CZ - y.z - k * CZ; return Math.abs(b) < .36 && Math.abs(dx * s + dz * k) < 3 && Math.abs(dx * k - dz * s) < 1.35; };

  function order(X) {
    const c = X.car, ok = Y.yards.filter(y => y !== Y.B && (!y.s || Z.southDone)), near = ok.map(y => [dq(y, c), y]).filter(q => q[0] > 90 && Tir.dist(q[1].x, q[1].z) > 25).sort((a, b) => a[0] - b[0]); if (!near.length) return; const A = Y.A = pick(near.slice(0, near[0][0] < 1200 ? 3 : 1))[1], far = Math.random() < .3; let L = ok.filter(y => { const d = dq(y, A); return y !== A && d > 700 && (far ? y.s !== A.s : y.s === A.s); }); if (!L.length) L = ok.filter(y => y !== A && dq(y, A) > 500); // yola çıxanda yerindəcə geri dönmək lazım gələn ünvan seçilmir
    const hx = -Math.sin(A.yaw), hz = -Math.cos(A.yaw); let B, D; for (let i = 0; i < 5; i++) { B = pick(L); D = Z.route(A.x + hx * 3, A.z + hz * 3, hx, hz, B.x, B.z); if (!D || D.x.length < 3 || (D.x[2] - D.x[0]) * hx + (D.z[2] - D.z[0]) * hz > -.92 * Math.hypot(D.x[2] - D.x[0], D.z[2] - D.z[0])) break; if (L.length > 1) L = L.filter(y => y !== B); } Y.B = B;
    const [n, a, b, col] = pick((CARGO[A.n] || []).concat(CARGO[A.n] ? [] : ANY)); Y.cargo = n; const kg = Math.round(lerp(a, b, Math.random()) * 2) * 500; for (const K of Tir.list.slice()) if (!K.car && dq(K, c) > 60) Tir.kill(K);
    Y.K = Tir.make(A.x, A.z, A.yaw, { load: kg, col: Tir.cols[col], cargo: n }); Y.kg = kg; Y.cond = 100; Y.st = 'get'; Y.in = 0; mark(X, null); const len = D ? D.len : dq(A, B) * 1.35; Y.len = len; Y.fare = Math.round((18 + 4.5 * len / 1000) * (.75 + kg / 48000));
    X.Nav.set(spot(A, 9)); X.toast(`Yeni yük: ${n}, ${t1(kg)} t. Kuza: ${A.n}`, '', 4600); Snd.ding();
  }
  Y.start = X => { Y.stop(); order(X); };
  Y.stop = () => { Y.st = ''; Y.K = Y.A = Y.B = null; if (zone) zone.visible = false; };
  const go = X => { Y.st = 'go'; X.Nav.set(spot(Y.B, -CZ)); mark(X, Y.B); };
  Y.on = (K, X) => { if (!Y.st || K !== Y.K) return; const f = Y.st === 'get'; go(X); X.toast(`Ünvan: ${Y.B.n}, ${X.dist(X.Nav.r ? X.Nav.r.len : dq(X.car, Y.B))}. Haqqı ${Y.fare} ₼`, '', f ? 5200 : 3000); };
  Y.off = (K, X) => {
    if (Y.st !== 'go' || K !== Y.K) return; if (inZone(K, Y.B)) { const q = Y.cond >= 97 ? 1 : lerp(.35, .97, Y.cond / 100), m = Math.round(Y.fare * q); X.prof.money += m; X.prof.yuk = (X.prof.yuk || 0) + 1; X.save(); Y.st = 'wait'; Y.t = 5; Snd.win(); X.Nav.set(null); mark(X, null); X.toast(`${Y.cargo} təhvil verildi: ${m} ₼${q < 1 ? `. Yükün ${100 - Math.round(Y.cond)}%-i zədələnib` : ''}`, 'good', 5600); Y.K = null; return; }
    Y.st = 'back'; X.Nav.set(spot(K, 9)); X.toast('Kuza ünvanda deyil. Yenidən qoşub göstərilən yerə apar', 'warn', 4600);
  };
  Y.bump = v => { if (Y.st === 'go') Y.cond = Math.max(0, Y.cond - clamp((v - 1) * 5, 0, 45)); };
  Y.update = function (dt, X) {
    if (Y.st === 'wait' && (Y.t -= dt) <= 0) order(X); else if (Y.st === 'go' && Y.K) { const c = X.car, K = Y.K, i = inZone(K, Y.B); if (i !== !!Y.in) { Y.in = i; Snd.click(); if (i) X.toast('Yerindədir. Dayan və «Kuzanı aç» düyməsinə bas', 'good', 4200); } ZC.set(i ? 0x35c96b : 0x3d9bff); if (zone) zone.material.color.lerp(ZC, Math.min(1, dt * 8)); void c; }
    else if (Y.st && !Y.K && Y.st !== 'wait') order(X);
  };
  Y.ready = () => Y.st === 'go' && Y.in;
  Y.text = X => { const c = Y.cargo ? `${Y.cargo}, ${t1(Y.kg)} t` : ''; return [{ get: 'Kuzanı qoş', back: 'Kuzanı qoş', go: Y.in ? 'Kuzanı aç' : `Yük ${Math.round(Y.cond)}%`, wait: 'Növbəti yük axtarılır' }[Y.st] || '', Y.st === 'wait' || !c ? `${X.fmt(X.prof.money)} ₼` : `${c}, ${Y.fare} ₼`]; };
  Y.bar = () => Y.st === 'go' ? Math.max(1, Y.cond) : 0;
}
// Ekrandakı rol: şəkli seçilmiş maşının öz 3D sükanından bir dəfə çəkilir, barmaqla fırladılır, buraxanda özü ortaya qayıdır.
// Sükanın qiyməti: -1 sağ .. 1 sol (car.js ilə eyni)
const Rol = { rot: 0, held: false, max: { soft: 150, mid: 112, sharp: 78 } };
{
  const T = Rol, PX = 420; let el = null, cv = null, pid = null, lx = 0, ly = 0, cx = 0, cy = 0, rad = 1, done = '', lim = 112;
  T.mount = () => {
    el = document.getElementById('prol'); cv = el.querySelector('canvas'); cv.width = cv.height = PX;
    const end = e => { if (e.pointerId === pid) { pid = null; T.held = false; el.classList.remove('on'); } };
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (pid !== null) return; const r = el.getBoundingClientRect(); pid = e.pointerId; el.setPointerCapture(pid); cx = r.left + r.width / 2; cy = r.top + r.height / 2; rad = r.width / 2; lx = e.clientX; ly = e.clientY; T.held = true; el.classList.add('on'); });
    el.addEventListener('pointermove', e => { // barmağın çevrə boyu yolu; mərkəzə yaxın toxunuşda da sıçramır
      if (e.pointerId !== pid) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const x = lx - cx, y = ly - cy, dx = q.clientX - lx, dy = q.clientY - ly, m = Math.max(Math.hypot(x, y), rad * .55); T.rot = Math.min(lim, Math.max(-lim, T.rot + (x * dy - y * dx) / (m * m) * 57.2958)); lx = q.clientX; ly = q.clientY; }
    });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, end); el.addEventListener('contextmenu', e => e.preventDefault());
  };
  T.reset = () => { T.rot = 0; T.held = false; pid = null; el?.classList.remove('on'); };
  T.steer = (dt, k) => {
    lim = T.max[k] || 112; if (!T.held) { const s = Math.abs(T.rot), d = Math.min(s, (90 + s * 7) * dt); T.rot -= Math.sign(T.rot) * d; }
    if (el) { const a = T.rot.toFixed(1); if (T.last !== a) { T.last = a; cv.style.transform = `rotate(${a}deg)`; el.setAttribute('aria-valuenow', Math.round(T.rot)); } }
    const u = Math.min(1, Math.max(0, (Math.abs(T.rot) - 1.5) / (lim - 1.5))); return -Math.sign(T.rot) * Math.pow(u, 1.25);
  };
  // sükanın şəkli: ayrıca kiçik səhnədə, öz işığı ilə (gecə də görünsün)
  T.draw = (R, id, sw) => {
    if (!cv || !sw || done === id) return; done = id; const sc = new THREE.Scene(), g = new THREE.Group(), own = new Map(), box = new THREE.Box3(), M = new THREE.Matrix4(), inv = new THREE.Matrix4(); sw.updateWorldMatrix(true, true); inv.copy(sw.matrixWorld).invert();
    const gm = s => { s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', 'gl_FragColor.rgb = pow( clamp( gl_FragColor.rgb, 0., 1. ), vec3( .4545 ) );'); };
    sw.traverse(o => { if (!o.isMesh || !o.geometry) return; const m = o.material; if (!own.has(m) && m.isMeshBasicMaterial) { const n = m.clone(); n.onBeforeCompile = gm; own.set(m, n); } if (!own.has(m)) { const metal = Math.min(m.metalness || 0, 1), n = new THREE.MeshStandardMaterial({ color: m.color ? m.color.clone() : 0x222222, map: m.map || null, roughness: Math.max(.34, m.roughness ?? .6), metalness: metal * .35, vertexColors: !!m.vertexColors, transparent: !!m.transparent, alphaTest: m.alphaTest || 0, side: THREE.DoubleSide, polygonOffset: !!m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor || 0, polygonOffsetUnits: m.polygonOffsetUnits || 0 }); n.onBeforeCompile = gm; own.set(m, n); }
      const c = new THREE.Mesh(o.geometry, own.get(m)); c.matrixAutoUpdate = false; c.matrix.multiplyMatrices(inv, o.matrixWorld); c.renderOrder = o.renderOrder; c.frustumCulled = false; g.add(c); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(M.copy(c.matrix) && o.geometry.boundingBox.clone().applyMatrix4(c.matrix)); });
    sc.add(g, new THREE.HemisphereLight(0xf4f7ff, 0x5a5550, 2.1)); for (const [x, y, z, i] of [[-.5, 1.1, 1.2, 3.4], [1.3, .3, .7, 1.1], [.1, -1, .6, .5]]) { const l = new THREE.DirectionalLight(0xffffff, i); l.position.set(x, y, z); sc.add(l); }
    const rr = Math.max(-box.min.x, box.max.x, -box.min.y, box.max.y) * 1.015, cam = new THREE.OrthographicCamera(-rr, rr, rr, -rr, .01, 4), S = PX * 2, rt = new THREE.WebGLRenderTarget(S, S), buf = new Uint8Array(S * S * 4); cam.position.z = 2;
    const t0 = R.getRenderTarget(), a0 = R.getClearAlpha(), c0 = R.getClearColor(new THREE.Color()), ac = R.autoClear, sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.autoClear = true; R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, S, S, buf); R.setRenderTarget(t0); R.setClearColor(c0, a0); R.autoClear = ac; R.shadowMap.autoUpdate = sh;
    const im = new ImageData(S, S); for (let y = 0; y < S; y++) im.data.set(buf.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); rt.dispose(); for (const n of own.values()) n.dispose();
    const c2 = document.createElement('canvas'); c2.width = c2.height = S; c2.getContext('2d').putImageData(im, 0, 0); const x = cv.getContext('2d'); x.clearRect(0, 0, PX, PX); x.imageSmoothingQuality = 'high'; x.drawImage(c2, 0, 0, PX, PX); c2.width = c2.height = 1;
  };
}
