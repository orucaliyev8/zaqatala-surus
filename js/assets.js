// Faylların yüklənməsi: foto-teksturalar, paketlənmiş modellər (bax: mesh/*.json, base64), səma şəkilləri
const Res = { img: {}, bin: {}, info: {} };
{
  Res.SURF = ['asphalt', 'asphalt_old', 'gravel', 'paver', 'cobble', 'grass', 'forest', 'soil', 'pebbles', 'plaster', 'plaster_old', 'stone', 'brick', 'concrete', 'metal', 'tile', 'rock', 'dirtroad'];
  Res.s = Object.fromEntries(Res.SURF.map((k, i) => [k, i]));
  Res.TREES = ['oak', 'ash', 'poplar', 'pine', 'bush', 'qoz1', 'qoz2', 'findiq', 'xurma', 'talvar', 'hasar'];
  const again = f => f().catch(() => new Promise(r => setTimeout(r, 900)).then(f)); // zəif şəbəkədə bir dəfə təkrar
  const im = u => again(() => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('şəkil: ' + u)); i.src = u; }));
  const buf = u => again(async () => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const s = atob((await r.json()).b), n = s.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = s.charCodeAt(i); return a.buffer; });
  // maşın faylında "i" bölməsi də ola bilər: ekranların yeri, yazılar, sükan (bax: model.js)
  const mesh = k => again(async () => { const u = `mesh/${k}.json`, r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const j = await r.json(), s = atob(j.b), n = s.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = s.charCodeAt(i); if (j.i) Res.info[k] = j.i; return Res.unpack(a.buffer); });
  Res.im = im; Res.buf = buf;
  Res.car = async k => Res.bin[k] || (Res.bin[k] = await mesh(k));
  // yaddaş: yalnız son baxılan bir neçə maşının modeli saxlanır, qalanı boşaldılır (yenidən seçiləndə təzədən yüklənir)
  let used = []; Res.keep = (k, n) => { used = [k, ...used.filter(q => q !== k)].slice(0, n); for (const q of Object.keys(Res.bin)) if (CARS[q] && !used.includes(q)) { for (const g of Object.values(Res.bin[q] || {})) if (g && g.dispose) g.dispose(); delete Res.bin[q]; } };
  Res.load = async function (car, prog) {
    const L = [], I = (k, u) => L.push(async () => { Res.img[k] = await im(u); }), B = k => L.push(async () => { Res.bin[k] = await mesh(k); });
    for (const k of Res.SURF) { I('s_' + k, `tex/${k}_c.webp`); I('n_' + k, `tex/${k}_n.webp`); } for (const k of ['facade_c', 'facade_n', 'facade_m', 'facade2_c', 'facade2_n', 'facade2_m', 'leaves', 'leaves_a', 'bark_c', 'bark_n', 'qoz', 'bag', 'water_n', 'road_x', 'sat', 'mid_c', 'mid_n', 'far_c', 'far_n']) I(k, `tex/${k}.webp`); for (const k of ['morning', 'noon', 'dusk', 'cloud', 'cloudlow', 'rain', 'night']) I('sky_' + k, `sky/${k}.webp`);
    Res.TREES.forEach(B); B('heyvan'); ['klassik_t', 'dagci_t', 'sport_t', 'van_t', 'bmw_t', 'doblo_t', 'traktor_t', car].forEach(B); let n = 0; const run = async () => { while (L.length) { await L.shift()(); prog(++n / tot); } }, tot = L.length; await Promise.all(Array.from({ length: 8 }, run));
  };
  Res.unpack = function (ab) {
    const n = new Uint32Array(ab, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), o = {}, b0 = 4 + n;
    for (const e of H) {
      const g = new THREE.BufferGeometry(), q = new Uint16Array(ab, b0 + e.p, e.nv * 3), p = new Float32Array(e.nv * 3), nn = new Int8Array(ab, b0 + e.n, e.nv * 4), N = new Float32Array(e.nv * 3), A = new Float32Array(e.nv);
      for (let i = 0; i < e.nv; i++) { for (let k = 0; k < 3; k++) { p[i * 3 + k] = e.lo[k] + q[i * 3 + k] / 65535 * e.sz[k]; N[i * 3 + k] = nn[i * 4 + k] / 127; } A[i] = nn[i * 4 + 3] / 127; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('ao', new THREE.BufferAttribute(A, 1));
      const U = new Float32Array(e.nv * 2); if (e.u !== undefined) { const u = new Uint16Array(ab, b0 + e.u, e.nv * 2); for (let i = 0; i < e.nv * 2; i++) U[i] = e.ur[0] + u[i] / 65535 * e.ur[1]; } g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      if (e.c !== undefined) g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(ab.slice(b0 + e.c, b0 + e.c + e.nv * 3)), 3, true));
      g.setIndex(new THREE.BufferAttribute(e.w === 4 ? new Uint32Array(ab.slice(b0 + e.i, b0 + e.i + e.ni * 4)) : new Uint16Array(ab.slice(b0 + e.i, b0 + e.i + e.ni * 2)), 1)); g.computeBoundingSphere(); g.meta = e; o[e.k] = g;
    } return o;
  };
  // şəkillərdən massiv tekstura; alfa kanalını a(i) şəklinin qırmızısından götürür
  Res.array = function (list, S, srgb, aniso, alpha) {
    const d = new Uint8Array(S * S * 4 * list.length), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
    list.forEach((f, l) => { x.setTransform(1, 0, 0, -1, 0, S); f(x, S); const q = x.getImageData(0, 0, S, S).data; d.set(q, l * S * S * 4); if (alpha) { alpha[l](x, S); const m = x.getImageData(0, 0, S, S).data; for (let i = 0, o = l * S * S * 4 + 3; i < S * S; i++) d[o + i * 4] = m[i * 4]; } });
    const t = new THREE.DataArrayTexture(d, S, S, list.length); t.format = THREE.RGBAFormat; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t;
  };
  Res.tex = (k, srgb, rep = true, aniso = 4) => { const t = new THREE.Texture(Res.img[k]); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.needsUpdate = true; return t; };
}
