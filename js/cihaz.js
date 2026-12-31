// Telefona uyğunlaşma: köhnə brauzer üçün əlavələr, qrafika səviyyəsinin seçilməsi, çökmədən sonra yüngülləşmə, sabit kadr sürəti
const Cihaz = {};
{
  const D = Cihaz, ORD = ['min', 'low', 'mid', 'high'], W = window;
  // ---------- köhnə brauzerlərdə olmayanlar
  { const P = CanvasRenderingContext2D.prototype; if (!P.roundRect) P.roundRect = function (x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); }; }
  { const at = function (i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }; for (const C of [Array, String, Object.getPrototypeOf(Int8Array)]) if (!C.prototype.at) Object.defineProperty(C.prototype, 'at', { value: at, writable: true, configurable: true }); }
  if (!W.requestIdleCallback) W.requestIdleCallback = f => setTimeout(f, 1);

  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yaddaş bağlıdır */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* yaddaş bağlıdır */ } } };
  const rec = D.rec = Object.assign({ v: 1 }, ls.get('zq-cih')), keep = () => ls.set('zq-cih', rec), DAY = 864e5, idx = q => ORD.indexOf(q), below = q => ORD[Math.max(0, idx(q) - 1)];

  // ---------- qısa GPU sınağı (bir dəfə, nəticə yadda qalır): saniyədə neçə milyard hesab
  function bench() {
    let gl; try { const c = document.createElement('canvas'); c.width = c.height = 256; gl = c.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'high-performance' }); } catch { /* aşağıda yoxlanır */ } if (!gl) return null;
    try {
      const x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); if (rec.gpu === name && rec.gf && rec.ver === 2) return rec;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }, p = gl.createProgram(); sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(a,0.,1.); }');
      sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform float k; out vec4 o; void main(){ vec4 v=gl_FragCoord.xyxy*.0039+k, c=v.yzwx*.37; for(int i=0;i<96;i++){ v=v*c+v.wxyz*.31; c=c*.97+v.zwxy*.011; } o=v*.001+c*.001; }'); gl.linkProgram(p); gl.useProgram(p); gl.viewport(0, 0, 256, 256);
      const u = gl.getUniformLocation(p, 'k'), px = new Uint8Array(4), run = n => { const t = performance.now(); for (let i = 0; i < n; i++) { gl.uniform1f(u, i * .013); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
      run(1); let n = 1, t = 0, best = 0; const t0 = performance.now(); while (performance.now() - t0 < 220) { t = run(n); best = Math.max(best, n * 65536 * 96 * 28 / 1e6 / Math.max(t, .2)); if (t > 45) break; if (t < 24) n = Math.min(4096, n * 2); }
      Object.assign(rec, { gpu: name, gf: Math.round(best), ver: 2, max: gl.getParameter(gl.MAX_TEXTURE_SIZE) }); keep(); return rec;
    } catch { return rec; } finally { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  }

  // ---------- hansı səviyyə: GPU gücü, yaddaş, əvvəlki sürüşlərin sürəti və çökmələr
  D.pick = function (set, touch) {
    if (set.qv !== 2) { set.qv = 2; delete set.qm; } // səviyyələr yenidən ölçülüb: seçim bir dəfə «Avto»-ya qayıdır
    const b = bench(); D.no = !b; const run = ls.get('zq-run'), t = Date.now(); D.back = null; D.fell = false;
    if (run && run.s && t - run.t < 6 * 36e5) { // əvvəlki açılış yarımçıq kəsilib: yaddaş çatmayıb
      rec.n = (rec.n || 0) + 1; if (run.q) { rec.cap = below(run.q); rec.capT = t; } D.fell = true; if (run.b && rec.n < 3) D.back = run.b; if (set.qm && rec.n < 2) D.fell = false; else delete set.qm; keep();
    } else if (run && !run.s && rec.n) { rec.n = 0; keep(); }
    const back = ls.get('zq-back'); ls.del('zq-back'); if (back && t - back.t < 6e5) D.back = back;
    if (!set.qm) {
      const g = b?.gf || 60, m = navigator.deviceMemory || 0; let q = touch ? g < 42 ? 0 : g < 210 ? 1 : 2 : g < 60 ? 0 : g < 200 ? 1 : g < 1100 ? 2 : 3; if (m && m <= 2) q = 0; else if (m && m < 4) q = Math.min(q, 1); if (rec.fit !== undefined && rec.fitG === b?.gpu) q = clamp0(q + rec.fit, 0, touch ? 2 : 3);
      if (rec.cap && t - rec.capT < 21 * DAY) q = Math.min(q, idx(rec.cap)); set.q = ORD[q];
    }
    if (!ORD.includes(set.q)) set.q = 'low'; D.mark('load', set.q); return set.q;
  };
  const clamp0 = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- işarə: oyun açıq olduğu müddətdə qoyulur, gizlənəndə və bağlananda götürülür; qalıbsa, səhifə yaddaşdan atılıb
  let st = '', q0 = '', b0 = null; const put = () => ls.set('zq-run', { s: document.hidden ? '' : st, q: q0, t: Date.now(), b: b0 });
  D.mark = (s, q, b) => { st = s; if (q) q0 = q; if (b) b0 = b; put(); };
  document.addEventListener('visibilitychange', put); addEventListener('pagehide', () => ls.set('zq-run', { s: '', q: q0, t: Date.now() })); addEventListener('pageshow', () => { if (st) put(); });
  D.save = b => ls.set('zq-back', Object.assign({ t: Date.now() }, b));
  // GPU yaddaşı götürüldü (WebGL konteksti itdi): bir pillə yüngül səviyyə ilə qaldığı yerdən açılır
  D.lost = function (b, auto) { D.save(b); if (!document.hidden && auto) { rec.cap = below(q0); rec.capT = Date.now(); keep(); } ls.set('zq-run', { s: '', q: q0, t: Date.now() }); st = ''; const go = () => setTimeout(() => location.reload(), 500); if (document.hidden) document.addEventListener('visibilitychange', () => !document.hidden && go(), { once: true }); else go(); };

  // ---------- sabit kadr sürəti: əvvəl 60, çatmırsa ritmik 30 kadr; hər rejimdə aydınlıq pillə-pillə tənzimlənir, dünya yenidən qurulmur
  // [aydınlıq, bulanıqlıq, künc kölgəsi]
  const LV = {
    min: { a: [[1, 0, 0], [.85, 0, 0], [.74, 0, 0], [.66, 0, 0]], b: [[1, 0, 0], [.85, 0, 0], [.72, 0, 0], [.6, 0, 0], [.5, 0, 0]] },
    low: { a: [[1.3, 0, 0], [1.15, 0, 0], [1, 0, 0], [.88, 0, 0], [.78, 0, 0]], b: [[1.3, 0, 0], [1.1, 0, 0], [.95, 0, 0], [.8, 0, 0], [.66, 0, 0], [.55, 0, 0]] },
    mid: { a: [[2, 1, 1], [1.75, 1, 1], [1.5, 1, 1], [1.3, 0, 1], [1.15, 0, 1], [1, 0, 0]], b: [[1.75, 1, 1], [1.5, 1, 1], [1.25, 1, 1], [1.05, 0, 1], [.9, 0, 0], [.75, 0, 0], [.62, 0, 0]] },
    high: { a: [[2, 1, 1], [1.75, 1, 1], [1.5, 1, 1], [1.3, 0, 1], [1.15, 0, 1]], b: [[1.75, 1, 1], [1.5, 1, 1], [1.2, 1, 1], [1, 0, 1], [.85, 0, 0], [.7, 0, 0]] },
  }, S0 = { min: 1, low: 2, mid: 2, high: 0 }, M = D.m = { half: false, i: 0, L: [], big: 0, thin: 1 }, N = 40, ring = new Float32Array(N), tmp = new Float32Array(N);
  let n = 0, skip = 0, good = 0, ref = 0, down = 0, lastUp = -1e9, wall = 0, T = 0, cb = null;
  const dpr = () => W.devicePixelRatio || 1, lad = h => { const o = []; for (const l of LV[q0][h ? 'b' : 'a']) { const v = [Math.min(l[0], dpr()), l[1], l[2]]; if (!o.length || o[o.length - 1].join() !== v.join()) o.push(v); } return o; };
  const set = (h, i, quiet) => { M.half = h; M.L = lad(h); M.i = clamp0(i, 0, M.L.length - 1); n = good = 0; skip = 12; const l = M.L[M.i]; M.px = l[0]; M.mb = l[1]; M.ao = l[2]; if (!quiet) cb?.(); const r = rec.lv = rec.lv || {}; r[q0] = [h ? 1 : 0, M.L[M.i][0]]; keep(); };
  D.start = function (q, f) { q0 = q; cb = f; M.thin = 1; const r = rec.lv?.[q], h = !!(r && r[0]), L = lad(h); let i = r ? L.findIndex(l => l[0] <= r[1] + .01) : -1; if (i < 0) i = r ? L.length - 1 : Math.max(0, L.findIndex(l => l[0] <= LV[q].a[S0[q]][0] + .01)); set(h, i, true); down = ref = 0; };
  D.manual = px => { M.px = px; }; // sınaq üçün
  // bu kadr çəkilsin? 90-120 Hz ekranda artıq kadrlar, yarım rejimdə hər ikincisi buraxılır
  D.due = dt => dt >= (M.half ? 28.5 : 10.4);
  D.reset = () => { n = 0; skip = 12; };
  // raw: iki kadr arası, ms; cpu: kodun öz vaxtı, ms
  D.tick = function (raw, cpu) {
    if (raw > 400) { D.reset(); return; } T += raw; if (skip > 0) { skip--; return; } M.cpu = (M.cpu || cpu) * .95 + cpu * .05; ring[n++] = raw; if (n < N) return; n = 0; tmp.set(ring); tmp.sort(); const med = tmp[N >> 1], p80 = tmp[N * .8 | 0]; M.med = med; const L = M.L, end = M.i >= L.length - 1;
    if (!M.half) {
      if (med > 19.5 || p80 > 24) { // 60 çıxmır
        good = 0; if (!ref) { ref = med; down = 0; }
        if (down >= 2 && med > ref * .94 || end || M.cpu > 13.5) { const f = down >= 2 && med > ref * .94; down = ref = 0; wall = T + 9e4; if (f) M.flat = 1; return set(true, L[Math.max(0, M.i - (f ? 2 : 0))] ? nearest(true, L[Math.max(0, M.i - (f ? 2 : 0))][0] * 1.12) : 0); }
        if (T - lastUp < 12000) hold2 = Math.min(9e5, hold2 * 3); down++; return set(false, M.i + 1); }
      down = ref = 0; if (++good * N * med > 9000 && M.i > 0 && T - lastUp > hold2 && M.cpu < 11) { lastUp = T; return set(false, M.i - 1); }
    } else {
      if (med > 37 || p80 > 45) { good = 0; if (T - lastUp < 12000) hold2 = Math.min(9e5, hold2 * 3); if (end) { M.big++; if (M.big > 3 && M.thin > .5) { M.thin = .5; cb?.(); M.big = 0; } else if (M.big > 6 && !M.told) { M.told = 1; fit(-1); } return; } return set(true, M.i + 1); }
      if (++good * N * med < 9000 || T - lastUp < hold2) return; if (M.i > 0) { lastUp = T; return set(true, M.i - 1); } if (T > wall && M.cpu < 9 && !M.flat) { wall = T + 3e5; return set(false, nearest(false, L[0][0] * .8)); }
    }
  };
  let hold2 = 2e4; const nearest = (h, px) => { const L = lad(h), i = L.findIndex(l => l[0] <= px + .01); return i < 0 ? L.length - 1 : i; };
  // bu telefonda səviyyə ağırdır (növbəti açılışda bir pillə aşağı) və ya yüngüldür
  const fit = d => { rec.fit = clamp0((rec.fit || 0) + d, -2, 1); rec.fitG = rec.gpu; delete rec.lv; keep(); }; D.fit = fit;
  D.leave = () => { if (!M.half && M.i === 0 && M.med && M.med < 17.6 && M.cpu < 7 && T > 6e4 && !(rec.fit > 0) && q0 !== 'high' && !rec.cap) fit(1); };
}
