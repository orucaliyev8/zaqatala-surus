// Dünya: hissə-hissə (chunk) qurulan küçələr, binalar, hasarlar, ağaclar; səma və uzaq Qafqaz
const F16 = (() => { const f = new Float32Array(1), u = new Uint32Array(f.buffer); return v => { f[0] = v; const x = u[0], e = (x >>> 23 & 255) - 112; return e <= 0 ? 0 : e > 30 ? 31743 : x >>> 16 & 32768 | e << 10 | x >>> 13 & 1023; }; })(); // 16 bitlik kəsr: rəng üçün bəsdir
// Həndəsə yığan: nöqtələr birbaşa təkrar istifadə olunan massivlərə yazılır (zibil yaranmır, telefonda qat-qat tezdir)
class Geo {
  constructor() { const q = Geo.pool.pop() || { P: new Float32Array(24576), N: new Float32Array(24576), U: new Float32Array(16384), L: new Float32Array(8192), S: new Float32Array(8192), C: new Uint16Array(32768), I: new Uint32Array(16384) }; Object.assign(this, q); this.cap = q.P.length / 3; this.nv = 0; this.ni = 0; this.seed = 0; const g = this; this.p = { get length() { return g.nv * 3; } }; this.i = { get length() { return g.ni; }, push(...a) { if (g.ni + a.length > g.I.length) g.growI(); for (const v of a) g.I[g.ni++] = v; } }; }
  get u() { return this.U; }
  growV() { const g = (a, k) => { const n = new a.constructor(this.cap * 2 * k); n.set(a); return n; }; this.P = g(this.P, 3); this.N = g(this.N, 3); this.U = g(this.U, 2); this.L = g(this.L, 1); this.S = g(this.S, 1); this.C = g(this.C, 4); this.cap *= 2; }
  growI() { const n = new Uint32Array(this.I.length * 2); n.set(this.I); this.I = n; }
  free() { if (this.P && Geo.pool.length < 8) Geo.pool.push({ P: this.P, N: this.N, U: this.U, L: this.L, S: this.S, C: this.C, I: this.I }); this.P = this.I = null; }
  v(x, y, z, nx, ny, nz, u, v, l, c, k = 1) { const i = this.nv; if (i >= this.cap) this.growV(); this.nv++; const a = i * 3, b = i * 2, d = i * 4, P = this.P, N = this.N, C = this.C; P[a] = x; P[a + 1] = y; P[a + 2] = z; N[a] = nx; N[a + 1] = ny; N[a + 2] = nz; this.U[b] = u; this.U[b + 1] = v; this.L[i] = l; this.S[i] = this.seed; C[d] = F16(c[0] * k); C[d + 1] = F16(c[1] * k); C[d + 2] = F16(c[2] * k); return i; }
  ix3(a, b, c) { if (this.ni + 3 > this.I.length) this.growI(); const I = this.I; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; }
  // a,b,c,d saat əqrəbinin əksinə; uv = [u0,v0,u1,v1]
  q(a, b, c, d, uv, l, col, k0 = 1, k1 = 1, nn) {
    let nx, ny, nz; if (nn) [nx, ny, nz] = nn; else { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L; }
    const o = this.v(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1], l, col, k0); this.v(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[1], l, col, k0); this.v(c[0], c[1], c[2], nx, ny, nz, uv[2], uv[3], l, col, k1); this.v(d[0], d[1], d[2], nx, ny, nz, uv[0], uv[3], l, col, k1);
    this.ix3(o, o + 1, o + 2); this.ix3(o, o + 2, o + 3);
  }
  t(a, b, c, uv, l, col) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L; const o = this.v(...a, nx, ny, nz, uv[0], uv[1], l, col); this.v(...b, nx, ny, nz, uv[2], uv[3], l, col); this.v(...c, nx, ny, nz, uv[4], uv[5], l, col); this.ix3(o, o + 1, o + 2); }
  // yönlü qutu: mərkəz, x oxu vahid vektoru, yarım ölçülər
  box(x, y, z, ax, az, a, h, b, l, col, uvs = 1, bottom) {
    const P = (i, j, k) => [x + ax * a * i - az * b * k, y + h * j, z + az * a * i + ax * b * k], U = (w, q) => [0, 0, w * uvs, q * uvs];
    this.q(P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), U(2 * a, h), l, col, .8); this.q(P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1), U(2 * a, h), l, col, .8);
    this.q(P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), U(2 * b, h), l, col, .8); this.q(P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), U(2 * b, h), l, col, .8);
    this.q(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), U(2 * a, 2 * b), l, col); if (bottom) this.q(P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1), U(2 * a, 2 * b), l, col, .5, .5);
  }
  cyl(x, y, z, r0, r1, h, n, l, col, cap) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, A = [x + Math.cos(a) * r0, y, z - Math.sin(a) * r0], B = [x + Math.cos(b) * r0, y, z - Math.sin(b) * r0], C = [x + Math.cos(b) * r1, y + h, z - Math.sin(b) * r1], D = [x + Math.cos(a) * r1, y + h, z - Math.sin(a) * r1]; this.q(A, B, C, D, [i / n * r0 * 2, 0, (i + 1) / n * r0 * 2, h / 3], l, col, .85); if (cap) this.t(D, C, [x, y + h + cap, z], [0, 0, 1, 0, .5, 1], l, col); } }
  dome(x, y, z, r, n, l, col, sq = 1) { const m = 6; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const P = (a, b) => { const t = b / m * 1.5708, u = a / n * 6.2832; return [x + Math.cos(u) * Math.cos(t) * r, y + Math.sin(t) * r * sq, z - Math.sin(u) * Math.cos(t) * r]; }; this.q(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), [0, 0, 1, 1], l, col); } }
// sm: 8 bitlik normal (divarlar); yol üçün 16 bit – parıltı pillələnməsin
  build(sm) {
    if (!this.ni) { this.free(); return null; } const g = new THREE.BufferGeometry(), nv = this.nv, k = nv * 3, A = (n, a, s, z) => { const t = new THREE.BufferAttribute(a, s, z); t.onUpload(Geo.drop); g.setAttribute(n, t); return t; }, m = sm ? 127 : 32767, q = sm ? new Int8Array(nv * 4) : new Int16Array(nv * 4), N = this.N; for (let i = 0; i < nv; i++) { q[i * 4] = Math.round(N[i * 3] * m); q[i * 4 + 1] = Math.round(N[i * 3 + 1] * m); q[i * 4 + 2] = Math.round(N[i * 3 + 2] * m); }
    A('position', this.P.slice(0, k), 3); A('normal', q, 4, true); A('uv', this.U.slice(0, nv * 2), 2); A('layer', this.L.slice(0, nv), 1); A('seed', this.S.slice(0, nv), 1); const cb = new THREE.InterleavedBuffer(this.C.slice(0, nv * 4), 4); cb.isFloat16BufferAttribute = true; cb.onUpload(Geo.drop); g.setAttribute('color', new THREE.InterleavedBufferAttribute(cb, 3, 0)); const I = this.I.subarray(0, this.ni), ix = new THREE.BufferAttribute(nv < 65535 ? new Uint16Array(I) : new Uint32Array(I), 1); ix.onUpload(Geo.drop); g.setIndex(ix); g.computeBoundingSphere(); this.free(); return g;
  }
}

