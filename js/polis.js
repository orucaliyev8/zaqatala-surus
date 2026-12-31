// Yol polisi: yolda postlar və patrul maşını; qayda pozanda saxlayır, sürücünün pəncərəsinə gəlir, cərimə yazır, qaçanı təqib edir
const Polis = { st: 'gez', posts: [], why: [] };
{
  const S = Polis, $ = id => document.getElementById(id), COL = new THREE.Color(2, 2, 2), half = c => CARS[c.type].W / 2;
  const RULE = { crash: ['Qəza törətmək', 100], side: ['Qarşı hərəkət zolağında sürmək', 80], ow: ['Birtərəfli yolda əks istiqamətdə sürmək', 100], walk: ['Yoldan kənarda, səki ilə sürmək', 60], lit: ['Qaranlıqda işıqsız sürmək', 40], run: ['Polisin tələbinə tabe olmamaq', 200], ppx: ['Post-patrulun əmrinə tabe olmamaq', 300], ram: ['Polis maşınına çırpılmaq', 200], ped: ['Piyadanı vurmaq', 500], peds: ['Bir neçə piyadanı vurmaq', 1000] };
  const O = S.off = { x: 0, z: 0, yaw: 0, cv: 0, on: false, h: 1, g: 0, wp: 0, it: 0, lk: 0 }, trail = [], sm = {}; // O — əməkdaş; trail — oyunçunun izi
  let sc, bat, glow, gp, gc, cop = null, lead = null, car = null, now = 0, cx = {}, post = null, load = 0, ec = 0, pt = 0, grace = 0, sorry = 0, stopT = 0, t0 = 0, sir = 0, bars = [], px = null, bx = null; // bx: əməkdaşın dolandığı maşın (oyunçu piyadadırsa, onun maşını)
  const face = (hx, hz) => Math.atan2(-hx, -hz), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  S.init = function (scene) {
    sc = scene; const M = (c, r, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    { const [c, x] = Tex.mk(16, 128); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#101113' : '#eceeee'; x.fillRect(0, i * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.CylinderGeometry(.0165, .0165, .40, 10); g.translate(0, .24, 0); bat = new THREE.Group(); const a = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .45 })), h = new THREE.Mesh(new THREE.CylinderGeometry(.014, .0155, .16, 8), M(0x0b0b0c, .7)); h.position.y = -.03; a.castShadow = true; bat.add(a, h); bat.matrixAutoUpdate = false; bat.visible = false; sc.add(bat); }
    for (const [t, n] of [['bmw', 3], ['doblo', 2]]) { const dm = S.domes(t); for (let i = 0; i < n; i++) { const g = S.mkBar(t, dm); g.visible = false; g.matrixAutoUpdate = false; sc.add(g); bars.push({ t, g, dm }); } }
    const g = new THREE.BufferGeometry(); gp = new Float32Array(42); gc = new Float32Array(42); g.setAttribute('position', new THREE.BufferAttribute(gp, 3)); g.setAttribute('color', new THREE.BufferAttribute(gc, 3)); glow = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.4, map: Tex.glow(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.frustumCulled = false; glow.renderOrder = 8; glow.visible = false; sc.add(glow);
    $('polp').onclick = () => Duty.on ? Duty.pick() : pay(); $('poln').onclick = () => Duty.on ? Duty.pick(true) : ask();
    px = S.ppx({ start, chase, note, ui, dist, free, release, take: c => { lead = c; }, get car() { return car; }, get now() { return now; }, get cx() { return cx; }, get cop() { return cop; } }); px.init(scene);
  };
  // patrulun rəngi: real yol polisi maşınları kimi — ağ gövdə, faradan arxa fənərədək göy zolaq, gerb, "YOL PATRUL XİDMƏTİ", bort nömrəsi, "YPX", bayraq (COL.r > 1.5 olan nüsxə)
  const NO = '415', PL = '99-YP-' + NO, BLUE = '#1b2892', W = '#e7e9eb', FT = 'Overpass,"Arial Narrow",Arial,sans-serif';
  S.livery = (k0 = 1) => {
    const [c, x] = Tex.mk(2048 * k0, 1024 * k0); x.scale(k0, k0); x.fillStyle = W; x.fillRect(0, 0, 2048, 1024); const P = 2048 / 4.96, H = 288, txt = (t, X, Y, h, w, f = '#fff', it = '') => { x.save(); x.translate(X, Y); x.font = `${it}900 ${h}px ${FT}`; const m = x.measureText(t).width; x.scale(w / m, 1); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = f; x.fillText(t, 0, h * .06); x.restore(); };
    const emb = (X, Y, r) => { // gerb: səkkizguşəli ulduz, alov, üçrəngli halqalar, sünbül və palıd çələngi
      const o = (q, f) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y, q * r, 0, 7); x.fill(); }; x.strokeStyle = '#3f8f3a'; x.lineWidth = r * .22; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y, r * 1.02, .22, Math.PI - .22); x.stroke(); x.strokeStyle = '#d9b545'; x.lineWidth = r * .07; x.beginPath(); x.arc(X, Y, r * 1.07, .25, Math.PI * .5); x.stroke(); o(.98, '#d9b24a'); o(.93, '#2b9ed8'); o(.80, '#c8262c'); o(.67, '#2f8f45'); o(.55, '#e8eef2');
      const st = (a, b, f) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 16; i++) { const q = i * Math.PI / 8, R = (i % 2 ? b : a) * r; x[i ? 'lineTo' : 'moveTo'](X + Math.sin(q) * R, Y - Math.cos(q) * R); } x.closePath(); x.fill(); }; st(.92, .42, '#d9b24a'); st(.86, .38, '#fbfbf6'); x.fillStyle = '#cf1f26'; x.beginPath(); x.moveTo(X, Y - r * .36); x.quadraticCurveTo(X + r * .30, Y - r * .02, X + r * .12, Y + r * .24); x.lineTo(X - r * .12, Y + r * .24); x.quadraticCurveTo(X - r * .30, Y - r * .02, X, Y - r * .36); x.fill();
    };
    // yan tərəflər: 0 — sol (ön solda), 1 — sağ (ön sağda); s — önə doğru metr, y — hündürlük .40–1.10
    for (const k of [0, 1]) {
      const sx = s => (k ? s + 2.48 : 2.48 - s) * P, sy = y => k * H + (1.10 - y) * H / .70, m = (s, y) => x.lineTo(sx(s), sy(y)); x.save(); x.beginPath(); x.rect(0, k * H, 2048, H); x.clip(); x.fillStyle = BLUE; x.beginPath();
      for (const [s, y] of [[1.735, .700], [1.45, .752], [1.10, .788], [.75, .808], [.3, .826], [-.2, .848], [-.8, .880], [-1.4, .915], [-1.8, .932], [-2.05, .938], [-2.30, .945], [-2.30, .772], [-2.15, .772], [-1.98, .738]]) m(s, y); for (let a = 2.05; a > .30; a -= .07) m(-1.405 + .455 * Math.cos(a), .322 + .455 * Math.sin(a)); m(-.93, .585); m(.90, .520); for (let a = 2.62; a > .93; a -= .07) m(1.405 + .455 * Math.cos(a), .322 + .455 * Math.sin(a)); x.fill();
      x.strokeStyle = W; x.lineWidth = 3.4; const ln = L => { x.beginPath(); L.forEach(p => m(...p)); x.stroke(); }; ln([[.735, .85], [.795, .72], [.808, .60], [.800, .45]]); ln([[-.318, .955], [-.292, .845], [-.276, .71], [-.274, .50]]); ln([[-1.375, .985], [-1.215, .815], [-1.05, .56], [-.94, .345]]); ln([[1.73, .69], [1.60, .645]]); ln([[-2.14, .785], [-2.08, .738], [-1.62, .62]]);
      x.lineWidth = 5; x.beginPath(); x.arc(sx(-1.80), sy(.838), .052 * P, 0, 7); x.stroke(); x.fillStyle = W; for (const [s, y] of [[-.145, .812], [-1.115, .875]]) { x.beginPath(); x.roundRect(sx(s) - .127 * P, sy(y + .015), .254 * P, .030 * H / .70, 6); x.fill(); }
      txt(NO, sx(.985), sy(.735), 50, 74); emb(sx(.575), sy(.678), .088 * P); // hərflər həmişə soldan sağa oxunur
      x.save(); x.translate(sx(-.305), sy(.700)); x.rotate((k ? 1 : -1) * .020); txt('YOL PATRUL XİDMƏTİ', 0, 0, 70, 1.32 * P); x.restore(); txt('www.dyp.gov.az', sx(-.66), sy(.822), 21, .33 * P); x.restore();
    }
    // arxa: y 1.10–.27, x ±.95 (arxadan baxanda soldan sağa)
    { const D = 1024 / 1.9, X = q => (q + .95) * D, Y = y => 576 + (1.10 - y) * D; x.save(); x.beginPath(); x.rect(0, 576, 1024, 448); x.clip(); x.fillStyle = BLUE; x.beginPath(); x.moveTo(X(-.70), Y(.905)); x.lineTo(X(.70), Y(.905)); x.lineTo(X(.62), Y(.775)); x.quadraticCurveTo(X(.52), Y(.70), X(.36), Y(.69)); x.lineTo(X(-.36), Y(.69)); x.quadraticCurveTo(X(-.52), Y(.70), X(-.62), Y(.775)); x.fill(); txt(NO, X(.40), Y(.968), 58, 100, BLUE, 'italic ');
      const F = [X(-.56), Y(1.005), .115 * D, .066 * D]; ['#0092bc', '#e4002b', '#00af66'].forEach((c, i) => { x.fillStyle = c; x.fillRect(F[0], F[1] + i * F[3] / 3, F[2], F[3] / 3 + .5); }); x.fillStyle = '#fff'; x.beginPath(); x.arc(F[0] + F[2] * .47, F[1] + F[3] / 2, F[3] * .13, 0, 7); x.fill(); x.fillStyle = '#e4002b'; x.beginPath(); x.arc(F[0] + F[2] * .485, F[1] + F[3] / 2, F[3] * .105, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(F[0] + F[2] * .54, F[1] + F[3] / 2, F[3] * .055, 0, 7); x.fill(); x.restore(); }
    txt('YPX', 1280, 672, 168, 400, BLUE, 'italic '); txt('YPX', 1792, 672, 168, 400, BLUE, 'italic '); // kapot və baqajın üstü
    { const X = 1024, Y = 800; x.fillStyle = '#101113'; x.fillRect(X, Y, 512, 110); x.fillStyle = '#f4f5f3'; x.beginPath(); x.roundRect(X + 5, Y + 5, 502, 100, 9); x.fill(); ['#0092bc', '#e4002b', '#00af66'].forEach((c, i) => { x.fillStyle = c; x.fillRect(X + 18, Y + 22 + i * 9, 44, 9.5); }); txt('AZ', X + 40, Y + 74, 32, 40, '#101113'); txt(PL, X + 285, Y + 55, 96, 405, '#101113'); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { tPo: { value: t } };
  };
  S.LIV = `if(vColor.r>1.5){ float s=-vLp.z, L=vLp.x<0.?0.:1.; vec2 k=1./vec2(2048.,1024.);
    vec3 a=texture2D(tPo,vec2((L<.5?2.48-s:s+2.48)/4.96,1.-(L*288.+(1.10-vLp.y)*411.43)*k.y)).rgb, b=texture2D(tPo,vec2((vLp.x+.95)*538.95*k.x,1.-(576.+(1.10-vLp.y)*538.95)*k.y)).rgb;
    vec2 h=vec2(1280.-vLp.x*568.9,672.+(s-1.36)*568.9), g=vec2(1792.+vLp.x*568.9,672.+(-s-2.17)*568.9), f=vec2(1280.-vLp.x*984.6,855.+(.418-vLp.y)*984.6), r=vec2(1280.+vLp.x*984.6,855.+(.80-vLp.y)*984.6);
    vec3 H=texture2D(tPo,vec2(h.x,1024.-h.y)*k).rgb, G=texture2D(tPo,vec2(g.x,1024.-g.y)*k).rgb, F=texture2D(tPo,vec2(f.x,1024.-f.y)*k).rgb, R=texture2D(tPo,vec2(r.x,1024.-r.y)*k).rgb, q=vec3(.80,.81,.83);
    if(abs(vLn.x)>.42&&abs(vLp.x)<.93&&vLp.y>.41&&vLp.y<1.09&&vLn.y<.75) q=a; else if(vLn.z>.35&&s<-1.9&&vLp.y<1.04&&vLp.y>.60&&abs(vLp.x)<.90) q=b; else if(vLn.y>.5&&s>1.0&&abs(h.x-1280.)<250.&&abs(h.y-672.)<94.) q=H; else if(vLn.y>.5&&s<-1.9&&abs(g.x-1792.)<250.&&abs(g.y-672.)<94.) q=G;
    if(vLn.z<-.9&&s>2.193&&abs(f.x-1280.)<256.&&abs(f.y-855.)<55.) q=F; if(vLn.z>.9&&s<-2.350&&abs(r.x-1280.)<256.&&abs(r.y-855.)<55.) q=R; diffuseColor.rgb=q; }`;
  S.COL = COL;

  // ---------- postların yeri: əsas yollar, bir-birindən aralı
  const ang = (E, s) => { const a = Z.at(E, s - 28, {}), b = Z.at(E, s + 28, {}); return a.dx * b.dx + a.dz * b.dz; };
  function gen() {
    if (ec === Z.edges.length) return; const L = []; for (let i = ec; i < Z.edges.length; i++) { const E = Z.edges[i]; if (E.ok && E.c <= 3 && !E.surf && E.len > 90 && E.w > 5) L.push(E); } ec = Z.edges.length; const W = L.reduce((a, E) => a + E.len, 0); let km = 0;
    for (let k = 0; k < 420 && L.length; k++) { let q = Math.random() * W, i = 0; while (i < L.length - 1 && (q -= L[i].len) > 0) i++; const E = L[i], s = 38 + Math.random() * (E.len - 76), d = E.ow || Math.random() < .5 ? 1 : -1; if (ang(E, s) < .97) continue; const o = Z.at(E, s, {}), gap = E.S ? 1250 : 460, dp = Math.hypot(o.x - car.x, o.z - car.z); if (k < 90 && !S.posts.length && (dp < 230 || dp > 800)) continue; if (!Z.inside(o.x, o.z, 120) || S.posts.some(p => Math.hypot(p.x - o.x, p.z - o.z) < gap)) continue; S.posts.push({ e: E, s, d, x: o.x, z: o.z }); if (++km > 27) break; }
  }
  const col = { s: [], c: [] }; const free = (x, z, r) => { World.colliders(x, z, 5, col); for (const t of col.c) if (Math.hypot(t[0] - x, t[1] - z) - t[2] < r) return false; for (const t of col.s) if (segDist(x, z, t[0], t[1], t[2], t[3]) < r) return false; return !Z.inBld(x, z, r); };
  // boş yer tapılana qədər yol boyu sürüşdürülür
  function put(p) {
    const E = p.e; for (const ds of [0, 5, -5, 10, -10, 16, -16, 23, -23, 30, -30]) { const s = p.s + ds; if (s < 12 || s > E.len - 12) continue; const o = Z.at(E, s, {}), hx = o.dx * p.d, hz = o.dz * p.d, rx = -hz, rz = hx, of = E.w / 2 + (E.walk ? .30 : Sky.snow ? .35 : .92), x = o.x + rx * of, z = o.z + rz * of, bx = x - hx * 5.3, bz = z - hz * 5.3; let ok = true; for (const k of [-1.7, 0, 1.7]) ok = ok && free(x + hx * k, z + hz * k, 1.02); const fo = E.w / 2 + (Sky.snow || E.walk ? -.36 : .17), ox = o.x - hx * 5.3 + rx * fo, oz = o.z - hz * 5.3 + rz * fo; if (!ok || !free(ox, oz, .4)) continue; void bx; void bz;
      const r = Z.road(x, z, {}); if (r.e && r.e !== E && r.edge < .5) continue; p.h = [hx, hz]; p.o = [ox, oz, face(-hx, -hz)]; const c = { type: 'bmw', cop: 1, col: COL, mode: 'cop', x, z, yaw: face(hx, hz), v: 0, vx: 0, vz: 0, w: 0, y: 0, lift: E.walk ? .037 : 0, roll: E.walk ? .083 : 0, post: p }; return c; }
    p.bad = true; return null;
  }
  const stand = () => { const p = cop.post; O.x = p.o[0]; O.z = p.o[1]; O.yaw = p.o[2]; O.cv = 0; O.on = true; };
  S.reset = function () { Hebs.reset(); S.st = 'gez'; S.why = []; S.ev = false; S.posts = []; Duty.reset(); ec = 0; post = null; lead = null; px?.reset(); trail.length = 0; grace = now + 12; O.on = false; cop = null; ui(''); Traffic.cars = Traffic.cars.filter(c => !c.cop); Snd.siren(0); for (const k in sm) delete sm[k]; };

  // ---------- ekran
  let mode = ''; const who = () => { const b = $('pol').querySelector('.ph b'), t = (Hebs.on ? true : S.st === 'follow' ? px.car && dist(px.car, car) < 80 : lead && lead.type === 'doblo') ? 'Post-patrul xidməti' : 'Yol polisi'; if (b.textContent !== t) b.textContent = t; }; function ui(m, h) { if (m) who(); const e = $('pol'); if (m !== mode) { mode = m; e.hidden = !m; e.dataset.m = m; } if (m && h !== undefined && e._h !== h) { e._h = h; $('polt').textContent = h; } }
  const sum = () => S.why.reduce((a, w) => a + w.f, 0);
  const list = () => { $('poll').replaceChildren(...S.why.map(w => { const l = document.createElement('li'), b = document.createElement('b'); l.textContent = w.t; b.textContent = w.f + ' ₼'; l.append(b); return l; })); $('polp').textContent = `Cəriməni ödə: ${sum()} ₼`; };
  const take = () => { const f = sum(); cx.prof.money = Math.max(0, cx.prof.money - f); cx.save(); return f; };
  function pay() { if (S.st !== 'talk') return; const f = take(); cx.toast(`Cərimə ödənildi: ${f} ₼`, 'bad', 4200); Snd.click(); bye('Sənədlər qaydasındadır. Yolunuz açıq olsun, ehtiyatlı sürün.'); }
  function ask() { if (S.st !== 'talk') return; Snd.click(); $('poln').hidden = true; if (sum() <= 60 && sorry < 1) { sorry++; bye('Yaxşı, bu dəfə yalnız xəbərdarlıq edirəm. Qaydalara əməl edin.'); cx.toast('Xəbərdarlıq aldın, cərimə yazılmadı', 'good', 4200); } else ui('talk', 'Üzr qəbul olunur, amma qayda hamı üçün eynidir. Cəriməni ödəməlisiniz.'); }
  function bye(t) { S.st = 'bye'; S.t = 0; S.why = []; S.ev = false; grace = now + 40; ui('bye', t); }

  // ---------- pozuntular
  function note(k, t, f) { if (S.why.some(w => w.k === k) || S.why.length > 3) return false; const r = RULE[k]; S.why.push({ k, t: t || r[0], f: f || r[1] }); return true; }
  S.crash = v => { if (v > 2.6) sm.crash = now; }; S.ram = (v, own = true) => { if (!own) sm.nf = now; else if (v > 1.6) sm.ram = now; }; // own: zərbə sürücünün günahıdır, patrul arxadan dəyəndə yox
  function rules(dt) { // indi hansı qayda pozulur
    const v = Math.hypot(car.vx, car.vz), r = Z.road(car.x, car.z, {}), E = r.e, out = [], keep = (k, on, s) => { sm[k] = on ? (sm[k] || 0) + dt : Math.max(0, (sm[k] || 0) - dt * 2); return on && sm[k] > s; };
    let ow = false, side = false; if (E && E.ok && r.edge < .4) { const i = r.k, dx = E.x[i + 1] - E.x[i], dz = E.z[i + 1] - E.z[i], l = Math.hypot(dx, dz) || 1, al = (-Math.sin(car.yaw) * dx - Math.cos(car.yaw) * dz) / l, lat = ((car.x - r.x) * -dz + (car.z - r.z) * dx) / l * Math.sign(al); ow = !!E.ow && al < -.6; side = !E.ow && E.c <= 4 && E.w > 5.4 && Math.abs(al) > .8 && lat < -1; }
    if (keep('ow', ow && v > 2.5, 1.6)) out.push(['ow']); if (keep('side', side && v > 5, 3.2)) out.push(['side']); if (keep('walk', !car.gnd[0].on && !car.gnd[1].on && v > 3.5, 1.8)) out.push(['walk']); if (keep('lit', Sky.isNight && !cx.lit && v > 2, 2.5)) out.push(['lit']);
    const k = Math.round(cx.over); if (keep('sp', cx.lim > 0 && k > 10, .8)) out.push(['sp', `Sürət həddini aşmaq: ${Math.round(v * 3.6)} km/saat, hədd ${cx.lim}`, k > 60 ? 250 : k > 40 ? 150 : k > 20 ? 50 : 10]);
    if (now - (sm.crash ?? -9) < 1.5 && now - (sm.nf ?? -9) > 1.5) out.push(['crash']); if (now - (sm.ram ?? -9) < 1.5) out.push(['ram']); return out;
  }

  // ---------- patrulun sürülməsi: marşrut, sonra oyunçunun öz izi
  function start(c) { // yol: ya posta yaxın iz, ya da küçələrlə marşrut
    const path = []; let best = -1, bd = 14; for (let i = 0; i < trail.length; i++) { const d = Math.hypot(trail[i].x - c.x, trail[i].z - c.z); if (d < bd) { bd = d; best = i; } }
    const add = (x, z) => { const p = path[path.length - 1]; path.push({ x, z, s: p ? p.s + Math.hypot(x - p.x, z - p.z) : 0 }); }; path.add = add; add(c.x, c.z); let ok = true;
    if (best >= 0) for (let i = best + 1; i < trail.length; i++) add(trail[i].x, trail[i].z); else if (dist(c, car) < 42 || dist(c, car) < 80 && Z.road(c.x, c.z, {}).e === Z.road(car.x, car.z, {}).e) add(car.x, car.z); else { const tk = Z.truck; Z.truck = false; const R = Z.route(c.x, c.z, -Math.sin(c.yaw), -Math.cos(c.yaw), car.x, car.z); Z.truck = tk; if (R) for (let i = 1; i < R.x.length; i++) { const dx = R.x[i] - R.x[i - 1], dz = R.z[i] - R.z[i - 1], l = Math.hypot(dx, dz) || 1; for (let a = 0; a < l; a += 3) add(R.x[i - 1] + dx * a / l - dz / l * R.w[i], R.z[i - 1] + dz * a / l + dx / l * R.w[i]); } else ok = false; add(car.x, car.z); }
    path.i = 0; c.P = path; c.mode = 'cop'; c.post = null; c.lift = c.roll = 0; c.of = c.of || 0; return ok ? path[path.length - 1].s : 1e9;
  }
  const follow = () => { start(cop); S.run = 0; S.t = 0; stopT = 0; S.st = 'follow'; };
  function chase(c, dt, gap = 8.6, of = 0, top = 37) { // qaytarır: oyunçuya qalan yol; gap: saxlanılan ara, of: yan sürüşmə
    if (!c.P) start(c); const P = c.P, v = Math.hypot(car.vx, car.vz), L = 3.6 + c.v * .34; { const e = P[P.length - 1]; if (Math.hypot(car.x - e.x, car.z - e.z) > 2 && !(car.foot && (c.ft = Z.road(car.x, car.z, {}).edge > 1.6 || Math.hypot(car.x - e.x, car.z - e.z) > 9))) P.add(car.x, car.z); } c.of += clamp(of - c.of, -dt * 1.4, dt * 1.4);
    while (P.i < P.length - 1 && Math.hypot(P[P.i].x - c.x, P[P.i].z - c.z) < L) P.i++; const q = P[P.i], q0 = P[Math.max(0, P.i - 1)], ql = Math.hypot(q.x - q0.x, q.z - q0.z) || 1, tx = q.x - (q.z - q0.z) / ql * c.of - c.x, tz = q.z + (q.x - q0.x) / ql * c.of - c.z, dq = Math.hypot(tx, tz), dy = wrapPi(face(tx, tz) - c.yaw), dir = dist(c, car), rem = c.ft && car.foot ? P[P.length - 1].s - q.s + Math.min(dq, L) + 6 : Math.max(P[P.length - 1].s - q.s + Math.min(dq, L), dir);
    let vt = Math.min(top, Math.sqrt(7 * Math.max(0, rem - gap)) + v * .92); if (rem < gap) vt = Math.max(0, v * .9 - (gap - rem) * (gap > 12 ? .5 : 1)); { const k = Math.min(P.length - 1, P.i + 9), b = P[k], a = P[P.i], e = P[Math.min(k + 5, P.length - 1)], w = Math.abs(wrapPi(face(e.x - b.x, e.z - b.z) - face(b.x - a.x, b.z - a.z))); if (k > P.i + 3 && w > .2 && e !== b) vt = Math.min(vt, 5.5 + 9 / w); } vt = Math.min(vt, Math.abs(dy) > .5 ? 4.6 : 99);
    for (const o of Traffic.cars) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z, f = -dx * Math.sin(c.yaw) - dz * Math.cos(c.yaw), l = dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw); if (f > 1 && f < 9 + c.v * .8 && Math.abs(l) < (o.P ? 1.35 : 1.7)) vt = Math.min(vt, Math.max(o.mode === 'drive' || o.P ? 0 : 1.5, (f - 5) * .9 + (o.v || 0))); }
    c.brk = vt < c.v - .4; c.v += clamp(vt - c.v, -9.4 * dt, 4.6 * dt); c.yaw = wrapPi(c.yaw + clamp(dy * 3.2, -1, 1) * c.v / (Math.abs(dy) > .9 ? 3.9 : 5.4) * dt); c.vx = -Math.sin(c.yaw) * c.v; c.vz = -Math.cos(c.yaw) * c.v; c.x += c.vx * dt; c.z += c.vz * dt; return rem;
  }

  // ---------- əməkdaşın yerişi: oyunçunun maşınını dolanır
  const loc = (x, z, B = bx) => { const s = Math.sin(B.yaw), c = Math.cos(B.yaw), dx = x - B.x, dz = z - B.z; return [dx * c - dz * s, dx * s + dz * c]; }, glo = (x, z, B = bx) => { const s = Math.sin(B.yaw), c = Math.cos(B.yaw); return [B.x + x * c + z * s, B.z - x * s + z * c]; };
  const cut = (a, b, W, L) => { let t0 = 0, t1 = 1; for (const [p, q, h] of [[a[0], b[0] - a[0], W], [a[1], b[1] - a[1], L]]) { if (Math.abs(q) < 1e-6) { if (Math.abs(p) > h) return false; continue; } let u = (-h - p) / q, w = (h - p) / q; if (u > w) [u, w] = [w, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, w); } return t0 < t1; };
  function go(tx, tz, sp, dt, stop = .10, O = S.off, BX) { // BX: yolu kəsən maşınlar
    let bx0 = bx; if (BX) for (const B of BX) { const s = B.s?.W ? B.s : CARS[B.type]; if (cut(loc(O.x, O.z, B), loc(tx, tz, B), s.W / 2 + .30, s.L / 2 + .30)) { bx0 = B; break; } }
    const cs = bx0.s || CARS[bx0.type], W = cs.W / 2, L = cs.L / 2, a = loc(O.x, O.z, bx0), b = loc(tx, tz, bx0); let gx = tx, gz = tz; if (cut(a, b, W + .30, L + .30)) { let bc = 1e9; for (const x of [-W - .62, W + .62]) for (const z of [-L - .65, L + .65]) { const k = [x, z], d = Math.hypot(k[0] - a[0], k[1] - a[1]); if (d < .25 || cut(a, k, W + .30, L + .30)) continue; const m = d + Math.hypot(k[0] - b[0], k[1] - b[1]) + (cut(k, b, W + .30, L + .30) ? 2.4 : 0); if (m < bc) { bc = m; [gx, gz] = glo(x, z, bx0); } } }
    const dx = gx - O.x, dz = gz - O.z, d = Math.hypot(dx, dz), end = Math.hypot(tx - O.x, tz - O.z); if (end < stop) { O.cv = Math.max(0, O.cv - dt * 6); return true; } const dy = wrapPi(face(dx, dz) - O.yaw); O.yaw = wrapPi(O.yaw + clamp(dy, -dt * 5.5, dt * 5.5)); O.cv += clamp(sp * (Math.abs(dy) > .9 ? .25 : 1) * clamp(end / .5, .35, 1) - O.cv, -dt * 7, dt * 4); const m = Math.min(d, O.cv * dt); O.x += dx / d * m; O.z += dz / d * m; return false;
  }
  const turn = (x, z, dt, O = S.off) => { O.cv = Math.max(0, O.cv - dt * 6); O.yaw = wrapPi(O.yaw + clamp(wrapPi(face(x - O.x, z - O.z) - O.yaw), -dt * 3.4, dt * 3.4)); };
  const win = () => glo(-bx.s.W / 2 - .60, (cx.mdl.q.eye || [0, 0, 0])[2] - .12), door = () => { const q = lead || cop, s = Math.sin(q.yaw), c = Math.cos(q.yaw), x = -half(q) - .5, z = -.15; return [q.x + x * c + z * s, q.z - x * s + z * c]; };

  // oyunçu hələ postun qarşısındadır, yoxsa ötüb keçib
  const away0 = P => cop && (P.x - O.x) * -Math.sin(O.yaw) + (P.z - O.z) * -Math.cos(O.yaw) < 0 && cop.post && (P.x - O.x) * -Math.sin(cop.post.o[2]) + (P.z - O.z) * -Math.cos(cop.post.o[2]) < -4;
  function halt(first) { S.st = 'signal'; S.t = 0; stopT = 0; t0 = now; S.ev = false; S.run = 0; Snd.whistle(); const w = S.why[0]; cx.toast(w.k === 'sp' ? w.t : 'Qayda pozuntusu: ' + w.t.toLowerCase(), 'warn', 4600); void first; }
  function lost() { const f = take(); cx.toast(`Polis nömrəni yazdı. Cərimə ${f} ₼ tutuldu`, 'bad', 6000); Snd.bad(); S.why = []; S.ev = false; S.st = 'gez'; grace = now + 60; ui(''); free2(); }
  // işini bitirən patrul adi hərəkətə qayıdır
  function free2() { const c = cop; cop = lead = null; O.on = false; post = null; px.end(); release(c); }
  function release(c) { if (!c) return; c.P = null; c.of = 0; const r = Z.nearRoad(c.x, c.z, true, e => e.c < 6); if (!r || r.d > 9) { c.rm = true; return; } const o = Z.at(r.e, r.s, {}); Object.assign(c, { mode: 'drive', e: r.e, s: r.s, d: r.e.ow || -Math.sin(c.yaw) * o.dx - Math.cos(c.yaw) * o.dz > 0 ? 1 : -1, pf: .85, off: r.e.ow ? 0 : r.e.w / 4, block: 0, nx: null, brk: 0 }); Traffic.choose(c); }

  S.update = function (dt, P, c) {
    car = P; bx = P.foot ? P.own : P; cx = c; now = c.now; const v = Math.hypot(P.vx, P.vz); { const e = trail[trail.length - 1]; if (!e || Math.hypot(P.x - e.x, P.z - e.z) > 2) { if (e && Math.hypot(P.x - e.x, P.z - e.z) > 25) trail.length = 0; trail.push({ x: P.x, z: P.z }); if (trail.length > 90) trail.shift(); } }
    if (!load && People.n) { load = 1; People.cop().then(() => { load = 2; People.act().catch(() => {}).then(() => People.sit()).catch(() => {}); }, () => { load = 0; }); }
    if (load < 2) return; gen(); S.t = (S.t || 0) + dt; Hebs.update(dt, P, v); if (cop && Hebs.on && (cop.rm || !Traffic.cars.includes(cop))) { cop = post = null; O.on = false; } if (cop && (cop.rm || !Traffic.cars.includes(cop))) { if (S.st !== 'gez') { S.st = 'gez'; S.why = []; ui(''); } cop = lead = null; O.on = false; post = null; px.end(); }

    // ---- posta yaxınlaşanda yerə düzülür, uzaqlaşanda yığışır
    if (S.st === 'gez') {
      if (cop && cop.post && dist(cop, P) > 330) { cop.rm = true; Traffic.cars = Traffic.cars.filter(q => q !== cop); cop = null; O.on = false; post = null; }
      if (!cop && now > pt) { pt = now + .7; let b = null, bd = 215; for (const p of S.posts) { const d = Math.hypot(p.x - P.x, p.z - P.z); if (d < bd && !p.bad && now > (p.t || 0)) { bd = d; b = p; } } if (b && World.near(b.x, b.z)) { const q = put(b); if (q) { cop = q; post = b; Traffic.cars.push(q); stand(); } } }
    }
    // ---- kim görür: post (120 m) və ya yanından keçən patrul (60 m)
    if (S.st === 'gez' || S.st === 'signal') {
      const foot = P.foot, see = cop && O.on ? dist(O, P) < 120 && cop : null, rov = see || Traffic.cars.find(q => q.cop && q.type === 'bmw' && q.mode === 'drive' && dist(q, P) < 60), bad = foot ? [] : rules(dt);
      if (rov && bad.length && !P.s.cop && (now > grace || bad.some(b => b[0] === 'ram' || b[0] === 'crash'))) { if (S.st === 'gez') { S.why = []; for (const b of bad) note(...b); if (rov !== cop) { if (cop?.post) { Traffic.cars = Traffic.cars.filter(q => q !== cop); } cop = rov; post = null; O.on = false; halt(); follow(); } else halt(); } else for (const b of bad) if (note(...b)) Snd.whistle(); }
    }
    if (S.st === 'signal') { // jezl qaldırılıb
      const d = dist(O, P); turn(P.x, P.z, dt); O.hold = true; S.far = Math.max(S.st0 === t0 ? S.far : 0, d); S.st0 = t0; const away = (P.x - O.x) * P.vx + (P.z - O.z) * P.vz > 0; ui('stop', S.t < 1.2 ? 'Yol polisi saxlayır' : `Sağa çək və dayan: ${Math.round(d)} m`);
      stopT = v < .6 ? stopT + dt : 0; if (stopT > .8) { if (d < 32 || !away0(P) && d < 80) { S.st = 'walk'; S.t = 0; } else { S.st = 'board'; S.t = 0; } } else if (away && d > 38 && v > 2 || S.t > 22) { S.st = 'board'; S.t = 0; }
    } else O.hold = false;
    if (S.st === 'board') { // əməkdaş maşına minir və arxadan gəlir
      const [x, z] = door(); ui('stop', 'Dayan! Patrul arxanca gəlir'); if (go(x, z, 3.1, dt, .25) || S.t > 3.6) { O.on = false; px.again(); follow(); }
    }
    if (S.st === 'follow') {
      const pp = px.car, by = pp && dist(pp, P) < 75; let rem = chase(cop, dt, by ? v < 1 ? 19 : 27 : 8.6 + v * .1, by ? 1.05 : 0); lead = cop; if (v > 4) S.run += dt;
      if ((S.run > 13 || S.run > 5 && dist(cop, P) > 105) && !S.ev) { S.ev = true; note('run'); cx.toast('Dayanmadın. Yol polisi post-patrulu çağırdı', 'bad', 5200); Snd.bad(); } if (now - (sm.ram ?? -9) < 1) note('ram'); if (now - (sm.crash ?? -9) < 1 && now - (sm.nf ?? -9) > 1.2) note('crash');
      ui('stop', S.ev ? px.text(v) : v > 1 ? 'Patrul arxandadır. Sağda dayan' : 'Gözlə, polis yaxınlaşır'); stopT = v < .6 ? stopT + dt : 0; if (S.ev) { const r = px.update(dt, v); if (px.car && r < 1e8 && dist(px.car, P) < 24) { rem = r; lead = px.car; } }
      if (stopT > 11 && dist(cop, P) > 34 && !by && trail.length > 24) { const i = trail.length - 22, a = trail[i], b = trail[i + 1]; if (Math.hypot(a.x - P.x, a.z - P.z) > 26) { cop.x = a.x; cop.z = a.z; cop.yaw = face(b.x - a.x, b.z - a.z); cop.v = 6; const t = stopT; follow(); stopT = t - 11; } } // dolanıb arxadan çıxır
      const q = lead; if (stopT > .5 && q.v < .3 && (rem < 13 || dist(q, P) < 13)) { const [x, z] = door(); O.x = x; O.z = z; O.yaw = q.yaw; O.cv = 0; O.on = true; q.v = 0; q.brk = 0; S.st = 'walk'; S.t = 0; } else { const far = Math.min(dist(cop, P), px.car ? dist(px.car, P) : 1e9); if (far > 330 && !(S.ev && px.more) || S.t > (S.ev ? 260 : 150) || stopT > 45) lost(); }
    } else if (cop && /walk|talk|bye/.test(S.st)) { if (cop.P && lead !== cop) chase(cop, dt, 19, 1.05); px.wait(dt, lead); }
    if (S.st === 'walk') {
      const [x, z] = win(), d = Math.hypot(x - O.x, z - O.z); ui('stop', 'Gözlə, polis yaxınlaşır'); if (go(x, z, d > 24 ? 3.4 : d > 9 ? 2.5 : 1.7, dt, .16)) { turn(P.x - Math.sin(P.yaw) * .1, P.z, dt); if (O.cv < .05) { S.st = 'talk'; S.t = 0; $('poln').hidden = false; $('poln').textContent = 'Üzr istə'; list(); const h = new Date().getHours(); void h; ui('talk', lead && lead.type === 'doblo' ? 'Post-patrul xidməti. Saxla əmrinə tabe olmadınız. Pozuntular:' : 'Salam! Yol polisi. Siz yol hərəkəti qaydasını pozmusunuz:'); document.exitPointerLock?.(); } }
    } else if (S.st === 'talk') { const [ex, ez] = glo(-.36, -.1); turn(ex, ez, dt); O.clip = S.t < 7 ? 't' : 'n'; }
    if ((S.st === 'walk' || S.st === 'talk') && v > 2.4) { stopT += dt; if (stopT > .5) { cx.toast('Polis buraxmamış getdin', 'bad', 4200); note('run'); S.ev = true; S.st = 'board'; S.t = 0; stopT = 0; ui('stop', 'Dayan!'); } } else if (S.st === 'walk' || S.st === 'talk') stopT = 0;
    if (S.st === 'bye') { // öz yerinə və ya maşınına qayıdır
      if (S.t < 2.6) { O.clip = 'n'; turn(P.x, P.z, dt); } else { if (S.t > 4.2) ui(''); O.clip = ''; const p = cop.post, [x, z] = p ? p.o : door(); if (dist(O, P) > 60 || go(x, z, 1.6, dt, .2)) { if (p) { const q = p.o[2]; O.yaw = wrapPi(O.yaw + clamp(wrapPi(q - O.yaw), -dt * 3, dt * 3)); O.cv = 0; if (dist(O, P) > 60) stand(); if (Math.abs(wrapPi(q - O.yaw)) < .05) { S.st = 'gez'; ui(''); } } else { S.st = 'gez'; ui(''); free2(); } } }
    } else if (S.st !== 'talk') O.clip = '';
    // ---- post yerində: gələn maşınlara baxır; üstünə sürülərsə kənara çəkilir
    if (O.on) { const dx = O.x - P.x, dz = O.z - P.z, d = Math.hypot(dx, dz); if (v > 2 && d < 16) { const t = clamp((dx * P.vx + dz * P.vz) / (v * v), 0, 1.7), mx = dx - P.vx * t, mz = dz - P.vz * t, m = Math.hypot(mx, mz); if (t > .02 && m < 1.75) { const s = 3.4 * dt / (m || 1); O.x += (m > .05 ? mx : -P.vz / v) * s; O.z += (m > .05 ? mz : P.vx / v) * s; O.cv = 2.4; } } for (const q of P.circles()) { const ax = O.x - q.x, az = O.z - q.z, l = Math.hypot(ax, az), R = q.r + .34; if (l < R && l > .01) { O.x += ax / l * (R - l); O.z += az / l * (R - l); } }
      if (S.st === 'gez' && cop?.post) { const h = cop.post.o; if (Math.hypot(O.x - h[0], O.z - h[1]) > .25) go(h[0], h[1], 1.4, dt); else { O.cv = 0; O.yaw = wrapPi(O.yaw + clamp(wrapPi(h[2] - O.yaw), -dt * 2, dt * 2)); } } }
    // ---- siren
    const act = S.st === 'follow' && v > 1.2 || S.st === 'follow' && S.t < 2 || S.st === 'ov' && px.car && px.car.v > 2.5; sir += clamp((act ? 1 : 0) - sir, -dt * 1.5, dt * 3); const nr = c => c ? clamp(1.15 - dist(c, P) / 170, 0, 1) : 0, a = nr(cop), b = nr(px.car); if (!P.s.cop) Snd.siren(cop || px.car ? sir * Math.max(cop && cop.P ? a : 0, b) : 0, b > a || !cop?.P ? 1 : 0);
  };
  // skeletlər çəkiləndə çağırılır
  // patrul maşınının içində oturan əməkdaşlar. SEAT: sürücünün gözü (yan, hündürlük, uzununa), döşəmə
  const SEAT = { bmw: [.36, 1.15, .33, .24], doblo: [.36, 1.44, -.04, .40] }; let hd = null;
  const crew = (P, dt) => { const A = People.copA, C = People.clips.m; if (!A || !C.a) return; if (!hd) { const D = People.dbg; D.sample(C.a, 0, D.q1, D.r1); D.fk(A, D.q1, D.r1, A.yo.a, 0); hd = [D.X[18], D.X[19], D.X[20]]; }
    for (const c of Traffic.cars) { if (!c.cop || c.mode === 'parked' || Math.hypot(c.x - People.cx, c.z - People.cz) > 48) continue; const q = SEAT[c.type], s = Math.sin(c.yaw), k = Math.cos(c.yaw), G = {}; if (!c.crew) c.crew = [-1, 1].map(i => ({ A, w: C.w0, i, h: 1, v: 0, g: 0, cv: 0, wp: 0, it: Math.random() * 9, lk: 0, tc: 'a', tt: Math.random() * 9, tg: 1 }));
      if (c.mode === 'cop' && S.st === 'gez' && c === cop && c.v < .1) continue; for (const p of c.crew) { if (Hebs.out(c, p.i) || c === lead && O.on && p.i < 0 && c.type === 'doblo' || c === cop && O.on && c.type === 'bmw' && p.i < 0) continue; const x = q[0] * p.i - hd[0], z = q[2] + .05 + hd[2]; p.x = c.x + x * k + z * s; p.z = c.z - x * s + z * k; p.yaw = c.yaw; const y = Z.base(c.x, c.z, G) + .03 - hd[1] + q[1] - .04 - (G.dx || 0) * (p.x - c.x) * 0; People.put(p, y, dt, { clip: 'a', ppx: c.type === 'doblo', cut: q[3] + hd[1] - q[1] + .04, look: S.st === 'follow' && c.P && p.i > 0 ? [car.x, car.z] : undefined }); } } };
  // traktorçu: şüşəli kabinədə oturan sürücü (yoldakı traktorlarda və kənardan baxanda oyunçunun traktorunda)
  const RQ = [0, 2.17, .50, 1.02], heads = {}, mine = { it: 0 }; const rider1 = (o, x0, y0, z0, yaw, dt) => { const C = People.clips; if (!C.m.a) return; if (!o.p) { const p = o.p = {}; People.assign(p, 'm'); p.cv = p.g = p.v = 0; p.wp = 0; p.lk = 0; p.tc = 'a'; p.tt = Math.random() * 9; p.tg = 1; p.h = 1; } const p = o.p, A = p.A, h = heads[A.k] || (heads[A.k] = (() => { const D = People.dbg; D.sample(C.m.a, 0, D.q1, D.r1); D.fk(A, D.q1, D.r1, A.yo.a, 0); return [D.X[18], D.X[19], D.X[20]]; })()), s = Math.sin(yaw), k = Math.cos(yaw), x = RQ[0] - h[0], z = RQ[2] + h[2]; p.x = x0 + x * k + z * s; p.z = z0 - x * s + z * k; p.yaw = yaw; People.put(p, y0 - h[1] + RQ[1] - .04, dt, { clip: 'a', cut: RQ[3] + h[1] - RQ[1] + .04 }); };
  S.rider = function (dt) { if (load !== 2) return; for (const c of Traffic.cars) if (c.type === 'traktor' && c.mode !== 'parked' && Math.hypot(c.x - People.cx, c.z - People.cz) < 70) rider1(c, c.x, Z.base(c.x, c.z) + .03, c.z, c.yaw, dt); if (car && car.s.trk && cx.out) rider1(mine, car.x, car.y - car.s.hcg, car.z, car.yaw, dt); };
  S.put = function (put, dt = .016) { bat.visible = false; if (load === 2) { crew(car, dt); Hebs.put(put, dt); } if (!O.on || !O.A && !(O.A = People.copA)) return; O.w = People.clips.m.w0; O.hm = null; const by = lead && lead.type === 'doblo'; put(O, { ppx: by, hold: O.hold, clip: O.clip, look: S.st !== 'gez' || dist(O, car) < 22 ? [car.x, car.z] : undefined }); if (O.hm && !by) { bat.visible = true; bat.matrix.copy(O.hm); bat.matrixWorldNeedsUpdate = true; } };
  const Mt = new THREE.Matrix4(), V = new THREE.Vector3(), tops = {}; let n = 0;
  const dot = (m, x, y, z, r, g, b) => { if (n > 13) return; V.set(x, y, z).applyMatrix4(m); gp.set([V.x, V.y, V.z], n * 3); gc.set([r, g, b], n * 3); n++; };
  S.pt = dot;
  // işıqların ritmi: cüt parıltı, sol və sağ növbə ilə
  const beat = t => { const f = t * 2.3 % 1; return [f < .12 || f > .2 && f < .32, f > .5 && f < .62 || f > .7 && f < .82]; };
  const shine = (dm, on, lit, K) => { for (const k of [0, 1]) dm[k].emissiveIntensity = lit && on[k] ? (dm[k].userData.red ? 8 : 6.5) * K : .05 * K; };
  S.lights = function (list, K, cam) { // list: [maşın, matrisa]
    gc.fill(0); n = 0; const on = beat(now), act = S.st !== 'gez', nt = Sky.isNight, a = (nt ? 1 : .45) * K, cnt = { bmw: 0, doblo: 0 }, lt = { bmw: act || nt, doblo: !!px?.car || nt };
    const pair = (m, t, z) => { const b = S.BAR[t]; for (const k of [0, 1]) if (on[k]) { const r = t === 'doblo' && !k; dot(m, k ? b.x : -b.x, b.top + .08, z, a * (r ? 1 : .06), a * (r ? .05 : .16), a * (r ? .04 : 1)); } };
    for (const t in cnt) if (!tops[t]) { tops[t] = 1; S.BAR[t].top = S.roof(Traffic.im[t][0].paint.geometry, S.BAR[t].z); }
    for (const b of bars) { const q = list.filter(l => l[0].type === b.t)[cnt[b.t]++]; b.g.visible = !!q; if (!q) continue; b.g.matrix.copy(q[1]).multiply(Mt.makeTranslation(0, S.BAR[b.t].top, S.BAR[b.t].z)); b.g.matrixWorldNeedsUpdate = true; shine(b.dm, on, lt[b.t], K); if (b.t === 'bmw' ? act && q[0] === cop || nt : q[0] === px?.car || nt) pair(q[1], b.t, S.BAR[b.t].z); }
    const o = cx.mdl; if (o && o.bar) { const l = Duty.mig > 0; shine(o.bar.userData.dm, on, l, K); for (const k of [0, 1]) { const m = o.bar.userData.gr[k]; m.visible = l && nt && on[k]; const r = o.id === 'doblo' && !k; if (m.visible) m.material.color.setRGB(.15 * K * (r ? 1 : .05), .15 * K * (r ? .04 : .14), .15 * K * (r ? .03 : 1)); } if (l) { o.body.updateWorldMatrix(true, false); pair(o.body.matrixWorld, o.id, S.BAR[o.id].z + (o.q.D || 0)); } }
    px?.draw(list, K); glow.visible = n > 0; glow.geometry.setDrawRange(0, n); glow.geometry.attributes.position.needsUpdate = glow.geometry.attributes.color.needsUpdate = true; void cam;
  };
  S.kit = { O, start, chase, go, turn, glo, loc, win, ui, dist, face, release, note, stand, sum, take, half, hd: () => hd, SEAT, get px() { return px; }, get cop() { return cop; }, set cop(c) { cop = c; }, set lead(c) { lead = c; }, get cx() { return cx; }, get now() { return now; }, get ready() { return load === 2; }, set grace(t) { grace = t; }, set post(p) { post = p; } };
  S.hit = (p, v) => Hebs.hit(p, v); S.view = (a, b) => Hebs.view(a, b);
  S.dbg = { get cop() { return cop; }, set cop(c) { cop = c; }, O, sm, put, stand, get path() { return cop?.P; }, get lead() { return lead; }, get px() { return px; }, gen, pay, ask, trail };
}
