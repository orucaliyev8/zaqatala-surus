// Nüvə: köməkçilər, faylların yüklənməsi, keyfiyyət səviyyələri, ortaq material şablonu
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrapPi = a => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; }, damp = (a, b, k, dt) => lerp(b, a, Math.exp(-k * dt));
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const N = { U: { time: { value: 0 }, noise: { value: null }, wet: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) } }, im: {}, js: {} };
{
  // keyfiyyət: kölgə, detal, ot, ağac
  N.Q = {
    low: { k: 'low', ss: 0, casc: 1, shadow: 1024, r0: 30, r1: 90, ao: 0, bloom: 3, sharp: 0, ani: 2, S: 512, far: 1024, ps: 3, grass: [0, 26], gd: [.55, 1.0], tree: [0, 30, 75], trn: [220, 0], px: 1.0, minPx: .5, rocks: .55, ch: [512, 512], lod: [30, 65, 130] },
    mid: { k: 'mid', ss: 2, casc: 2, shadow: 1024, r0: 15, r1: 80, ao: 0, bloom: 4, sharp: 1, ani: 4, S: 512, far: 1024, ps: 2, grass: [12, 40], gd: [.48, .98], tree: [9, 40, 105], trn: [420, 1], px: 1.5, minPx: .6, rocks: .8, ch: [1024, 512], lod: [45, 100, 190] },
    high: { k: 'high', ss: 4, casc: 2, shadow: 2048, r0: 17, r1: 95, ao: 10, bloom: 5, sharp: 1, ani: 8, S: 1024, far: 2048, ps: 1, grass: [19, 62], gd: [.36, .74], tree: [30, 85, 190], trn: [700, 1], px: 2, minPx: .7, rocks: 1, ch: [1024, 1024], lod: [70, 150, 280] },
  };
  N.auto = () => { const m = matchMedia('(pointer:coarse)').matches, g = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4; return m ? (g < 4 || c < 6 ? 'low' : 'mid') : c < 4 ? 'mid' : 'high'; };
  // ---- yükləmə: faiz baytlarla ölçülür (ölçülər siyahi.js-dədir)
  let done = 0, total = 1, onp = null; const lim = (p, s) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('şəbəkə cavab vermir')), s); })]).finally(() => clearTimeout(t)); };
  const again = async (f, n = 4) => { for (let k = 0; ; k++) try { return await lim(f(), 120000); } catch (e) { if (k >= n - 1) throw e; await new Promise(r => setTimeout(r, 500 << k)); } };
  const get = u => again(async () => {
    const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); let got = 0; const sz = SIYAHI[u] || 0;
    if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); done += sz; onp?.(done / total); return b; }
    const rd = r.body.getReader(), L = []; let n = 0; try { for (;;) { const { done: d, value } = await rd.read(); if (d) break; L.push(value); n += value.length; const a = Math.min(n, sz) - got; got += a; done += a; onp?.(done / total); } } catch (e) { done -= got; throw e; }
    done += sz - got; onp?.(done / total); const o = new Uint8Array(n); let k = 0; for (const c of L) { o.set(c, k); k += c.length; } return o.buffer;
  });
  const tag = u => again(() => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('şəkil: ' + u)); i.src = u; }));
  N.pic = async u => { const b = await get(u); if (self.createImageBitmap) try { return await createImageBitmap(new Blob([b], { type: 'image/webp' })); } catch { /* aşağıda */ } return tag(u); };
  N.json = async u => JSON.parse(new TextDecoder().decode(await get(u)));
  N.b64 = s => { s = atob(s); const n = s.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = s.charCodeAt(i); return a; };
  N.load = async (L, prog) => { done = 0; total = Math.max(1, L.reduce((s, u) => s + (SIYAHI[u] || 0), 0)); onp = prog; const q = L.slice(); const run = async () => { while (q.length) { const u = q.shift(); if (u.endsWith('.json')) N.js[u] = await N.json(u); else N.im[u] = await N.pic(u); } }; await Promise.all(Array.from({ length: 6 }, run)); onp = null; };
  N.free = u => { const i = N.im[u]; if (i?.close) i.close(); delete N.im[u]; };
  N.rest = () => new Promise(r => setTimeout(r, 0));
  // ---- teksturalar
  const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }; N.mk = mk;
  // bütöv şəkil (v aşağıya doğru artır)
  N.tex = (u, srgb, max = 4096, rep = false, ani = 4) => { let i = N.im[u]; if (i.width > max) { const [c, x] = mk(max, Math.round(i.height * max / i.width)); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); i = c; } const t = new THREE.Texture(i); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ani; t.needsUpdate = true; t.onUpdate = () => { t.source.data = null; t.onUpdate = null; if (i.getContext) i.width = i.height = 1; N.free(u); }; return t; };
  // massiv: hər qat bir şəkil (v yuxarıya doğru artır); alfa ayrıca şəkildən
  N.array = (fs, S, srgb, ani, al) => { const d = new Uint8Array(S * S * 4 * fs.length), [, x] = mk(S); x.imageSmoothingQuality = 'high'; fs.forEach((f, l) => { x.setTransform(1, 0, 0, -1, 0, S); x.clearRect(0, 0, S, S); f(x, S); const o = l * S * S * 4; d.set(x.getImageData(0, 0, S, S).data, o); if (al) { x.clearRect(0, 0, S, S); al[l](x, S); const m = x.getImageData(0, 0, S, S).data; for (let i = 0; i < S * S; i++) d[o + i * 4 + 3] = m[i * 4]; } }); const t = new THREE.DataArrayTexture(d, S, S, fs.length); t.format = THREE.RGBAFormat; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = ani; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t; };
  N.whole = u => (x, s) => x.drawImage(N.im[u], 0, 0, s, s); N.col = (u, n, m) => (x, s) => { const i = N.im[u], w = i.width / m; x.drawImage(i, n * w, 0, w, i.height, 0, 0, s, s); };
  N.noise = () => { const R = rng(7), S = 256, d = new Uint8Array(S * S * 4), oct = [4, 8, 16, 32, 64].map((f, k) => ({ f, a: 1 / 2 ** k, g: Float32Array.from({ length: f * f }, () => R()) })); const W = new Float32Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let v = 0, w = 0; for (const o of oct) { const u = i / S * o.f, q = j / S * o.f, a = u | 0, b = q | 0, fx = u - a, fy = q - b, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), G = (p, r) => o.g[(r % o.f) * o.f + p % o.f]; v += o.a * lerp(lerp(G(a, b), G(a + 1, b), sx), lerp(G(a, b + 1), G(a + 1, b + 1), sx), sy); w += o.a; } const k = (j * S + i) * 4; W[j * S + i] = v / w; d[k] = d[k + 1] = d[k + 2] = v / w * 255; d[k + 3] = 255; } N.nz = (x, y) => { x = (x - Math.floor(x)) * S; y = (y - Math.floor(y)) * S; const i = x | 0, j = y | 0, u = x - i, v = y - j, g = (a, b) => W[(b & 255) * S + (a & 255)]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }; const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
  // sıxlaşdırılmış model hissəsi → həndəsə
  N.geo = (B, e, o = {}) => { const g = new THREE.BufferGeometry(), b = B.buffer, n = e.nv, q = new Uint16Array(b, B.byteOffset + e.p, n * 3), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = e.lo[i % 3] + q[i] / 65535 * e.sz[i % 3]; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b.slice(B.byteOffset + e.n, B.byteOffset + e.n + n * 4)), 4, true)); const I = o.w4 || e.w === 4 || n > 65535 ? new Uint32Array(b.slice(B.byteOffset + e.i, B.byteOffset + e.i + e.ni * 4)) : new Uint16Array(b.slice(B.byteOffset + e.i, B.byteOffset + e.i + e.ni * 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; };
  // ---- ortaq material şablonu: gN (dünya normalı), gR (kələ-kötürlük), gAO
  N.PARS = `precision highp sampler2DArray; uniform sampler2D tNz; uniform float uT; varying vec3 vWp; vec3 gN; float gR=.9; float gAO=1.; float gM=0.;
    float nz(vec2 p){ return texture2D(tNz,p).r; } float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
    vec3 nXY(vec3 t){ vec2 q=t.xy*2.-1.; return vec3(q,sqrt(max(.04,1.-dot(q,q)))); }
    // törəmələrlə toxunan çərçivə: normal xəritəsini dünya oxlarına çevirir
    vec3 nTB(vec3 n,vec3 P,vec2 uv,vec2 k){ vec3 q0=dFdx(P),q1=dFdy(P),a=cross(q1,n),b=cross(n,q0); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float lt=dot(T,T),lb=dot(B,B); if(lt<=0.||lb<=0.) return n; return normalize(T*(k.x*inversesqrt(lt))+B*(k.y*inversesqrt(lb))+n*sqrt(max(.05,1.-dot(k,k)))); }\n`;
  N.hook = (mat, key, uni, vH, vB, fH, mapF, after = '', extra) => {
    mat.onBeforeCompile = s => { Object.assign(s.uniforms, { tNz: N.U.noise, uT: N.U.time }, uni); s.vertexShader = 'varying vec3 vWp;\n' + vH + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vB);
      s.fragmentShader = N.PARS + fH + s.fragmentShader.replace('#include <map_fragment>', mapF).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;').replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gAO; reflectedLight.indirectSpecular*=gAO*gAO; reflectedLight.directDiffuse*=.4+.6*gAO;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + after); extra?.(s); };
    mat.customProgramCacheKey = () => key + N.q.k; return mat;
  };
}