Geo.pool = []; Geo.nil = new Float32Array(0); Geo.drop = function () { this.array = Geo.nil; }; // GPU-ya göndəriləndən sonra nüsxə yaddaşda saxlanmır
const World = {
  chunks: new Map(), queue: [], U: { night: { value: 0 }, lit: { value: 0 }, wet: { value: 0 }, noise: { value: null }, time: { value: 0 }, snow: { value: 0 }, sea: { value: new THREE.Vector2() } },
  Q: { // ss: MSAA, casc: kölgə pilləsi, r0/r1: radiusu, lamps: real küçə işığı, refl: maşında canlı əksolunma
    min: { r: 300, tree: .3, shadow: 1024, casc: 1, r0: 36, r1: 36, px: .85, lod: 900, ani: 2, ss: 2, ao: 0, bloom: 3, mb: 0, sharp: 1, lamps: 2, refl: 0, lo: 1 },
    low: { r: 380, tree: .4, shadow: 1024, casc: 1, r0: 44, r1: 44, px: 1, lod: 1300, ani: 2, ss: 2, ao: 0, bloom: 4, mb: 0, sharp: 1, lamps: 3, refl: 0, lo: 1 },
    mid: { r: 600, tree: .75, shadow: 1536, casc: 2, r0: 26, r1: 110, px: 1.5, lod: 2600, ani: 4, ss: 4, ao: 7, bloom: 5, mb: 1, sharp: 1, lamps: 6, refl: 1 },
    high: { r: 900, tree: 1, shadow: 2048, casc: 2, r0: 26, r1: 130, px: 2, lod: 9000, ani: 8, ss: 4, ao: 12, bloom: 6, mb: 1, sharp: 1, lamps: 8, refl: 1 },
  },
};
{
  const W = World, L = Tex.L, WHITE = [1, 1, 1];
  const WALL = [[.97, .92, .82], [.98, .97, .93], [.93, .82, .62], [.95, .86, .78], [.86, .86, .84], [.85, .9, .92], [.88, .92, .82], [.96, .88, .7]];
    const ASP = { 0: 0, 1: 0, 2: 0, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5 };

  const pay = W.pay = () => performance.now() > W.dl; W.dl = Infinity; // vaxt payı bitibsə iş növbəti kadra keçir
  W.init = function (scene, quality, renderer) {
    W.scene = scene; W.q = W.Q[quality]; W.r = renderer; W.U.noise.value = W.U.noise.value || Tex.noise(); Tex.init(quality, W.q.ani, W.U); W.mats(); W.assign(); W.obbs(); W.plane = W.planes(); Flora.init(renderer, scene, quality); W.lod(); W.boards(); W.nameSigns(); W.radars = W.findRadars();
  };
  W.mats = function () {
    W.mRoad = Tex.mRoad(); W.mBld = Tex.mBld(); for (const A of Z.AR) W.areaOff(A); W.mBank = Tex.hook(new THREE.MeshStandardMaterial({ metalness: 0 }), 'bank', {}, 'varying vec3 vNw;\n', 'vWp=position; vNw=normal;', 'varying vec3 vNw;\n', `
    vec3 N=normalize(vNw); vec2 p=vWp.xz; float n1=nz(p*.021), n2=nz(p*.13), k=smoothstep(.93,.98,N.y+(n2-.5)*.03); vec2 q=mix(vec2(dot(p,normalize(vec2(-N.z,N.x)+1e-4)),vWp.y*1.7),p,k); vec3 g=texture(tSC,vec3(q/2.6,5.)).rgb, s=texture(tSC,vec3(q/3.2,7.)).rgb, b=texture(tSC,vec3(p/1.3,2.)).rgb*vec3(.80,.76,.72); float m=smoothstep(.42,.66,n1*.6+n2*.4);
    diffuseColor=vec4(mix(mix(g,s,m),b,k)*(.8+.4*n1),1.); gN=N; gR=.95; if(uSe.y>.5) diffuseColor.rgb*=vec3(1.25,1.0,.62); if(uSe.x>.5) diffuseColor.rgb*=vec3(.9,1.14,.74); if(uSn>.5) diffuseColor.rgb=mix(diffuseColor.rgb*.6,snC(p),smoothstep(.35,.75,N.y+(n2-.5)*.5)*.95);`);
    W.mSnow = Tex.hook(new THREE.MeshStandardMaterial({ metalness: 0 }), 'qar', {}, 'varying vec3 vNw;\n', 'vWp=position; vNw=normal;', 'varying vec3 vNw;\n', `
    vec2 p=vWp.xz; float a=nz(p*.37), b=nz(p*1.9), d=smoothstep(.52,.78,b*.6+a*.5); vec3 S=snC(p)*(.90+.14*b); S=mix(S,vec3(.42,.41,.41),d*.38*(1.-.6*smoothstep(.8,.97,normalize(vNw).y))); diffuseColor=vec4(S,1.); gR=.86; float e=.35, c0=nz(p*.23+.4); gN=normalize(normalize(vNw)+vec3(nz((p+vec2(e,0.))*.23+.4)-c0,0.,nz((p+vec2(0.,e))*.23+.4)-c0)*-3.);`);
    const far = (m, a, b) => { m.onBeforeCompile = s => { s.vertexShader = 'varying float vDs;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vDs=length(mvPosition.xyz);'); s.fragmentShader = 'varying float vDs;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.a*=smoothstep(${a}.,${b}.,vDs);`); }; return m; };
    W.mPool = far(new THREE.MeshBasicMaterial({ map: Tex.glow(), color: 0xffb469, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), W.q.lamps > 4 ? 60 : 24, W.q.lamps > 4 ? 105 : 50);
    W.mGlow = new THREE.PointsMaterial({ map: W.mPool.map, color: 0xffc27a, size: 1.5, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false });
    W.mWater = Tex.hook(new THREE.MeshStandardMaterial({ metalness: 0, transparent: true }), 'water', { tWn: { value: Tex.water } }, '', 'vWp=position;', 'uniform sampler2D tWn;\n', `vec2 p=vWp.xz; vec3 a=nXY(texture2D(tWn,p*.17+uT*vec2(.05,.11)).rgb), b=nXY(texture2D(tWn,p.yx*.31-uT*vec2(.09,.04)).rgb), e=nXY(texture2D(tWn,p*.9+uT*vec2(.2,.35)).rgb); vec2 q=a.xy+b.xy+e.xy*.6; gN=normalize(vec3(q.x*.20,1.,q.y*.20)); gR=.06; vec3 V=normalize(cameraPosition-vWp); float fr=pow(1.-clamp(dot(V,gN),0.,1.),3.), fo=smoothstep(.60,.74,nz(p*.16+uT*vec2(.02,.05))*.6+nz(p*.61+uT*vec2(.05,.12))*.4); diffuseColor=vec4(mix(vec3(.040,.058,.046),vec3(.52,.55,.55),fo),clamp(.55+.4*fr+fo*.4,0.,1.)); gR=mix(gR,.6,fo);`);
    W.uPx = { value: 1 / 800 }; W.mWire = new THREE.MeshBasicMaterial({ color: 0x0b0c0d, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }); // nazik naqil: ən azı bir piksel, inceldikcə şəffaflaşır
    W.mWire.onBeforeCompile = s => { s.uniforms.uPx = W.uPx; s.vertexShader = 'attribute vec4 oe; uniform float uPx; varying float vS,vR;\n' + s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(position,1.); { vec3 b=(modelViewMatrix*vec4(oe.xyz,1.)).xyz-mvPosition.xyz; float dw=length(mvPosition.xyz), px=dw*2./projectionMatrix[1][1]*uPx, r=.0075/px, h=max(r,.5)+.5; vec3 n=cross(normalize(b+1e-5),mvPosition.xyz/dw); mvPosition.xyz+=normalize(n+1e-6)*oe.w*h*px; vS=sign(oe.w)*h*sign(oe.w)*oe.w; vR=r; } gl_Position=projectionMatrix*mvPosition;'); s.fragmentShader = 'varying float vS,vR;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a*=.92*clamp(max(vR,.5)+.5-abs(vS),0.,1.)*clamp(vR*2.,.34,1.);'); };
    Sky.cbs = (Sky.cbs || []).filter(f => !f.w); const cb = K => { W.mPool.color.set(0xffb469).multiplyScalar(.20 * K); W.mGlow.color.set(0xffc27a).multiplyScalar(2.2 * K); }; cb.w = 1; Sky.cbs.push(cb);
  };
  // qrafika səviyyəsi dəyişəndə dünyanı yeni teksturalarla qurur
  W.requal = function (quality) { W.stop(); for (const C of W.chunks.values()) W.drop(C); W.chunks.clear(); Ydm.free(); Rst.free(); W.q = W.Q[quality]; const old = [W.mRoad, W.mBld, W.mBank, W.mSnow, W.mWater, W.mPool, W.mGlow]; Tex.init(quality, W.q.ani, W.U); W.mats(); Flora.free(); Flora.init(W.r, W.scene, quality); old.forEach(m => m.dispose()); };
  W.drop = C => { W.scene.remove(C.grp); C.grp.traverse(o => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); }); };

  // ---------- yer örtüyü: uzaq rəng xəritəsi (Sentinel-2 peyk şəkli) + material çəkiləri (R ot, G meşə döşəməsi, B çınqıl, R+G döşəmə)
  // sahə yaxınlaşanda qurulur, uzaqlaşanda yaddaşdan silinir; şəkil iki addımda çəkilir ki, kadr dayanmasın
  W.areaG = function* (A) { if (A.mat) return; const g = A.gt || (A.gt = []); while (g.length < 2) { const t = yield* W.paintG(A, g.length); if (A.gt !== g) return t.dispose(); g.push(t); yield; } const M = Tex.mGround(g[0], g[1], [6.24 / A.W, 6.3 / A.H, A.i ? 1 : 3, 1]); yield* W.regionG(A, M); if (A.gt !== g) return; A.mat = M; W.dirtyLod = 1; };
  W.sync = g => { W.dl = Infinity; let r; do r = g.next(); while (!r.done); return r.value; };
  W.areaOn = A => { if (!A.mat) W.sync(W.areaG(A)); };
  W.areaOff = function (A) { if (!A.gt) return; for (const [k, C] of W.chunks) if (C.A === A) { W.dead.push(C); W.chunks.delete(k); } if (A.reg) { W.scene.remove(A.reg); A.reg.geometry.dispose(); } A.gt.forEach(t => t.dispose()); A.mat?.dispose(); A.gt = A.mat = A.reg = null; Flora.forget?.(A); W.dirtyLod = 1; };
  W.areas = function (x, z) { for (const A of Z.AR) { if (!A.ready) continue; const d = Z.dArea(A, x, z); if (d > 6400) W.areaOff(A); else if (!A.mat && d < 1500) W.areaOn(A); } }; // dərhal (yüklənmə, yerdəyişmə)
  W.areaWant = function (x, z) { let b = null, bd = 4800; for (const A of Z.AR) { if (!A.ready) continue; const d = Z.dArea(A, x, z); if (d > 6400) W.areaOff(A); else if (!A.mat && d < bd) { bd = d; b = A; } } return b; };
  W.paintG = function* (A, ti) {
    const g = A.lg, town = !A.i, C = [[104, 118, 66], [146, 136, 82], [66, 84, 42], [92, 114, 52], [112, 130, 64], [100, 114, 74], [138, 132, 122], [156, 150, 138], [70, 104, 108], [110, 117, 72], [86, 124, 54], [172, 162, 148], [84, 140, 62]], WG = [[205, 0, 0], [110, 0, 0], [12, 243, 0], [180, 60, 0], [250, 0, 0], [200, 20, 0], [60, 0, 120], [60, 0, 90], [20, 0, 235], [190, 0, 12], [252, 0, 0], [255, 255, 0], [255, 0, 0]];
    if (!town) WG[6] = [215, 0, 12]; const T = ti ? WG : C, bl = town ? Z.bld.filter(Z.isT) : Z.bld.filter(b => b.cx > A.X0 - 30 && b.cx < A.X1 + 30 && b.cz > A.Z0 - 30 && b.cz < A.Z1 + 30), ed = town ? Z.edges.slice(0, Z.nT) : Z.edges.filter(E => { for (let i = 0; i < E.n; i += 4) if (E.x[i] > A.X0 - 40 && E.x[i] < A.X1 + 40 && E.z[i] > A.Z0 - 40 && E.z[i] < A.Z1 + 40) return true; return false; }); if (pay()) yield;
    {
      const [a, ax] = Tex.mk(g.nx, g.nz), id = ax.createImageData(g.nx, g.nz); for (let i = 0; i < g.a.length; i++) { if (!(i & 1023) && pay()) yield; const c = T[g.a[i]], v = ti ? 0 : (hash(i, 3) - .5) * 22 + (hash((i % g.nx) >> 3, (i / g.nx | 0) >> 3) - .5) * 16; id.data[i * 4] = c[0] + v; id.data[i * 4 + 1] = c[1] + v; id.data[i * 4 + 2] = c[2] + v * .7; id.data[i * 4 + 3] = 255; }
      if (ti) for (let t = Z.tr, i = t.s[A.c0], e = t.s[A.c0 + A.nc * A.nr]; i < e; i++) { if (!(i & 1023) && pay()) yield; if (t.h[i] <= 5.5) continue; const k = (((t.z[i] - A.Z0) / g.cs | 0) * g.nx + ((t.x[i] - A.X0) / g.cs | 0)) * 4, D = id.data; if (g.a[k / 4] === 8) continue; D[k] = D[k] * .4 + 7; D[k + 1] = D[k + 1] * .4 + 140; D[k + 2] *= .4; } // çətir altında meşə döşəməsi
      if (ti && !town) { // cənub tarlaları: peyk rənginə görə yaşıl yer ot, qonur yer torpaq
        const sm = Tex.mk(g.nx, g.nz)[1]; sm.imageSmoothingQuality = 'high'; sm.drawImage(Res.img[A.sat], 0, 0, g.nx, g.nz); yield; const q = sm.getImageData(0, 0, g.nx, g.nz).data, D = id.data; yield; for (let i = 0; i < g.a.length; i++) { if (!(i & 1023) && pay()) yield; const y = g.a[i]; if (y !== 1 && y !== 4 && y !== 9) continue; const k = i * 4, v = clamp((q[k + 1] / Math.max(q[k], 1) - .94) / .1, 0, 1); if (D[k + 1] < 100) D[k] = 150 + 100 * v; }
      }
      yield; ax.putImageData(id, 0, 0); yield;
      if (pay()) yield; const w = Math.round((W.q === W.Q.high ? .5 : W.q === W.Q.mid ? .375 : .25) * A.W), k = w / A.W, h = Math.round(A.H * k), [c, x] = Tex.mk(w, h); x.imageSmoothingQuality = 'high'; x.drawImage(ti ? a : Res.img[A.sat], 0, 0, w, h); if (!ti) { x.globalAlpha = .10; x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0, w, h); x.globalAlpha = 1; x.imageSmoothingEnabled = true; } x.setTransform(k, 0, 0, k, -A.X0 * k, -A.Z0 * k); x.lineCap = x.lineJoin = 'round';
      if (ti) for (const [ww, col] of [[1, 'rgba(70,0,170,.7)'], [.62, 'rgba(8,0,247,1)']]) for (const m of Z.rivers) { if (pay()) yield; x.strokeStyle = col; x.lineWidth = (m[2] > 7 ? 62 : m[2] > 4 ? 24 : 9) * ww; x.beginPath(); for (let i = 3; i < m.length; i += 2) x.lineTo(m[i], m[i + 1]); x.stroke(); }
      x.fillStyle = ti ? 'rgba(45,0,55,.62)' : 'rgba(134,124,104,.22)'; for (const b of bl) { if (pay()) yield; x.beginPath(); for (let i = 0; i < b.n; i++) x.lineTo(b.cx + (b.p[i * 2] - b.cx) * 1.3, b.cz + (b.p[i * 2 + 1] - b.cz) * 1.3); x.fill(); }
      for (const E of ed) { if (pay()) yield; x.strokeStyle = ti ? E.c >= 7 ? 'rgba(20,0,60,.9)' : E.S && E.pop ? 'rgba(140,0,60,.5)' : 'rgba(50,0,110,.75)' : E.c >= 7 ? 'rgba(150,134,104,.6)' : 'rgba(136,126,106,.4)'; x.lineWidth = E.w + (E.c >= 7 ? 0 : 2.4); x.beginPath(); for (let i = 0; i < E.n; i++) x.lineTo(E.x[i], E.z[i]); x.stroke(); }
      const G = Gfx.strips(c, !ti, W.q.ani); let r; while (!(r = G.next()).done) if (pay()) yield; c.width = c.height = 1; return r.value; }
  };

  // ---------- obyektləri hissələrə bölmək
  const ck = (x, z) => Math.floor((x - Z.X0) / Z.CH) + ',' + Math.floor((z - Z.Z0) / Z.CH);
  W.assign = function () {
    W.cd = new Map(); const get = k => { let c = W.cd.get(k); if (!c) W.cd.set(k, c = { b: [], e: new Map(), n: [], m: [], r: [] }); return c; };
    for (const b of Z.bld) get(ck(b.cx, b.cz)).b.push(b);
    for (const E of Z.edges) for (let i = 0; i + 1 < E.n; i++) { const c = get(ck((E.x[i] + E.x[i + 1]) / 2, (E.z[i] + E.z[i + 1]) / 2)); let l = c.e.get(E); if (!l) c.e.set(E, l = []); l.push(i); }
    Z.nodes.forEach((n, i) => { n.i = i; if (n.e.length) get(ck(n.x, n.z)).n.push(n); });
    for (const m of Z.misc) if (m[0] === 'fort' || m[0] === 'wall') { for (let i = 1; i + 3 < m.length; i += 2) { const L = Math.hypot(m[i + 2] - m[i], m[i + 3] - m[i + 1]), n = Math.max(1, Math.round(L / 6)); for (let k = 0; k < n; k++) { const a = [lerp(m[i], m[i + 2], k / n), lerp(m[i + 1], m[i + 3], k / n), lerp(m[i], m[i + 2], (k + 1) / n), lerp(m[i + 1], m[i + 3], (k + 1) / n)]; get(ck(a[0], a[1])).m.push([m[0], ...a]); } } } else if (m[0] === 'rail') W.railSplit(m, get, ck); else if (m[0] !== 'river' && m[0] !== 'sgn') get(ck(m[1], m[2])).m.push(m);
    for (const m of Z.rivers) for (let i = 3; i + 3 < m.length; i += 2) { const L = Math.hypot(m[i + 2] - m[i], m[i + 3] - m[i + 1]), n = Math.max(1, Math.ceil(L / 14)); for (let k = 0; k < n; k++) { const x0 = lerp(m[i], m[i + 2], k / n), z0 = lerp(m[i + 1], m[i + 3], k / n), x1 = lerp(m[i], m[i + 2], (k + 1) / n), z1 = lerp(m[i + 1], m[i + 3], (k + 1) / n); if (Z.area(x0, z0)) get(ck(x0, z0)).r.push([x0, z0, x1, z1, m[2]]); } }
  };
  W.obbs = function () { for (const b of Z.bld) { let best = 1e12; for (let i = 0; i < b.n; i++) { const j = (i + 1) % b.n; let ux = b.p[j * 2] - b.p[i * 2], uz = b.p[j * 2 + 1] - b.p[i * 2 + 1]; const l = Math.hypot(ux, uz); if (l < .8) continue; ux /= l; uz /= l; let a0 = 1e9, a1 = -1e9, c0 = 1e9, c1 = -1e9; for (let k = 0; k < b.n; k++) { const x = b.p[k * 2], z = b.p[k * 2 + 1], a = x * ux + z * uz, c = -x * uz + z * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); c0 = Math.min(c0, c); c1 = Math.max(c1, c); } const A = (a1 - a0) * (c1 - c0); if (A < best) { best = A; let a = (a1 - a0) / 2, c = (c1 - c0) / 2; const ma = (a0 + a1) / 2, mc = (c0 + c1) / 2, x = ma * ux - mc * uz, z = ma * uz + mc * ux; if (a < c) { const t = ux; ux = -uz; uz = t; [a, c] = [c, a]; } b.o = { x, z, ux, uz, a, b: c }; } } b.fill = b.o ? b.a / best : 0; b.h = W.bh(b); } };
  W.bh = b => b.t === 0 ? 2.5 : b.t === 1 ? b.f * 3 : b.t === 2 ? b.f * 2.9 : b.t === 3 ? 3.7 + (b.f - 1) * 3.1 : b.t === 4 ? (b.a > 900 ? 6.2 : 4.2) : b.t === 5 ? b.f * 3.4 : b.t === 6 ? 8 : b.t === 7 ? 12 : 13;

  // ---------- bina
  const palette = (r, a) => a[(r() * a.length) | 0];
  function wall(g, x0, z0, x1, z1, y0, y1, nb, v0, v1, l, col, k0 = 1, k1 = 1, y0b, y1b) { g.q([x0, y0, z0], [x1, y0b ?? y0, z1], [x1, y1b ?? y1, z1], [x0, y1, z0], [0, v0, nb, v1], l, col, k0, k1); }
  function building(g, b) {
    const r = rng(b.i * 31 + 7), p = b.p, n = b.n; g.seed = (b.i % 97) + (b.sg ? 101 : 1); const r2 = rng(b.i * 57 + 3); let lo = 1e9, hi = -1e9, av = 0;
    for (let i = 0; i < n; i++) { const h = Z.terr(p[i * 2], p[i * 2 + 1]); lo = Math.min(lo, h); hi = Math.max(hi, h); av += h / n; } hi = Math.min(hi, av + .7, lo + 2.2) + .12; lo -= .4;
    const t = b.t, old = b.old || t === 1 && r() < .22, tint = old ? [.98, .96, .92] : palette(r, WALL), H = b.h, top = hi + H; let bay = 3.2, up, gr, dr = L.door;
    if (t === 0) up = gr = r() < .45 ? L.ind : L.plain; else if (t === 1) { up = gr = old ? L.owin : L.win; dr = old ? L.odoor : L.door; } else if (t === 2) { up = gr = L.panel; bay = 3.5; } else if (t === 3) { gr = L.shop; up = old ? L.owin : L.win; dr = L.shop; bay = 3.6; } else if (t === 4) { up = gr = L.ind; bay = 4.5; } else if (t === 5) { up = gr = old ? L.owin : L.win; bay = 3; } else if (t === 6) { up = gr = L.owin; bay = 3.4; } else { up = gr = L.glass; bay = 3.6; }
    const wc = t === 4 ? palette(r, [[.8, .84, .86], [.86, .8, .7], [.68, .76, .84], [.9, .9, .88]]) : t >= 7 ? [.95, .97, 1] : t === 6 ? [1.05, 1.03, .98] : tint, shopT = palette(r, [[.8, .25, .2], [.2, .42, .7], [.22, .5, .34], [.9, .62, .2], [.35, .35, .4]]);
    const gh = t === 3 ? 3.7 : t === 4 || t >= 6 ? H : H / b.f; let li = 0, ll = 0; const s = b.cw > 0 ? 1 : -1;
    const E = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; let a = [p[i * 2], p[i * 2 + 1]], c = [p[j * 2], p[j * 2 + 1]]; if (s > 0) [a, c] = [c, a]; const l = Math.hypot(c[0] - a[0], c[1] - a[1]); E.push([a, c, l]); if (l > ll) { ll = l; li = i; } }
    E.forEach(([a, c, l], i) => {
      if (l < .15) return; const nb = Math.max(1, Math.round(l / bay)), small = l < 1.9, mix = (q) => [lerp(a[0], c[0], q), lerp(a[1], c[1], q)];
      if (hi - lo > .2) wall(g, ...a, ...c, lo, hi, l / 3, 0, (hi - lo) / 3, L.stone, [.8, .79, .76], .6, .85);
      const vf = t >= 6 ? 3 : t === 4 && b.h > 5 ? 1.4 : 1;
      if (small) wall(g, ...a, ...c, hi, top, l / 3, 0, b.f, t === 4 ? L.ind : old ? L.stone : L.plain, wc, .78, .95);
      else {
        if (i === li && (t === 0 && gr === L.plain || t === 1 || t === 2 || t === 5 || t === 6)) { const d = nb >> 1, m0 = mix(d / nb), m1 = mix((d + 1) / nb); if (d) wall(g, ...a, ...m0, hi, hi + gh, d, 0, vf, gr, wc, .74, 1); wall(g, ...m0, ...m1, hi, hi + gh, 1, 0, 1, dr, wc, .74, 1); if (d + 1 < nb) wall(g, ...m1, ...c, hi, hi + gh, nb - d - 1, 0, vf, gr, wc, .74, 1); }
        else wall(g, ...a, ...c, hi, hi + gh, nb, 0, vf, t === 3 && l < ll * .6 && i % 2 ? up : gr, t === 3 ? [lerp(wc[0], shopT[0], .35), lerp(wc[1], shopT[1], .35), lerp(wc[2], shopT[2], .35)] : wc, .74, 1);
        if (top - hi - gh > .5) wall(g, ...a, ...c, hi + gh, top, nb, 0, b.f - 1, up, wc, 1, .94);
        const nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l, ux = -nz * -1, uz = -nx; if ((t === 1 || t === 3 || t === 5) && r2() < .7) { const x = a[0] + ux * .14 + nx * .06, z = a[1] + uz * .14 + nz * .06; g.cyl(x, hi - .1, z, .045, .045, H - .1, 6, L.white, [.42, .43, .44]); }
        if (t < 4 && t > 0) for (let k = 0; k < nb; k++) if (r2() < (t === 2 ? .16 * b.f : .1)) { const f = t === 2 ? (r2() * b.f | 0) : b.f - 1, q = mix((k + .93) / nb), y = hi + gh * f + 1.75; if (t === 3 && !f) continue; g.box(q[0] + nx * .16, y, q[1] + nz * .16, ux, uz, .38, .52, .15, L.white, [.62, .62, .6], 1, true); g.box(q[0] + nx * .315, y + .08, q[1] + nz * .315, ux, uz, .19, .36, .006, L.white, [.10, .10, .11]); }
      }
    });
    // dam
    const o = b.o, C = b.col, red = b.red > 1.28, clay = red && t !== 4 && t !== 0 && (old || b.a < 420 || b.red < 1.7), rl = clay ? L.tile : L.metal, rc = clay ? [.84 * Math.max(.06, (C[0] / .243 - .3) / .7), .42 * Math.max(.06, (C[1] / .105 - .3) / .7), .30 * Math.max(.06, (C[2] / .058 - .3) / .7)] : C.map(v => v / .60);
    const lum = (C[0] + C[1] + C[2]) / 3, bright = lum > .2 || C[2] > C[0] * 1.15, flat = t === 2 ? !red && !bright : (t === 3 && !old || t === 5) && !red && !bright && r() < .5 || t >= 7;
    if (!flat && o && b.fill > .8 && o.b < 16) roof(g, o, top, t === 0 ? .3 : .5, t === 4 ? .26 : t === 0 ? .2 : .46, rl, rc, r() < .3 && t !== 6, wc, old ? L.stone : L.plain);
    else {
      const pts = []; for (let i = 0; i < n; i++) pts.push([p[i * 2], p[i * 2 + 1]]); if (s > 0) pts.reverse(); // indi riyazi mənada saat əqrəbi
      let cap = pts, y = top; const ins = !flat && inset(pts, Math.min(3, Math.sqrt(b.a) * .2));
      if (ins) { y = top + Math.min(3, Math.sqrt(b.a) * .2) * .46; for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = pts[j], B = pts[i], C = ins[i], D = ins[j], l = Math.hypot(A[0] - B[0], A[1] - B[1]) / 2.6; g.q([B[0], top, B[1]], [A[0], top, A[1]], [D[0], y, D[1]], [C[0], y, C[1]], [0, 0, l, 1.2], rl, rc); } cap = ins; }
      else if (H > 3) { for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = pts[j], B = pts[i]; g.q([B[0], top, B[1]], [A[0], top, A[1]], [A[0], top + .55, A[1]], [B[0], top + .55, B[1]], [0, 0, 1, .2], L.plain, wc); g.q([A[0], top, A[1]], [B[0], top, B[1]], [B[0], top + .55, B[1]], [A[0], top + .55, A[1]], [0, 0, 1, .2], L.plain, wc, .7, .8); } }
      const tri = THREE.ShapeUtils.triangulateShape(cap.map(q => new THREE.Vector2(q[0], q[1])), []), b0 = g.p.length / 3, lay = ins ? rl : t === 4 ? L.metal : L.flat, cc = ins ? rc : t === 8 ? [.45, .6, .8] : C.map(v => v / (t === 4 ? .60 : .35));
      for (const q of cap) g.v(q[0], y, q[1], 0, 1, 0, q[0] / 4, q[1] / 4, lay, cc);
      for (const q of tri) { const [A, B, C] = q.map(k => cap[k]); const cr = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (cr > 0) g.i.push(b0 + q[0], b0 + q[2], b0 + q[1]); else g.i.push(b0 + q[0], b0 + q[1], b0 + q[2]); }
      if (t === 2 && o) for (let k = -1; k < 2; k++) g.box(o.x + o.ux * k * o.a * .6, top, o.z + o.uz * k * o.a * .6, o.ux, o.uz, 1.3, 1.9, 1.1, L.plain, [.8, .76, .7], .3);
    }
    if (t === 1 && r() < .5 && o) g.box(o.x + o.ux * o.a * .3, top + .4, o.z + o.uz * o.a * .3, o.ux, o.uz, .28, o.b * .46 + 1, .28, L.stone, [.9, .7, .6], .4);
    if (t === 6) { // məscid: günbəz və iki minarə
      g.cyl(o.x, top, o.z, 4.6, 4.6, 2, 16, L.owin, WHITE); g.dome(o.x, top + 2, o.z, 4.9, 20, L.plain, [.35, .62, .6], 1.1); g.cyl(o.x, top + 7.2, o.z, .12, .05, 1.8, 5, L.white, [.95, .78, .3]);
      for (const k of [-1, 1]) { const x = o.x + o.ux * k * (o.a + 1.6) - o.uz * (o.b), z = o.z + o.uz * k * (o.a + 1.6) + o.ux * (o.b), y = Z.terr(x, z) - .3; g.box(x, y, z, o.ux, o.uz, 1.35, 6, 1.35, L.plain, [1, .97, .9], .3); g.cyl(x, y + 6, z, 1.02, .9, 15, 12, L.plain, [1, .97, .9]); g.cyl(x, y + 20.4, z, 1.65, 1.65, 1.1, 12, L.plain, [.96, .93, .86]); g.cyl(x, y + 21, z, .8, .74, 4, 12, L.plain, [1, .97, .9]); g.cyl(x, y + 25, z, 1.05, .04, 4.4, 12, L.plain, [.35, .62, .6]); }
    }
    if (t >= 7 && o) { g.box(o.x, top, o.z, o.ux, o.uz, o.a * .7, 2.2, o.b * .7, L.glass, [.9, .95, 1], .28); for (let k = -4; k <= 4; k++) for (const m of [-1, 1]) { const x = o.x + o.ux * k * o.a * .22 - o.uz * m * (o.b + 1.2), z = o.z + o.uz * k * o.a * .22 + o.ux * m * (o.b + 1.2); if (Z.road(x, z, {}).edge > 1 && !Z.inBld(x, z, .3)) { const y = Z.terr(x, z) - .2; g.cyl(x, y, z, .4, .4, top - y, 8, L.white, [.95, .95, .93]); } } }
  }
  function inset(pts, d) { const n = pts.length, o = []; for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n]; let ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1]; const lu = Math.hypot(ux, uz), lv = Math.hypot(vx, vz); if (lu < .2 || lv < .2) return null; ux /= lu; uz /= lu; vx /= lv; vz /= lv; const nx = uz + vz, nz = -ux - vx, k = nx * uz - nz * ux; if (Math.abs(k) < .3) return null; o.push([b[0] + nx * d / k, b[1] + nz * d / k]); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; if ((pts[j][0] - pts[i][0]) * (o[j][0] - o[i][0]) + (pts[j][1] - pts[i][1]) * (o[j][1] - o[i][1]) <= .05) return null; if (!Z.inPoly(pts.flat(), o[i][0], o[i][1])) return null; } return o; }
  function roof(g, o, y, ov, pitch, l, c, gable, wc, wl) {
    const a = o.a + ov, b = o.b + ov, h = b * pitch, rg = gable ? a : Math.max(0, a - b), P = (i, k, yy) => [o.x + o.ux * i - o.uz * k, yy, o.z + o.uz * i + o.ux * k], e = y - .12, S = 2.6, sl = Math.hypot(b, h) / S;
    const A = P(-a, b, e), B = P(a, b, e), C = P(a, -b, e), D = P(-a, -b, e), R0 = P(-rg, 0, e + h), R1 = P(rg, 0, e + h), w = a * 2 / S, wr = (a - rg) / S;
    const quad = (p0, p1, p2, p3) => { const b0 = g.p.length / 3; g.q(p0, p1, p2, p3, [0, 0, w, sl], l, c); g.u[(b0 + 2) * 2] = w - wr; g.u[(b0 + 3) * 2] = wr; };
    quad(A, B, R1, R0); quad(C, D, R0, R1);
    if (gable) { const T = (p0, p1, r) => g.t(p0, p1, r, [0, 0, 2, 0, 1, 1], wl, wc); const i = P(a - ov, b - ov, y), j = P(a - ov, -b + ov, y), k = P(a - ov, 0, e + h), i2 = P(-a + ov, -b + ov, y), j2 = P(-a + ov, b - ov, y), k2 = P(-a + ov, 0, e + h); T(i, j, k); T(i2, j2, k2); g.q(B, A, R0, R1, [0, 0, 1, 1], L.plain, [.4, .36, .32]); g.q(D, C, R1, R0, [0, 0, 1, 1], L.plain, [.4, .36, .32]); }
    else { const u = b * 2 / S; g.t(B, C, R1, [0, 0, u, 0, u / 2, sl], l, c); g.t(D, A, R0, [0, 0, u, 0, u / 2, sl], l, c); g.q(D, C, B, A, [0, 0, 1, 1], L.plain, [.5, .46, .42]); }
  }

  // ---------- yol lentləri
  const strip = (g, E, i, o0, o1, y0, y1, u0, u1, lay, col, w, side = 0) => { const j = i + 1, P = (k, o, y) => { const x = E.x[k] + E.nx[k] * o, z = E.z[k] + E.nz[k] * o; return [x, Z.base(x, z) + y, z]; }, v0 = E.s[i], v1 = E.s[j], A = P(i, o0, y0), B = P(i, o1, y1), C = P(j, o1, y1), D = P(j, o0, y0), b = g.p.length / 3, nn = k => { if (side) return [-E.nx[k] * side, 0, -E.nz[k] * side]; Z.base(E.x[k], E.z[k]); const l = Math.hypot(G.dx, 1, G.dz); return [-G.dx / l, 1 / l, -G.dz / l]; }, N = nn(i), M = nn(j); g.seed = w; g.v(...A, ...N, u0, v0, lay, col); g.v(...B, ...N, u1, v0, lay, col); g.v(...C, ...M, u1, v1, lay, col); g.v(...D, ...M, u0, v1, lay, col); g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  W.strip = strip;
  const disc = (g, x, z, r, y, lay, col, n = 18) => { const b = g.p.length / 3; Z.base(x, z); const l = Math.hypot(G.dx, 1, G.dz), N = [-G.dx / l, 1 / l, -G.dz / l]; g.v(x, Z.base(x, z) + y, z, ...N, 0, 0, lay + 10, col); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, c = Math.cos(a), s = Math.sin(a), px = x + c * r, pz = z - s * r; g.v(px, Z.base(px, pz) + y, pz, ...N, c, s, lay + 10, col); if (i) g.i.push(b, b + i, b + i + 1); } };

  // ---------- hissə qurmaq
  // məhəllə hissə-hissə qurulur: vaxt payı bitəndə yield edir, kadr dayanmır (W.dl: payın sonu)
  W.buildG = function* (key) {
    const [ix, iz] = key.split(',').map(Number), x0 = Z.X0 + ix * Z.CH, z0 = Z.Z0 + iz * Z.CH, d = W.cd.get(key) || { b: [], e: new Map(), n: [], m: [], r: [] }, C = { key, cx: x0 + Z.CH / 2, cz: z0 + Z.CH / 2, grp: new THREE.Group(), segs: [], trunks: [], parked: [], lamps: [], poles: [], fn: [], pipes: [], gates: [], ex: [], A: Z.areaC(ix, iz) }, AR = C.A;
    // yer
    { const N = 24, st = Z.CH / N, M = N + 3, H = new Float32Array(M * M); for (let j = 0; j < M; j++) { if (pay()) yield; for (let i = 0; i < M; i++) H[j * M + i] = Z.terr(x0 + (i - 1) * st, z0 + (j - 1) * st); }
      const n = (N + 1) ** 2, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), U = new Float32Array(n * 2), I = []; let k = 0;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++, k++) { const x = x0 + i * st, z = z0 + j * st, q = (j + 1) * M + i + 1; P.set([x, H[q], z], k * 3); const a = (H[q - 1] - H[q + 1]) / (2 * st), b = (H[q - M] - H[q + M]) / (2 * st), l = Math.hypot(a, 1, b); Nn.set([a / l, 1 / l, b / l], k * 3); U.set([(x - AR.X0) / AR.W, (z - AR.Z0) / AR.H], k * 2); if (i < N && j < N) I.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, AR.mat); m.renderOrder = -5; m.receiveShadow = true; C.grp.add(m); }
    const base = new Geo(), road = new Geo(), g = new Geo(), pool = new Geo(), wires = [], tmp = {};
    const ed = [...d.e].sort((a, b) => b[0].c - a[0].c);
    // yol kənarı + səkilər
    for (const [E, l] of ed) if (E.c < 8) for (const i of l) { if (pay()) yield; if (E.br[i]) continue; const w = E.w / 2 + (E.walk ? E.walk + .8 : E.V ? .5 : 1.5); strip(base, E, i, -w, w, 0, 0, 0, 1, 6, WHITE, w * 2); }
    for (const n of d.n) { if (pay()) yield; const wk = n.e.map(i => Z.edges[i]).filter(e => e.walk); if (wk.length) disc(base, n.x, n.z, Math.max(...wk.map(e => e.w / 2 + e.walk)), .12, 5, WHITE, 18); }
    for (const [E, l] of ed) if (E.walk) for (const i of l) for (const s of [1, -1]) { if (pay()) yield; const a = E.w / 2 * s, b = (E.w / 2 + E.walk) * s; if (s > 0) { strip(base, E, i, a, a, .0, .13, 0, .1 / E.walk, 5, WHITE, E.walk, s); strip(base, E, i, a, b, .13, .13, 0, 1, 5, WHITE, E.walk); } else { strip(base, E, i, a, a, .13, .0, .1 / E.walk, 0, 5, WHITE, E.walk, s); strip(base, E, i, b, a, .13, .13, 1, 0, 5, WHITE, E.walk); } }
    const lay = E => E.pk ? 5 : E.surf === 1 ? (E.c === 8 ? 5 : E.V ? 9 : 4) : E.surf === 2 ? 4 : E.c <= 2 ? (E.ow ? 1 : 0) : ASP[E.c];
    for (const [E, l] of ed) { const w = E.w / 2, la = lay(E), oldT = E.c >= 3 && E.c <= 5 && Math.hypot(E.x[0] - 850, E.z[0] + 380) < 260; const bd = oldT ? 0 : Z.wear(E, E.x[l[0]], E.z[l[0]]) * .4; for (const i of l) { if (pay()) yield; strip(road, E, i, -w, w, .03, .03, 0, 1, oldT ? 7 : la + bd, WHITE, w * 2); } }
    for (const n of d.n) { if (pay()) yield; const es = n.e.map(i => Z.edges[i]).filter(e => e.c < 8); if (!es.length) continue; const mj = es.filter(e => e.c <= 2); if (es.length < 2 || mj.length === 2 && es.length > 1) continue; if (es.length === 2) { const [a, b] = es, da = a.a === n.i ? 1 : a.n - 2, db = b.a === n.i ? 1 : b.n - 2; const c = ((a.x[da] - n.x) * (b.x[db] - n.x) + (a.z[da] - n.z) * (b.z[db] - n.z)) / (Math.hypot(a.x[da] - n.x, a.z[da] - n.z) * Math.hypot(b.x[db] - n.x, b.z[db] - n.z) || 1); if (c < -.985) continue; }
      const hard = es.filter(e => !e.surf), top = (hard.length ? hard : es).sort((a, b) => a.c - b.c)[0]; disc(road, n.x, n.z, Math.max(...es.map(e => e.w / 2)) * 1.03, .03, top.surf ? top.V && top.surf === 1 ? 9 : 4 : Math.hypot(n.x - 850, n.z + 380) < 260 ? 7 : (top.c <= 4 ? 2 : 3) + Z.wear(top, n.x, n.z) * .4, WHITE, 18); }
    for (const [E, l] of ed) if (!E.surf && E.c < 5) { if (pay()) yield; W.scars(road, E, l); }
    // binalar
    for (const b of d.b) { if (pay()) yield; b.y ? b.y.build ? b.y.build(C, g, base, wires) : Ydm.build(C, g, base, b.y) : W.isV(b) ? W.vhouse(g, b) : building(g, b); if (b.ye) Ydm.build(C, g, base, b.ye); } yield; const under = new Geo(); yield* W.yards(C, key, g, base, road, wires, under, pool); if (!AR.i) { yield; yield* W.tek(C, d, g, pool, x0, z0); }
    // körpü, hasar, dirək, nişan, park edilmiş maşınlar
    // məhəccər qovuşan küçənin üstünə çıxmasın: yalnız başqa yolun asfaltına düşməyən ən uzun hissə qalır
    const rail = (E, [a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L)), O = [...new Set([...Z.nodes[E.a].e, ...Z.nodes[E.b].e])].filter(j => j !== E.i).map(j => Z.edges[j]).filter(e => e.c < 7), hit = (x, z) => O.some(e => { for (let k = 0; k + 1 < e.n; k++) { const dx = e.x[k + 1] - e.x[k], dz = e.z[k + 1] - e.z[k], t = clamp(((x - e.x[k]) * dx + (z - e.z[k]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(e.x[k] + dx * t - x, e.z[k] + dz * t - z) < e.w / 2 + .4) return true; } return false; }); if (!O.length) return [a, b]; let best = null, f = -1; for (let q = 0; q <= n + 1; q++) { const t = q / n, h = q > n || hit(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (h) { if (f >= 0 && (!best || q - 1 - f > best[1] - best[0])) best = [f, q - 1]; f = -1; } else if (f < 0) f = q; } if (!best || best[1] === best[0]) return null; if (best[1] - best[0] === n) return [a, b]; const P = q => [a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]; return [P(best[0]), P(best[1])]; };
    const put = (E, i, s, o) => { const j = i + 1, a = [E.x[i] + E.nx[i] * o * s, E.z[i] + E.nz[i] * o * s], b = [E.x[j] + E.nx[j] * o * s, E.z[j] + E.nz[j] * o * s]; return [a, b]; };
    for (const [E, l] of d.e) { if (E.c > 7) continue; if (pay()) yield; const hw = E.w / 2;
      for (const i of l) { if (pay()) yield;
        g.seed = 1;
        if (E.br[i]) { for (const s of [1, -1]) { const R = rail(E, put(E, i, s, hw + .15)); if (!R) continue; const [a, b] = R, ya = Z.base(...a), yb = Z.base(...b), W0 = (p0, p1, y0, y1, u, v, la, c, k) => { g.q([p0[0], y0[0] + u, p0[1]], [p1[0], y0[1] + u, p1[1]], [p1[0], y1[1] + v, p1[1]], [p0[0], y1[0] + v, p0[1]], [0, 0, 2, .5], la, c, k, 1); }; const y = s > 0 ? [yb, ya] : [ya, yb], y2 = [y[1], y[0]], p = s > 0 ? [b, a] : [a, b]; W0(p[0], p[1], y, y, -1.3, .85, L.plain, [.72, .71, .68], .6); W0(p[1], p[0], y2, y2, 0, .85, L.plain, [.8, .79, .76], .8); C.segs.push([a[0], a[1], b[0], b[1]]); } g.q([...put(E, i, 1, hw)[0].slice(0, 1), Z.base(E.x[i], E.z[i]) - 1.2, put(E, i, 1, hw)[0][1]], [put(E, i, 1, hw)[1][0], Z.base(E.x[i + 1], E.z[i + 1]) - 1.2, put(E, i, 1, hw)[1][1]], [put(E, i, -1, hw)[1][0], Z.base(E.x[i + 1], E.z[i + 1]) - 1.2, put(E, i, -1, hw)[1][1]], [put(E, i, -1, hw)[0][0], Z.base(E.x[i], E.z[i]) - 1.2, put(E, i, -1, hw)[0][1]], [0, 0, 1, 1], L.plain, [.4, .4, .4]); continue; }
      }
      // işıq dirəkləri / elektrik dirəkləri
      const every = E.c <= 3 ? 36 : 40, s0 = E.s[l[0]], s1 = E.s[l[l.length - 1] + 1], lit = E.S ? E.lamp : E.c <= 3 && E.walk || E.c <= 1; let prev = null;
      for (let s = every / 2; s < E.len; s += every) { if (s < s0 || s >= s1) continue; if (pay()) yield; Z.at(E, s, tmp); const o = tmp, side = lit && !E.ow && (s / every | 0) % 2 ? -1 : 1, nx = -o.dz * side, nz = o.dx * side, off = hw + (E.walk ? .55 : 1), x = o.x + nx * off, z = o.z + nz * off, dx = o.dx, dz = o.dz; if (Z.road(x, z, {}).edge < .35 || Z.inBld(x, z, .3) || Z.carve(x, z) > 1.5) { prev = null; continue; } const y = Z.terr(x, z) - .2;
        if (lit) { g.cyl(x, y, z, .1, .07, 7.6, 6, L.white, [.5, .53, .55]); g.box(x - nx * .9, y + 7.4, z - nz * .9, nx, nz, .95, .08, .05, L.white, [.5, .53, .55]); g.box(x - nx * 1.7, y + 7.3, z - nz * 1.7, nx, nz, .42, .13, .16, L.white, [.4, .42, .44]); const lx = x - nx * 1.7, lz = z - nz * 1.7; g.q([lx - .35, y + 7.27, lz - .35], [lx + .35, y + 7.27, lz - .35], [lx + .35, y + 7.27, lz + .35], [lx - .35, y + 7.27, lz + .35], [0, 0, 1, 1], L.lamp, WHITE); const R = 9, P = (a, b) => { const px = lx + a * R, pz = lz + b * R; return [px, Z.base(px, pz) + .1, pz]; }; for (let a = -1; a < 1; a += .5) for (let b = -1; b < 1; b += .5) pool.q(P(a, b + .5), P(a + .5, b + .5), P(a + .5, b), P(a, b), [(a + 1) / 2, (b + 1.5) / 2, (a + 1.5) / 2, (b + 1) / 2], 0, WHITE); C.trunks.push([x, z, .16]); C.lamps.push([lx, y + 7.2, lz]); }
        else if (E.c >= 3 && E.c <= 5 && (!E.S || E.pop)) { if (E.S) { g.seed = 700; g.box(x - nx * .13, y, z - nz * .13, nx, nz, .07, 1.7, .08, L.plain, [.9, .88, .84], .5); g.seed = 1; } g.cyl(x, y, z, .13, .09, 7.4, 6, E.S ? L.planks : L.plain, E.S ? [.8, .66, .55] : [.66, .62, .56]); g.box(x, y + 6.9, z, nx, nz, .7, .09, .05, L.plain, [.5, .47, .42]); C.trunks.push([x, z, .18]); if (prev) for (const k of [-.6, 0, .6]) { const a = [prev[0] + prev[3] * k, prev[1] + 7.2, prev[2] + prev[4] * k], b = [x + nx * k, y + 7.2, z + nz * k]; for (let q = 0; q < 5; q++) for (const t of [q / 5, (q + 1) / 5]) wires.push(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 4 * .7 * t * (1 - t), lerp(a[2], b[2], t)); } prev = [x, y, z, nx, nz]; C.poles.push(prev); } }
      // sürət nişanı
      if (E.c <= 3 && E.len > 80) for (const dir of E.ow ? [1] : [1, -1]) { const s = dir > 0 ? 16 : E.len - 16; if (s < s0 || s >= s1) continue; const o = Z.at(E, s, {}), nx = -o.dz * dir, nz = o.dx * dir, x = o.x + nx * (hw + .8), z = o.z + nz * (hw + .8); if (Z.road(x, z, {}).edge < .4 || Z.inBld(x, z, .5)) continue; signPost(g, x, z, o.dx * dir, o.dz * dir, L['s' + E.sp] || L.s40); C.trunks.push([x, z, .08]); }
      // park edilmiş
      if (E.c >= 2 && E.c <= 5 && !E.surf && (E.S ? E.pop : Math.hypot(E.x[0] - 300, E.z[0] + 60) < 1300)) for (let s = 14; s < E.len - 12; s += 7.5) { if (s < s0 || s >= s1 || hash(E.i * 3 + s | 0, 77) > (E.c === 5 ? .06 : .16)) continue; const side = E.ow || E.w < 6 ? 1 : hash(E.i, s | 0) < .5 ? 1 : -1, o = Z.at(E, s, {}), off = E.w / 2 - .75, x = o.x - o.dz * side * off, z = o.z + o.dx * side * off; if (E.w < 5) continue; C.parked.push([x, z, Math.atan2(-o.dx * side, -o.dz * side), hash(E.i, s * 3 | 0)]); }
    }
    for (const q of W.radars) if (q.key === key) { const y = Z.terr(q.px, q.pz) - .2; g.cyl(q.px, y, q.pz, .11, .09, 4.6, 6, L.white, [.75, .77, .78]); g.box(q.px, y + 4.3, q.pz, q.nx, q.nz, .3, .5, .24, L.white, [.88, .89, .9]); g.box(q.px, y + 4.45, q.pz, q.nx, q.nz, .2, .2, .27, L.white, [.08, .08, .1]); signPost(g, q.px + q.dx * .1, q.pz + q.dz * .1, q.dx, q.dz, L.cam, true); C.trunks.push([q.px, q.pz, .16]); }
    // qala divarı, abidələr
    if (d.t) { yield; W.rail(C, d.t, g); }
    for (const m of d.m) { if (pay()) yield; g.seed = 2; if (m[0] === 'fort') { const [, ax, az, bx, bz] = m; if (Z.road((ax + bx) / 2, (az + bz) / 2, tmp).edge < 4 || Z.road(ax, az, tmp).edge < 1 || Z.road(bx, bz, tmp).edge < 1) continue; const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, mx = (ax + bx) / 2, mz = (az + bz) / 2, y = Math.min(Z.terr(ax, az), Z.terr(bx, bz)) - .6, h = 5.2; g.box(mx, y, mz, ux, uz, l / 2 + .1, h, .55, L.stone, [.98, .94, .88], .33); for (let k = -1; k <= 1; k++) g.box(mx + ux * k * l / 3, y + h, mz + uz * k * l / 3, ux, uz, .62, .75, .5, L.stone, [.98, .94, .88], .33); C.segs.push([ax, az, bx, bz]); if (hash(ax | 0, az | 0) < .06) { g.cyl(ax, y, az, 3.1, 2.9, h + 1.6, 14, L.stone, [.96, .92, .86], .01); C.trunks.push([ax, az, 3.1]); } }
      else if (m[0] === 'tower') { const y = Z.terr(m[1], m[2]) - .5; g.box(m[1], y, m[2], 1, 0, 3.2, 14, 3.2, L.stone, [.94, .9, .84], .33); C.segs.push([m[1] - 3.2, m[2] - 3.2, m[1] + 3.2, m[2] - 3.2], [m[1] - 3.2, m[2] + 3.2, m[1] + 3.2, m[2] + 3.2]); }
      else if (m[0] === 'stop') { const r = Z.road(m[1], m[2], {}); if (!r.e || r.edge > .8) { const y = Z.terr(m[1], m[2]); g.box(m[1], y, m[2], 1, 0, 1.6, .5, .3, L.plain, [.6, .5, .4], .3); g.box(m[1], y + 2.4, m[2], 1, 0, 2, .12, 1, L.white, [.2, .4, .65], 1, true); for (const k of [-1.8, 1.8]) g.box(m[1] + k, y, m[2], 1, 0, .05, 2.4, .05, L.white, [.4, .4, .4]); } }
      else if (m[0] === 'pylon' && Z.road(m[1], m[2], {}).edge > 3) { const y = Z.terr(m[1], m[2]) - .3, c = [.62, .65, .67]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const P = (r, h) => [m[1] + a * r, y + h, m[2] + b * r]; const p = P(1.7, 0), q = P(.35, 21); g.q([p[0] - .1, p[1], p[2]], [p[0] + .1, p[1], p[2]], [q[0] + .07, q[1], q[2]], [q[0] - .07, q[1], q[2]], [0, 0, 1, 1], L.white, c); g.q([p[0] + .1, p[1], p[2]], [p[0] - .1, p[1], p[2]], [q[0] - .07, q[1], q[2]], [q[0] + .07, q[1], q[2]], [0, 0, 1, 1], L.white, c); } for (const h of [14, 17, 20]) g.box(m[1], y + h, m[2], .8, .6, 3.2 - (h - 14) * .2, .14, .1, L.white, c, 1, true); } }
    if (AR.i === 4 || !AR.i) { yield; W.ali(C, d, base, road, wires); }
    // çay suyu
    if (d.r.length) { const w = new Geo(); for (const [ax, az, bx, bz, ww] of d.r) { const l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l * ww * .6, nz = (bx - ax) / l * ww * .6, ya = Z.base(ax, az) - Z.carve(ax, az) + (ww > 7 ? .55 : .38), yb = Z.base(bx, bz) - Z.carve(bx, bz) + (ww > 7 ? .55 : .38); w.q([ax - nx, ya, az - nz], [ax + nx, ya, az + nz], [bx + nx, yb, bz + nz], [bx - nx, yb, bz - nz], [0, 0, 1, 1], 0, WHITE); } const m = new THREE.Mesh(w.build(), W.mWater); C.grp.add(m); }
    const add = (geo, mat, ro, sh) => { const b = geo.build(sh); if (!b) return; const m = new THREE.Mesh(b, mat); m.renderOrder = ro; m.receiveShadow = true; m.castShadow = !!sh; C.grp.add(m); return m; };
    yield; add(under, W.mRoad, -4.2); add(base, W.mRoad, -4); yield; add(road, W.mRoad, -3); yield; add(g, W.mBld, -5.5, true); yield;
    if (pool.i.length) { const m = add(pool, W.mPool, 4); m.visible = W.U.night.value > .3; C.pool = m; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(C.lamps.flat(), 3)); C.glow = new THREE.Points(q, W.mGlow); C.glow.renderOrder = 8; C.glow.visible = m.visible; C.grp.add(C.glow); }
    if (wires.length) { const n = wires.length / 6, P = new Float32Array(n * 12), O = new Float32Array(n * 16), I = new (n * 4 > 65535 ? Uint32Array : Uint16Array)(n * 6); for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) { const a = i * 6 + (k > 1 ? 3 : 0), b = i * 6 + (k > 1 ? 0 : 3); for (let q = 0; q < 3; q++) { P[(i * 4 + k) * 3 + q] = wires[a + q]; O[(i * 4 + k) * 4 + q] = wires[b + q]; } O[(i * 4 + k) * 4 + 3] = k === 0 || k === 3 ? 1 : -1; } I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2], i * 6); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(P, 3)); b.setAttribute('oe', new THREE.BufferAttribute(O, 4)); b.setIndex(new THREE.BufferAttribute(I, 1)); const m = new THREE.Mesh(b, W.mWire); m.renderOrder = 3; C.grp.add(m); }
    yield; yield* W.plant(C, x0, z0, d);
    C.grp.traverse(o => { o.matrixAutoUpdate = false; }); return C;
  };
  W.build = key => { W.dl = Infinity; const g = W.buildG(key); let r; do r = g.next(); while (!r.done); const C = r.value; W.scene.add(C.grp); W.chunks.set(key, C); return C; };
  function signPost(g, x, z, dx, dz, lay, low) { const y = Z.terr(x, z) - .2, h = low ? 3.2 : 2.5, r = low ? .34 : .36; if (!low) g.cyl(x, y, z, .035, .035, h + .3, 5, L.white, [.7, .71, .72]); const cx = x - dx * .06, cz = z - dz * .06, rx = -dz, rz = dx; // sürücüyə baxır
    if (low) { g.q([cx - rx * r, y + h - r, cz - rz * r], [cx + rx * r, y + h - r, cz + rz * r], [cx + rx * r, y + h + r, cz + rz * r], [cx - rx * r, y + h + r, cz - rz * r], [0, 0, 1, 1], lay, WHITE); return; }
    const n = 18, b = g.p.length / 3; g.v(cx, y + h, cz, -dx, 0, -dz, .5, .5, lay, WHITE); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, c = Math.cos(a), s = Math.sin(a); g.v(cx + rx * r * c, y + h + r * s, cz + rz * r * c, -dx, 0, -dz, .5 + c * .49, .5 + s * .49, lay, WHITE); if (i) g.i.push(b, b + i, b + i + 1); }
    const b2 = g.p.length / 3, gr = [.6, .62, .64], ox = dx * .02, oz = dz * .02; g.v(cx + ox, y + h, cz + oz, dx, 0, dz, .5, .5, L.white, gr); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832; g.v(cx + ox + rx * r * Math.cos(a), y + h + r * Math.sin(a), cz + oz + rz * r * Math.cos(a), dx, 0, dz, 0, 0, L.white, gr); if (i) g.i.push(b2, b2 + i + 1, b2 + i); } }

  // ---------- ağaclar
  W.planes = () => [[46.65200, 41.63535], [46.65235, 41.63512]].map((p, k) => { const [x, z] = Z.geo(...p); for (let r = 0; r < 70; r += 2) for (let a = 0; a < 6.28; a += .5) { const X = x + Math.cos(a + k * 2) * r, Z1 = z + Math.sin(a + k * 2) * r; if (!Z.inBld(X, Z1, 8) && Z.road(X, Z1, {}).edge > 2.5) return [X, Z1]; } return [x, z]; }); // Meydanın çinarları
  W.plant = function* (C, x0, z0, d) {
    const T = [], t = Z.tr, A = C.A, c = A.c0 + Math.round((z0 - A.Z0) / Z.CH) * A.nc + Math.round((x0 - A.X0) / Z.CH), dens = W.q.tree, pl = W.plane.filter(p => Math.abs(p[0] - C.cx) < 140 && Math.abs(p[1] - C.cz) < 140);
    for (let i = t.s[c]; i < t.s[c + 1]; i++) { if (!(i & 7) && pay()) yield;
      let x = t.x[i], z = t.z[i]; const h = t.h[i]; if (Z.bare(x, z)) continue; const keep = h > 11 ? Math.max(dens, .8) : Z.landAt(x, z) === 2 ? dens : Math.max(dens, .65); if (hash(i, 5) > keep || pl.some(p => Math.hypot(p[0] - x, p[1] - z) < 9)) continue;
      const qz = W.walnut(C, d, i); let [sp, sx, sy] = qz ? qz.slice(2) : Z.treeAt(i, Math.min(1.2, 1 / Math.sqrt(keep))); if (qz) [x, z] = qz; else if (sp === 4 && Z.kerb(x, z)) continue; if (!qz && (sp === 4 || sp === 7 || sp === 8)) { const e = Z.road(x, z, {}).edge, m = (Math.max(.6, e) + .35) * 2 / Z.TW[sp]; if (e < .5 && sp !== 4) { sy *= Z.TH[sp] / Z.TH[1]; sx = sy; sp = 1; } else if (sx > m) { sx = m; sy = Math.min(sy, sx * 1.7); } } // alçaq budaqlar yolun üstünə çıxmasın
      T.push([x, Z.terr(x, z) - .1, z, sx, hash(i, 31) * 6.28, hash(i, 41), sp, sy]); if (sp === 7) { if (Z.road(x, z, {}).edge > 1.6) C.trunks.push([x, z, .3]); } else if (sp !== 4) C.trunks.push([x, z, sp === 5 || sp === 6 ? .36 * sx : clamp(h * .017, .1, .42)]);
    }
    for (const [x, z] of pl) if (x >= x0 && x < x0 + Z.CH && z >= z0 && z < z0 + Z.CH) { T.push([x, Z.terr(x, z) - .2, z, 2.35, 1, .5, 0, 2.38]); C.trunks.push([x, z, 1.0]); }
    if (C.ex) T.push(...C.ex); C.tm = []; Flora.chunk(C, T);
  };

  // ---------- real müəssisələrin lövhələri (ad və yer: Overture Maps; şrift və rəng oyun üçündür, loqo deyil)
  W.boards = function () {
    const S = Z.signs, cw = 512, ch = 96, cols = 4, rows = Math.ceil(S.length / cols), cW = cw * cols, cH = ch * rows, [c, x] = Tex.mk(cw * cols * (W.q.lo ? .5 : 1), ch * rows * (W.q.lo ? .5 : 1)), p = [], nn = [], u = [], I = [], PAL = { b: [['#0d2340', '#fff'], ['#f4f4f1', '#14304f'], ['#23272c', '#fff']], a: [['#f5f6f4', '#0b6b43'], ['#0c5f58', '#fff'], ['#f5f6f4', '#1d4f86']], h: [['#2a221b', '#ecd9a8'], ['#20262d', '#fff']], k: [['#3a2419', '#f3e3c3'], ['#1d1f20', '#f5e9d0'], ['#7a1f1a', '#fff'], ['#24402f', '#f4ecd8'], ['#ece4d3', '#4a2a1a']], m: [['#a3231d', '#fff'], ['#1b3f77', '#fff'], ['#f2f2ee', '#22262a'], ['#1f5b3a', '#fff'], ['#e8b21c', '#1d1d1d'], ['#30343a', '#fff']], s: [['#6b1a1c', '#f5e7c4'], ['#173a63', '#fff']] };
    if (W.q.lo) x.scale(.5, .5); x.textAlign = 'center'; x.textBaseline = 'middle';
    S.forEach(([nm, kd, bi, sx, sz, nx, nz, w], i) => {
      const al = (kd === 's' || kd === 'a') && Z.inAli(sx, sz), F0 = al ? Z.terr(sx + nx * .4, sz + nz * .4) + 3.47 : 0; if (al) { sx += nx * 1.86; sz += nz * 1.86; } // lövhə giriş talvarının üstündə
      const b = Z.bld[bi], [bg, fg] = PAL[kd][hash(i * 7 + 3, bi) * PAL[kd].length | 0], cx = (i % cols) * cw, cy = (i / cols | 0) * ch; x.fillStyle = bg; x.fillRect(cx, cy, cw, ch); x.strokeStyle = fg; x.globalAlpha = .35; x.lineWidth = 2; x.strokeRect(cx + 5, cy + 5, cw - 10, ch - 10); x.globalAlpha = 1; x.fillStyle = fg; let f = 62; do x.font = `800 ${f}px Overpass,Arial,sans-serif`; while (x.measureText(nm).width > cw - 44 && --f > 20); x.fillText(nm, cx + cw / 2, cy + ch / 2 + 3);
      let hi = -1e9, lo = 1e9, av = 0; for (let k = 0; k < b.n; k++) { const h = Z.terr(b.p[k * 2], b.p[k * 2 + 1]); hi = Math.max(hi, h); lo = Math.min(lo, h); av += h / b.n; } hi = Math.min(hi, av + .7, lo + 2.2) + .12;
      const y = al ? F0 + w / 2 * ch / cw + .02 : hi + Math.min(b.t === 3 ? 3.26 : b.t === 5 ? 3.28 : b.t === 2 ? 2.92 : 3.2, b.h - w * .094 - .28 + (b.t === 3 && b.f > 1 ? 9 : 0)), h = w / 2 * ch / cw, a = w / 2, tx = nz, tz = -nx, d = al ? .06 : .20, U0 = (cx + 2) / cW, U1 = (cx + cw - 2) / cW, V0 = 1 - (cy + ch - 2) / cH, V1 = 1 - (cy + 2) / cH, E = (cx + 14) / cW, F = 1 - (cy + 12) / cH;
      const P = (s, v, o) => [sx + tx * a * s + nx * o, y + h * v, sz + tz * a * s + nz * o], Q = (q, n, uv) => { const o = p.length / 3; for (const k of q) p.push(...k); for (let k = 0; k < 4; k++) nn.push(...n); u.push(...(uv || [E, F, E, F, E, F, E, F])); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
      Q([P(-1, -1, d), P(1, -1, d), P(1, 1, d), P(-1, 1, d)], [nx, 0, nz], [U0, V0, U1, V0, U1, V1, U0, V1]); Q([P(-1, 1, d), P(1, 1, d), P(1, 1, 0), P(-1, 1, 0)], [0, 1, 0]); Q([P(-1, -1, 0), P(1, -1, 0), P(1, -1, d), P(-1, -1, d)], [0, -1, 0]); Q([P(1, -1, d), P(1, -1, 0), P(1, 1, 0), P(1, 1, d)], [tx, 0, tz]); Q([P(-1, -1, 0), P(-1, -1, d), P(-1, 1, d), P(-1, 1, 0)], [-tx, 0, -tz]);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = W.q.ani;
    const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0, roughness: .42, metalness: 0 }); m.onBeforeCompile = s => { s.uniforms.uNight = W.U.lit; s.fragmentShader = 'uniform float uNight;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=texture2D(emissiveMap,vEmissiveMapUv).rgb*uNight*.85;'); }; m.customProgramCacheKey = () => 'boards';
    const M = W.bdM = new THREE.Mesh(g, m); M.frustumCulled = false; M.receiveShadow = true; W.scene.add(M);
  };

  // ---------- radarlar (oyun üçün yerləşdirilib)
  W.findRadars = function () { const o = W.radarSet(Z.edges.slice(0, Z.nT), 7, 420, 150), s = W.radarSet(Z.edges.slice(Z.nT), 4, 1500, 120); return o.concat(s); };
  W.radarSet = function (edges, max, gap, ln) { const c = edges.filter(e => e.c <= 1 && e.ok && e.len > ln).sort((a, b) => b.len - a.len), o = []; for (const E of c) { const p = Z.at(E, E.len * .55, {}); if (o.some(q => Math.hypot(q.x - p.x, q.z - p.z) < gap)) continue; const nx = -p.dz, nz = p.dx, px = p.x + nx * (E.w / 2 + 1), pz = p.z + nz * (E.w / 2 + 1); if (Z.inBld(px, pz, .4)) continue; o.push({ x: p.x, z: p.z, dx: p.dx, dz: p.dz, nx, nz, px, pz, e: E, sp: E.sp, key: ck(px, pz) }); if (o.length >= max) break; } return o; };

  // ---------- bütün rayon üçün kobud yer + uzaq evlər
  W.regionG = function* (A, M) {
    const s = 40, nx = A.W / s, nz = A.H / s, n = (nx + 1) * (nz + 1), P = new Float32Array(n * 3), U = new Float32Array(n * 2); let k = 0;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { if (!(k & 31) && pay()) yield; const x = A.X0 + i * s, z = A.Z0 + j * s; P.set([x, Z.terr(x, z) - .5, z], k * 3); U.set([i / nx, j / nz], k * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); const I = new Uint32Array(nx * nz * 6); let q = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.set([a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2], q); q += 6; }
    g.setIndex(new THREE.BufferAttribute(I, 1)); if (pay()) yield;
    const N = new Float32Array(n * 3), at = (i, j) => P[(clamp(j, 0, nz) * (nx + 1) + clamp(i, 0, nx)) * 3 + 1]; k = 0; for (let j = 0; j <= nz; j++) { if (pay()) yield; for (let i = 0; i <= nx; i++, k += 3) { const a = (at(i - 1, j) - at(i + 1, j)) / (i && i < nx ? 2 * s : s), b = (at(i, j - 1) - at(i, j + 1)) / (j && j < nz ? 2 * s : s), l = 1 / Math.hypot(a, 1, b); N[k] = a * l; N[k + 1] = l; N[k + 2] = b * l; } }
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.computeBoundingSphere(); if (!A.gt) return; A.full = true; A.reg = new THREE.Mesh(g, M); A.reg.frustumCulled = !!A.i; A.reg.renderOrder = -6; W.scene.add(A.reg);
  };
  W.lod = function () {
    const p = [], c = [], I = [], w = [.34, .31, .26], rf = [0, 0, 0]; const Q = (a, b, d, e, k, s) => { const o = p.length / 3; p.push(...a, ...b, ...d); if (e) p.push(...e); for (let i = 0; i < (e ? 4 : 3); i++) c.push(k[0] * s, k[1] * s, k[2] * s); I.push(o, o + 1, o + 2); if (e) I.push(o, o + 2, o + 3); };
    Q([-.5, 0, .5], [.5, 0, .5], [.5, 1, .5], [-.5, 1, .5], w, 1); Q([.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, -.5], [.5, 1, -.5], w, 1); Q([.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5], w, 1); Q([-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5], w, 1);
    const a = [-.54, 1, .54], b = [.54, 1, .54], d = [.54, 1, -.54], e = [-.54, 1, -.54], r0 = [-.2, 1.5, 0], r1 = [.2, 1.5, 0]; Q(a, b, r1, r0, rf, 1); Q(d, e, r0, r1, rf, 1); Q(b, d, r1, null, rf, 1); Q(e, a, r0, null, rf, 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals();
    const N = Z.bld.length, rm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }); g.setAttribute('iRoof', new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3)); rm.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 iRoof; uniform float uSn;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n if(color.r<.01) vColor.rgb=iRoof; if(normal.y>.2) vColor.rgb=mix(vColor.rgb,vec3(.78,.81,.86),uSn*.95);'); s.uniforms.uSn = W.U.snow; }; rm.customProgramCacheKey = () => 'lodroof'; W.lodM = new THREE.InstancedMesh(g, rm, N); W.lodM.frustumCulled = false; W.lodA = new Float32Array(N * 16); const m = new THREE.Matrix4();
    Z.bld.forEach((b, i) => { const Y = b.y, o = Y?.build ? Y : Y ? { x: Y.x + Y.uz * Y.sb, z: Y.z - Y.ux * Y.sb, ux: Y.ux, uz: Y.uz, a: Y.ca, b: Y.cb + Y.sb } : b.o || { x: b.cx, z: b.cz, ux: 1, uz: 0, a: 3, b: 3 }, h = Y ? Y.build ? 7.2 : 5.4 : b.h; const y = Z.base(o.x, o.z) - .5; m.set(o.ux * o.a * 2, 0, -o.uz * o.b * 2, o.x, 0, h + .5, 0, y, o.uz * o.a * 2, 0, o.ux * o.b * 2, o.z, 0, 0, 0, 1); m.toArray(W.lodA, i * 16); b.key = ck(b.cx, b.cz); });
    W.lodM.count = 0; W.scene.add(W.lodM);
  };
  // uzaq evlər, kobud yer və uzaq ağaclar: massivlər hissə-hissə doldurulur, sonda bir anda dəyişir
  W.lodG = function* (x, z) {
    const A = W.lodM.instanceMatrix.array, ar = W.lodM.geometry.attributes.iRoof, R = W.q.lod; let n = 0; for (let i = 0; i < Z.bld.length; i++) { if (!(i & 255) && pay()) yield; const b = Z.bld[i]; if (Math.abs(b.cx - x) > R || Math.abs(b.cz - z) > R || b.a < 30 || W.chunks.has(b.key)) continue; A.set(W.lodA.subarray(i * 16, i * 16 + 16), n * 16); ar.array.set(b.col, n * 3); n++; }
    const c = Z.CH / 40, rg = []; for (const A of Z.AR) { if (!A.reg) continue; const I = A.reg.geometry.index.array, nx = A.W / 40, nz = A.H / 40, m = nx + 1; let q = 0, near = 0; for (const C of W.chunks.values()) if (C.A === A) { near = 1; break; } if (!near && A.full) continue; for (let j = 0; j < nz; j++) { if (pay()) yield; for (let i = 0; i < nx; i++) { if (near && W.chunks.has((A.a0 + (i / c | 0)) + ',' + (A.b0 + (j / c | 0)))) { i = Math.ceil((i + 1) / c) * c - 1; continue; } const a = j * m + i; I[q++] = a; I[q++] = a + m; I[q++] = a + 1; I[q++] = a + 1; I[q++] = a + m; I[q++] = a + m + 1; } } rg.push([A, q, near]); }
    const F = yield* Flora.lodG(x, z); if (pay()) yield;
    return () => { const up = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }; up(ar, n); W.lodM.count = n; up(W.lodM.instanceMatrix, n); for (const [A, q, near] of rg) if (A.reg) { A.full = !near; A.reg.geometry.setDrawRange(0, q); const ix = A.reg.geometry.index; ix.clearUpdateRanges(); ix.addUpdateRange(0, q); ix.needsUpdate = true; } F?.(); for (const C of W.chunks.values()) if (C.wait) { C.wait = 0; W.scene.add(C.grp); } for (const C of W.dead) W.drop(C); W.dead.length = 0; Flora.last = [1e9, 0]; };
  };
  W.nearR = () => W.q.lo ? 210 : W.q === W.Q.mid ? 270 : 400;
  // ətrafda çatışmayan hissələr, ən yaxını əvvəl
  W.dead = []; W.pos = [0, 0]; W.left = 0; W.gap = 1e9; W.wants = function (x, z) { const R = W.q.r, cx = Math.floor((x - Z.X0) / Z.CH), cz = Math.floor((z - Z.Z0) / Z.CH), n = Math.ceil(R / Z.CH) + 1, want = []; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = cx + i, b = cz + j, A = Z.areaC(a, b); if (!A || !A.mat) continue; const d = Math.hypot(Z.X0 + (a + .5) * Z.CH - x, Z.Z0 + (b + .5) * Z.CH - z); if (d < R + 60 && !W.chunks.has(a + ',' + b)) want.push([d, a + ',' + b]); } return want.sort((a, b) => a[0] - b[0]); };
  W.trim = function (x, z) { const R = W.q.r; for (const [k, C] of W.chunks) { const d = Math.hypot(C.cx - x, C.cz - z); if (d > R + 330) { W.dead.push(C); W.chunks.delete(k); W.dirtyLod = 1; } else for (const [im, c] of C.tm) im.count = Math.ceil(c * (d > 480 ? .5 : 1)); } };
  // fon işi: hər kadrda bir neçə ms, sonsuz növbə (yer örtüyü → hissələr → yaxın təfərrüat → qar → uzaq görünüş)
  const near = (nr, f) => { let b = null, bd = nr; for (const C of W.chunks.values()) if (f(C)) { const d = Math.hypot(C.cx - W.pos[0], C.cz - W.pos[1]); if (d < bd) { bd = d; b = C; } } return b; };
  W.jobs = function* () {
    let n = 0; for (;;) {
      const [x, z] = W.pos, A = W.areaWant(x, z), w = W.wants(x, z); W.left = w.length; W.gap = w.length ? w[0][0] : 1e9; let t;
      if (A && (!w.length || Z.dArea(A, x, z) < W.q.r + 340)) { yield* W.areaG(A); continue; }
      if (w.length && n < 3) { const C = yield* W.buildG(w[0][1]); if (!C.A.mat) { W.drop(C); continue; } for (const o of C.grp.children) { yield; Gfx.push(o); } C.wait = 1; W.chunks.set(w[0][1], C); n++; W.dirtyLod = 1; yield; if (w.length > 1 && n < 3) continue; }
      if (W.dirtyLod) { W.dirtyLod = 0; const f = yield* W.lodG(...W.pos); f(); n = 0; yield; continue; }
      if (t = near(W.nearR() + 70, C => C.nd)) { yield* W.aliG(t); yield; continue; }
      if (Sky.snow && (t = near(Math.min(W.q.r, 420) + 60, C => !C.sb))) { W.bankSnow(t); yield; continue; }
      W.idle = 1; yield; W.idle = 0;
    }
  };
  W.work = function (ms) { if (!W.job) W.job = W.jobs(); const t = performance.now(); W.dl = t + ms; do W.job.next(); while (!W.idle && performance.now() < W.dl); W.dl = Infinity; return !W.idle; };
  // yer dəyişəndə: ətraf pərdə arxasında hissə-hissə qurulur, brauzer donmur
  W.prep = async function (x, z, say) { W.pos[0] = x; W.pos[1] = z; W.trim(x, z); let n0 = 1; const t0 = performance.now(); while (W.work(30)) { n0 = Math.max(n0, W.left || 0); say?.(1 - (W.left || 0) / n0); if (performance.now() - t0 > (W.gap > 260 ? 7000 : 25000)) break; await new Promise(r => setTimeout(r, 0)); } W.shown(); };
  W.stop = function () { W.job = null; W.idle = 0; for (const C of W.dead) W.drop(C); W.dead.length = 0; for (const C of W.chunks.values()) if (C.wait) { C.wait = 0; W.scene.add(C.grp); } };
  W.shown = function () { W.night = W.U.night.value > .3; for (const C of W.chunks.values()) { if (C.near) C.near.visible = Math.hypot(C.cx - W.pos[0], C.cz - W.pos[1]) < W.nearR(); if (C.pool) C.pool.visible = C.glow.visible = W.night; if (C.sb) C.sb.visible = !!Sky.snow; } };
  // budget yoxdursa yalnız yer yenilənir (işi W.work görür); varsa o qədər ms ərzində dərhal qurur
  W.update = function (x, z, budget) {
    W.pos[0] = x; W.pos[1] = z; if (!budget) { W.trim(x, z); W.shown(); return; }
    W.stop(); W.areas(x, z); W.trim(x, z); const t = performance.now(), w = W.wants(x, z); for (let i = 0; i < w.length; i++) { if (i && performance.now() - t > budget) break; W.build(w[i][1]); W.dirtyLod = 1; } if (W.dirtyLod) { W.dirtyLod = 0; W.sync(W.lodG(x, z))(); } W.shown();
  };
  // maşının ətrafındakı sərt cisimlər
  W.near = (x, z) => W.chunks.has(Math.floor((x - Z.X0) / Z.CH) + ',' + Math.floor((z - Z.Z0) / Z.CH));
  W.colliders = function (x, z, R, out) {
    out.s.length = 0; out.c.length = 0; const g = Z.bg, k = Math.ceil(R / g.c), i0 = ((x - g.x0) / g.c) | 0, j0 = ((z - g.z0) / g.c) | 0, seen = new Set(); for (let j = j0 - k; j <= j0 + k; j++) for (let i = i0 - k; i <= i0 + k; i++) { if (i < 0 || j < 0 || i >= g.nx || j >= g.nz) continue; const c = j * g.nx + i; for (let q = g.start[c]; q < g.start[c + 1]; q++) { const n = g.items[q]; if (seen.has(n)) continue; seen.add(n); const o = n * 5; if (segDist(x, z, g.s[o], g.s[o + 1], g.s[o + 2], g.s[o + 3]) < R) out.s.push([g.s[o], g.s[o + 1], g.s[o + 2], g.s[o + 3]]); } }
    for (const C of W.chunks.values()) { if (Math.abs(C.cx - x) > 150 || Math.abs(C.cz - z) > 150) continue; for (const s of C.segs) if (segDist(x, z, s[0], s[1], s[2], s[3]) < R) out.s.push(s); for (const t of C.trunks) if (Math.abs(t[0] - x) < R && Math.abs(t[1] - z) < R) out.c.push(t); }
    return out;
  };

  // ---------- dəmir yolu (real xətt): torpaq bənd, çınqıl, şpal, rels; avtomobil yolunun üstündən körpü ilə keçir
  W.railSplit = function (m, get, ck) {
    const X = [], Zz = [], S = [0]; for (let i = 1; i + 3 < m.length; i += 2) { const L = Math.hypot(m[i + 2] - m[i], m[i + 3] - m[i + 1]), n = Math.max(1, Math.round(L / 6)); for (let k = 0; k < n; k++) { X.push(lerp(m[i], m[i + 2], k / n)); Zz.push(lerp(m[i + 1], m[i + 3], k / n)); } } const n = X.length; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(X[i] - X[i - 1], Zz[i] - Zz[i - 1]));
    const B = X.map((x, i) => Z.base(x, Zz[i])), Y = B.map((_, i) => { let s = 0, w = 0; for (let k = Math.max(0, i - 30); k <= Math.min(n - 1, i + 30); k++) { const q = 31 - Math.abs(k - i); s += B[k] * q; w += q; } return s / w + 1.1; });
    const X0 = []; for (let i = 0; i + 1 < n; i++) { const r = Z.road(X[i], Zz[i], {}); if (r.e && r.e.c <= 2 && r.d < 3.2) { const y = Z.base(X[i], Zz[i]); if (!X0.length || S[i] - X0[X0.length - 1][0] > 60) X0.push([S[i], y, r.e]); } }
    for (let i = 0; i < n; i++) for (const [s, y] of X0) Y[i] = Math.max(Y[i], y + 7.2 - Math.max(0, Math.abs(S[i] - s) - 24) * .011); W.railX = X0;
    for (let i = 0; i + 1 < n; i++) { const c = get(ck((X[i] + X[i + 1]) / 2, (Zz[i] + Zz[i + 1]) / 2)), br = X0.find(q => Math.abs((S[i] + S[i + 1]) / 2 - q[0]) < 24); (c.t || (c.t = [])).push([X[i], Zz[i], Y[i], X[i + 1], Zz[i + 1], Y[i + 1], S[i], br ? (S[i] + S[i + 1]) / 2 - br[0] : null]); }
  };
  W.rail = function (C, T, g) {
    const b = new Geo(), W1 = [1, 1, 1]; g.seed = 2;
    for (const [x0, z0, y0, x1, z1, y1, s, br] of T) {
      const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, nx = -uz, nz = ux, P = (e, o, y) => e ? [x1 + nx * o, y1 + y, z1 + nz * o] : [x0 + nx * o, y0 + y, z0 + nz * o], q = (a, c, d, e, G_ = b, l = 0, col = W1, k0 = 1, k1 = 1) => G_.q(a, c, d, e, [0, 0, 1, 1], l, col, k0, k1);
      if (br === null) { // bənd
        q(P(0, 2.1, -.28), P(1, 2.1, -.28), P(1, -2.1, -.28), P(0, -2.1, -.28));
        for (const sd of [1, -1]) { const f = e => { const x = e ? x1 : x0, z = e ? z1 : z0, y = (e ? y1 : y0) - .28, h = Math.max(.3, y - Z.terr(x + nx * sd * 4, z + nz * sd * 4)), w = 2.1 + h * 1.5; let o = 2.6; while (o < w && !Z.inBld(x + nx * sd * (o + 1), z + nz * sd * (o + 1), .6)) o += .5; return [x + nx * sd * o, y - h - .35, z + nz * sd * o]; }, a = f(0), c = f(1), t0 = P(0, sd * 2.1, -.28), t1 = P(1, sd * 2.1, -.28); if (sd > 0) q(a, c, t1, t0); else q(c, a, t0, t1); C.segs.push([x0 + nx * sd * 2.6, z0 + nz * sd * 2.6, x1 + nx * sd * 2.6, z1 + nz * sd * 2.6]); }
      } else { // polad tirli körpü
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, my = (y0 + y1) / 2; g.box(mx, my - .62, mz, ux, uz, L / 2 + .02, .34, 2.3, 14, [.62, .62, .6], .3, true); for (const o of [-1.5, 1.5]) g.box(mx + nx * o, my - 1.75, mz + nz * o, ux, uz, L / 2 + .02, 1.16, .16, 21, [.30, .34, .33], .3, true); for (const o of [-2.2, 2.2]) { g.box(mx + nx * o, my - .3, mz + nz * o, ux, uz, .04, 1.1, .04, 21, [.35, .38, .37]); g.box(mx + nx * o, my + .72, mz + nz * o, ux, uz, L / 2 + .02, .06, .04, 21, [.35, .38, .37]); }
        if (Math.abs(Math.abs(br) - 9.2) < L / 2 + .01) { const y = Z.terr(mx, mz) - .6; if (Z.road(mx, mz, {}).edge > .9) { g.box(mx, y, mz, ux, uz, .7, my - 1.75 - y, 2.2, 14, [.66, .65, .62], .3); C.segs.push([mx - nx * 2.2, mz - nz * 2.2, mx + nx * 2.2, mz + nz * 2.2]); } }
        if (Math.abs(br) > 24 - L) { const y = Z.terr(mx, mz) - .6; g.box(mx, y, mz, ux, uz, .8, my - .62 - y, 3.6, 14, [.68, .67, .63], .3); C.segs.push([mx - nx * 3.6, mz - nz * 3.6, mx + nx * 3.6, mz + nz * 3.6]); }
      }
      const N = Math.round(L / .6), sl = (y1 - y0) / L; for (let k = 0; k < N; k++) { const t = (k + .5) / N * L, x = x0 + ux * t, z = z0 + uz * t; g.box(x, y0 + sl * t - .3, z, ux, uz, .13, .16, 1.32, 14, [.58, .57, .54], .3); }
      for (const o of [-.78, .78]) { const p = (e, d, y) => P(e, o + d, y), c = [.20, .13, .09], t = [.50, .50, .52]; g.q(p(0, .036, .02), p(1, .036, .02), p(1, -.036, .02), p(0, -.036, .02), [0, 0, 1, 1], 9, t); g.q(p(1, -.036, -.15), p(0, -.036, -.15), p(0, -.036, .02), p(1, -.036, .02), [0, 0, 1, 1], 21, c); g.q(p(0, .036, -.15), p(1, .036, -.15), p(1, .036, .02), p(0, .036, .02), [0, 0, 1, 1], 21, c); }
    }
    const G_ = b.build(); if (G_) { const m = new THREE.Mesh(G_, W.mBank); m.receiveShadow = m.castShadow = true; C.grp.add(m); }
  };

  // ---------- qəsəbə və istiqamət nişanları: yer real marşrutdan, lövhə forması yol hərəkəti qaydalarından
  W.nameSigns = function () {
    const S = Z.misc.filter(m => m[0] === 'sgn'); if (!S.length) return; const cw = 512, [c, x] = Tex.mk(cw * 2, 256 * Math.ceil(S.length / 2)), p = [], n = [], u = [], I = []; x.textBaseline = 'middle';
    S.forEach(([, ty, sx, sz, dx, dz, tx], i) => {
      const cx = (i % 2) * cw, cy = (i >> 1) * 256, dir = ty === 'dir', h = dir ? 1.5 : .78, w = dir ? 3 : 2.7, ph = dir ? 256 : 148; x.save(); x.beginPath(); x.rect(cx, cy, cw, 256); x.clip(); x.fillStyle = dir ? '#fff' : '#111'; x.fillRect(cx, cy, cw, 256); x.fillStyle = dir ? '#0b4a9c' : '#f6f6f2'; x.beginPath(); x.roundRect(cx + 7, cy + 7, cw - 14, ph - 14, 16); x.fill(); x.fillStyle = dir ? '#fff' : '#111';
      if (dir) tx.split('|').forEach((t, k) => { const y = cy + 70 + k * 116, ar = t[0], q = t.slice(2).split('  '); x.save(); x.translate(cx + 56, y); x.rotate({ '↑': 0, '→': 1.5708, '←': -1.5708 }[ar]); x.beginPath(); x.moveTo(0, -36); x.lineTo(26, -4); x.lineTo(9, -4); x.lineTo(9, 34); x.lineTo(-9, 34); x.lineTo(-9, -4); x.lineTo(-26, -4); x.fill(); x.restore(); x.textAlign = 'left'; let f = 66; do x.font = `700 ${f}px Overpass,Arial,sans-serif`; while (x.measureText(q[0]).width > (q[1] ? 290 : 380) && --f > 30); x.fillText(q[0], cx + 104, y + 4); if (q[1]) { x.textAlign = 'right'; x.fillText(q[1], cx + cw - 26, y + 4); } });
      else { x.textAlign = 'center'; let f = 92; do x.font = `800 ${f}px Overpass,Arial,sans-serif`; while (x.measureText(tx).width > cw - 60 && --f > 30); x.fillText(tx, cx + cw / 2, cy + ph / 2 + 5); if (ty === 'out') { x.strokeStyle = '#c8211c'; x.lineWidth = 15; x.beginPath(); x.moveTo(cx + 22, cy + ph - 20); x.lineTo(cx + cw - 22, cy + 20); x.stroke(); } }
      x.restore(); const y0 = Z.terr(sx, sz) - .2, yb = y0 + 1.95, rx = -dz, rz = dx, B = (a, y, o) => [sx + rx * a - dx * o, y, sz + rz * a - dz * o], U0 = (cx + 2) / c.width, U1 = (cx + cw - 2) / c.width, V1 = 1 - (cy + 2) / c.height, V0 = 1 - (cy + ph - 2) / c.height, gu = (cx + 256) / c.width, gv = 1 - (cy + 252) / c.height;
      const Q = (q, nn, uv) => { const o = p.length / 3; for (const k of q) p.push(...k); for (let k = 0; k < 4; k++) n.push(...nn); u.push(...uv); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }, gy = [gu, gv, gu, gv, gu, gv, gu, gv]; x.fillStyle = '#8b9094'; if (!dir) x.fillRect(cx, cy + 160, cw, 96); const gz = dir ? [(cx + 256) / c.width, 1 - (cy + 2) / c.height] : [gu, gv], gg = [...gz, ...gz, ...gz, ...gz];
      Q([B(-w / 2, yb, .05), B(w / 2, yb, .05), B(w / 2, yb + h, .05), B(-w / 2, yb + h, .05)], [-dx, 0, -dz], [U0, V0, U1, V0, U1, V1, U0, V1]); Q([B(w / 2, yb, 0), B(-w / 2, yb, 0), B(-w / 2, yb + h, 0), B(w / 2, yb + h, 0)], [dx, 0, dz], dir ? gg : gy); for (const a of [-w * .32, w * .32]) for (const [e, f, nn] of [[-.04, .04, [-dx, 0, -dz]], [.04, -.04, [dx, 0, dz]]]) Q([B(a + e, y0, -.03), B(a + f, y0, -.03), B(a + f, yb + h, -.03), B(a + e, yb + h, -.03)], nn, dir ? gg : gy); (W.signT || (W.signT = [])).push([sx + rx * w * .32, sz + rz * w * .32, .07], [sx - rx * w * .32, sz - rz * w * .32, .07]);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = W.q.ani; const M = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .45, metalness: .1 })); M.frustumCulled = false; M.receiveShadow = true; W.scene.add(M);
  };

}

