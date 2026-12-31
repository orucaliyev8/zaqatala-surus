// Avtomobillər: xüsusiyyətlər, fizika (4 təkər, sürüşmə, asqı, mühərrik, sürətlər qutusu) və 3D modellər
const CARS = {
  klassik: { n: 'Klassik 07', d: 'Arxa ötürücülü sedan, 1.6 l', hp: 75, m: 1060, drive: 'rwd', L: 4.13, W: 1.62, H: 1.45, wb: 2.42, fa: 1.23, tr: 1.36, R: .3, hcg: .53, tq: [[800, 78], [1500, 104], [3000, 119], [4000, 114], [5400, 98], [6200, 70]], red: 6100, gears: [3.67, 2.1, 1.36, 1, .82], rev: 3.53, fin: 3.9, cd: 1.02, mu: .88, k: 21000, c: 1900, brk: 2300, lock: 36, top: 150, abs: 0, tank: 39, use: 8.9, wIn: .9, cols: ['#e9e4d6', '#7c1f22', '#27456b', '#2f5b45', '#b9a47c', '#1d1f22'] },
  dagci: { n: 'Dağçı 4×4', d: 'Tam ötürücülü yol seçməyən, 1.7 l', hp: 83, m: 1290, drive: 'awd', L: 3.74, W: 1.68, H: 1.64, wb: 2.2, fa: 1.12, tr: 1.43, R: .345, hcg: .64, tq: [[800, 92], [1500, 118], [3200, 132], [4000, 129], [5000, 116], [5800, 84]], red: 5700, gears: [3.67, 2.1, 1.36, 1, .82], rev: 3.53, fin: 4.7, cd: 1.12, mu: .86, k: 26000, c: 2500, brk: 2700, lock: 35, top: 142, abs: 0, tank: 42, use: 10.2, wIn: 1.3, off: 1, cols: ['#3e5b3a', '#e6e6e1', '#8c2a22', '#5b7f96', '#c9b27a', '#222528'] },
  sport: { n: 'Qafqaz GT', d: 'Müasir idman sedanı, 2.0 turbo', hp: 258, m: 1545, drive: 'rwd', L: 4.7, W: 1.84, H: 1.43, wb: 2.83, fa: 1.36, tr: 1.58, R: .335, hcg: .5, tq: [[800, 170], [1500, 380], [4400, 400], [5200, 350], [6500, 268], [7000, 190]], red: 6900, gears: [5, 3.2, 2.14, 1.72, 1.31, 1, .82, .64], rev: 3.48, fin: 2.81, cd: .62, mu: 1.04, k: 34000, c: 3300, brk: 4400, lock: 37, top: 250, abs: 1, tank: 59, use: 7.4, wIn: 1.4, cols: ['#8e1518', '#dfe3e6', '#16305c', '#101214', '#3c4a45', '#c8a13a'] },
};
// BYD Destroyer 05 DM-i: elektrik mühərriki ön təkərləri birbaşa çəkir (tək ötürmə), benzin mühərriki lazım olanda işə düşür
CARS.byd = { n: 'BYD Destroyer 05', d: '2025, hibrid sedan DM-i, 1.5 l + elektrik, ön ötürücü', hp: 180, m: 1515, drive: 'fwd', L: 4.78, W: 1.837, H: 1.495, wb: 2.718, fa: 1.24, cz: -.2, tr: 1.58, R: .334, hcg: .53, tq: [[-1, 316], [3600, 316], [4000, 300], [5200, 236], [7000, 178], [10000, 125], [13000, 95], [15600, 78]], red: 15200, gears: [1], rev: .8, fin: 10.2, cd: .62, mu: .94, k: 28000, c: 2750, brk: 4100, lock: 37, top: 185, abs: 1, tank: 48, use: 3.8, wIn: 1.35, ev: 1, bat: 8.3, regen: 34, plate: '77-GG-062', cols: ['#eceeef', '#0f1113', '#24405f', '#71767a', '#8a171c', '#b4b9bd'] };
// Yol polisinin patrulu: BMW 3 seriya F30 (həm patrul, həm də sürülə bilən)
CARS.bmw = { n: 'BMW 328i polis', d: 'Yol polisi patrulu, 2013 (F30), 2.0 turbo, 8 pilləli avtomat, arxa ötürücü', hp: 245, m: 1505, drive: 'rwd', L: 4.624, W: 1.811, H: 1.429, wb: 2.81, fa: 1.405, cz: -.065, tr: 1.56, R: .322, hcg: .51, tq: [[800, 180], [1250, 350], [4800, 350], [5500, 312], [6500, 262], [7000, 200]], red: 6800, gears: [4.714, 3.143, 2.106, 1.667, 1.285, 1, .839, .667], rev: 3.295, fin: 3.15, cd: .60, mu: 1.0, k: 32000, c: 3100, brk: 4500, lock: 38, top: 250, abs: 1, tank: 60, use: 8.2, wIn: 1.4, auto: 1, cop: 1, plate: '99-YP-415', cols: ['#eef0f1'] };
// Post-patrul xidmətinin (PPX) maşını: Fiat Doblo 263
CARS.doblo = { n: 'Fiat Doblo PPX', d: 'Post-patrul xidməti, 1.4 T-Jet, 6 pilləli mexaniki, ön ötürücü', hp: 120, m: 1370, drive: 'fwd', L: 4.39, W: 1.832, H: 1.845, wb: 2.755, fa: 1.220, cz: -.08, tr: 1.52, R: .317, hcg: .655, tq: [[800, 110], [1500, 180], [2000, 206], [3000, 204], [4000, 192], [5000, 169], [6000, 128]], red: 6300, gears: [3.818, 2.158, 1.475, 1.067, .875, .744], rev: 3.545, fin: 4.071, cd: .92, mu: .88, k: 28000, c: 2700, brk: 4000, lock: 38, top: 172, abs: 1, tank: 60, use: 7.4, wIn: 1.2, cop: 1, plate: '90-AP-541', cols: ['#eef0f1'] };
// Bakıda çox sürülən maşınlar (2026): hər geniş yayılmış markadan bir real model
CARS.cerato = { n: 'Kia Cerato', d: '2014 (YD), 1.6 MPI, 6 pilləli avtomat, ön ötürücü', hp: 130, m: 1250, drive: 'fwd', L: 4.56, W: 1.78, H: 1.435, wb: 2.70, fa: 1.23, cz: -.06, tr: 1.545, R: .3125, hcg: .54, tq: [[900, 106], [1500, 128], [2500, 143], [3500, 152], [4850, 157], [5600, 151], [6300, 145], [6700, 126]], red: 6600, gears: [4.40, 2.726, 1.834, 1.392, 1.0, .774], rev: 3.44, fin: 3.383, cd: .58, mu: .90, k: 26000, c: 2450, brk: 4000, lock: 38, top: 195, abs: 1, tank: 50, use: 6.8, wIn: 1.2, auto: 1, plate: '10-KC-635', cols: ['#e8e9ea', '#2368b0', '#3d1a1f', '#8f9498', '#17191b', '#56595b'] };
CARS.w210 = { n: 'Mercedes-Benz E-sinif', d: '1998 (W210) E 320 Avantgarde, 3.2 V6, 5 pilləli avtomat, arxa ötürücü', hp: 224, m: 1590, drive: 'rwd', L: 4.795, W: 1.799, H: 1.43, wb: 2.833, fa: 1.2965, cz: -.02, tr: 1.536, R: .324, hcg: .55, tq: [[700, 210], [1500, 262], [2200, 296], [3000, 315], [4800, 315], [5600, 281], [6100, 245]], red: 6000, gears: [3.59, 2.19, 1.41, 1.0, .83], rev: 3.16, fin: 3.07, cd: .59, mu: .92, k: 28000, c: 2700, brk: 4300, lock: 41, top: 238, abs: 1, tank: 65, use: 9.9, wIn: 1.4, auto: 1, plate: '90-EB-320', cols: ['#0d0e10', '#b9bdbf', '#e9e9e6', '#1c2f29', '#1b2742', '#4a1620'] };
CARS.vaz07 = { n: 'LADA 2107', d: '2010 (VAZ-21074), 1.6 l, 5 pilləli mexanika, arxa ötürücü', hp: 75, m: 1105, drive: 'rwd', L: 4.145, W: 1.62, H: 1.446, wb: 2.424, fa: 1.092, cz: .04, tr: 1.365, R: .288, hcg: .54, tq: [[800, 72], [1500, 96], [3000, 114], [4000, 109], [5400, 93], [6200, 66]], red: 6100, gears: [3.67, 2.1, 1.36, 1, .82], rev: 3.53, fin: 3.9, cd: 1.0, mu: .87, k: 21000, c: 1900, brk: 2300, lock: 36, top: 150, abs: 0, tank: 39, use: 8.9, wIn: .9, plate: '10-ZQ-107', cols: ['#e9e8e2', '#24393a', '#6e161b', '#26345c', '#3a1d2b', '#c3b48f'] };
CARS.prius = { n: 'Toyota Prius', d: '2012 (XW30), 1.8 hibrid, e-CVT, ön ötürücü', hp: 136, m: 1410, drive: 'fwd', L: 4.48, W: 1.745, H: 1.49, wb: 2.70, fa: 1.23, cz: .025, tr: 1.52, R: .3125, hcg: .55, tq: [[-1, 207], [3000, 207], [4000, 188], [5000, 164], [7000, 126], [9000, 101], [11000, 84], [13500, 69]], red: 13200, gears: [1], rev: .8, fin: 8.61, cd: .46, mu: .88, k: 26000, c: 2500, brk: 3900, lock: 38, top: 180, abs: 1, tank: 45, use: 3.9, wIn: 1.4, ev: 1, bat: 1.3, regen: 27, plate: '99-PR-208', cols: ['#e8e9ea', '#a50f1a', '#a9aeb1', '#2b2e31', '#27508a', '#8e9b94'] };
CARS.elantra = { n: 'Hyundai Elantra', d: '2017 (AD), 1.6 MPI, 6 pilləli avtomat, ön ötürücü', hp: 128, m: 1260, drive: 'fwd', L: 4.57, W: 1.80, H: 1.44, wb: 2.70, fa: 1.23, cz: -.055, tr: 1.556, R: .3175, hcg: .54, tq: [[900, 105], [1500, 126], [2500, 142], [3500, 151], [4850, 155], [5600, 149], [6300, 142], [6700, 125]], red: 6600, gears: [4.40, 2.726, 1.834, 1.392, 1.0, .774], rev: 3.44, fin: 3.383, cd: .58, mu: .90, k: 26000, c: 2450, brk: 4000, lock: 38, top: 195, abs: 1, tank: 50, use: 6.7, wIn: 1.2, auto: 1, plate: '77-EL-417', cols: ['#e6e8e9', '#1f4f9c', '#8d9296', '#15171a', '#7a1a1c', '#5b5148'] };
CARS.uniz = { n: 'Changan UNI-Z', d: '2025, hibrid krossover iDD, 1.5 l + elektrik, ön ötürücü', hp: 215, m: 1710, drive: 'fwd', L: 4.73, W: 1.89, H: 1.68, wb: 2.795, fa: 1.2775, cz: -.12, tr: 1.61, R: .36, hcg: .60, tq: [[-1, 330], [4200, 330], [4800, 306], [6000, 248], [8000, 188], [11000, 138], [14000, 108], [15800, 88]], red: 15400, gears: [1], rev: .8, fin: 10.6, cd: .74, mu: .92, k: 31000, c: 3050, brk: 4400, lock: 37, top: 180, abs: 1, tank: 51, use: 4.4, wIn: 1.6, ev: 1, bat: 18.4, regen: 36, plate: '99-UZ-026', cols: ['#b9b8b2', '#4b5052', '#eceeef', '#0f1113', '#2d4a66', '#6d7f74'] };
CARS.van = { n: 'Mikroavtobus', L: 5, W: 1.9, H: 2.2, wb: 3, fa: 1.75, tr: 1.6, R: .33, cols: ['#eceeee', '#e8e4d8', '#c9ced2', '#3d5a78', '#f0f0ee'] };
const SURF = [ // [tutma, sürüşmə bucağı əmsalı, müqavimət, kələ-kötürlük m, ad]
  { mu: 1, sl: 1, rr: .013, b: .0025, n: 'Asfalt' }, { mu: .66, sl: 1.9, rr: .024, b: .014, n: 'Çınqıl' }, { mu: .6, sl: 2, rr: .035, b: .022, n: 'Torpaq yol' },
  { mu: .95, sl: 1, rr: .014, b: .006, n: 'Səki' }, { mu: .5, sl: 1.8, rr: .06, b: .024, n: 'Ot' }, { mu: .48, sl: 2.2, rr: .1, b: .05, n: 'Çay daşı' }];

