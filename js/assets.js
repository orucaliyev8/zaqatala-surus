// Faylların yüklənməsi: foto-teksturalar, paketlənmiş modellər (bax: mesh/*.json, base64), səma şəkilləri
const Res = { img: {}, bin: {}, info: {} };
{
  Res.SURF = ['asphalt', 'asphalt_old', 'gravel', 'paver', 'cobble', 'grass', 'forest', 'soil', 'pebbles', 'plaster', 'plaster_old', 'stone', 'brick', 'concrete', 'metal', 'tile', 'rock', 'dirtroad'];
  Res.s = Object.fromEntries(Res.SURF.map((k, i) => [k, i]));
  Res.TREES = ['oak', 'ash', 'poplar', 'pine', 'bush', 'qoz1', 'qoz2', 'findiq', 'xurma', 'talvar', 'hasar'];
  // zəif şəbəkə: cavab 150 s gəlməsə və ya kəsilsə 4 dəfəyə qədər təkrar
  const lim = p => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('şəbəkə cavab vermir')), 150000); })]).finally(() => clearTimeout(t)); };
  const again = Res.again = async (f, n = 4) => { for (let k = 0; ; k++) try { return await lim(f()); } catch (e) { if (k >= n - 1) throw e; await new Promise(r => setTimeout(r, 600 << k)); } };
  const im = u => again(() => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i); i.onerror = () => no(new Error('şəkil: ' + u)); i.src = u; }));
  const buf = u => again(async () => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const s = atob((await r.json()).b), n = s.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = s.charCodeAt(i); return a.buffer; });
  const LITE = new Set(['klassik', 'dagci', 'sport', 'byd', 'uniz', 'vaz07', 'w210', 'elantra', 'prius', 'cerato', 'c30', 'crv', 'e320', 'bmw', 'doblo', 'traktor', 'tir', 'vaz06']); Res.lite = true; // yüngül variant: üçbucaq 3 dəfə az, sapma ≤ 1,5 mm
  // maşının öz fotolarından alınmış teksturalar (yalnız həmin maşın seçiləndə yüklənir; zəif variantda yarı ölçüdə). n: istifadə edən model sayı
  const PHO = { vaz06: ['a', 'b', 'c'] }; Res.pho = {}; Res.pk = 1;
  const photo = async k => { if (!PHO[k] || Res.pho[k]) return; const z = Res.pk, L = await Promise.all(PHO[k].map(c => Res.pic(`tex/${k}_${c}.webp`, z))), P = { n: 0, t: [] }; L.forEach((i, j) => { const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = z < 1 ? 4 : 8; t.onUpdate = () => { t.source.data = null; t.onUpdate = null; }; t.needsUpdate = true; P[PHO[k][j]] = t; P.t.push(t); }); if (Res.pho[k]) P.t.forEach(t => t.dispose()); else Res.pho[k] = P; };
  const loose = k => { const P = Res.pho[k]; if (!P) return; delete Res.pho[k]; P.dead = 1; if (!P.n) P.t.forEach(t => t.dispose()); };
  Res.hold = k => { const P = Res.pho[k]; if (P) P.n++; return P; }; Res.drop = P => { if (P && --P.n <= 0 && P.dead) P.t.forEach(t => t.dispose()); };
  // maşın faylında "i" bölməsi də ola bilər: ekranların yeri, yazılar, sükan (bax: model.js)
  const mesh = k => again(async () => { const u = `mesh/${k}${Res.lite && LITE.has(k) ? '_l' : ''}.json`, r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const j = await r.json(); await photo(k); const s = atob(j.b), n = s.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = s.charCodeAt(i); if (j.i) Res.info[k] = j.i; return Res.unpack(a.buffer); });
  Res.im = im; Res.buf = buf;
  // şəkil lazım olan ölçüdə saxlanır (c×r xana, hər biri F piksel); işlədiləndən sonra silinir: yaddaş 470 MB-dan bir neçə on MB-a düşür
  const grid = (i, c, r, F) => { if (i.width <= c * F) return i; const o = document.createElement('canvas'), w = i.width / c, h = i.height / r; o.width = c * F; o.height = r * F; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; for (let a = 0; a < c; a++) for (let b = 0; b < r; b++) x.drawImage(i, a * w, b * h, w, h, a * F, b * F, F, F); return o; };
  // böyük şəkil əsas axını dayandırmadan açılır (blob → ImageBitmap); köhnə brauzerdə adi yolla
  Res.pic = (u, k) => again(async () => { if (self.createImageBitmap) try { const b = await (await fetch(u)).blob(); let i = await createImageBitmap(b); if (k < 1) { const w = Math.round(i.width * k), h = Math.round(i.height * k), s = await createImageBitmap(b, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }); if (s.width === w) { i.close(); i = s; } else s.close(); } return i; } catch { /* aşağıda */ } return im(u); });
  Res.free = k => { const i = Res.img[k]; if (i && i.getContext) i.width = i.height = 1; else if (i && i.close) i.close(); delete Res.img[k]; };
  const TX = q => { const [S, F] = Tex.size(q), L = []; for (const k of Res.SURF) L.push(['s_' + k, k + '_c', 1, 1, S], ['n_' + k, k + '_n', 1, 1, S]); for (const k of 'cnm') L.push(['facade_' + k, 'facade_' + k, 6, 4, F], ['facade2_' + k, 'facade2_' + k, 7, 1, F]); for (const k of ['leaves', 'leaves_a', 'bark_c', 'bark_n']) L.push([k, k, 5, 1, F]); L.push(['qoz', 'qoz', 4, 1, F], ['bag', 'bag', 6, 2, F], ['water_n', 'water_n', 1, 1, 512], ['road_x', 'road_x', 1, 1, q === 'min' ? 512 : 1024], ['tar', 'tarixi', 1, 1, 9999]); return L; };
  const pool = (L, n, prog) => { let k = 0; const tot = L.length, run = async () => { while (L.length) { await L.shift()(); prog?.(++k / tot); } }; return Promise.all(Array.from({ length: n }, run)); };
  const texL = q => TX(q).map(([k, u, c, r, F]) => async () => { Res.img[k] = grid(await im(`tex/${u}.webp`), c, r, F); });
  Res.texs = (q, prog) => pool(texL(q), 6, prog);
  Res.texFree = () => { for (const [k] of TX('high')) Res.free(k); };
  Res.setLite = q => { const l = q !== 'high', z = q === 'min' || q === 'low' ? .5 : 1; if (z !== Res.pk) { Res.pk = z; for (const k in PHO) { loose(k); for (const g of Object.values(Res.bin[k] || {})) g?.dispose?.(); delete Res.bin[k]; } } if (l === Res.lite) return; Res.lite = l; for (const k of LITE) { for (const g of Object.values(Res.bin[k] || {})) g?.dispose?.(); delete Res.bin[k]; } };
  Res.car = async k => Res.bin[k] || (Res.bin[k] = await mesh(k));
  // yaddaş: yalnız son baxılan bir neçə maşının modeli saxlanır, qalanı boşaldılır (yenidən seçiləndə təzədən yüklənir)
  let used = []; Res.keep = (k, n) => { used = [k, ...used.filter(q => q !== k)].slice(0, n); for (const q of Object.keys(Res.bin)) if (CARS[q] && !used.includes(q)) { for (const g of Object.values(Res.bin[q] || {})) if (g && g.dispose) g.dispose(); delete Res.bin[q]; loose(q); } };
  Res.load = async function (car, q, sky, prog) {
    Res.pk = q === 'min' || q === 'low' ? .5 : 1;
    const L = texL(q), I = (k, u) => L.push(async () => { Res.img[k] = await im(u); }), B = k => L.push(async () => { Res.bin[k] = await mesh(k); });
    for (const k of ['sat', 'mid_c', 'mid_n', 'far_c', 'far_n']) I(k, `tex/${k}.webp`); I('sky_' + sky, `sky/${sky}.webp`);
    Res.TREES.forEach(B); B('heyvan'); ['klassik_t', 'dagci_t', 'sport_t', 'van_t', 'bmw_t', 'doblo_t', 'traktor_t', car].forEach(B); await pool(L, q === 'min' ? 5 : 8, prog);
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
    const t = new THREE.DataArrayTexture(d, S, S, list.length); t.format = THREE.RGBAFormat; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; t.needsUpdate = true; return t; // GPU-ya köçəndən sonra nüsxə saxlanmır
  };
  Res.tex = (k, srgb, rep = true, aniso = 4) => { const t = new THREE.Texture(Res.img[k]); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.onUpdate = () => { t.source.data = null; t.onUpdate = null; }; t.needsUpdate = true; return t; };
}
