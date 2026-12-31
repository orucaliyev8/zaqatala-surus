// Piyadalar: foto-əsaslı insan modelləri (Microsoft Rocketbox, MIT), həqiqi hərəkət yazısı, skelet hər kadr hesablanır
const People = { cast: [], n: 0, clips: null, max: 12 };
{
  const P = People, BN = 53, CAP = 28, HEAD = 6, NECK = 5, ORD = ['m9', 'f3', 'm5', 'f1', 'm2', 'f6', 'm7', 'f5', 'm4', 'f7', 'm8', 'f2', 'm1', 'f4', 'm3', 'm6'];
  const Q = { min: [5, 256, 256, [5, 18]], low: [8, 512, 512, [6, 24]], mid: [12, 768, 512, [9, 32]], high: [16, 1024, 768, [13, 42]] };
  const open = ab => { const n = new Uint32Array(ab, 0, 1)[0]; return [JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), 4 + n]; };
  let clips = null, tex, row = 0, scene, R, q = Q.mid, a2c = true, busy = false, wait = 0;
  // ---- yükləmə
  async function person(k) {
    const [ab, c, n] = await Promise.all([Res.buf(`ppl/${k}.json`), Res.im(`ppl/${k}_c.webp`), Res.im(`ppl/${k}_n.webp`)]), [H, o] = open(ab), nv = H.nv, qp = new Uint16Array(ab, o + H.p, nv * 3), ps = new Float32Array(nv * 3); for (let i = 0; i < nv * 3; i++) ps[i] = H.lo[i % 3] + qp[i] / 65535 * H.sz[i % 3];
    const A = { k, s: H.s, h: H.h, par: H.par, loc: Float32Array.from(H.loc.flatMap(l => l.slice(0, 3))), ib: Float32Array.from(H.ib.flat()), img: [c, n], use: 0, yo: {} }, at = { position: new THREE.BufferAttribute(ps, 3), normal: new THREE.BufferAttribute(new Int8Array(ab, o + H.n, nv * 4), 4, true), uv: new THREE.BufferAttribute(new Uint16Array(ab, o + H.u, nv * 2), 2, true), bi: new THREE.BufferAttribute(new Uint8Array(ab, o + H.b, nv * 4), 4), bw: new THREE.BufferAttribute(new Uint8Array(ab, o + H.w, nv * 4), 4, true) };
    { const S = [[], []]; for (let i = 0; i < nv; i++) { const b = at.bi.array[i * 4]; if (b >= 45 && (b - 45) % 4 > 1 && ps[i * 3 + 1] < .03) S[b > 48 ? 1 : 0].push([b, ps[i * 3], ps[i * 3 + 1], ps[i * 3 + 2]]); } A.sole = S.flatMap(s => s.filter((x, i) => !(i % Math.ceil(s.length / 40)))); }
    // saç tutamlarının normalı başdan kənara baxsın, yoxsa bəzi tellər qaralır
    { const N = at.normal.array, U = at.uv.array; for (let i = 0; i < nv; i++) { const v = 1 - U[i * 2 + 1] / 65535; if (v < .616 || v > .845 || U[i * 2] / 65535 < .6255) continue; const y = ps[i * 3 + 1], rx = ps[i * 3], ry = y - clamp(y, H.h - .30, H.h - .13), rz = ps[i * 3 + 2] - .005, l = Math.hypot(rx, ry, rz) || 1, r = [rx / l, ry / l, rz / l], n = [N[i * 4] / 127, N[i * 4 + 1] / 127, N[i * 4 + 2] / 127], s = r[0] * n[0] + r[1] * n[1] + r[2] * n[2] < 0 ? -.45 : .45, o = r.map((x, k) => x + n[k] * s), m = Math.hypot(...o); for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(o[k] / m * 127); } }
    A.geo = H.i.map(([p, c]) => { const g = new THREE.BufferGeometry(); for (const x in at) g.setAttribute(x, at[x]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(ab, o + p, c), 1)); g.setAttribute('pr', new THREE.InstancedBufferAttribute(new Float32Array(k[0] === 'p' ? 8 : 4), 1)); return g; });
    A.cop = k[0] === 'p'; for (const c of clips[A.s]) if (!c.x || A.cop) A.yo[c.k] = sole(A, c); await nap(); mats(A, await skins(A)); A.im = A.geo.map((g, l) => { const m = new THREE.InstancedMesh(g, A.mat, A.cop ? 8 : 4); m.customDepthMaterial = A.dep; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; m.visible = false; scene.add(m); return m; }); P.cast.push(A); return A;
  }
  // ayağın altı yerə dəysin: hər hərəkət üçün düzəliş
  function sole(A, c) { let lo = 9; for (let f = 0; f < c.n; f += 2) { sample(c, f, q1, r1); fk(A, q1, r1, 0, 0); for (const [b, x, y, z] of A.sole) { const o = b * 12; lo = Math.min(lo, out[o + 4] * x + out[o + 5] * y + out[o + 6] * z + out[o + 7]); } } return lo > 8 ? 0 : -lo; }
  const nap = () => new Promise(r => setTimeout(r, 16)), small = (im, w) => { if (w >= im.width) return im; const s = document.createElement('canvas'); s.width = w; s.height = Math.round(im.height * w / im.width); const x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, s.width, s.height); return s; };
  const skins = async A => { const o = []; for (const k of [0, 1]) { const s = small(A.img[k], q[1 + k]); await nap(); o.push(await Gfx.slow(Gfx.strips(s, !k, World.q.ani, s.width, s.height, true))); if (s.getContext) s.width = 1; await nap(); } return o; };
  const shrink = (im, w, srgb) => { let s = im; if (w < im.width) { s = document.createElement('canvas'); s.width = w; s.height = Math.round(im.height * w / im.width); const x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, s.width, s.height); } const t = new THREE.Texture(s); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = World.q.ani; t.needsUpdate = true; R.initTexture(t); t.source.data = null; if (s.getContext) s.width = 1; return t; };
  // ---- material: dəri çəkiləri, normal xəritəsi, saç şəffaflığı, dəridən keçən işıq
  const VH = `attribute vec4 bi,bw; attribute float pr; uniform highp sampler2D tBn; varying float vPy,vPc,vPx; vec4 K0,K1,K2;
    void skn(){ vPc=fract(pr)*2.5; vPx=step(63.5,pr); K0=K1=K2=vec4(0.); int y=int(mod(pr,64.)+.5); for(int k=0;k<4;k++){ float w=bw[k]; if(w<=0.) continue; int x=int(bi[k]+.5)*3; K0+=w*texelFetch(tBn,ivec2(x,y),0); K1+=w*texelFetch(tBn,ivec2(x+1,y),0); K2+=w*texelFetch(tBn,ivec2(x+2,y),0); } }\n`, POS = 'transformed=vec3(dot(K0,vec4(position,1.)),dot(K1,vec4(position,1.)),dot(K2,vec4(position,1.)));';
  function mats(A, T) {
    if (A.t) A.t.forEach(t => t.dispose()); if (A.mat) { A.mat.dispose(); A.dep.dispose(); } const [c, n] = A.t = T || [shrink(A.img[0], q[1], true), shrink(A.img[1], q[2], false)], un = { tBn: { value: tex }, tPn: { value: n } }, sh = a2c;
    const m = A.mat = new THREE.MeshStandardMaterial({ map: c, side: THREE.DoubleSide, alphaTest: sh ? .08 : .5, alphaToCoverage: sh }); m.customProgramCacheKey = () => 'ppl' + sh + !!A.cop;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, un); s.vertexShader = VH + s.vertexShader.replace('#include <beginnormal_vertex>', 'skn(); vec3 objectNormal=vec3(dot(K0.xyz,normal),dot(K1.xyz,normal),dot(K2.xyz,normal));').replace('#include <begin_vertex>', `vec3 ${POS} vPy=transformed.y;`);
      s.fragmentShader = 'uniform sampler2D tPn; varying float vPy,vPc,vPx; float pSk;\n' + s.fragmentShader.replace('#include <map_fragment>', `if(vPc>.01&&vPy<vPc) discard;
        #include <map_fragment>
        vec4 pn=texture2D(tPn,vMapUv); vec2 au=vec2(vMapUv.x,1.-vMapUv.y); bool low=au.y>.6154, hr=low&&au.x>.625, hd=low&&!hr; float al=pn.g, fa=fwidth(pn.g); vec2 ld=fwidth(vMapUv)*vec2(1024.,1664.); al*=1.+max(0.,log2(max(ld.x,ld.y)))*.22; ${sh ? 'al=clamp((al-.42)/max(fa*.8,.45)+.5,0.,1.);' : ''} diffuseColor.a=hr?al:1.; vec3 dc=diffuseColor.rgb; pSk=hd?smoothstep(.02,.10,dc.r-dc.b)*smoothstep(.05,.16,dc.r):0.; float dl=dot(dc,vec3(.3,.59,.11)); diffuseColor.rgb=hr?dc*1.28+.003:mix(dc*.84,mix(vec3(dl),dc,.64)*vec3(1.0,1.0,1.03),pSk);${A.cop ? '\n        if(vPx>.5&&au.x>.305&&au.x<.72&&au.y<.485&&!(au.y>.235&&au.y<.335&&abs(au.x-.515)<.082)) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0125,.0135,.018)*(.45+dl),smoothstep(.02,.05,dl)); // post-patrul: jiletsiz tünd forma' : ''}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=hr?.62:hd?mix(.60,.24,smoothstep(.12,.60,pn.b)):mix(.93,.38,smoothstep(.04,.85,pn.b));')
        .replace('#include <normal_fragment_maps>', `if(hr) normal=normalize(vNormal); else { vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition), a=cross(q1,normal), b=cross(normal,q0); vec2 s0=dFdx(vMapUv), s1=dFdy(vMapUv); vec3 T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float lt=dot(T,T), lb=dot(B,B); vec2 n2=(pn.rg*2.-1.)*(hd?.75:1.)*faceDirection; if(lt>0.&&lb>0.) normal=normalize(T*(n2.x*inversesqrt(lt))+B*(n2.y*inversesqrt(lb))+normal*sqrt(max(.05,1.-dot(n2,n2)))); }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n if(hr) material.specularColor*=.3; else if(!hd) material.specularColor*=.75;')
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=mix(.62,1.,smoothstep(0.,1.05,vPy)); reflectedLight.indirectSpecular*=.7;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
            if(pSk>0.){ float nl=dot(normal,directionalLights[0].direction); reflectedLight.directDiffuse+=directionalLights[0].color*sunVis*diffuseColor.rgb*vec3(.26,.10,.06)*pSk*max(0.,(nl+.45)/1.45-max(nl,0.)); }
          #endif`).replace('#include <opaque_fragment>', 'gl_FragColor=vec4(outgoingLight,diffuseColor.a);');
    };
    const d = A.dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.customProgramCacheKey = () => 'pplD';
    d.onBeforeCompile = s => { Object.assign(s.uniforms, un); s.vertexShader = VH + 'varying vec2 vPu;\n' + s.vertexShader.replace('#include <begin_vertex>', `skn(); vec3 ${POS} vPu=uv; vPy=transformed.y;`); s.fragmentShader = 'uniform sampler2D tPn; varying float vPy,vPc; varying vec2 vPu;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if(vPc>.01&&vPy<vPc) discard; if(vPu.y<.3846&&vPu.x>.625&&texture2D(tPn,vPu).g<.4) discard;'); };
    if (A.im) A.im.forEach(i => { i.material = m; i.customDepthMaterial = d; });
  }
  // ---- skelet
  const q1 = new Float32Array(BN * 4), q2 = new Float32Array(BN * 4), r1 = [0, 0, 0], r2 = [0, 0, 0], W = new Float32Array(BN * 4), X = new Float32Array(BN * 3), out = new Float32Array(BN * 12);
  function sample(c, f, o, r) { f = ((f % c.n) + c.n) % c.n; const i = f | 0, j = (i + 1) % c.n, t = f - i, a = c.q, x = i * BN * 4, y = j * BN * 4; for (let b = 0; b < BN * 4; b += 4) { const p = x + b, w = y + b, s = a[p] * a[w] + a[p + 1] * a[w + 1] + a[p + 2] * a[w + 2] + a[p + 3] * a[w + 3] < 0 ? -t : t, u = 1 - t; o[b] = a[p] * u + a[w] * s; o[b + 1] = a[p + 1] * u + a[w + 1] * s; o[b + 2] = a[p + 2] * u + a[w + 2] * s; o[b + 3] = a[p + 3] * u + a[w + 3] * s; } for (let k = 0; k < 3; k++) r[k] = (c.r[i * 3 + k] * (1 - t) + c.r[j * 3 + k] * t) / 1e4; norm(o); }
  function norm(o) { for (let b = 0; b < BN * 4; b += 4) { const l = 1 / Math.hypot(o[b], o[b + 1], o[b + 2], o[b + 3]); o[b] *= l; o[b + 1] *= l; o[b + 2] *= l; o[b + 3] *= l; } }
  function mix(a, ra, b, rb, w) { for (let i = 0; i < BN * 4; i += 4) { const s = a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0 ? -w : w; for (let k = 0; k < 4; k++) a[i + k] = a[i + k] * (1 - w) + b[i + k] * s; } for (let k = 0; k < 3; k++) ra[k] += (rb[k] - ra[k]) * w; norm(a); }
  // qlobal dönmə və mövqe, sonra bağlanma pozasının tərsi; lk: başın yana dönməsi
  function fk(A, Qq, r, yo, lk) {
    const L = A.loc, I = A.ib, sc = L[1] / .905;
    for (let b = 0; b < BN; b++) {
      const i = b * 4, t = b * 3, p = A.par[b]; let x = Qq[i], y = Qq[i + 1], z = Qq[i + 2], w = Qq[i + 3], X0, Y0, Z0;
      if (p < 0) { X0 = r[0]; Y0 = r[1] * sc + yo; Z0 = r[2]; } else {
        const j = p * 4, px = W[j], py = W[j + 1], pz = W[j + 2], pw = W[j + 3], lx = L[t], ly = L[t + 1], lz = L[t + 2], ux = 2 * (py * lz - pz * ly), uy = 2 * (pz * lx - px * lz), uz = 2 * (px * ly - py * lx); X0 = X[p * 3] + lx + pw * ux + py * uz - pz * uy; Y0 = X[p * 3 + 1] + ly + pw * uy + pz * ux - px * uz; Z0 = X[p * 3 + 2] + lz + pw * uz + px * uy - py * ux;
        const nx = pw * x + px * w + py * z - pz * y, ny = pw * y - px * z + py * w + pz * x, nz = pw * z + px * y - py * x + pz * w, nw = pw * w - px * x - py * y - pz * z; x = nx; y = ny; z = nz; w = nw; }
      if (lk && (b === NECK || b === HEAD)) { const s = Math.sin(lk * .25), c = Math.cos(lk * .25), nx = c * x + s * z, ny = c * y + s * w, nz = c * z - s * x, nw = c * w - s * y; x = nx; y = ny; z = nz; w = nw; }
      W[i] = x; W[i + 1] = y; W[i + 2] = z; W[i + 3] = w; X[t] = X0; X[t + 1] = Y0; X[t + 2] = Z0;
      const a = 1 - 2 * (y * y + z * z), b1 = 2 * (x * y - z * w), c = 2 * (x * z + y * w), d = 2 * (x * y + z * w), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z - x * w), g = 2 * (x * z - y * w), h = 2 * (y * z + x * w), k = 1 - 2 * (x * x + y * y), o = b * 12;
      for (let m = 0; m < 4; m++) { const u = I[o + m], v = I[o + 4 + m], n = I[o + 8 + m]; out[o + m] = a * u + b1 * v + c * n + (m === 3 ? X0 : 0); out[o + 4 + m] = d * u + e * v + f * n + (m === 3 ? Y0 : 0); out[o + 8 + m] = g * u + h * v + k * n + (m === 3 ? Z0 : 0); }
    }
  }
  // ---- oyunla əlaqə
  P.init = async function (sc, r) {
    scene = sc; R = r; const ab = await Res.buf('ppl/anim.json'), [H, o] = open(ab); clips = P.clips = { m: [], f: [] }; for (const c of H.c) { c.q = new Int16Array(ab, o + c.q, c.n * BN * 4); c.r = new Int16Array(ab, o + c.r, c.n * 3); c.fps = c.n / c.d; clips[c.g].push(c); clips[c.g][c.k] = c; }
    tex = new THREE.DataTexture(new Float32Array(BN * 3 * CAP * 4), BN * 3, CAP, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true; await Promise.all([person(ORD[0]), person(ORD[1])]); P.n = 2;
  };
  // yol polisi: öz modeli və danışıq hərəkətləri; adi piyadalara qarışmır
  P.cop = async function () { const ab = await Res.buf('ppl/anim2.json'), [H, o] = open(ab); if (!clips.m.t) for (const c of H.c) { c.q = new Int16Array(ab, o + c.q, c.n * BN * 4); c.r = new Int16Array(ab, o + c.r, c.n * 3); c.fps = c.n / c.d; c.x = 1; clips[c.g].push(c); clips[c.g][c.k] = c; } P.copA = await person('p1'); };
  // masada oturanlar (restoran): hərəkətlər yalnız yaxınlaşanda yüklənir
  P.sit = async function () { if (clips.m.a) return; const ab = await Res.buf('ppl/anim3.json'), [H, o] = open(ab); for (const c of H.c) { c.q = new Int16Array(ab, o + c.q, c.n * BN * 4); c.r = new Int16Array(ab, o + c.r, c.n * 3); c.fps = c.n / c.d; clips[c.g].push(c); clips[c.g][c.k] = c; for (const A of P.cast) if (A.s === c.g) A.yo[c.k] = sole(A, c); } };
  // sağ əl jezli tutur: barmaqlar bükülür
  const RH = 29, curl = (b, a) => { const i = b * 4, s = Math.sin(a / 2), c = Math.cos(a / 2), x = q1[i], y = q1[i + 1], z = q1[i + 2], w = q1[i + 3]; q1[i] = x * c + y * s; q1[i + 1] = y * c - x * s; q1[i + 2] = z * c + w * s; q1[i + 3] = w * c - z * s; };
  P.quality = function (k) { const old = q; q = Q[k]; P.max = q[0]; const c = k !== 'low' && k !== 'min'; if (q === old && c === a2c) return; a2c = c; P.cast.forEach(A => mats(A)); };
  // qalan insanlar oyun gedərkən bir-bir yüklənir
  P.more = function (dt) { if (busy || P.n >= P.max || (wait -= dt) > 0) return; busy = true; person(ORD[P.n]).then(() => { P.n++; wait = .8; }, () => { wait = 8; }).then(() => { busy = false; }); };
  // ən az görünən adamı seç, addımını sürətinə uyğunlaşdır
  P.assign = function (p, sx) { const c = P.cast.filter(a => !a.cop && (!sx || a.s === sx)).sort((a, b) => a.use - b.use || Math.random() - .5)[0]; p.A = c; const w = clips[c.s]['w' + (Math.random() * 4 | 0)]; p.w = w; p.h = .965 + Math.random() * .06; p.v = w.st / w.d * (.94 + Math.random() * .12); p.g = 1; p.wp = Math.random(); p.it = Math.random() * 20; p.lk = 0; };
  P.begin = function () { row = 0; for (const A of P.cast) { A.use = 0; A.cnt = [0, 0, 0]; } };
  const M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), Up = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Sc = new THREE.Vector3(), Fr = new THREE.Frustum(), Sp = new THREE.Sphere();
  // p: mövqe, yaw, cv (sürət); o.wave: əl edir; o.look: baxdığı nöqtə [x, z]
  P.put = function (p, y, dt, o = {}) {
    if (!p.A) P.assign(p); const A = p.A, c = clips[A.s]; A.use++; p.wp += (p.cv || 0) * dt / (p.w.st * p.h * (A.loc[1] / .905)); p.it += dt; p.g = (p.g ?? 0) + clamp((p.cv > .25 ? 1 : 0) - (p.g ?? 0), -dt * 3.2, dt * 3.2);
    let lk = 0; if (o.look) { const a = wrapPi(Math.atan2(-(o.look[0] - p.x), -(o.look[1] - p.z)) - p.yaw); if (Math.abs(a) < 2.1) lk = clamp(a, -1.15, 1.15); } p.lk += (lk - p.lk) * Math.min(1, dt * 4.5);
    if (o.wave) { p.wt = (p.wt ?? 0) + dt; const L = c.v.d; if (p.wt > L + 2.2) p.wt = 0; p.wg = clamp(Math.min(p.wt / .35, (L - p.wt) / .35), 0, 1); } else if (o.hold) { p.wg = Math.min(1, (p.wg || 0) + dt * 2.8); p.wt = c.v.d * (.50 + .075 * Math.sin(p.it * 5.2)); } else p.wg = Math.max(0, (p.wg || 0) - dt * 3);
    const dx = p.x - P.cx, dz = p.z - P.cz, ds = Math.hypot(dx, dz) * P.zoom; V.set(p.x, y + .9, p.z); if (row >= CAP || (ds > 45 && !Fr.intersectsSphere(Sp.set(V, 1.6)))) return;
    const l = ds < q[3][0] ? 0 : ds < q[3][1] ? 1 : 2, i = A.cnt[l]; if (i >= (A.cop ? 8 : 4)) return; A.cnt[l]++; const g = p.g * p.g * (3 - 2 * p.g), idle = o.wave ? c.i1 : c.i0; let yo;
    if (g > .001) { sample(p.w, p.wp * p.w.n, q1, r1); yo = A.yo[p.w.k]; if (g < .999) { sample(idle, p.it * idle.fps, q2, r2); mix(q1, r1, q2, r2, 1 - g); yo = lerp(A.yo[idle.k], yo, g); } } else { sample(idle, p.it * idle.fps, q1, r1); yo = A.yo[idle.k]; }
    if (p.wg > .001) { const w = p.wg * p.wg * (3 - 2 * p.wg); sample(c.v, p.wt * c.v.fps, q2, r2); mix(q1, r1, q2, r2, w); yo = lerp(yo, A.yo.v, w); } if (o.clip && c[o.clip]) { if (p.tc !== o.clip) { if (!(p.tg > .05)) { p.tc = o.clip; p.tt = 0; } else p.tg -= dt * 5; } else p.tg = Math.min(1, (p.tg || 0) + dt * 2.6); } else p.tg = Math.max(0, (p.tg || 0) - dt * 2.6); if (p.tg > .001 && p.tc) { p.tt += dt; const w = p.tg * p.tg * (3 - 2 * p.tg), k = c[p.tc]; sample(k, p.tt * k.fps, q2, r2); mix(q1, r1, q2, r2, w); yo = lerp(yo, A.yo[p.tc], w); }
    if (A.cop) for (let b = RH + 1; b < RH + 16; b++) curl(b, b < RH + 4 ? .30 : [1.15, 1.35, .9][(b - RH - 1) % 3]); fk(A, q1, r1, yo, p.lk);
    if (A.cop) { const m = p.hm = p.hm2 || (p.hm2 = new THREE.Matrix4()), j = RH * 4, t = RH * 3; m.compose(V.set(X[t], X[t + 1], X[t + 2]), Qt.set(W[j], W[j + 1], W[j + 2], W[j + 3]), Sc.setScalar(1)); m.multiply(P.grip); M.compose(V.set(p.x, y, p.z), Qt.setFromAxisAngle(Up, p.yaw + Math.PI), Sc.setScalar(p.h)); m.premultiply(M); }
    tex.image.data.set(out, row * BN * 12); M.compose(V.set(p.x, y, p.z), Qt.setFromAxisAngle(Up, p.yaw + Math.PI), Sc.setScalar(p.h)); A.im[l].setMatrixAt(i, M); A.geo[l].attributes.pr.array[i] = row++ + (o.ppx ? 64 : 0) + (o.cut ? Math.min(.45, o.cut * .4) : 0); // cut: maşının içində oturanın döşəmədən aşağısı göstərilmir
  };
  P.grip = new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(.082, .012, 0);
  P.dbg = { out, W, curl, sample, fk, X, r1, q1 };
  P.view = function (cam) { P.cx = cam.position.x; P.cz = cam.position.z; P.zoom = Math.tan((cam.fov || 55) * Math.PI / 360) / .52; cam.updateMatrixWorld(); Fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); };
  P.end = function () { if (row) tex.needsUpdate = true; for (const A of P.cast) A.im.forEach((m, l) => { const n = m.count = A.cnt[l]; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; A.geo[l].attributes.pr.needsUpdate = true; m.castShadow = l < 2 || q !== Q.low; } }); };
}