class CarPhys {
  constructor(id) {
    const s = this.s = CARS[id]; this.id = id; const ra = s.wb - s.fa, hx = s.tr / 2; this.wx = [-hx, hx, -hx, hx]; this.wf = [s.fa, s.fa, -ra, -ra]; // LF RF LR RR
    const Nf = s.m * 9.81 * ra / s.wb / 2, Nr = s.m * 9.81 * s.fa / s.wb / 2; this.N0 = [Nf, Nf, Nr, Nr];
    this.Iz = s.m * (s.L * s.L + s.W * s.W) / 12 * 1.05; this.Ip = s.m * (s.L * s.L + s.H * s.H) / 12 * .8; this.Ir = s.m * (s.W * s.W + s.H * s.H) / 12;
    this.driven = s.drive === 'awd' ? [1, 1, 1, 1] : s.drive === 'fwd' ? [1, 1, 0, 0] : [0, 0, 1, 1]; this.nd = this.driven.reduce((a, b) => a + b);
    this.wIe = s.ev ? .045 : .13 + s.hp * .0002; this.soc = .62; this.ice = 0; this.iceT = 0; this.gnd = [{}, {}, {}, {}]; this.flat = [0, 0, 0, 0]; this.reset(0, 0, 0);
  }
  reset(x, z, yaw) {
    this.x = x; this.z = z; this.yaw = yaw; this.y = Z.ground(x, z, {}).h + this.s.hcg; this.vx = this.vy = this.vz = this.r = 0; this.pitch = Math.atan(-(G.dx * Math.sin(yaw) + G.dz * Math.cos(yaw))); this.roll = 0; this.pr = this.rr = 0;
    this.w = [0, 0, 0, 0]; this.rot = [0, 0, 0, 0]; this.N = this.N0.slice(); this.cp = [0, 0, 0, 0]; this.slip = [0, 0, 0, 0]; this.gear = 1; this.rpm = 850; this.steer = 0; this.shiftT = 0; this.lastShift = 0; this.f = 0; this.lat = 0; this.ax = this.ay = 0; this.thr = 0; this.hit = 0; this.load = 0; this.limT = 0; this.t = 0;
  }
  torque(rpm) { const t = this.s.tq; if (rpm <= t[0][0]) return t[0][1] * clamp(rpm / t[0][0], 0, 1); for (let i = 1; i < t.length; i++) if (rpm < t[i][0]) return lerp(t[i - 1][1], t[i][1], (rpm - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return 0; }
  // hibrid: motorun dövrü təkərə bağlıdır; benzin mühərriki güclü qazda, yüksək sürətdə və ya batareya boşalanda işə düşür
  hybrid(dt, on, thr, wr, fuel) {
    const s = this.s; this.rpm += (Math.abs(wr) - this.rpm) * Math.min(1, dt * 30); const kw = on ? this.torque(this.rpm) * thr * this.rpm / 9549 : 0, v = Math.abs(this.f); this.iceT -= dt; const want = fuel !== 0 && (this.soc < .22 || kw > 72 || v > 21); if (want) this.iceT = 4;
    const run = fuel !== 0 && this.iceT > 0, pi = run ? clamp(kw * .75 + (this.soc < .45 ? 14 : 4), 8, 81) : 0; this.ice += ((run ? 1250 + pi * 44 : 0) - this.ice) * Math.min(1, dt * 2.6); this.kw = kw; this.lh = run ? pi * .27 : 0; const rg = on && thr < .05 ? s.regen * clamp(this.rpm / 1200, 0, 1) * this.rpm / 9549 * .8 : 0; this.rg = rg; this.soc = clamp(this.soc + (pi * .93 + rg - kw / .92 - .35) * dt / 3600 / s.bat, .08, 1);
  }
  shift(d) { const g = clamp(this.gear + d, -1, this.s.gears.length); if (g !== this.gear) { this.gear = g; this.shiftT = .22; this.lastShift = this.t; this.shifted = true; } }
  // inp: thr brk hb steer(-1 sağ..1 sol) manual assist
  step(dt, inp) {
    const s = this.s, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), Fx = -sy, Fz = -cy, Rx = cy, Rz = -sy; this.t += dt;
    const vf = this.vx * Fx + this.vz * Fz, vr = this.vx * Rx + this.vz * Rz, av = Math.abs(vf); this.f = vf; this.lat = vr;
    // sükan: təkərin tutma həddinə qədər açıla bilir
    const mu = s.mu * SURF[this.gnd[0].surf || 0].mu * (Sky.grip || 1), peak = (.15 + (inp.assist ? 0 : .06)) * (SURF[this.gnd[0].surf || 0].sl), maxD = Math.min(s.lock * Math.PI / 180, Math.atan(s.wb * mu * 9.81 * 1.05 / Math.max(vf * vf, 1)) + peak);
    let tgt = inp.steer * maxD; if (vf > 6) { const beta = Math.atan2(-vr, vf); if (Math.abs(beta) > .06) tgt = clamp(tgt + beta * (inp.assist ? .75 : .35), -s.lock * .0175, s.lock * .0175); }
    const rate = (inp.steer ? 2.6 : 3.4) * (1 - .45 * clamp(av / 40, 0, 1)); this.steer += clamp(tgt - this.steer, -rate * dt, rate * dt);
    // ötürmə
    const G_ = this.gear > 0 ? s.gears[this.gear - 1] * s.fin : this.gear < 0 ? -s.rev * s.fin : 0; let ww = 0; for (let i = 0; i < 4; i++) if (this.driven[i]) ww += this.w[i] / this.nd; if (this.shiftT > 0) this.shiftT -= dt;
    let thr = inp.thr; if (vf * 3.6 > s.top) thr = 0; const inGear = G_ && this.shiftT <= 0, wr = ww * G_ * 9.5493, dam = 1 - .45 * clamp((this.damage || 0) / 100, 0, 1); let Td = 0; if (inp.tc && vf > 0) { let k = 0; for (let i = 0; i < 4; i++) if (this.driven[i]) k = Math.max(k, this.kap?.[i] || 0); if (k > .14) thr *= clamp(1 - (k - .14) * 7, .12, 1); }
    if (inp.fuel === 0) thr = 0; const idle = 820, off = inp.fuel === 0 && av < 1 && !s.ev ? this.rpm * (1 - Math.min(1, dt * 3)) : -1; // yanacaqsız dayanan mühərrik sönür
    if (s.ev) this.hybrid(dt, inGear, thr, G_ ? wr : ww * s.fin * 9.5493, inp.fuel);
    if (inGear && s.ev) { if (wr > s.red) thr = 0; Td = this.torque(Math.abs(wr)) * thr * dam * G_; if (thr < .05) Td -= s.regen * clamp(wr / 1200, -1, 1) * G_; }
    else if (s.ev) Td = 0;
    else if (inGear) {
      const launch = Math.max(idle, thr > .05 ? 1150 + 1500 * thr : idle);
      if (wr < launch) { this.rpm += (Math.max(launch, wr) - this.rpm) * Math.min(1, dt * 9); Td = this.torque(this.rpm) * thr * dam * G_; if (wr > idle && thr < .05) Td = -10 * G_ * .5; else if (thr < .05 && !inp.brk && !inp.hb && inp.auto && av < 1.6) Td = 0; }
      else { this.rpm += (wr - this.rpm) * Math.min(1, dt * 30); if (this.rpm > s.red) this.limT = .05; if (this.limT > 0) { this.limT -= dt; thr = 0; } const fr = 7 + s.tq[3][1] * .17 * (this.rpm / s.red); Td = ((this.torque(this.rpm) + fr) * thr * dam - fr) * G_; }
    } else { const t = this.shiftT > 0 ? wr : idle + thr * (s.red - idle); this.rpm += ((G_ ? Math.max(idle, wr) : Math.max(idle, t)) - this.rpm) * Math.min(1, dt * (G_ ? 14 : 5)); }
    if (off >= 0) this.rpm = off; this.rpm = clamp(this.rpm, s.ev || inp.fuel === 0 && av < 1 ? 0 : 600, s.red + 150); this.thr = thr; this.load = inGear ? thr : thr * .3;
    // qutu
    if (inp.auto && this.shiftT <= 0 && this.t - this.lastShift > .45) {
      if (this.gear > 0) { const up = lerp(2500, s.red * .955, clamp(thr * 1.1, 0, 1)), dn = lerp(1250, s.red * .44, thr * thr); if (wr > up && this.gear < s.gears.length && !(this.kap && Math.max(...this.kap) > .35 && vf < 9)) this.shift(1); else if (wr < dn && this.gear > 1) { const nr = wr * s.gears[this.gear - 2] / s.gears[this.gear - 1]; if (nr < up * .92) this.shift(-1); } }
    }
    // asqı
    const hub = this.y; let SFy = 0, Mp = 0, Mr = 0, Fwx = 0, Fwz = 0, Mz = 0; const comp = this.cp, X = [];
    for (let i = 0; i < 4; i++) {
      const lx = this.wx[i], lf = this.wf[i], px = this.x + Rx * lx + Fx * lf, pz = this.z + Rz * lx + Fz * lf, g = Z.ground(px, pz, this.gnd[i]), sf = SURF[g.surf];
      const rough = sf.b * (Math.sin(px * 3.1 + pz * 1.7) + Math.sin(px * 1.3 - pz * 4.3) * .8 + Math.sin(px * 7.3 + pz * 6.1) * .4), ya = hub + this.pitch * lf + this.roll * lx, c = clamp(s.hcg - (ya - g.h - rough) - (this.flat[i] ? Teker.drop(this.flat[i], s.R) - (av > 1 ? .004 * this.flat[i] * Math.sin(this.rot[i] * 2) : 0) : 0), -.13, .2), cd = clamp((c - comp[i]) / dt, -3.5, 3.5); if (g.wr && Math.abs(cd) > .55 && av > 2) this.thud = Math.max(this.thud || 0, Math.abs(cd) * Math.min(1, av / 9)); X.push([c, cd]); comp[i] = c;
    }
    const kr = s.k * .55; for (let i = 0; i < 4; i++) { const [c, cd] = X[i], o = X[i ^ 1][0]; let N = this.N0[i] + s.k * c + s.c * cd + kr * (c - o); if (c > .1) N += (c - .1) * s.k * 7; if (c <= -.129) N = 0; this.N[i] = clamp(N, 0, this.N0[i] * 6); SFy += this.N[i]; Mp += this.N[i] * this.wf[i]; Mr += this.N[i] * this.wx[i]; }
    // təkərlər
    const kap = this.kap || (this.kap = [0, 0, 0, 0]); let rrSum = 0;
    for (let i = 0; i < 4; i++) {
      const lx = this.wx[i], lf = this.wf[i], g = this.gnd[i], sf = SURF[g.surf], d = i < 2 ? this.steer + (this.toe || 0) : 0, cd = Math.cos(d), sd = Math.sin(d), a = vf + this.r * lx, b = vr - this.r * lf, u = a * cd - b * sd, w = b * cd + a * sd, N = this.N[i], off = s.off && g.surf ? 1.22 : 1, fl = this.flat[i], m0 = s.mu * sf.mu * off * (fl ? Teker.grip(fl) : 1) * (Sky.snow ? g.surf ? .74 : .62 : Sky.wet ? g.surf ? .85 : .74 : 1) * (1 - .1 * (N / this.N0[i] - 1)), den = Math.max(Math.abs(u), 2.2), kp = .11 * sf.sl, ap = .14 * sf.sl * (1 + .9 * Math.min(fl, 1));
      const k = (this.w[i] * s.R - u) / den, ta = w / den, sx = k / kp, sa = ta / ap, S = Math.hypot(sx, sa) || 1e-6, mg = Math.max(.1, m0) * N, F = mg * Math.sin(1.42 * Math.atan(2 * S)), fx = F * sx / S, fy = -F * sa / S; kap[i] = k; this.slip[i] = Math.abs(u) + Math.abs(w) + Math.abs(this.w[i]) * s.R > 1.2 ? clamp((S - .85) / 1.3, 0, 1) * clamp(N / this.N0[i], 0, 1.3) : 0;
      let Tb = inp.brk * s.brk * (i < 2 ? .66 : .34) * (i < 2 ? 1 : clamp(N / this.N0[i], .3, 1)); if ((s.abs || inp.absOn) && inp.brk && Math.abs(u) > 2 && k * Math.sign(u) < -.13) Tb *= .25; if (inp.hb && i > 1) Tb += s.m * 1.9 * inp.hb;
      const T = this.driven[i] ? Td / this.nd : 0, I = s.wIn + (this.driven[i] && inGear ? this.wIe * G_ * G_ / this.nd : 0), Kx = (S < 1.3 ? 1 : .25) * mg * 2.84 / kp / den * s.R * s.R, Ie = I + dt * Kx; let w1 = this.w[i] + dt * (T - fx * s.R) / Ie; const db = dt * Tb / Ie; w1 = Math.abs(w1) <= db ? 0 : w1 - Math.sign(w1) * db; this.w[i] = w1; this.rot[i] += w1 * dt;
      const fd = fl ? fx - clamp(u, -1, 1) * N * Teker.drag(fl, Math.abs(u)) : fx, bx = fd * cd + fy * sd, by = fy * cd - fd * sd + (fl && av > 2 ? N * .05 * Math.min(fl, 1) * Math.sin(this.rot[i]) : 0); // fx irəli, fy sağa
      const WX = Fx * bx + Rx * by - N * g.dx * .98, WZ = Fz * bx + Rz * by - N * g.dz * .98; Fwx += WX; Fwz += WZ; Mz += bx * lx - by * lf; Mp += bx * s.hcg; Mr += by * s.hcg; rrSum += N * sf.rr * (Sky.snow ? g.surf ? 2.1 : 1.6 : 1);
    }
    // hava + diyirlənmə müqaviməti
    const V = Math.hypot(this.vx, this.vz), Dg = .6 * s.cd * V + (V > .05 ? rrSum / Math.max(V, .6) : 0); Fwx -= this.vx * Dg; Fwz -= this.vz * Dg;
    // stabillik köməyi
    if (inp.assist && vf > 5) { const lim = mu * 9.81 / vf, rf = clamp(vf * this.steer / (s.wb + .0028 * vf * vf), -lim, lim), e = this.r - rf; if (Math.abs(e) > .08) Mz -= clamp(e * 2.2, -1, 1) * this.Iz * 2.6 * (inp.hb ? .3 : 1); }
    Mz -= this.r * this.Iz * .25;
    const m = s.m, axw = Fwx / m, azw = Fwz / m; this.vx += axw * dt; this.vz += azw * dt; this.vy += (SFy / m - 9.81) * dt; this.r += Mz / this.Iz * dt; this.pr += Mp / this.Ip * dt; this.rr += Mr / this.Ir * dt; this.pr *= 1 - .6 * dt; this.rr *= 1 - .6 * dt;
    this.ax += ((axw * Fx + azw * Fz) - this.ax) * Math.min(1, dt * 12); this.ay += ((axw * Rx + azw * Rz) - this.ay) * Math.min(1, dt * 12);
    if (V < .09 && (inp.brk > .1 || inp.hb || inp.thr < .02) && Math.abs(this.r) < .05) { this.vx = this.vz = this.r = 0; } // dayanma
    this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt; this.yaw = wrapPi(this.yaw + this.r * dt); this.pitch = clamp(this.pitch + this.pr * dt, -.5, .5); this.roll = clamp(this.roll + this.rr * dt, -.42, .42);
    const gy = Z.base(this.x, this.z); if (this.y < gy - 4) this.y = gy + s.hcg;
  }
  circles() { const s = this.s, r = s.W / 2, o = s.L / 2 - r, k = this._c || (this._c = [{}, {}, {}]), sy = Math.sin(this.yaw), cy = Math.cos(this.yaw); [o, 0, -o].forEach((q, i) => { const f = q + (s.cz || 0); k[i].x = this.x - sy * f; k[i].z = this.z - cy * f; k[i].r = r; }); return k; }
  impulse(px, pz, nx, nz, dep, e = .18, mo = Infinity, ov) { // n: xaricə; ov: digər cismin sürəti
    this.x += nx * dep; this.z += nz * dep; const rx = px - this.x, rz = pz - this.z, vx = this.vx + this.r * rz - (ov ? ov[0] : 0), vz = this.vz - this.r * rx - (ov ? ov[1] : 0), vn = vx * nx + vz * nz; if (vn >= 0) return 0;
    const rn = rz * nx - rx * nz, im = 1 / this.s.m, ii = 1 / this.Iz, j = -(1 + e) * vn / (im + rn * rn * ii + (mo === Infinity ? 0 : 1 / mo)); let tx = vx - vn * nx, tz = vz - vn * nz; const tl = Math.hypot(tx, tz); let jt = 0; if (tl > .01) { tx /= tl; tz /= tl; const rt = rz * tx - rx * tz; jt = -Math.min(.32 * j, tl / (im + rt * rt * ii)); } const Jx = nx * j + tx * jt, Jz = nz * j + tz * jt; this.vx += Jx * im; this.vz += Jz * im; this.r += (rz * Jx - rx * Jz) * ii; this.Jx = Jx; this.Jz = Jz; const h = this.hc; if (!h || -vn > h.v || h.v < 1.3 && tl > h.vt) this.hc = { v: -vn, vt: tl, px, pz, nx, nz, k: this._k || 0 }; return -vn;
  }
  collide(col) { let hit = 0; for (const c of this.circles()) { this._k = 0; for (const s of col.s) { const d = segDist(c.x, c.z, s[0], s[1], s[2], s[3]); if (d < c.r && d > 1e-4) hit = Math.max(hit, this.impulse(segD.x, segD.z, (c.x - segD.x) / d, (c.z - segD.z) / d, c.r - d)); } this._k = 1; for (const t of col.c) { const dx = c.x - t[0], dz = c.z - t[1], d = Math.hypot(dx, dz), R = c.r + t[2]; if (d < R && d > 1e-4) hit = Math.max(hit, this.impulse(t[0] + dx / d * t[2], t[1] + dz / d * t[2], dx / d, dz / d, R - d)); } } return hit; }
}
