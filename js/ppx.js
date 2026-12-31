// Post-patrul xidməti (PPX): Fiat Doblo-nun real rənglənməsi (2015-ci il fotoları əsasında)
{
  const S = Polis, BLUE = '#1b2892', W = '#e7e9eb', FT = 'Overpass,"Arial Narrow",Arial,sans-serif', SF = 'Georgia,"Times New Roman","Noto Serif",serif';
  // hər rənglənmə: col — shader (§D — maşının uzununa sürüşməsi), make(k) — kətan (k: miqyas)
  S.LIVS = { bmw: { col: S.LIV, fh: 'uniform sampler2D tPo;\n', make: S.livery } };
  S.liv = (id, D, k = 1, own) => { const l = S.LIVS[id]; if (!l) return {}; const f = q => q && q.replace(/§D/g, (D || 0).toFixed(3)).replace('vColor.r>1.5', own ? 'true' : 'vColor.r>1.5'); return { col: f(l.col), fh: l.fh, rough: f(l.rough), uni: l.make(k) }; };
  const PL = '90-AP-541';
  // kətan 2048x1280: iki sıra yan tərəf (s −2.3..2.3, y .40..1.62), altda kapot, arxa qapaq, nömrə
  function make(k0) {
    const [c, x] = Tex.mk(2048 * k0, 1280 * k0); x.scale(k0, k0); x.fillStyle = W; x.fillRect(0, 0, 2048, 1280); const P = 2048 / 4.6, H = 512, V = H / 1.22, txt = (t, X, Y, h, w, f = '#fff', ft = FT, wt = 900, sp = 0) => { x.save(); x.translate(X, Y); x.font = `${wt} ${h}px ${ft}`; if (sp && 'letterSpacing' in x) x.letterSpacing = sp + 'px'; const m = x.measureText(t).width; x.scale(w / m, 1); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = f; x.fillText(t, 0, h * .06); x.restore(); };
    for (const k of [0, 1]) {
      const sx = s => (k ? s + 2.3 : 2.3 - s) * P, sy = y => k * H + (1.62 - y) * V; x.save(); x.beginPath(); x.rect(0, k * H, 2048, H); x.clip();
      // göy sahə: faranın arxasından arxa fənərə qədər
      x.fillStyle = BLUE; x.beginPath(); [[1.70, .985], [1.50, 1.018], [1.20, 1.040], [.90, 1.052], [0, 1.058], [-1.0, 1.060], [-1.98, 1.060], [-1.98, .800], [-1.0, .794], [0, .790], [.90, .784], [1.30, .776], [1.62, .770]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](sx(p[0]), sy(p[1]))); x.closePath(); x.fill();
      // ağ xətt: qapılarda düz, qanadda qövs kimi bamperə enir
      x.strokeStyle = W; x.lineWidth = .020 * V; x.beginPath(); x.moveTo(sx(-1.99), sy(1.012)); x.lineTo(sx(.62), sy(1.006)); x.bezierCurveTo(sx(1.05), sy(1.000), sx(1.36), sy(.960), sx(1.66), sy(.742)); x.stroke();
      // qapı tikişləri örtükdə açıq qalır
      x.lineWidth = 3.2; for (const L of [[[.99, 1.08], [.905, .80], [.895, .74]], [[-.066, 1.09], [-.070, .74]], [[-.978, 1.09], [-.990, .90], [-1.02, .76]]]) { x.beginPath(); L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](sx(p[0]), sy(p[1]))); x.stroke(); }
      // yazı həmişə soldan sağa: sol tərəfdə qabaqdan arxaya, sağ tərəfdə arxadan qabağa
      const A = k ? [-.515, .435] : [.455, -.515]; txt('POST', sx(A[0] + (k ? -.235 : .235)), sy(.843), 40, .30 * P, '#f4f5f6', FT, 800); txt('PATRUL', sx(A[0] + (k ? .165 : -.165)), sy(.843), 40, .42 * P, '#f4f5f6', FT, 800); txt('XİDMƏTİ', sx(A[1]), sy(.843), 40, .52 * P, '#f4f5f6', FT, 800);
      txt('POLİS', sx(.385), sy(.668), 66, .47 * P, BLUE, FT, 900);
      { // gerbli qalxan (yan arxa panel)
        const X = sx(-1.50), Y = sy(1.405), w = .112 * P, h = .165 * V, sh = q => { x.beginPath(); x.moveTo(X, Y - h * q); x.bezierCurveTo(X + w * .5 * q, Y - h * .86 * q, X + w * .8 * q, Y - h * .86 * q, X + w * q, Y - h * .92 * q); x.bezierCurveTo(X + w * 1.06 * q, Y + h * .1 * q, X + w * .8 * q, Y + h * .70 * q, X, Y + h * q); x.bezierCurveTo(X - w * .8 * q, Y + h * .70 * q, X - w * 1.06 * q, Y + h * .1 * q, X - w * q, Y - h * .92 * q); x.bezierCurveTo(X - w * .8 * q, Y - h * .86 * q, X - w * .5 * q, Y - h * .86 * q, X, Y - h * q); x.closePath(); };
        sh(1); x.fillStyle = '#c9a648'; x.fill(); sh(.955); x.fillStyle = '#26347f'; x.fill(); sh(.80); x.strokeStyle = '#c9a648'; x.lineWidth = 2; x.stroke(); txt('POLİS', X, Y - h * .62, 19, w * 1.05, '#f4f5f6', FT, 900);
        const r = w * .56, y0 = Y + h * .06, o = (q, f) => { x.fillStyle = f; x.beginPath(); x.arc(X, y0, q * r, 0, 7); x.fill(); }; o(1, '#c9a648'); o(.93, '#2b9ed8'); o(.78, '#c8262c'); o(.63, '#2f8f45'); o(.50, '#e8eef2'); const st = (a, b, f) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 16; i++) { const q = i * Math.PI / 8, R = (i % 2 ? b : a) * r; x[i ? 'lineTo' : 'moveTo'](X + Math.sin(q) * R, y0 - Math.cos(q) * R); } x.closePath(); x.fill(); }; st(.86, .38, '#fbfbf6'); x.fillStyle = '#cf1f26'; x.beginPath(); x.moveTo(X, y0 - r * .36); x.quadraticCurveTo(X + r * .30, y0, X + r * .10, y0 + r * .26); x.lineTo(X - r * .10, y0 + r * .26); x.quadraticCurveTo(X - r * .30, y0, X, y0 - r * .36); x.fill();
      }
      x.restore();
    }
    txt('PPX', 256, 1152, 150, 440, BLUE, SF, 700, 26); txt('POLİS', 768, 1108, 74, 250, BLUE, FT, 900); txt('PPX', 768, 1210, 84, 210, BLUE, SF, 700, 10);
    { const X = 1024, Y = 1050; x.fillStyle = '#101113'; x.fillRect(X, Y, 512, 110); x.fillStyle = '#f4f5f3'; x.beginPath(); x.roundRect(X + 5, Y + 5, 502, 100, 9); x.fill(); ['#0092bc', '#e4002b', '#00af66'].forEach((c, i) => { x.fillStyle = c; x.fillRect(X + 18, Y + 22 + i * 9, 44, 9.5); }); txt('AZ', X + 40, Y + 74, 32, 40, '#101113'); txt(PL, X + 285, Y + 55, 96, 405, '#101113'); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { tPo: { value: t } };
  }
  // qara bamperlər piksel dəqiqliyi ilə: ön — barmaqlığın üstündə qalxan xətt, arxa — düz xətt
  S.LIVS.doblo = { fh: 'uniform sampler2D tPo; float lvB;\n', make, rough: 'if(lvB>.5){ roughnessFactor=.60; du=max(du,.66); }',
    col: `lvB=0.; if(vColor.r>1.5){ float s=§D-vLp.z, a=abs(vLp.x), y=vLp.y, L=vLp.x<0.?0.:1.; vec2 k=1./vec2(2048.,1280.);
    vec3 A=texture2D(tPo,vec2((L<.5?2.3-s:s+2.3)*445.217*k.x,1.-(L*512.+(1.62-y)*419.672)*k.y)).rgb, q=vec3(.80,.81,.83);
    vec2 h=vec2(256.-vLp.x*800.,1152.+(s-1.665)*800.), g=vec2(768.+(a-.44)*sign(vLp.x)*900.,(vLp.x<0.?1108.:1210.)+(1.150-y)*900.), f=vec2(1280.-vLp.x*984.6,1105.+(.470-y)*984.6), r=vec2(1280.+vLp.x*984.6,1105.+(.872-y)*984.6);
    vec3 H=texture2D(tPo,vec2(h.x,1280.-h.y)*k).rgb, G=texture2D(tPo,vec2(g.x,1280.-g.y)*k).rgb, F=texture2D(tPo,vec2(f.x,1280.-f.y)*k).rgb, R=texture2D(tPo,vec2(r.x,1280.-r.y)*k).rgb;
    if(abs(vLn.x)>.42&&a<.95&&y>.41&&y<1.61&&vLn.y<.75&&s<1.74&&s>-2.02) q=A; else if(vLn.y>.5&&s>1.2&&abs(h.x-256.)<250.&&abs(h.y-1152.)<96.) q=H; else if(vLn.z>.45&&s<-1.9&&y>1.09&&y<1.215&&abs(a-.44)<.17) q=G;
    if(s>-.02&&s<1.10&&y>1.178&&y<(s<.28?1.712:s<.60?mix(1.712,1.655,(s-.28)/.32):9.)&&a>.60) { q=vec3(.012,.012,.014); }
    float bf=mix(.806,.642,smoothstep(.400,.512,a)); if(s>1.42&&y<bf&&y>.12||s<-1.62&&y<.608) { q=vec3(.018,.019,.021); lvB=1.; }
    if(vLn.z<-.9&&s>2.193&&abs(f.x-1280.)<256.&&abs(f.y-1105.)<55.) { q=F; lvB=0.; } if(vLn.z>.9&&s<-2.144&&abs(r.x-1280.)<256.&&abs(r.y-1105.)<55.) { q=R; lvB=0.; } diffuseColor.rgb=q; }` };

  // ---------- dam işıqları. BAR: z — uzununa yeri, top — damın hündürlüyü (həndəsədən), x — işığın yan məsafəsi
  S.BAR = { bmw: { z: .18, top: 1.38, x: .53 }, doblo: { z: -.13, top: 1.80, x: .34 } };
  const lam = (c, r, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  S.domes = t => (t === 'doblo' ? [0xd01218, 0x1034f0] : [0x1034f0, 0x1034f0]).map((c, i) => { const m = Object.assign(lam(c, .16), { emissive: new THREE.Color(c), emissiveIntensity: 0 }); m.userData.red = t === 'doblo' && !i; return m; });
  S.roof = (g, z) => { const P = g.attributes.position; let t = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < .4 && Math.abs(P.getZ(i) - z) < .16) t = Math.max(t, P.getY(i)); return t || 1.4; };
  let gb = null; const prof = (w, h, d) => { const p = new THREE.Shape(); p.moveTo(-d, 0); p.lineTo(d, 0); p.lineTo(d * .86, h * 1.25); p.quadraticCurveTo(d * .78, h * 1.72, d * .5, h * 1.76); p.lineTo(-d * .5, h * 1.76); p.quadraticCurveTo(-d * .78, h * 1.72, -d * .86, h * 1.25); p.closePath(); const g = new THREE.ExtrudeGeometry(p, { depth: w - .012, bevelThickness: .006, bevelSize: .005, bevelSegments: 2, curveSegments: 6 }); g.rotateY(Math.PI / 2); g.translate(-(w - .012) / 2, 0, 0); return g; };
  const taper = (g, x0, L, a, b) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const q = clamp((P.getX(i) - x0) / L, 0, 1); P.setZ(i, P.getZ(i) * (1 - a * q * q)); P.setY(i, P.getY(i) * (1 - b * q * q)); } g.computeVertexNormals(); return g; };
  S.mkBar = function (t, dm) {
    gb = gb || { base: lam(0x101214, .5), wh: lam(0xd9dcdf, .28), gl: lam(0xf2f4f5, .12), sl: lam(0xaeb3b7, .22, 1) }; const g = new THREE.Group(), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), add = (a, m, x, y, z = 0, s = 1, rx = 0) => { const o = new THREE.Mesh(a, m); o.position.set(x, y, z); o.scale.x = s; o.rotation.x = rx; g.add(o); return o; };
    if (t === 'bmw') { // uclarda göy, ortada ağ-boz panellər
      const gm = prof(.392, .052, .125), gs = prof(.022, .052, .1175), ge = taper(prof(.205, .052, .125), -.02, .12, .30, .12); add(box(1.12, .030, .235), gb.base, 0, .035); for (const k of [-1, 1]) { add(gm, gb.wh, k * .204, .052); add(gs, gb.base, k * .412, .050); add(ge, dm[k > 0 ? 0 : 1], k * .527, .052, 0, k); add(box(.05, .06, .16), gb.base, k * .46, -.002); } add(gs, gb.base, 0, .050);
    } else { // PPX: iki alçaq uzun fənər (sağda göy, solda qırmızı), ortada qara gövdə və dördkünc projektor
      const ge = taper(prof(.415, .030, .078), .02, .20, .22, .10); add(box(1.08, .020, .150), gb.base, 0, .050); add(box(.250, .062, .158), gb.base, 0, .078); for (const k of [-1, 1]) { add(ge, dm[k > 0 ? 1 : 0], k * .333, .060, 0, k); add(box(.045, .075, .11), gb.base, k * .43, .008); add(box(.012, .012, .150), gb.sl, k * .128, .112); }
      add(new THREE.CylinderGeometry(.020, .030, .05, 12), gb.base, 0, .128); const L = new THREE.Group(), q = (a, m, x, y, z) => { const o = new THREE.Mesh(a, m); o.position.set(x, y, z); L.add(o); }; q(box(.176, .128, .085), gb.base, 0, 0, .012); q(box(.196, .146, .016), gb.base, 0, 0, -.036); q(box(.158, .108, .008), gb.sl, 0, 0, -.043); q(box(.150, .100, .004), gb.gl, 0, 0, -.0475); for (let i = 1; i < 4; i++) q(box(.0035, .102, .004), gb.base, -.079 + i * .0395, 0, -.050); for (let i = 1; i < 3; i++) q(box(.152, .0035, .004), gb.base, 0, -.052 + i * .0347, -.050); for (const k of [-1, 1]) q(box(.010, .085, .022), gb.base, k * .099, -.035, .012); L.position.set(0, .218, 0); L.rotation.x = .10; g.add(L);
    }
    g.traverse(m => { m.castShadow = m.receiveShadow = true; }); return g;
  };
  // oyunçunun polis maşını: çubuq və gecə yerə düşən göy işıq
  S.fit = function (o) { const b = S.BAR[o.id]; if (!b) return; const dm = S.domes(o.id), g = S.mkBar(o.id, dm), z = b.z + (o.q.D || 0); g.position.set(0, S.roof(Res.bin[o.id].paint, z), z); g.userData.dm = dm; o.ext.add(g); o.bar = g;
    g.userData.gr = [0, 1].map(k => { const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 11), new THREE.MeshBasicMaterial({ map: Tex.glow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.rotation.x = -Math.PI / 2; m.position.set(k ? 3 : -3, .05 - g.position.y, 0); m.renderOrder = 3; m.visible = false; m.castShadow = m.receiveShadow = false; g.add(m); return m; }); };

  // ---------- təqibə qoşulan post-patrul: çağırış, əmr, xəbərdarlıq atəşi, təkərə atəş
  S.ppx = function (H) {
    const X = { car: null }; let t = 0, ord = 0, shotT = 0, warn = 0, miss = 0, hits = 0, tries = 0, none = 0, stuck = 0, flash = 0, arm, up, fl, aim = null, far = 0;
    X.init = scene => { // pəncərədən çıxan qol və tapança
      arm = new THREE.Group(); const cl = lam(0x0d1016, .9), sk = lam(0xb98a68, .7), gn = lam(0x111214, .38, .6), add = (g, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; arm.add(o); }; add(new THREE.CapsuleGeometry(.050, .34, 4, 10), cl, 0, -.02, -.14, Math.PI / 2); add(new THREE.CapsuleGeometry(.034, .045, 4, 8), sk, 0, -.012, -.375, Math.PI / 2); add(new THREE.BoxGeometry(.024, .095, .036), gn, 0, .002, -.405, -.22); add(new THREE.BoxGeometry(.026, .030, .175), gn, 0, .052, -.455); { const m = new THREE.MeshBasicMaterial({ map: Tex.glow(), color: 0xffd9a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true }), g = new THREE.PlaneGeometry(.30, .30), g2 = new THREE.PlaneGeometry(.16, .42); fl = new THREE.Group(); fl.add(new THREE.Mesh(g, m)); for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(g2, m); q.rotation.set(-Math.PI / 2, 0, 0); const h = new THREE.Group(); h.rotation.z = i * 1.05; q.position.z = -.12; h.add(q); fl.add(h); } fl.position.set(0, .052, -.56); fl.visible = false; arm.add(fl); }
      arm.matrixAutoUpdate = false; arm.visible = false; scene.add(arm); up = new THREE.Mesh(new THREE.CapsuleGeometry(.056, .40, 4, 10), cl); up.matrixAutoUpdate = false; up.visible = false; up.castShadow = true; scene.add(up);
    };
    X.reset = () => { X.end(); }; X.end = () => { X.car = null; t = ord = shotT = warn = miss = hits = tries = none = stuck = far = 0; aim = null; if (arm) arm.visible = up.visible = false; };
    const near = (E, P) => { const m = E.n >> 1; return Math.hypot(E.x[m] - P.x, E.z[m] - P.z) < 240 + E.len / 2; };
    function spawn() { // yaxınlıqdakı küçədən, oyunçunun görmədiyi tərəfdən çıxır
      const P = H.car, rv = Traffic.cars.find(c => c.type === 'doblo' && c.mode === 'drive' && H.dist(c, P) < 260); if (rv && H.start(rv) < 700) return X.car = rv; const L = Z.edges.filter(E => E.ok && (none > 2 ? E.c <= 6 && E.w > 3.6 : E.c <= 5 && E.w > 4.2) && E.len > 14 && near(E, P)), LM = none > 5 ? 2600 : none > 2 ? 900 : 520; if (!L.length) return null; let b = null, bs = 1e9, n = 0; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
      for (let k = 0; k < 90 && n < 7; k++) { const E = L[Math.random() * L.length | 0], s = E.len * (.1 + .8 * Math.random()), o = Z.at(E, s, {}), d = E.ow || Math.random() < .5 ? 1 : -1, dx = o.x - P.x, dz = o.z - P.z, D = Math.hypot(dx, dz), ah = (dx * fx + dz * fz) / D, hx = o.dx * d, hz = o.dz * d; if (D < 62 || D > (k < 55 ? 170 : 240) || ah > .45 && D < 135 || !World.near(o.x, o.z)) continue; const of = E.ow ? 0 : E.w / 4, x = o.x - hz * of, z = o.z + hx * of; if (Traffic.cars.some(c => Math.hypot(c.x - x, c.z - z) < 9)) continue; n++;
        const c = { type: 'doblo', cop: 1, col: S.COL, mode: 'cop', x, z, yaw: Math.atan2(-hx, -hz), v: 11, vx: 0, vz: 0, w: 0, y: 0 }, l = H.start(c); if (l > LM) continue; const sc = l + Math.max(0, ah) * 60; if (sc < bs) { bs = sc; b = c; } }
      if (!b) return null; Traffic.cars.push(b); return X.car = b;
    }
    const clear = (ax, az, bx, bz) => { // atəş xəttində adam, maşın və bina olmamalıdır
      for (const p of Traffic.peds) if (segDist(p.x, p.z, ax, az, bx, bz) < 2.2) return false; for (const c of Traffic.cars) if (c !== X.car && segDist(c.x, c.z, ax, az, bx, bz) < 1.5) return false; const l = Math.hypot(bx - ax, bz - az); for (let s = 2; s < l - 1; s += 2.5) if (Z.inBld(ax + (bx - ax) * s / l, az + (bz - az) * s / l, .2)) return false; return true;
    };
    const muzzle = c => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), x = .98, z = -.72; return [c.x + x * k + z * s, c.z - x * s + z * k]; };
    const wheel = i => { const P = H.car, s = Math.sin(P.yaw), k = Math.cos(P.yaw), x = P.wx[i], f = P.wf[i]; return [P.x + x * k - f * s, P.z - x * s - f * k]; };
    X.again = () => { if (X.car) H.start(X.car); ord = Math.max(0, Math.min(ord, 3)); };
    X.text = v => { const c = X.car; if (hits && v > 1) return 'Təkər deşildi! Dərhal dayan'; if (v < 1) return 'Gözlə, polis yaxınlaşır'; if (warn) return 'Dayan! Təkərə atəş açılır'; if (c && H.dist(c, H.car) < 80) return 'Post-patrul: maşını saxla!'; return 'Post-patrul çağırıldı. Sağda dayan'; };
    X.update = function (dt, v) {
      const P = H.car; t += dt; flash -= dt; if (!X.car) { tries = Math.max(0, tries - dt * .15); if (t > 1.6) { t = .9; if (tries < 26 && (tries++, spawn())) { tries += 4; none = 0; Snd.beep(); } else none++; // kənar yerdə: dar yol və uzaq marşrut da olar
        } return 1e9; } const c = X.car, d = H.dist(c, P);
      if (!Traffic.cars.includes(c)) { X.car = null; return 1e9; } const cp = H.cop, by = cp && H.dist(cp, c) < 24; const rem = H.chase(c, dt, 8.2 + v * .13, by ? -.95 : 0, 43); if (P.foot) { ord = 0; aim = null; far = d > 260 ? far + dt : 0; if (far > 7) { Traffic.cars = Traffic.cars.filter(q => q !== c); X.car = null; t = 1.2; return 1e9; } return rem; } stuck = v > 4 && (c.v < 1.2 || rem > 380) ? stuck + dt : Math.max(0, stuck - dt); far = d > 190 && !(v < 3 && c.v > 3) ? far + dt : 0;
      if ((stuck > 5 || far > 7) && d > 75) { stuck = far = 0; Traffic.cars = Traffic.cars.filter(q => q !== c); X.car = null; aim = null; t = 1.2; return 1e9; }
      // əmr verilir, sürücüyə dayanmağa vaxt qalır; yavaşlayanda atəş dayandırılır
      const dx = P.x - c.x, dz = P.z - c.z, ah = (-dx * Math.sin(c.yaw) - dz * Math.cos(c.yaw)) / (d || 1), see = d < 40 && ah > .5; if (v < 3.5 || inpStop()) ord = Math.max(v < 3.5 ? 0 : ord - dt * .6, 0); else if (d < 70) ord += dt * (see ? 1 : .35); if (v < 3.5) { aim = null; shotT = 1.2; }
      if (ord > .4 && !X.said) { X.said = 1; H.cx.toast('Post-patrul: “Sürücü, maşını dərhal saxla!”', 'bad', 5000); }
      if (!warn && ord > 6 && see) { warn = 1; aim = 'up'; shotT = 2.4; flash = .07; Snd.shot(d); H.cx.toast('Xəbərdarlıq atəşi! Dayan, yoxsa təkərə atəş açılacaq', 'bad', 5200); }
      if (warn && ord > 5) { shotT -= dt; const left = [2, 3, 1, 0].filter(i => P.flat[i] < .5); if (!left.length) return rem; const side = (dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw)) > 0 ? 2 : 3, i = left.includes(side) && hits === 0 ? side : left[0], w = wheel(i), m = muzzle(c); aim = [w[0], Z.base(w[0], w[1]) + .28, w[1]];
        if (shotT <= 0 && see && ah > .72 && v < 45) { if (!clear(m[0], m[1], w[0], w[1])) { shotT = .35; return rem; } shotT = 1.05 + Math.random() * .7; flash = .07; Snd.shot(d); const p = clamp(1.02 - d * .018 - v * .006, .22, .85) + miss * .17; if (Math.random() < p) { miss = 0; hits++; shotT = 11; warn = 1; Teker.pop(P, H.cx.mdl, i); H.note('ppx'); H.cx.toast(hits > 1 ? 'Daha bir təkər deşildi!' : (i % 2 ? 'Sağ' : 'Sol') + (i > 1 ? ' arxa' : ' ön') + ' təkər deşildi!', 'bad', 5200); } else { miss++; const a = Math.random() * 6.28, r = .5 + Math.random() * .7, x = w[0] + Math.cos(a) * r, z = w[1] + Math.sin(a) * r; for (let k = 0; k < 4; k++) Z.fx.puff(x, Z.base(x, z), z, 1, .7); Snd.ric(d); } } }
      else if (ord < 3) aim = null; return rem;
    };
    const inpStop = () => H.car.ax < -3.2; // sürücü əyləcdədir
    X.wait = (dt, lead) => { const c = X.car; aim = null; if (c && c !== lead && c.P) H.chase(c, dt, 15, -.95); };
    X.free = () => {}; const M = new THREE.Matrix4(), A = new THREE.Vector3(), B = new THREE.Vector3(), Up = new THREE.Vector3(0, 1, 0), O = new THREE.Object3D(), U = new THREE.Vector3(1, 1, 1);
    X.draw = function (list, K) { const q = aim && X.car && list.find(l => l[0] === X.car); arm.visible = up.visible = !!q; if (!q) return; A.set(.60, 1.34, .06); B.set(.98, 1.43, -.20); O.quaternion.setFromUnitVectors(Up, B.clone().sub(A).normalize()); up.matrix.compose(A.clone().add(B).multiplyScalar(.5), O.quaternion, U).premultiply(q[1]); up.matrixWorldNeedsUpdate = true; A.copy(B).applyMatrix4(q[1]); if (aim === 'up') B.set(1.5, 3.4, -1.6).applyMatrix4(q[1]); else B.set(...aim); M.lookAt(A, B, Up); // qol pəncərədən çıxır, ön hissəsi hədəfə yönəlir
      O.quaternion.setFromRotationMatrix(M); arm.matrix.compose(A, O.quaternion, U); arm.matrixWorldNeedsUpdate = true; fl.visible = flash > 0; if (flash > 0) { fl.rotation.z = Math.random() * 6; fl.children[0].material.color.setRGB(5 * K, 3.6 * K, 1.7 * K); if (Sky.isNight) S.pt(arm.matrix, 0, .05, -.62, 1.1 * K, .75 * K, .34 * K); } };
    const end = X.end; X.end = () => { const c = X.car; end(); X.said = 0; if (c && Traffic.cars.includes(c) && c.P) H.release(c); };
    return Object.assign(X, { get hits() { return hits; }, get more() { return X.car && H.dist(X.car, H.car) < 330 || tries < 22; }, dbg: { get ord() { return ord; }, set ord(v) { ord = v; }, get warn() { return warn; }, get aim() { return aim; }, spawn } });
  };
}
