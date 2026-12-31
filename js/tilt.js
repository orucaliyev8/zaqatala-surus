// Telefonu əyməklə sükan. Ağırlıq istiqamətindən ekranın sağa-sola meyli (dərəcə, sağ müsbət) hesablanır:
// telefonu şaquli, yatıq, üfüqi və ya uzununa tutmağın fərqi yoxdur.
// on: sensor işləyir; off: sensor yoxdur və ya icazə verilməyib (onda ekranda iki ox çıxır)
const Tilt = { mode: 'tilt', on: false, off: false, deg: 0, zero: 0, max: { soft: 42, mid: 30, sharp: 20 } };
{
  const T = Tilt, O = self.DeviceOrientationEvent, M = self.DeviceMotionEvent, rad = Math.PI / 180, lim = (v, a, b) => Math.min(b, Math.max(a, v)); let heard = false, waiting = null;
  // mode: sükan necə idarə olunur – tilt (telefonu əymək), btn (iki ox düyməsi), rol (ekrandakı rol)
  const mark = () => { const c = document.body.classList, t = T.mode === 'tilt'; c.toggle('arrows', !t || !T.on && T.off); c.toggle('rol', T.mode === 'rol'); c.toggle('tilt', t && T.on); };
  T.set = m => { T.mode = m; mark(); };
  T.lean = (beta, gamma, ang) => { // cihazın "yuxarı" vektoru, sonra ekranın sağ oxuna proyeksiyası
    const c = Math.cos(beta * rad), ux = -c * Math.sin(gamma * rad), uy = Math.sin(beta * rad);
    if (ang % 180 === 0 && Math.abs(ux) > .6 && innerWidth > innerHeight * 1.2) ang = ux > 0 ? 90 : 270; // brauzer dönmə bucağını gizlədəndə
    const a = ang * rad; return Math.asin(lim(uy * Math.sin(a) - ux * Math.cos(a), -1, 1)) / rad;
  };
  const hear = e => { if (e.beta === null || e.gamma === null || e.beta === undefined) return; T.deg = T.lean(e.beta, e.gamma, screen.orientation?.angle ?? self.orientation ?? 0); if (!T.on) { T.on = true; T.off = false; mark(); waiting?.(true); } };
  const listen = () => { if (!heard) { heard = true; addEventListener('deviceorientation', hear); } };
  // sükan: -1 sağ .. 1 sol (car.js ilə eyni); ortada kiçik boşluq var ki, düz yolda maşın əsməsin
  T.steer = max => { const d = T.deg - T.zero, k = lim((Math.abs(d) - 1.2) / (max - 1.2), 0, 1); return -Math.sign(d) * Math.pow(k, 1.2); };
  T.centre = () => { T.zero = lim(T.deg, -40, 40); };
  // səhifə açılanda: claude.ai icazəsi (razılıqdan sonra səhifə yenidən yüklənir, ona görə tez soruşulur)
  T.boot = async () => {
    let p = null, s = null; try { p = await self.claude?.use?.('permissions'); s = await p?.state?.('motion'); } catch { /* bu pəncərədə icazə sistemi yoxdur */ }
    if (p && !['granted', 'denied', 'unavailable'].includes(s)) try { await p.request(['motion']); } catch { /* imtina: oxlar çıxacaq */ }
    if (!O?.requestPermission) listen();
  };
  // "Sür" düyməsinin toxunuşunda çağırılır: iPhone icazəni yalnız toxunuşla soruşur. Bir saniyə səssizlik = sensor yoxdur
  T.ask = () => {
    if (T.on) return Promise.resolve(true);
    const q = [O, M].map(E => { try { return Promise.resolve(E?.requestPermission?.()).catch(() => 0); } catch { return 0; } });
    return Promise.all(q).then(() => new Promise(r => { waiting = r; listen(); if (T.on) return r(true); setTimeout(() => { if (!T.on) { T.off = true; mark(); } r(T.on); }, 1100); }));
  };
}
