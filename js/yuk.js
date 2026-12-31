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
