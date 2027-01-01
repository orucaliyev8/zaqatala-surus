// Skoros rıçağı (mexanika və avtomat), mufta pedalı, mühərriki xodlama düyməsi, salondakı rıçağın hərəkəti
const Skr = { clu: 0, st: 0, mex: false };
{
  const S = Skr, $ = id => document.getElementById(id), DN = .469, UP = .883; // kamera 62° yuxarıdan baxır: hündürlük və dərinliyin ekrandakı payı
  // tex/skoros.webp: [x, y, en, hündürlük, lövbər x, lövbər y, 1 sm-də piksel]
  const A = {"p_mb":[0,0,293,429,146.5,207.4,30.24],"p_at":[297,0,251,428,125.3,207.4,30.24],"p_sk":[552,0,142,422,70.9,203.8,30.24],"k_uniz":[698,0,305,400,152.5,274.2,42],"p_h":[0,433,377,374,188.6,180.0,30.24],"p_e":[381,433,341,373,170.6,180.7,30.24],"p_byd":[726,433,343,373,171.4,180.7,30.24],"p_pr":[0,811,408,369,203.8,177.8,30.24],"k_bmw":[412,811,174,355,86.5,281.0,42],"k_mb":[590,811,163,297,81.5,216.3,42],"b_deri":[757,811,364,292,182.0,146.5,42],"k_byd":[0,1184,250,272,125.0,163.5,42],"k_deri":[254,1184,206,257,103.0,178.3,42],"k_at":[464,1184,178,254,103.5,181.0,42],"b_rez":[646,1184,291,248,145.3,125.1,36.12],"k_vaz":[941,1184,187,241,93.5,163.1,42],"x_start":[0,1460,257,238,128.5,117.5,42],"x_kilid":[261,1460,255,235,127.5,114.5,42],"k_prius":[520,1460,200,233,100.0,174.7,42],"k_crv":[0,1702,521,233,38.8,215.1,36.12],"k_top":[525,1702,187,221,93.5,139.5,42],"k_tir":[0,1939,506,163,38.8,122.7,36.12],"x_acar":[510,1939,117,154,58.5,125.4,42]};
  let C = null, im = null, ok = 0, el, cv, x, xb, xc, xx, dirty = 1, W = 0, H = 0, u = 1, ty = null, car = null;
  const P = { c0: null, x: 0, y: 0, a: 0, q: [], drag: null, kx: 0, ky: 0, press: 0, shake: 0, bad: 0 }; // x, y: mexanika yuvası; a: avtomatın sırası; kx: qayıdan rıçaq

  // ---------- rıçağın növü
  const H5 = { 1: [-1, 1], 2: [-1, -1], 3: [0, 1], 4: [0, -1], 5: [1, 1], '-1': [1, -1] }, H4 = { 1: [-1, 1], 2: [-1, -1], 3: [0, 1], 4: [0, -1], '-1': [1, -1] }, H6 = { '-1': [-2, 1], 1: [-1, 1], 2: [-1, -1], 3: [0, 1], 4: [0, -1], 5: [1, 1], 6: [1, -1] }, HT = { 1: [-1, 1], 2: [-1, -1], 3: [0, 1], 4: [0, -1], '-1': [1, 1] };
  const vaz = { k: 'k_vaz', bt: 'b_rez', cap: [0, -2.2, 1.45, 1.28] }, der = { k: 'k_deri', bt: 'b_deri', cap: [0, -2.38, 1.62, 1.46] }, top_ = { k: 'k_top', bt: 'b_rez' };
  const LT = { crv: 'crv', tir: 'tir', w210: 'mb', e320: 'mb', bmw: 'bmw', uniz: 'uniz', prius: 'prius', byd: 'byd' };
  const AT = {
    at: { w: 8.8, t: 9.5, b: 7.3, pl: 'p_at', k: 'k_at', ks: .92, kz: 3.2, L: [-3.55, -1.25, 1.05, 3.35], lx: 2.28, px: () => 0 },
    mb: { w: 10, t: 10.1, b: 7.3, pl: 'p_mb', k: 'k_mb', ks: .82, kz: 3.0, L: [-3.95, -2.05, .55, 2.95], lx: -2.35, px: i => i <= 1 ? 1.35 : Math.max(.35, 1.35 - (i - 1) * 3) },
    bmw: { w: 11.6, t: 7.0, b: 6.4, pl: 'p_e', k: 'k_bmw', ks: .88, sp: 1, L: [-4, -1.35, 1.35, 4], lx: 4.08, pb: [0, -5.0] },
    uniz: { w: 11.6, t: 6.9, b: 6.4, pl: 'p_e', k: 'k_uniz', ks: .74, sp: 1, L: [-4, -1.35, 1.35, 4], lx: 4.10 },
    prius: { w: 13.8, t: 6.3, b: 6.5, pl: 'p_pr', k: 'k_prius', ks: 1.18, sp: 1, L: [-4, -1.35, 1.35, 4], lx: 5.15, ink: 1 },
    byd: { w: 11.6, t: 6.4, b: 6.4, pl: 'p_byd', k: 'k_byd', ks: 1, sp: 1, L: [-4, -1.35, 1.35, 4], lx: 4.25, pb: [0, -1.25], rot: 1 },
    crv: { w: 11.4, t: 7.3, b: 7.3, ox: -2.4, pl: 'p_sk', k: 'k_crv', ks: .60, arm: 1, L: [-4.5, -1.5, 1.5, 4.5], lx: -1.22, ang: [-27, -13, 1, 14] },
    tir: { w: 11.0, t: 7.3, b: 7.3, ox: -2.4, pl: 'p_sk', k: 'k_tir', ks: .58, arm: 1, L: [-3.6, 0, 3.6], lx: -1.22, ang: [-15, 0, 15] },
  };
  const LET = id => id === 'tir' ? 'RND' : 'PRND';
  S.can = s => !s.ev && !s.tir; // hibriddə və PowerShift qutulu tırda mufta pedalı yoxdur
  function type() { // seçilmiş maşın və qutu üçün rıçaq
    const id = car.id, s = car.s; if (!S.mex) { const t = AT[LT[id] || 'at']; return { ...t, auto: 1, S: LET(id) }; }
    const six = s.gears.length >= 6 && !s.trk || /w210|e320/.test(id), G = s.trk ? HT : s.gears.length < 5 ? H4 : six ? { ...H6 } : H5; if (six && s.gears.length < 6) delete G[6]; const lo = six ? -2 : -1, sp = six ? 2.05 : 2.5, mid = six ? .5 : 0;
    return { w: 12.7, t: 8.9, b: 6.4, pl: 'p_h', G, lo, sp, mid, ...(s.trk ? top_ : /klassik|vaz0|dagci/.test(id) ? vaz : der) };
  }

  // ---------- rəsm (sm ilə)
  const spr = (c, n, X, Y, k = 1, r = 0) => { const q = A[n], z = k / q[6]; c.save(); c.translate(X, Y); if (r) c.rotate(r * Math.PI / 180); c.drawImage(im, q[0], q[1], q[2], q[3], -q[4] * z, -q[5] * z, q[2] * z, q[3] * z); c.restore(); };
  const shade = (c, X, Y, rx, ry, a) => { c.save(); c.translate(X, Y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  const txt = (c, t, X, Y, s, col, w = 800) => { c.font = `${w} ${s * 10}px Overpass,system-ui,sans-serif`; c.fillStyle = col; c.save(); c.translate(X, Y); c.scale(.1, .1); c.fillText(t, 0, 0); c.restore(); };
  const chip = (c, t, X, Y, s, on, dark) => { if (on) { c.fillStyle = t === 'R' ? '#d8301f' : dark ? '#0b4a9c' : '#f4f6f8'; c.beginPath(); c.roundRect(X - s * .78, Y - s * .74, s * 1.56, s * 1.42, s * .34); c.fill(); } txt(c, t, X, Y + s * .07, s, on ? t === 'R' || dark ? '#fff' : '#0c1015' : dark ? '#23272b' : 'rgba(240,244,247,.78)'); };
  const GX = a => (a + ty.mid) * ty.sp, GY = b => -b * 1.95 * UP; // yuvanın yeri, sm
  function pattern(c, X, Y, rx, ry, cur) { // başlığın üstündəki sxem
    const G = ty.G, cols = [...new Set(Object.values(G).map(v => v[0]))].sort((a, b) => a - b), n = cols.length, sx = rx * (n > 3 ? .46 : .60), sy = ry * .44, x0 = -(n - 1) / 2; c.save(); c.translate(X, Y); c.strokeStyle = 'rgba(232,236,239,.88)'; c.lineWidth = .085; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 * sx, 0); c.lineTo(-x0 * sx, 0);
    for (const k in G) { const [a, b] = G[k], q = (x0 + cols.indexOf(a)) * sx; c.moveTo(q, 0); c.lineTo(q, -b * sy * .62); } c.stroke(); for (const k in G) { const [a, b] = G[k], q = (x0 + cols.indexOf(a)) * sx, on = +k === cur; txt(c, k === '-1' ? 'R' : k, q, -b * sy * 1.34, n > 3 ? .62 : .70, on ? '#ffb020' : '#eef1f3', on ? 900 : 700); } c.restore();
  }
  function draw() {
    dirty = 0; if (!ok || !W) return; const c = x, o = ty.ox ?? -ty.w / 2; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); u = cv.height / (ty.t + ty.b); c.setTransform(u, 0, 0, u, -o * u, ty.t * u); c.textAlign = 'center'; c.textBaseline = 'middle'; c.imageSmoothingQuality = 'high'; const sh = P.shake > 0 ? Math.sin(P.shake * 70) * .22 * Math.min(1, P.shake * 4) : 0;
    spr(c, ty.pl, 0, 0); if (ty.auto) return auto_(c, sh);
    const g = gearAt(), rg = S.rg, lab = k => k === '-1' ? 'R' : k;
    for (const k in ty.G) { const [a, b] = ty.G[k]; chip(c, lab(k), GX(a), -b * 4.72 - .05, 1.16, P.y * b > .6 && Math.round(P.x) === a); }
    if (car.s.trk) for (let i = 0; i < 3; i++) chip(c, ['I', 'II', 'III'][i], 5.35, 1.6 - i * 1.6, .92, rg === i);
    // çexol: qat-qat çəkilir, başlığa yaxın qatlar onunla birgə sürüşür
    const X = GX(P.x) * .80 + sh, Y = GY(P.y), B = ty.bt, N = 15, ct = B === 'b_deri' ? [0, -2.05] : [0, -2.15], R0 = B === 'b_deri' ? [4.6, 3.9] : [4.3, 3.8]; shade(c, .2, .5, 5.0, 4.3, .5);
    for (let i = 0; i < N; i++) { const t = i / (N - 1), e = Math.pow(t, .9) * .60, rx = R0[0] + (1.35 - R0[0]) * t, ry = R0[1] + (1.2 - R0[1]) * t; c.save(); c.translate(X * e, Y * e); if (i) { c.beginPath(); c.ellipse(ct[0] * t, ct[1] * t - .15 * (1 - t), rx, ry, 0, 0, 7); c.clip(); } spr(c, B, 0, 0); c.restore(); }
    const kx = X, ky = Y - 2.75; shade(c, X * .7 + .35, Y * .7 - 1.5, 2.2, 1.6, .55); spr(c, ty.k, kx, ky); if (ty.cap) pattern(c, kx + ty.cap[0], ky + ty.cap[1], ty.cap[2], ty.cap[3], g);
  }
  const gearAt = () => { if (Math.abs(P.y) < .6) return 0; const a = Math.round(P.x), b = Math.sign(P.y); for (const k in ty.G) if (ty.G[k][0] === a && ty.G[k][1] === b) return +k; return 0; };
  function auto_(c, sh) {
    const L = ty.L, s = ty.S, i0 = s.indexOf(car.sel), a = P.a, y = lerpL(L, a); L.forEach((v, i) => { chip(c, s[i], ty.lx, v, ty.ink ? 1.5 : 1.42, i === i0, ty.ink); });
    if (ty.arm) { const r = lerpL(ty.ang, a) + sh * 6; { const q = r * .75 * Math.PI / 180; shade(c, 3.0 * Math.cos(q), 3.0 * Math.sin(q) + 1.1, 3.2, 1.4, .30); } spr(c, ty.k, 0, 0, ty.ks, r); return; }
    if (ty.sp) { const X = sh, Y = -P.ky * 1.05; if (ty.rot) { shade(c, .35, 1.0, 3.9, 3.4, .6); spr(c, ty.k, 0, 0, ty.ks); const t = -Math.PI / 2 + (P.ky * .5 + sh); c.strokeStyle = '#eef1f3'; c.lineWidth = .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(Math.cos(t) * 2.15, -1.27 + Math.sin(t) * 1.9); c.lineTo(Math.cos(t) * 1.75, -1.27 + Math.sin(t) * 1.55); c.stroke(); } else { shade(c, .5 + X * .5, .5 + Y * .4, 3.3, 2.5, .6); spr(c, ty.k, X, Y, ty.ks, sh * 3); } if (ty.pb) txt(c, 'P', X + ty.pb[0], (ty.rot ? 0 : Y) + ty.pb[1], ty.rot ? 1.5 : .78, car.sel === 'P' ? '#ffb020' : '#eef1f3'); return; }
    const X = ty.px(a) + sh; shade(c, X + .45, y + .1, 2.1, 1.5, .65); spr(c, ty.k, X, y - ty.kz * DN, ty.ks);
  }
  const lerpL = (L, a) => { const i = Math.max(0, Math.min(L.length - 2, Math.floor(a))), t = a - i; return L[i] + (L[i + 1] - L[i]) * t; };

  // ---------- seçim
  const say = (t, k = 'warn', d = 2200) => C.toast(t, k, d), buzz = n => { try { navigator.vibrate?.(n); } catch { /* yoxdur */ } };
  const wrpm = g => { const s = car.s, G = g > 0 ? s.gears[g - 1] * s.fin : -s.rev * s.fin; let w = 0; for (let i = 0; i < 4; i++) if (car.driven[i]) w += car.w[i] / car.nd; return w * G * 9.5493; };
  const real = k => k < 0 ? -1 : car.s.trk ? S.rg * 4 + k : k;
  function may(k) { // dişli çarxlar bu an tuta bilər?
    const g = real(k); if (car.gear === g) return true; if (k < 0 && car.f > 1.1 || k > 0 && car.f < -1.5) { deny(k < 0 ? 'Geri verməyə əvvəl dayan' : 'Əvvəl dayan, sonra irəli ver'); return false; }
    if (S.clu > .58 || !car.eng && Math.abs(car.f) < .3 || Math.abs(car.rpm - wrpm(g)) < 190) return true; deny('Muftanı axıra qədər bas, sonra skorosu sal'); return false;
  }
  let grT = 0; function deny(t) { const n = performance.now(); P.shake = .35; dirty = 1; if (n < grT) return; grT = n + 900; S.mex && car.eng ? Snd.grind() : Snd.lever(.4); buzz([18, 30, 18]); say(t); }
  const put = g => { if (car.gear === g) return; car.gear = g; car.lastShift = car.t; car.lk = false; dirty = 1; Snd.lever(g ? 1 : .5); buzz(g ? 14 : 7); if (g && !S.told && car.eng) { S.told = 1; say(C.touch ? 'Az qaz ver, barmağını muftadan yavaş aşağı sürüşdür' : 'Yerindən tərpənmək: az qaz ver, Shift-i burax. Mufta yavaş açılır', '', 5200); } };
  // avtomatın vəziyyəti: P/R/N/D
  S.set = (l, force) => {
    const o = car.sel; if (l === o) return true; if (!force) {
      if (!car.ign && l !== 'N') { deny('Əvvəl mühərriki xodla'); return false; } const v = car.f;
      if (l === 'P' && Math.abs(v) > 1.2) { deny('Hərəkətdə P-yə keçmək olmaz. Əvvəl dayan'); return false; } if (l === 'R' && v > 1.6 || l === 'D' && v < -1.6) { deny(l === 'R' ? 'R-ə keçmək üçün dayan' : 'D-yə keçmək üçün dayan'); return false; }
      if ((o === 'P' || o === 'N' && car.eng) && l !== 'N' && l !== 'P' && !C.set.assist && !(C.inp.brk > .05) && Math.abs(v) < .5) { deny('Əyləcə bas, sonra rıçağı çək'); return false; } Snd.lever(.8); buzz(10); }
    car.sel = l; const g = l === 'D' ? car.s.g0 || 1 : l === 'R' ? -1 : 0; if (l === 'D' && car.f > 3) { const s = car.s; let k = 1; while (k < s.gears.length && wrpm(k) > s.red * .62) k++; car.gear = Math.max(g, k); } else car.gear = g; car.shiftT = car.s.trk || car.s.tir ? .3 : .12; car.lastShift = car.t; dirty = 1; return true;
  };
  // ---------- hərəkət
  const inSlot = (a, b) => Object.values(ty.G).some(v => v[0] === a && v[1] === b);
  function move(tx, tv) { // rıçaq yuvaların divarından keçmir; tx, tv: barmağın istədiyi yer
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(tx - P.x), Math.abs(tv - P.y)) / .12)), x0 = P.x, y0 = P.y; for (let i = 1; i <= n; i++) {
      const X = x0 + (tx - x0) * i / n, Y = y0 + (tv - y0) * i / n, a = Math.round(P.x), lo = ty.lo, hi = 1; if (Math.abs(P.y) <= .28) { P.x = Math.max(lo, Math.min(hi, X)); const b = Math.sign(Y); if (P.c0 !== null && Math.abs(P.x - P.c0) > .62) P.c0 = null; const c = P.c0 ?? Math.round(P.x); /* düz çəkəndə yana azca sürüşmə sayılmır */ if (Math.abs(Y) > .28 && inSlot(c, b)) { P.x = P.c0 = c; P.y = Y; } else P.y = Math.max(-.28, Math.min(.28, Y)); } else if (Math.abs(P.y) < .58 && Math.abs(X - a) > (P.g0 ? .45 : .38) && a + Math.sign(X - a) >= lo && a + Math.sign(X - a) <= hi && P.drag) { P.y = Math.sign(P.y) * .27; P.x = Math.max(lo, Math.min(hi, X)); P.c0 = a + Math.sign(X - a); /* çəpəki çəkmə: yuvanın ağzından qonşu sıraya */ } else { P.x = P.c0 = a; if (Math.abs(P.y) > .8) P.g0 = 1; const b = Math.sign(P.y); P.y = Y * b > 0 ? Math.max(-1, Math.min(1, Y)) : Y * b < -.28 ? b * .01 : Y; }
      if (Math.abs(P.y) > .55) { const k = gearAt() || 0, q = Math.abs(P.y) < .6 ? 0 : k; if (q && car.gear !== real(q)) { if (may(q)) put(real(q)); else { P.y = Math.sign(P.y) * .52; if (!P.drag) P.q = []; break; } } } else if (car.gear && Math.abs(P.y) < .45) put(0);
    } dirty = 1;
  }
  const go = g => { const s = slotOf(g); P.q = []; if (Math.abs(P.y) > .1) P.q.push([Math.round(P.x), 0]); if (!s) { P.q.push([0, 0]); return; } P.q.push([s[0], 0], [s[0], s[1] * 1.02]); }, slotOf = g => g ? ty.G[g] : null;
  S.gear = k => { if (!ok && !car) return; if (S.mex) { if (k > 0 && !ty.G[k]) return; go(k); } }; // 1–6, −1, 0
  S.step = d => { if (S.mex) { const n = car.s.trk ? 4 : Math.min(6, car.s.gears.length), c = car.gear > 0 ? car.s.trk ? (car.gear - 1) % 4 + 1 : car.gear : car.gear; if (car.s.trk && d > 0 && c === 4 && S.rg < 2) { S.range(S.rg + 1); go(1); return; } if (car.s.trk && d < 0 && c === 1 && S.rg > 0) { S.range(S.rg - 1); go(4); return; } go(Math.max(-1, Math.min(n, c + d))); } else if (car.s.tir && !C.set.auto && car.sel === 'D') car.shift(car.gear + d < 1 ? 0 : d); else { const s = ty.S, i = s.indexOf(car.sel) + d; if (s[i]) S.set(s[i]); } };
  S.range = r => { r = (r + 3) % 3; if (r === S.rg) return; if (Math.abs(car.f) > 2.2 && !(S.clu > .58)) { deny('Diapazonu dəyişmək üçün muftanı bas'); return; } const k = car.gear > 0 ? (car.gear - 1) % 4 + 1 : 0; S.rg = r; if (k) { if (S.clu > .58 || !car.eng) car.gear = real(k); else { S.rg = (r + 3) % 3; go(0); } } Snd.lever(.9); dirty = 1; };
  // k: 1 mühərrik işləyir və D-dədir (yarış, yoxlama), 0 maşın dayanıb, sönüb
  S.fit = (c, on) => { // yeni maşın və ya qutu dəyişəndə
    car = c; const s = c.s, go = on ?? (c.eng && Math.abs(c.f) > .5); S.mex = !C.set.auto && S.can(s); const b = document.body.classList; b.toggle('mex', S.mex); b.toggle('gears', !C.set.auto && !!s.tir); ty = type(); S.rg = s.trk ? 1 : 0; P.q = []; P.drag = null; P.ky = P.y = 0; P.x = 0;
    if (on !== undefined) { c.eng = c.ign = on ? 1 : 0; c.cT = c.cr = c.fl = 0; c.died = ''; c.rpm = on ? s.idle || 850 : 0; }
    if (S.mex) { c.sel = 'M'; if (!(c.gear > 0 && Math.abs(c.f) > 1)) c.gear = 0; S.sync(); } else { c.sel = ''; S.set(go ? c.f < -.5 ? 'R' : 'D' : s.tir ? 'N' : 'P', 1); P.a = ty.S.indexOf(c.sel); } el.style.setProperty('--la', (ty.w / (ty.t + ty.b)).toFixed(4)); document.body.style.setProperty('--la', (ty.w / (ty.t + ty.b)).toFixed(4)); el.setAttribute('aria-label', S.mex ? 'Skoros, mexanika' : 'Skoros, avtomat'); W = 0; dirty = 1; xk = ''; Snd.pre?.(s.ds);
  };
  S.sync = () => { if (!S.mex || !car) return; const g = car.gear, k = g > 0 && car.s.trk ? (S.rg = Math.floor((g - 1) / 4), (g - 1) % 4 + 1) : g, s = k ? ty.G[k] : null; P.x = s ? s[0] : 0; P.y = s ? s[1] : 0; P.q = []; dirty = 1; };
  // ---------- xodlama
  let stT = 0, stH = 0, offT = 0, told = 0; const keyed = id => /klassik|dagci|vaz0|w210|e320|crv|c30|doblo|traktor|cerato/.test(id);
  S.stop = (why) => { if (!car || !car.eng && !car.ign) return; const was = car.eng; car.eng = car.ign = 0; car.died = ''; S.st = 0; if (was && !why) Snd.stop(car.s.ds, car.s.ev); dirty = 1; };
  S.press = () => { // düyməyə toxunuş
    if (!car || C.own() || C.fill()) { if (car && C.fill()) say('Əvvəl yanacaq doldurulub bitsin', 'warn', 1800); return; } const n = performance.now(); stH = n; P.press = 1;
    if (car.eng) { if (Math.hypot(car.vx, car.vz) > 1.4) { offT = n; say('Maşın gedir. Söndürmək üçün düyməni basıb saxla', 'warn', 2200); } else S.stop(); return; }
    if (S.st) return; if (!S.mex && !/[PN]/.test(car.sel)) { if (Math.abs(car.f) < 1.2 && !car.s.tir) S.set('P', 1); else S.set('N', 1); } car.ign = 1; S.st = 1; stT = n; car.cT = 0; C.hush(); Snd.crank(car.s.ds, car.s.ev); dirty = 1;
  };
  S.free = () => { stH = 0; offT = 0; P.press = 0; };
  function engine() { // hər kadr: starterin gedişi, sönmə səbəbləri
    const n = performance.now(); if (offT && car.eng && n - offT > 750) { offT = 0; S.stop(); }
    if (S.st) {
      if (car.eng) { S.st = 0; if (car.s.ev) Snd.ready(); else Snd.fire(car.s.ds); car.lit = 0; buzz(20); if (!told) { told = 1; hint(); } }
      else if (n - stT > (stH ? 4200 : 2600) && (car.cT > 1.6 || n - stT > 15000)) { // zəif telefonda oyun vaxtı yavaş gedirsə, starter işini bitirsin
        S.st = 0; Snd.crankEnd(); if (C.inp.fuel === 0) say('Yanacaq yoxdur, mühərrik alışmır', 'bad', 3200); else if (S.mex && car.gear) say('Skoros saldadır. Muftanı bas və ya neytrala keç, sonra xodla', 'warn', 3400); else if (car.gear) say('Rıçağı P və ya N-ə qoy, sonra xodla', 'warn', 3000); }
      else if (S.mex && car.gear && S.clu < .6 && n - stT > 500 && !S.lurch) { S.lurch = 1; say('Maşın skorosdadır. Muftanı bas və ya neytrala keç', 'warn', 3000); }
    } else S.lurch = 0;
    if (car.died) { const d = car.died; car.died = ''; S.st = 0; Snd.stall(car.s.ds); buzz([30, 40, 30]); dirty = 1; C.jolt(); if (d !== 'yanacaq') { prof().sn = (prof().sn || 0) + 1; say({ mufta: 'Mühərrik söndü: muftanı yavaş burax', 'əyləc': 'Mühərrik söndü: dayananda muftanı basmadın', 'ötürmə': 'Mühərrik söndü: bu sürətə görə skoros yüksəkdir' }[d] || 'Mühərrik söndü', 'bad', 3800); } }
  }
  const prof = () => C.prof, hint = () => { if (S.mex) say(C.touch ? 'Muftanı basıb saxla, rıçağı 1-ə sal' : 'Shift: mufta. Shift-i basıb saxla, 1 düyməsi ilə skorosu sal', '', 4600); else if (car.sel === 'P' || car.sel === 'N') say(C.touch ? 'Rıçağı D-yə çək: irəli. R: geri, P: park' : 'E və Q: rıçağı çək. D: irəli, R: geri, P: park', '', 4600); };
  let gasT = 0; S.gas = (th, dt) => { // mühərrik sönükdür, qaz basılır
    if (car.eng || S.st || th < .2) { gasT = 0; if (car.eng && th > .3 && !S.mex && /[PN]/.test(car.sel) && !C.fill()) { S.nT = (S.nT || 0) + dt; if (S.nT > .9) { S.nT = -6; say(`Rıçaq ${car.sel}-dədir. D-yə çək`, 'warn', 2400); } } return; } gasT += dt; if (gasT > .25) { gasT = -5; say(C.touch ? 'Mühərrik sönükdür. Xodla düyməsinə bas' : 'Mühərrik sönükdür. I düyməsi ilə xodla', 'warn', 2600); } };

  // ---------- mufta pedalı: toxunanda axıra qədər basılır, barmaq sürüşdükcə açılır, qalxanda yay tez qaytarır
  const M = { on: 0, t: 0, y: 0 }; S.clutch = (dt, k, an) => { const g = S.mex ? Math.max(M.on ? M.t : 0, k ? 1 : 0, an || 0) : 0; const up = k || M.on ? 16 : S.kb ? 1.15 : 11; if (k) S.kb = 1; else if (M.on) S.kb = 0; S.clu = g > S.clu ? Math.min(g, S.clu + dt * 14) : Math.max(g, S.clu - dt * (M.on ? 14 : up)); if (!S.clu) S.kb = 0; if (S.mex) { const v = S.clu.toFixed(3); if (v !== S.pv) { S.pv = v; pc.style.setProperty('--p', v); pc.classList.toggle('bite', S.clu < .66 && S.clu > .30 && !!car.gear); pc.classList.toggle('on', S.clu > .02); } } return S.clu; };
  let pc;
  function pedal() {
    pc = $('pclu'); let id = null, r, dn = 90; pc.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; try { pc.setPointerCapture(id); } catch (_) {} r = pc.getBoundingClientRect(); M.y = e.clientY; M.on = 1; M.t = 1; dn = Math.max(64, Math.min(r.height * .82, innerHeight - 6 - e.clientY)); });
    pc.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = e.clientY - M.y; M.t = 1 - Math.max(0, Math.min(1, d > 0 ? (d - 5) / dn : (-d - 5) / (r.height * .82))); }); const end = e => { if (e.pointerId === id) { id = null; M.on = 0; } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pc.addEventListener(n, end); pc.addEventListener('contextmenu', e => e.preventDefault());
  }
  S.drop = () => { M.on = 0; P.drag = null; S.clu = 0; S.st = 0; S.pv = ''; };

  // ---------- quraşdırma
  S.mount = ctx => {
    C = ctx; el = $('skr'); cv = el.querySelector('canvas'); x = cv.getContext('2d'); xb = $('bxod'); xc = xb.querySelector('canvas'); xx = xc.getContext('2d'); pedal(); im = new Image(); im.onload = () => { ok = 1; dirty = 1; xk = ''; }; im.src = 'tex/skoros.webp';
    const at = e => { const r = el.getBoundingClientRect(), k = (ty.t + ty.b) / r.height; return [(e.clientX - r.left) * k + (ty.ox ?? -ty.w / 2), (e.clientY - r.top) * k - ty.t]; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (P.drag || !car) return; P.c0 = null; P.g0 = 0; try { el.setPointerCapture(e.pointerId); } catch (_) {} const p = at(e); P.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p, px: P.x, py: P.y, a: P.a, m: 0, n: 0 }; P.q = []; el.classList.add('on'); });
    el.addEventListener('pointermove', e => {
      const d = P.drag; if (!d || e.pointerId !== d.id) return; let qs = e.getCoalescedEvents?.() || []; const z = qs[qs.length - 1]; if (!z || Math.hypot(z.clientX - e.clientX, z.clientY - e.clientY) > 3) qs = [e]; /* bəzi brauzerlər burada səhv koordinat verir */ for (const q of qs) {
        const dx = q.clientX - d.x, dy = q.clientY - d.y; if (!d.m && Math.hypot(dx, dy) < 7) continue; d.m = 1; const g = Math.max(20, Math.min(30, el.clientHeight * .17)); // bir yuva neçə pikseldir
        if (S.mex) { if (d.lx !== undefined) { d.tx += (q.clientX - d.lx) / (g * 1.1); d.tv -= (q.clientY - d.ly) / g; d.tx = Math.max(ty.lo - .4, Math.min(1.4, d.tx)); d.tv = Math.max(-1.15, Math.min(1.15, d.tv)); } else { d.tx = P.x + dx / (g * 1.1) * .6; d.tv = P.y - dy / g * .6; } d.lx = q.clientX; d.ly = q.clientY; move(d.tx, d.tv); }
        else if (ty.sp) { P.ky = Math.max(-1, Math.min(1, -dy / (g * 1.5))); const st = Math.trunc(dy / (g * 1.05)); if (st !== d.n) { const i = ty.S.indexOf(car.sel), s = Math.sign(st - d.n); d.n = st; const j = car.sel === 'P' ? s > 0 ? 3 : 1 : i + s; if (j > 0 && j < 4) S.set(ty.S[j]); } dirty = 1; }
        else { const st = ty.arm ? g * 1.15 : el.clientHeight * (ty.L[1] - ty.L[0]) / (ty.t + ty.b) * 1.05, a = Math.max(0, Math.min(ty.S.length - 1, d.a + dy / st)), j = Math.round(a); P.a = a; if (j !== ty.S.indexOf(car.sel) && !d.no) { const i0 = ty.S.indexOf(car.sel); for (let k = i0; k !== j;) { k += Math.sign(j - k); if (!S.set(ty.S[k], k !== j && /[RN]/.test(ty.S[k]) && !(car.sel === 'P' && !car.ign) && Math.abs(car.f) < 1.2)) { d.no = 1; break; } } } if (d.no) P.a += (ty.S.indexOf(car.sel) - P.a) * .8; dirty = 1; }
      }
    });
    const end = e => { const d = P.drag; if (!d || e.pointerId !== d.id) return; P.drag = null; el.classList.remove('on'); if (!d.m && e.type === 'pointerup') tap(d.p); else if (S.mex && Math.abs(P.y) < .6) go(0); else if (S.mex) P.q = [[Math.round(P.x), Math.sign(P.y)]]; dirty = 1; };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, end); el.addEventListener('contextmenu', e => e.preventDefault());
    xb.addEventListener('pointerdown', e => { e.preventDefault(); try { xb.setPointerCapture(e.pointerId); } catch (_) {} S.press(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) xb.addEventListener(n, S.free); xb.addEventListener('click', e => { xb.blur(); if (e.detail === 0) { S.press(); S.free(); } }); xb.addEventListener('contextmenu', e => e.preventDefault());
  };
  function tap([X, Y]) { // rəqəmə və ya hərfə toxunuş
    if (S.mex) { if (car.s.trk && X > 4.2) { S.range(Y > .8 ? 0 : Y > -.8 ? 1 : 2); return; } let b = null, m = 2.0; for (const k in ty.G) { const [a, q] = ty.G[k], d = Math.hypot((X - GX(a)) * 1.1, Math.max(0, Math.abs(Y + q * 4.3) - 1.1)); if (Math.abs(Y) > 2.4 && d < m) { m = d; b = +k; } } if (b !== null) go(b); else if (Math.abs(Y) < 3) go(0); return; }
    let b = -1, m = 1.9; ty.L.forEach((v, i) => { const d = Math.abs(Y - v); if (d < m) { m = d; b = i; } }); if (ty.pb && Math.abs(X) < 1.7 && Math.abs(Y - ty.pb[1]) < 1.7) b = 0; if (b >= 0) S.set(ty.S[b]);
  }
  // ---------- hər kadr
  let xk = '', lb = '';
  S.update = (dt, mdl, cab) => {
    if (!car) return; engine(); if (P.shake > 0) { P.shake = Math.max(0, P.shake - dt); dirty = 1; }
    if (S.mex) { if (P.q.length && !P.drag) { let st = dt * 11; while (st > 0 && P.q.length) { const [a, b] = P.q[0], dx = a - P.x, dy = b - P.y, d = Math.hypot(dx, dy), m = Math.min(st, d); if (d < .02) { P.q.shift(); continue; } move(P.x + dx / d * m, P.y + dy / d * m); st -= Math.max(m, .02); if (P.q.length && Math.hypot(P.q[0][0] - P.x, P.q[0][1] - P.y) < .03) { P.q.shift(); if (!P.q.length && gearAt()) P.y = Math.sign(P.y); } } dirty = 1; if (!P.q.length && !gearAt() && Math.abs(P.y) > .05) go(0); } if (!P.q.length && !P.drag && car.gear !== S.cg) { const k = car.gear > 0 && car.s.trk ? (car.gear - 1) % 4 + 1 : car.gear; if (k !== gearAt()) S.sync(); } S.cg = car.gear; }
    else { const i = Math.max(0, ty.S.indexOf(car.sel)); if (!P.drag && Math.abs(P.a - i) > .001) { const d = i - P.a; P.a += Math.sign(d) * Math.min(Math.abs(d), dt * 13); dirty = 1; } if (!P.drag && P.ky) { P.ky = Math.abs(P.ky) < .02 ? 0 : P.ky * Math.exp(-dt * 16); dirty = 1; } if (S.ls !== car.sel) { S.ls = car.sel; dirty = 1; } }
    if (!W) { const w = el.clientWidth, h = el.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (w && h) { W = w; H = h; cv.width = Math.round(w * r); cv.height = Math.round(h * r); dirty = 1; } } if (dirty) { draw(); const v = S.mex ? car.gear < 0 ? 'R' : car.gear || 'N' : car.sel; if (v !== lb) { lb = v; el.setAttribute('aria-valuetext', String(v)); } }
    xod(); if (cab) cabin(mdl);
  };
  S.size = () => { W = 0; dirty = 1; xk = ''; };
  function xod() { // düymənin üzü: açarlı maşında kilid və açar, düyməli maşında START STOP
    const kk = keyed(car.id), st = car.eng ? 2 : S.st ? 1 : car.ign ? 3 : 0, k = [car.id, st, P.press, ok].join(); if (k === xk) return; const w = xc.clientWidth; if (!w || !ok) return; xk = k; const r = Math.min(3, devicePixelRatio || 1), n = Math.round(w * r), c = xx; xc.width = xc.height = n; const z = n / 6.5; c.setTransform(z, 0, 0, z, n / 2, n / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.imageSmoothingQuality = 'high';
    if (kk) { spr(c, 'x_kilid', 0, 0, 1); const ro = [-52, 48, 18, 18][st]; txt(c, 'OFF', -2.55 * Math.cos(.5), -2.52 * Math.sin(.9), .54, '#e9edf0', 700); txt(c, 'ON', .9, -2.28, .54, '#e9edf0', 700); txt(c, 'START', 2.2, -1.25, .44, '#e9edf0', 700); shade(c, .3, .5, 1.7, 1.4, .5); spr(c, 'x_acar', 0, .2, 1.02, ro); }
    else { spr(c, 'x_start', 0, P.press ? .08 : 0, 1); const g = st === 2 ? '#3ddc68' : st === 1 ? '#ffb020' : st === 3 ? '#ffb020' : '#e9edf0'; txt(c, 'ENGINE', 0, -1.0, .52, '#cfd5da', 700); txt(c, 'START', 0, -.18, .92, g, 900); txt(c, 'STOP', 0, .72, .92, g, 900); c.fillStyle = g; c.beginPath(); c.arc(0, 1.5, .17, 0, 7); c.fill(); }
    $('bxodt').textContent = car.eng ? 'Söndür' : S.st ? '…' : 'Xodla'; xb.setAttribute('aria-label', car.eng ? 'Mühərriki söndür' : 'Mühərriki xodla'); xb.setAttribute('aria-pressed', !!car.eng); xb.classList.toggle('pulse', !car.eng && !S.st);
  }

  // ---------- salondakı rıçaq: öz nöqtələri yerində əyilir. [s0, s1, y0, y1, w0, w1, hündürlük], s irəli, y yuxarı, w sağa
  const near = (s, y, w, V) => { for (let i = 0; i + 1 < V.length; i++) { const a = V[i], b = V[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.max(0, Math.min(1, ((s - a[0]) * d[0] + (y - a[1]) * d[1] + (w - a[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]))); if (Math.hypot(s - a[0] - d[0] * t, y - a[1] - d[1] * t, w - a[2] - d[2] * t) < .024) return true; } return false; };
  const LV = { // salondakı rıçağın nöqtələri: s irəli, y yuxarı, w sağa (gövdə koordinatları)
    c30: { k: ['csoft', 'gloss', 'csil'], s: [.18, .30], y: [.507, .726], w: [-.052, .052], y0: .505, h: .18 }, vaz07: { k: ['csoft', 'gloss', 'csil'], s: [.088, .212], y: [.474, .736], w: [-.056, .056], y0: .472, h: .235 }, vaz06: { k: ['csoft', 'gloss', 'csil'], s: [.30, .47], y: [.480, .745], w: [-.056, .060], y0: .478, h: .235 },
    cerato: { k: ['csoft', 'csil'], s: [.160, .268], y: [.604, .766], w: [-.038, .038], y0: .602, h: .145 }, elantra: { k: ['csoft', 'gloss', 'csil'], s: [.159, .270], y: [.620, .778], w: [-.028, .044], y0: .612, h: .14 },
    e320: { k: ['gloss', 'csoft', 'csil'], s: [.150, .222], y: [.576, .735], w: [-.020, .040], y0: .574, h: .13 }, w210: { k: ['csoft', 'gun', 'csil'], s: [.152, .220], y: [.576, .71], w: [-.006, .042], y0: .574, h: .12 },
    bmw: { k: ['btn', 'csil'], s: [.220, .308], y: [.552, .69], w: [-.037, .013], y0: .55, h: .125 }, uniz: { k: ['csoft', 'cmid', 'gloss', 'stit'], s: [.278, .397], y: [.846, .914], w: [-.121, -.028], y0: .844, h: .06 }, prius: { k: ['csil', 'blue'], s: [.277, .325], y: [.677, .768], w: [-.030, .020], y0: .674, h: .08 },
    crv: { k: ['dark', 'csoft', 'btn'], s: [.38, .60], y: [.95, 1.14], w: [-.27, -.11], ax: [0.405, 0.985, -0.36, -0.4439, -0.8961], f: (s, y, w) => near(s, y, w, [[0.513,0.996,-0.252],[0.505,1.039,-0.184],[0.503,1.057,-0.154],[0.5,1.084,-0.108]]) },
    doblo: { k: ['csoft', 'gloss', 'csil'], s: [.508, .609], y: [.870, 1.03], w: [-.046, .046], y0: .868, h: .14, f: (s, y, w, k) => s < .568 || k === 'csoft' && y < .938 }, traktor: { k: ['csoft', 'gloss', 'csil'], s: [-.350, -.224], y: [1.502, 1.72], w: [.374, .466], y0: 1.50, h: .20 },
    klassik: { k: ['dark', 'chrome'], s: [.258, .330], y: [.506, .70], w: [-.024, .024], y0: .495, h: .19 }, dagci: { k: ['dark', 'chrome'], s: [.148, .220], y: [.586, .78], w: [-.024, .024], y0: .575, h: .19 }, sport: { k: ['dark', 'chrome'], s: [.398, .470], y: [.426, .62], w: [-.024, .024], y0: .415, h: .19 },
  };
  function cabin(mdl) {
    if (!mdl) return; let q = mdl.lev; if (q === undefined) { q = mdl.lev = null; const b = LV[mdl.id]; if (b) { const L = []; mdl.body.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position || o.userData.k && !b.k.includes(o.userData.k) || o.parent !== mdl.ext && o.parent !== mdl.body) return; const top = o.userData.k ? 0 : .012; const p = o.geometry.attributes.position, I = []; for (let i = 0; i < p.count; i++) { const s = -p.getZ(i), y = p.getY(i), w = p.getX(i); if (s > b.s[0] && s < b.s[1] && y > b.y[0] + top * 2 && y < b.y[1] + top && w > b.w[0] && w < b.w[1] && (!b.f || b.f(s, y, w, o.userData.k))) I.push(i); } if (I.length) L.push({ p, I, o: I.flatMap(i => [p.getX(i), p.getY(i), p.getZ(i)]), lo: I[0], hi: I[I.length - 1] }); }); if (L.length) q = mdl.lev = { L, b, a: 0, c: 0 }; } }
    if (!q) return; const b = q.b; let f = 0, r = 0; if (S.mex) { f = P.y * (b.tm || .034); r = (P.x + ty.mid) * .020; } else if (ty.sp) f = P.ky * .012; else if (b.ax) f = lerpL([-1, -.45, .1, .6], P.a) * .30; else { f = (1.5 - P.a) * .026; if (ty.pl === 'p_mb') r = P.a <= 1 ? .004 : -.006; } if (S.mex && b.ax) f = 0; if (Math.abs(f - q.a) < 4e-4 && Math.abs(r - q.c) < 4e-4) return; q.a = f; q.c = r;
    for (const { p, I, o, lo, hi } of q.L) {
      for (let j = 0; j < I.length; j++) { const X = o[j * 3], Y = o[j * 3 + 1], Z_ = o[j * 3 + 2]; if (b.ax) { const [s0, y0, w0, n1, n2] = b.ax, c = Math.cos(f), s = Math.sin(f), dy = Y - y0, dz = Z_ + s0, dx = X - w0, al = dy * n1 + dz * n2, cy = dy - al * n1, cz = dz - al * n2, e1 = cy * n2 - cz * n1; /* sütunun oxu ətrafında */ const qx = dx * c + e1 * s, qe = e1 * c - dx * s; p.setXYZ(I[j], w0 + qx, y0 + al * n1 + qe * n2, -s0 + al * n2 - qe * n1); continue; } const h = Math.max(0, Math.min(1.1, (Y - b.y0) / b.h)); p.setXYZ(I[j], X + r * h, Y - (Math.abs(f) * .10) * h, Z_ - f * h); }
      p.updateRange = { offset: lo * p.itemSize, count: (hi - lo + 1) * p.itemSize }; p.needsUpdate = true;
    }
  }
}
