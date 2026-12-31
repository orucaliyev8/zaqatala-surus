// Polis növbəsi (oyunçu polis maşınındadır): radar pozuntunu tutur, «Saxla» əmri ilə maşın sağa çəkilib dayanır,
// əməkdaş sürücüyə yaxınlaşıb protokol yazır və ya xəbərdarlıq edir; bəzi sürücülər qaçır, onları sirenlə təqib etmək lazımdır
const Duty = { on: false, mig: 0, snd: 0, st: 'gez', tg: null };
{
  const S = Duty, $ = id => document.getElementById(id), O = S.O = { x: 0, z: 0, yaw: 0, cv: 0, on: false, h: 1, g: 0, wp: 0, it: 0, lk: 0 }, V = new THREE.Vector3();
  const LAW = { sp: ['Sürət həddini aşmaq', 10], side: ['Qarşı hərəkət zolağına çıxmaq', 80], lit: ['Qaranlıqda işıqsız sürmək', 40], ind: ['Dönmə işığı vermədən dönmək', 20], belt: ['Təhlükəsizlik kəmərini taxmamaq', 40], run: ['Polisin tələbinə tabe olmamaq', 200] };
  const SAY = ['Bağışlayın, tələsirdim.', 'Səhv etmişəm, bir də olmaz.', 'Nişanı görməmişəm.', 'Fikir verməmişəm, üzr istəyirəm.', 'Evdə gözləyirlər, ona görə tələsirəm.'];
  let car = null, cx = null, now = 0, t = 0, seenT = 0, idle = 0, autoT = 0, stopT = 0, wp = null, wpT = 0, say = '', mode = '', tag = null, losT = 0, pr = 0, pb = null, pw = 0;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), face = (x, z) => Math.atan2(-x, -z), sum = c => c.why.reduce((a, w) => a + w.f, 0);
  const fwd = c => { const dx = c.x - car.x, dz = c.z - car.z, sx = -Math.sin(car.yaw), cz = -Math.cos(car.yaw); return [dx * sx + dz * cz, -dx * cz + dz * sx]; };
  const tint = c => { const h = {}; c.col.getHSL(h, THREE.SRGBColorSpace); const H = h.h * 360; return h.l > .82 ? 'Ağ' : h.l < .13 ? 'Qara' : h.s < .2 ? h.l > .6 ? 'Gümüşü' : 'Boz' : H < 18 || H > 338 ? 'Qırmızı' : H < 48 ? h.l > .6 ? 'Bej' : 'Qəhvəyi' : H < 72 ? 'Sarı' : H < 168 ? 'Yaşıl' : H < 262 ? 'Göy' : 'Bənövşəyi'; };
  const name = c => c.nm || (c.nm = tint(c) + ' ' + ({ klassik: 'Jiquli', dagci: 'Niva', sport: 'sedan', van: 'mikroavtobus' }[c.type] || 'maşın'));
  const los = c => { const d = dist(c, car), n = d / 5 | 0; for (let i = 1; i < n; i++) if (Z.inBld(car.x + (c.x - car.x) * i / n, car.z + (c.z - car.z) * i / n)) return false; return true; };

  // ---------- pozucular: növbə vaxtı hərəkətin yarıya yaxını nəyisə pozur
  S.seed = function (c, sure) {
    if (c.cop || c.vio || c.done || c.po) return; const r = Math.random() * (sure ? .50 : 1); if (r < .28) { c.vio = 'sp'; c.ov = 15 + Math.pow(Math.random(), 1.7) * 42; } else if (r < .36) c.vio = 'side'; else if (r < .45) c.vio = 'ind'; else if (r < .56) { if (Sky.isNight) { c.vio = 'lit'; c.nl = 1; } else if (sure) { c.vio = 'sp'; c.ov = 18 + Math.random() * 25; } }
    c.belt = Math.random() < .22; c.flee = Math.random() < (c.ov > 32 ? .45 : .14);
  };
  const add = (c, k, tx, f) => { const L = c.why || (c.why = []), w = L.find(q => q.k === k); if (w) { if (f > w.f || tx && f === w.f) { w.t = tx || w.t; w.f = f; } return false; } L.push({ k, t: tx || LAW[k][0], f: f || LAW[k][1] }); return true; };
  function watch(dt) { // radar və müşahidə: yalnız görünən maşınlar
    let nw = null; const chk = now > losT; if (chk) losT = now + .3; for (const c of Traffic.cars) {
      if (c.mode !== 'drive' || c.cop || c.done || c.po) continue; const d = dist(c, car); if (d > 125) { c.los = 0; continue; } const [f] = fwd(c); if (f < d * .2 && d > 42) { c.los = 0; continue; } if (chk) c.los = los(c) ? 1 : 0; if (!c.los) continue;
      const E = c.e, v = c.v * 3.6, over = v - E.sp, q = c.w8 || (c.w8 = {}), n0 = c.why?.length || 0, keep = (k, on, s) => { q[k] = on ? (q[k] || 0) + dt : 0; return q[k] > s; };
      if (keep('sp', over > 10.5 && !E.surf, .5) && over > (c.mx || 0) + 1) { c.mx = over; add(c, 'sp', `Sürət həddini aşmaq: ${Math.round(v)} km/saat, hədd ${E.sp}`, over > 60 ? 250 : over > 40 ? 150 : over > 20 ? 50 : 10); }
      if (keep('side', c.sd && c.off < -.6 && v > 14, .7)) add(c, 'side'); if (keep('lit', c.nl && Sky.isNight && d < 90, .6)) add(c, 'lit'); if (c.vio === 'ind' && c.nx && c.nx.an > .55 && c.nx.an < 2.6 && (c.d > 0 ? E.len - c.s : c.s) < 6 && c.v > 1.2 && d < 80) add(c, 'ind');
      if (c.why && c.why.length > n0 && !n0) nw = c;
    }
    return nw;
  }

  // ---------- nəqliyyatın sükanına müdaxilə: pozucu, saxlanılan və qaçan maşın, yoldakı əməkdaş
  const free = (c, m) => { for (const o of Traffic.cars) if (o !== c && o.mode === 'drive' && (o.e === c.e && o.d !== c.d && (o.s - c.s) * c.d > -8 && (o.s - c.s) * c.d < m || o.e !== c.e && dist(o, c) < 45)) return false; const d = dist(c, car), hd = Math.sin(c.yaw) * Math.sin(car.yaw) + Math.cos(c.yaw) * Math.cos(car.yaw), f = -(car.x - c.x) * Math.sin(c.yaw) - (car.z - c.z) * Math.cos(c.yaw); return d > 150 || f < -6 && hd > 0; };
  S.steer = function (c, Q, t, dt, w) {
    const E = c.e, p = c.po, lim = Drv.lim(E, w), rem = c.d > 0 ? E.len - c.s : c.s, beg = E.len - rem;
    if (!p) {
      if (c.vio === 'ind' && !(c.by > t)) c.ind = 0;
      if (c.vio === 'side' || c.sd) { const ok = !E.ow && E.w > 5.6 && rem > (c.sd ? 30 : 75) && beg > 12 && free(c, 130) && !(c.yl > t) && !(c.swT > t); c.sd = ok && c.vio === 'side' ? 1 : 0; if (c.sd) Q.off = Math.min(Q.off, -E.w / 4 + .1); }
      if (O.on && c !== S.tg) { // yolda duran əməkdaşdan aralı keçir
        const s = Math.sin(c.yaw), k = Math.cos(c.yaw), dx = O.x - c.x, dz = O.z - c.z, f = -dx * s - dz * k, l = dx * k - dz * s; if (f > -3 && f < 32 && Math.abs(l) < 4.5) { Q.vt = Math.min(Q.vt, 5); const ol = c.off + l, a = ol - w - .75; if (l > -.4 && a < Q.off) { if (a >= -lim && Drv.clear(c, a, w)) Q.off = a; else if (f > 2 && c.off > a + .25) Q.vt = Math.min(Q.vt, Math.sqrt(6 * Math.max(0, f - 6.5))); } else if (f > 0 && Math.abs(l) < w + .5) Q.vt = Math.min(Q.vt, Math.sqrt(6 * Math.max(0, f - 5))); } }
      return;
    }
    c.yl = 0; c.by = c.rv = c.swT = c.it = 0; c.wt = 0; c.tt = t + 1.5; c.sd = 0; p.t += dt;
    if (p.k === 'hear') { if (p.t > p.rt) { p.k = p.run ? 'flee' : 'pull'; p.t = 0; p.v = c.v; if (p.run) { c.ov = Math.max(c.ov || 0, 46); c.ac = 3.1; } } }
    else if (p.k === 'pull') { // sağa sıxılır, qovşaqdan aralı yerdə yumşaq dayanır
      c.ov = 0; c.ac = 0; c.ind = 1; Q.off = lim; if (!p.go && beg > 8 && rem > 15 && Math.abs(c.off - lim) < .35 && p.v < 7.5) p.go = 1; p.v = p.go ? Math.max(0, p.v - 2.5 * dt) : p.v > 6.5 ? Math.max(6.5, p.v - 2.8 * dt) : Math.min(6.5, Math.max(p.v, c.v) + 1.4 * dt); Q.vt = Math.min(Q.vt, p.v); p.w = c.v < .3 ? (p.w || 0) + dt : 0; if (p.go && c.v < .08 || p.w > (rem < 15 || beg < 8 ? 9 : 2.5)) { p.k = 'stop'; p.t = 0; } }
    else if (p.k === 'stop') { Q.vt = 0; Q.off = c.off; Q.need = 0; c.ind = 2; }
    else if (p.k === 'flee') { c.ind = 0; }
  };
  const letgo = c => { if (!c) return; c.po = null; c.done = 1; c.vio = null; c.ov = c.nl = c.sd = c.ac = 0; c.pf = .84; c.st = 0; c.why = null; };

  // ---------- pəncərə
  function ui(m, h) { const e = $('pol'); if (m) { const b = e.querySelector('.ph b'), n = car.id === 'doblo' ? 'Post-patrul xidməti' : 'Yol polisi'; if (b.textContent !== n) b.textContent = n; } if (m !== mode) { mode = m; e.hidden = !m; e.dataset.m = m; } if (m && h !== undefined && e._h !== h) { e._h = h; $('polt').textContent = h; pr = 0; } if (!m) pb = null; }
  const beep = () => Snd.beep(), stat = () => cx.prof.duty || (cx.prof.duty = { n: 0, sum: 0, w: 0 });
  S.stat = p => p.duty || { n: 0, sum: 0, w: 0 };

  // ---------- düymələr
  S.light = () => { S.mig = S.mig ? 0 : 1; return S.mig; }; S.siren = () => { S.snd = S.snd ? 0 : 1; if (S.snd) S.mig = 1; return S.snd; };
  S.order = function (c) { // əmr: seçilmiş pozucu, yoxdursa qabaqdakı ən yaxın maşın
    if (!S.on) { cx?.toast('Maşın saxlamaq üçün «Sərbəst sürüş» rejimini seç', 'warn', 2600); return; } if (S.st !== 'gez') { if (S.tg) cx.toast(S.st === 'pull' || S.st === 'flee' ? 'Əmr artıq verilib' : 'Əvvəlcə bu maşınla işi bitir', 'warn', 1800); return; }
    if (!c) { if (S.tg && dist(S.tg, car) < 80) c = S.tg; else { let b = 46; for (const o of Traffic.cars) { if (o.mode !== 'drive' || o.cop || o.done || o.po) continue; const [f, l] = fwd(o), d = dist(o, car); if (d < b && (f > 0 && Math.abs(l) < 3 + f * .55 || d < 9)) { b = d; c = o; } } } }
    if (!c) { cx.toast(S.tg ? 'Pozucu uzaqdadır, yaxınlaş' : 'Yaxında saxlamağa maşın yoxdur', 'warn', 2200); return; }
    c.why = c.why || []; c.po = { k: 'hear', t: 0, rt: .5 + Math.random() * .6, run: S.force ?? (c.why.length > 0 && c.flee), pr: 0, need: 8 + Math.random() * 8 }; S.tg = c; S.st = 'pull'; t = 0; stopT = 0; Snd.blip();
  };
  S.pick = no => { // protokol, xəbərdarlıq və ya buraxmaq
    if (S.st !== 'talk') return; const c = S.tg, f = sum(c), q = stat(); Snd.click(); if (!c.why.length) say = 'Sənədlər qaydasındadır. Yolunuz açıq olsun!'; else if (no) { q.w++; say = 'Bu dəfə xəbərdarlıq edirəm. Qaydalara əməl edin.'; cx.toast('Xəbərdarlıq edildi', 'good', 2600); }
    else { const r = Math.max(2, Math.round(f * .2)); q.n++; q.sum += f; cx.prof.money += r; say = 'Protokol yazıldı. Ehtiyatlı sürün.'; cx.toast(`Protokol: ${f} ₼. Mükafat +${r} ₼`, 'good', 4200); Snd.cash?.(); } cx.save(); S.st = 'back'; t = 0; ui('bye', say);
  };

  // ---------- əməkdaşın yerişi: iki maşını dolanan ən qısa yol
  const box = (c, W, L) => ({ x: c.x, z: c.z, s: Math.sin(c.yaw), k: Math.cos(c.yaw), W: W / 2, L: L / 2 }), loc = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return [dx * b.k - dz * b.s, dx * b.s + dz * b.k]; }, glo = (b, x, z) => [b.x + x * b.k + z * b.s, b.z - x * b.s + z * b.k];
  const hit = (b, p, q, m) => { const a = loc(b, p[0], p[1]), c = loc(b, q[0], q[1]); let t0 = 0, t1 = 1; for (const [u, v, h] of [[a[0], c[0] - a[0], b.W + m], [a[1], c[1] - a[1], b.L + m]]) { if (Math.abs(v) < 1e-6) { if (Math.abs(u) > h) return false; continue; } let g = (-h - u) / v, w = (h - u) / v; if (g > w) [g, w] = [w, g]; t0 = Math.max(t0, g); t1 = Math.min(t1, w); } return t0 < t1; };
  function route(tx, tz) { const c = S.tg, B = [box(car, car.s.W, car.s.L)]; if (c && Traffic.cars.includes(c)) B.push(box(c, CARS[c.type].W, CARS[c.type].L)); const N = [[O.x, O.z], [tx, tz]]; for (const b of B) for (const x of [-b.W - .55, b.W + .55]) for (const z of [-b.L - .6, b.L + .6]) N.push(glo(b, x, z)); const ok = (p, q) => !B.some(b => hit(b, p, q, .30)), D = N.map(() => 1e9), pr = N.map(() => -1), dn = N.map(() => 0); D[0] = 0;
    for (;;) { let i = -1; for (let j = 0; j < N.length; j++) if (!dn[j] && D[j] < 1e9 && (i < 0 || D[j] < D[i])) i = j; if (i < 0 || i === 1) break; dn[i] = 1; for (let j = 1; j < N.length; j++) { const d = D[i] + Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]); if (d < D[j] && ok(N[i], N[j])) { D[j] = d; pr[j] = i; } } } let j = 1; if (D[1] > 1e8) return [tx, tz]; while (pr[j] > 0) j = pr[j]; return N[j]; }
  const turn = (x, z, dt) => { O.cv = Math.max(0, O.cv - dt * 6); O.yaw = wrapPi(O.yaw + clamp(wrapPi(face(x - O.x, z - O.z) - O.yaw), -dt * 3.4, dt * 3.4)); };
  function go(tx, tz, sp, dt) { const end = Math.hypot(tx - O.x, tz - O.z); if (end < .16) { O.cv = Math.max(0, O.cv - dt * 6); return true; } if (now > wpT || !wp || Math.hypot(wp[0] - O.x, wp[1] - O.z) < .25) { wp = route(tx, tz); wpT = now + .3; } const dx = wp[0] - O.x, dz = wp[1] - O.z, d = Math.hypot(dx, dz) || 1, dy = wrapPi(face(dx, dz) - O.yaw); O.yaw = wrapPi(O.yaw + clamp(dy, -dt * 5.5, dt * 5.5)); O.cv += clamp(sp * (Math.abs(dy) > .9 ? .25 : 1) * clamp(end / .5, .35, 1) - O.cv, -dt * 7, dt * 4); const m = Math.min(d, O.cv * dt); O.x += dx / d * m; O.z += dz / d * m; return false; }
  const door = () => glo(box(car, 0, 0), car.s.W / 2 + .5, -.15), win = c => glo(box(c, 0, 0), -CARS[c.type].W / 2 - .58, -.12);

  S.reset = function () { S.mig = S.snd = 0; S.st = 'gez'; if (S.tg) letgo(S.tg); S.tg = null; O.on = false; t = idle = autoT = stopT = 0; wp = null; if (mode) ui(''); if (tag) tag.hidden = true; };
  const cancel = tx => { letgo(S.tg); S.tg = null; S.st = 'gez'; O.on = false; ui(''); seenT = now + 3; if (tx) cx.toast(tx, 'bad', 4200); };

  S.update = function (dt, P, c0) {
    const on = !!P.s.cop && c0.duty; car = P; cx = c0; now = c0.now; if (P.s.cop) Snd.siren(S.snd ? c0.inside ? .34 : .5 : 0, c0.horn ? 1 : 0, c0.inside); if (!on) { if (S.on) { const m = S.mig, s = S.snd; S.reset(); S.mig = m; S.snd = s; S.on = false; } return; }
    if (!S.on) { S.on = true; for (const c of Traffic.cars) if (c.mode === 'drive' && c.type !== 'traktor') S.seed(c); } t += dt; const v = Math.hypot(P.vx, P.vz); let c = S.tg; if (c && (c.rm || !Traffic.cars.includes(c))) { const f = S.st === 'flee'; cancel(f ? 'Qaçdı. Nömrəsi bütün postlara verildi' : ''); c = null; }

    if (S.st === 'gez') {
      const nw = watch(dt); if (c && (dist(c, P) > 190 || c.done)) c = S.tg = null; if (nw && (!c || dist(nw, P) < dist(c, P) - 15)) { c = S.tg = nw; beep(); } if (!c && now > seenT) { let b = 125; for (const q of Traffic.cars) if (q.why?.length && !q.done && !q.po && q.mode === 'drive' && dist(q, P) < b) { b = dist(q, P); c = q; } S.tg = c || null; }
      if (c) { idle = 0; const d = dist(c, P), [f] = fwd(c), w = c.why[c.why.length - 1]; ui('stop', `${name(c)}. ${w.t}`); // sirenlə arxasınca gedəndə özü başa düşür
        autoT = (S.snd || S.mig) && f > 0 && d < 34 ? autoT + dt : 0; if (autoT > 1.6) { autoT = 0; S.order(c); } S.near = d < 80; }
      else { S.near = false; ui(''); idle += dt; if (idle > 14) { idle = 4; const L = Traffic.cars.filter(q => q.mode === 'drive' && q.type !== 'traktor' && !q.cop && !q.vio && !q.done && dist(q, P) > 45 && dist(q, P) < 240); if (L.length && !Traffic.cars.some(q => q.vio && !q.done && dist(q, P) < 240)) S.seed(L[Math.random() * L.length | 0], true); } }
    } else S.near = false;
    if (S.st === 'pull') {
      const k = c.po?.k, d = dist(c, P); if (k === 'flee') { S.st = 'flee'; t = 0; cx.toast(`${name(c)} qaçır!`, 'bad', 3200); Snd.bad(); } else if (k === 'stop') { ui('stop', d > 22 ? `Maşın dayandı: ${Math.round(d)} m. Arxasında dayan` : v > .5 ? 'Arxasında dayan' : 'Əməkdaş düşür'); stopT = v < .5 && d < 24 ? stopT + dt : 0; if (stopT > .7) { const q = door(); O.x = q[0]; O.z = q[1]; O.yaw = P.yaw; O.cv = 0; O.on = true; O.clip = ''; wp = null; S.st = 'walk'; S.snd = 0; t = 0; } } else ui('stop', '“Sürücü, sağa çək və dayan!”'); if (S.st === 'pull' && d > 170) cancel('Saxladığın maşından uzaqlaşdın');
    }
    if (S.st === 'flee') {
      const p = c.po, d = dist(c, P), hot = d < 55 && (S.snd || S.mig || d < 26), [f, l] = fwd(c); p.pr = Math.max(0, p.pr + (hot ? d < 24 ? 1.6 : 1 : -.35) * dt); p.sl = c.v < 1 && d < 30 ? (p.sl || 0) + dt : 0; ui('stop', hot ? `Qaçır: ${Math.round(c.v * 3.6)} km/saat. Ardınca get` : S.snd ? `Uzaqlaşır: ${Math.round(d)} m. Çat ona` : `Qaçır: ${Math.round(d)} m. Sireni qoş və təqib et`);
      if (p.pr > p.need || p.sl > 1.6 || f < 1 && f > -14 && Math.abs(l) < 6) { add(c, 'run'); p.k = 'pull'; p.go = 0; p.v = c.v; p.t = 0; S.st = 'pull'; t = 0; cx.toast('Sürücü təslim oldu, sağa çəkilir', 'good', 3000); } else if (d > 285) cancel('Qaçdı. Nömrəsi bütün postlara verildi');
    }
    if (/walk|talk|back/.test(S.st) && (dist(O, P) > 45 || v > 6)) { cancel('Əməkdaşı gözləmədin, maşın buraxıldı'); c = null; }
    if (S.st === 'walk') { const [x, z] = win(c); ui('stop', 'Əməkdaş sürücüyə yaxınlaşır'); if (go(x, z, 1.75, dt)) { if (c.belt) add(c, 'belt'); S.st = 'talk'; t = 0; const f = sum(c), n = c.why.length; $('poll').replaceChildren(...c.why.map(w => { const l = document.createElement('li'), b = document.createElement('b'); l.textContent = w.t; b.textContent = w.f + ' ₼'; l.append(b); return l; })); $('polp').textContent = n ? `Protokol yaz: ${f} ₼` : 'Burax'; $('poln').textContent = 'Xəbərdarlıq et'; $('poln').hidden = !n; ui('talk', n ? `Sürücü: “${SAY[Math.random() * SAY.length | 0]}”` : 'Sənədlər yoxlanıldı, pozuntu yoxdur.'); document.exitPointerLock?.(); } }
    else if (S.st === 'talk') { const q = glo(box(c, 0, 0), -.35, -.12); turn(q[0], q[1], dt); O.clip = t < 6 ? 't' : 'n'; }
    else if (S.st === 'back') { if (t < 1.5) { O.clip = 'n'; } else { O.clip = ''; const [x, z] = door(); if (c && dist(O, c) > 3.1) { letgo(c); S.tg = c = null; ui(''); } if (go(x, z, 1.75, dt)) { O.on = false; if (c) letgo(c); S.tg = null; S.st = 'gez'; ui(''); seenT = now + 1; } } }
    else O.clip = '';
  };
  // əməkdaş işləyəndə kamera sürücünün pəncərəsinə tərəf keçir: [yer, baxış nöqtəsi]
  S.view = function (a, b) { const c = S.tg; if (!S.on || !c || !/walk|talk|back/.test(S.st) || Math.hypot(car.vx, car.vz) > .5) return false; const B = box(c, 0, 0), L = CARS[c.type].L / 2, p = glo(B, -3.5, L + 4.3), q = glo(B, -.9, .2), y = Z.base(c.x, c.z); a.set(p[0], Math.max(y, Z.terr(p[0], p[1])) + 2.65, p[1]); b.set(q[0], y + (innerWidth < innerHeight * .8 ? 2.75 : 1.95), q[1]); return true; };
  S.put = function (put) { if (!O.on || !O.A && !(O.A = People.copA)) return; O.w = People.clips.m.w0; put(O, { ppx: car.id === 'doblo', clip: O.clip, look: S.tg ? [S.tg.x, S.tg.z] : undefined }); };
  // hədəf maşının üstündə nişan və radarın göstərdiyi sürət
  S.mark = function (cam) { tag = tag || $('trg'); const c = S.on && S.tg && S.st !== 'talk' && S.st !== 'walk' && S.st !== 'back' ? S.tg : null; let ok = false; if (c) { V.set(c.x, Z.base(c.x, c.z) + CARS[c.type].H + .55, c.z).project(cam); ok = V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05; if (ok) { if (mode && (!pr || pw !== innerWidth)) { pr = 1; pw = innerWidth; pb = $('pol').getBoundingClientRect(); } const x = (V.x + 1) / 2 * innerWidth; let y = (1 - V.y) / 2 * innerHeight, dn = false; // lövhənin altında qalırsa, nişan maşından aşağıda dayanır
        if (pb && x > pb.left - 46 && x < pb.right + 46 && y - 34 < pb.bottom && y > pb.top) { V.set(c.x, Z.base(c.x, c.z), c.z).project(cam); y = Math.max(pb.bottom + 4, (1 - V.y) / 2 * innerHeight + 2); dn = true; } if (tag._d !== dn) { tag._d = dn; tag.className = dn ? 'dn' : ''; }
        tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${dn ? 0 : -100}%)`; const s = S.st === 'pull' && c.po?.k === 'stop' ? 'Dayandı' : Math.round(c.v * 3.6) + ' km/saat'; if (tag._t !== s) { tag._t = s; tag.firstChild.textContent = s; } } } if (tag.hidden === ok) tag.hidden = !ok; };
}
