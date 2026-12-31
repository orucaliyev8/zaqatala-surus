// Yalnız iPhone versiyasında: ana ekrana qurma təlimatı, internetsiz işləmə, yenilənmə, ekranın sönməməsi. tilt.js-dən əvvəl yüklənir
(function () {
  var N = navigator, D = document, ua = N.userAgent, sw = N.serviceWorker, ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }, ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  var ios = /iPhone|iPad|iPod/.test(ua) || N.platform === 'MacIntel' && N.maxTouchPoints > 1, app = N.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  var halt = function () { window.stop(); }; // qalan skriptlər və oyun faylları yüklənmir

  // 1) Safari-də açılıb: oyunu yükləməzdən əvvəl necə qurulduğunu göstərir
  if (ios && !app && !ss('zq-br')) {
    var saf = /Version\/[\d.]+.*Safari/.test(ua) || /CriOS|FxiOS|EdgiOS/.test(ua), mn = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" role="img" aria-label="üç xətt" style="vertical-align:-5px"><path d="M3 6h18M3 12h18M3 18h12"/></svg>', sh = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-5px"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg>';
    D.getElementById('load').innerHTML = '<div class="qur"><img src="ikon-180.png" width="84" height="84" alt=""><h2>Zaqatala sürüş</h2>' + (saf ?
      '<ol><li>Safari-nin ünvan sətrində soldakı ' + mn + ' düyməsinə bas, sonra <b>Paylaş</b> ' + sh + ' seç.<small>Köhnə iPhone-da Paylaş aşağıda və ya ••• düyməsinin içindədir</small></li><li>Siyahıdan <b>Ana ekrana əlavə et</b> seç<small>Add to Home Screen · На экран «Домой» · Ana Ekrana Ekle</small></li><li>Ana ekrandakı ikondan aç. İlk dəfə Wi-Fi ilə aç, sonra internetsiz də işləyir.</li></ol>'
      : '<p>Bu linki <b>Safari</b> ilə aç: oyunu ana ekrana yalnız oradan qurmaq olur.</p>') + '<button type="button" id="qbr">Qurmadan burada oyna</button></div>';
    D.getElementById('qbr').onclick = function () { ss('zq-br', '1'); location.reload(); };
    halt(); return;
  }

  // 2) bütün fayllar telefonda saxlanan nüsxədən gəlir. İlk açılışda köməkçi skript (sw.js) işə düşənə qədər oyun yüklənmir ki, heç nə iki dəfə enməsin
  if (sw && !sw.controller && !ss('zq-nosw')) {
    var go = function () { go = function () { }; ss('zq-nosw', sw.controller ? '' : '1'); location.reload(); }; halt();
    setTimeout(function () { sw.addEventListener('controllerchange', function () { go(); }); sw.register('sw.js').catch(function () { go(); }); setTimeout(function () { go(); }, 9000); }, 0); return;
  }
  ss('zq-nosw', '');
  if (N.storage && N.storage.persist) N.storage.persist().catch(function () { });

  // 3) əvvəlki iki açılış yarımçıq qalıbsa (yaddaş çatmayıb), yüngül qrafika. Safari nüvə sayını gizlədir, ona görə ilk seçim ekrana görədir
  var set = {}, bad = +ls('zq-ac') || 0; try { set = JSON.parse(ls('zq-set') || '{}'); } catch (e) { /* pozulmuş yazı */ }
  if (bad >= 2 && set.q !== 'low') { set.q = 'low'; ls('zq-set', JSON.stringify(set)); bad = 0; } else if (ios && !set.q) { set.q = devicePixelRatio >= 3 ? 'mid' : 'low'; ls('zq-set', JSON.stringify(set)); }
  ls('zq-ac', bad + 1); D.addEventListener('visibilitychange', function () { if (D.hidden && bad >= 0) ls('zq-ac', bad); });
  var st = function () { try { return Z.dbg.state; } catch (e) { return 'load'; } };

  // 4) oyun açılandan sonra: qalan faylları endirir, yeni versiyanı hazırlayır
  addEventListener('DOMContentLoaded', function () {
    var sub = D.querySelector('.sub'), src = D.querySelector('.src'), p = D.createElement('p'), full = ls('zq-tam') === VER; p.className = 'iosn'; p.hidden = true; if (sub) sub.after(p); if (src) src.append(' iPhone versiyası: ' + VER + '.');
    var say = function (t) { p.hidden = !t; p.textContent = t; };
    var ready = function (w) { if (!w) return; say(''); p.hidden = false; var b = D.createElement('button'); b.type = 'button'; b.textContent = 'Yeni versiya hazırdır: yenilə'; b.onclick = function () { b.disabled = true; sw.addEventListener('controllerchange', function () { location.reload(); }); w.postMessage('kec'); }; p.append(b); };
    var t = setInterval(function () {
      if (st() === 'load') return; clearInterval(t); setTimeout(function () { ls('zq-ac', 0); bad = -1; }, 25000); if (!sw || !sw.controller) return;
      var last = 0, ask = function () { if (!full && Date.now() - last > 15000 && !D.hidden) { last = Date.now(); sw.controller.postMessage('hamisi'); } }; ask(); var k = setInterval(function () { if (full) clearInterval(k); else ask(); }, 5000);
      sw.addEventListener('message', function (e) { var m = e.data || {}; if (m.v !== VER) return; last = Date.now(); if (m.n >= m.all) { if (!full) { full = true; ls('zq-tam', VER); say('Oyun telefona tam yüklənib, internetsiz də işləyir.'); setTimeout(function () { say(''); }, 12000); } } else say('İnternetsiz oynamaq üçün yüklənir: ' + Math.floor(m.n / m.all * 100) + '%'); });
      sw.getRegistration().then(function (r) { if (!r) return; var see = function () { var w = r.installing; if (w) w.addEventListener('statechange', function () { if (w.state === 'installed') ready(w); }); }; if (r.waiting) ready(r.waiting); see(); r.addEventListener('updatefound', see); if (N.onLine) r.update().catch(function () { }); });
    }, 500);
  });

  // 5) sürəndə ekran sönməsin
  var lock = null, hold = function () { if (N.wakeLock && !D.hidden && (!lock || lock.released)) N.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () { }); };
  addEventListener('pointerdown', hold); D.addEventListener('visibilitychange', hold); addEventListener('contextmenu', function (e) { e.preventDefault(); });
})();
