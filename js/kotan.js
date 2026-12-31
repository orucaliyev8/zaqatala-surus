// Şum: traktora qoşulan üç korpuslu asma kotan (ПЛН-3-35 tipli, 1,05 m), çevrilən torpaq qatları, yaddaş və xəritədə iz
const Kotan = {};
{
  const S = Kotan, HX = 1.7167, REF = HX + 1.18, W3 = .35, LC = [-.335, .015, .365, .715], TS = 16, NC = 64, CS = .25, SEG = .40, DEEP = .22;
  Object.assign(S, { on: 0, k: 0, w: 0, area: 0, ses: 0, n: 0, ready: 0, tail: 2.75 });
  // l: zolaqlar soldan sağa – açıq şırım, sonra üç çevrilmiş qat; tiles: 16 m-lik xanalar
  const tiles = new Map(), key = (i, j) => (i + 3000) * 8192 + j + 3000, tileAt = (x, z, mk) => { const i = Math.floor(x / TS), j = Math.floor(z / TS), k = key(i, j); let t = tiles.get(k); if (!t && mk) tiles.set(k, t = { i, j, o: new Uint16Array(NC * NC), c: new Uint8Array(NC * NC), s: [], v: 0 }); return t; };
  const cell = (x, z) => ((Math.floor(z / CS) % NC + NC) % NC) * NC + (Math.floor(x / CS) % NC + NC) % NC;
  let pn = 0, cur = null, scene = null, L = null, live = null, dirty = 0, lt = 0, lx = 1e9, lz = 1e9, ow = new Set(), passes = [], queue = [], tu = null, clod = null, hint = 0;
  const uEnd = { value: 0 }, uRg = { value: 0 };
  // 0 şumlanmayıb, 1 açıq şırım, 2 çevrilmiş torpaq
  S.at = (x, z) => { if (!tiles.size) return 0; const t = tileAt(x, z), v = t ? t.o[cell(x, z)] : 0; return !v ? 0 : v & 3 ? 2 : 1; };
  const q0 = {}, NO = [0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1];
  // burada şumlamaq olar? yol, səki, dayanacaq, park, çay yatağı və bina olmaz
  S.can = (x, z) => { const r = Z.road(x, z, q0); if (r.e && r.edge < (r.e.walk ? r.e.walk + .3 : r.e.c >= 7 ? .05 : .5)) return 'yol'; if (NO[Z.landAt(x, z)] || Z.pad(x, z, .3) || Z.carve(x, z) > .5) return 'yer'; return Z.inBld(x, z, .45) ? 'bina' : ''; };

  // ---------- torpağın görünüşü: hər parça bir gedişin 40 sm-idir, relyef şeyderdə hesablanır
  const SOIL = `uniform float uEnd; float nk(vec2 p){ return texture2D(tNz,p).r-.5; }
  float lvl(float s,float l,float w){ return .95+.20*sin(s*.83+l*2.4+w*43.)+.15*sin(s*2.17+l*4.1+w*71.)+.11*sin(s*5.3+l*1.7+w*29.); }
  vec2 stp(float a,float b,float t){ float u=clamp((t-a)/(b-a),0.,1.); return vec2(u*u*(3.-2.*u),6.*u*(1.-u)/(b-a)); }
  float prf(float t){ return smoothstep(-.03,.56,t)*(1.-smoothstep(.70,1.04,t)); }
  // x: ortadan sağa, s: gediş boyu, D: başlanğıc, son, zolaqlar, toxum; qaytarır: hündürlük və torpaq var/yox
  vec2 sumH(float x,float s,vec4 D,vec2 p,float fin){
    float e=D.y>1e8?uEnd:D.y, n1=nk(p*.23), n2=nk(p*.71+.3), n3=nk(p*1.9+.7), y=x+(n2*.10+n1*.08); float cr=n2*.090+n3*.060;
    if(fin>.5){ float l=floor((y+.51)/.35); if(l<0.||l>3.||mod(floor(D.z/exp2(l)+.01),2.)<.5) return vec2(0.); if(l<.5) return vec2(max(0.,n3*.05+.006),1.);
      float t=(y+.51)/.35-l, a=lvl(s,l,D.w); return vec2(max(.012,prf(t)*.150*a+.035+cr*(.55+.45*a)),1.); }
    float h=0., v=0.; for(int i=0;i<3;i++){ float f=float(i), o=.70*(1.-f), c=.19-.35*f, q=e+o-s, r=s-D.x-o; float a=smoothstep(0.,.07,q+n3*.05)*smoothstep(-.03,.18,r+n2*.5); if(a<.02) continue;
      float l0=2.-f, m0=mod(floor(D.z/exp2(l0)+.01),2.), m1=mod(floor(D.z/exp2(l0+1.)+.01),2.); if(y>c-.01&&y<c+.36&&m0>.5) v=1.;
      float k=smoothstep(.12,.62,q), lf=(D.y>1e8?.20:.035)*exp(-pow((q-.40)/.20,2.)), t=(y-c-.35*k)/.35, w=lvl(s,l0+1.,D.w);
      if(t>-.04&&t<1.05&&(k>.5?m1:m0)>.5){ h=max(h,a*(prf(t)*(.150*w+lf)+.035+cr*(.55+.45*w))); v=1.; } }
    return vec2(max(h,v*.006),v); }
  // bitmiş gediş üçün hündürlük və mailliklər bir yerdə: (h, var/yox, d/dx, d/ds)
  vec4 sumF(float x,float s,vec4 D,vec2 p,vec2 R,vec2 F,float dt){
    float n1=nk(p*.23), n2=nk(p*.71+.3), n3=nk(p*1.9+.7), y=x+(n2*.10+n1*.08), l=floor((y+.51)/.35); if(l<0.||l>3.||mod(floor(D.z/exp2(l)+.01),2.)<.5) return vec4(0.);
    vec2 g2=vec2(0.), g3=vec2(0.); if(dt>0.){ const float e=.03; g2=dt*(vec2(nk((p+R*e)*.71+.3),nk((p+F*e)*.71+.3))-n2)/e; g3=dt*(vec2(nk((p+R*e)*1.9+.7),nk((p+F*e)*1.9+.7))-n3)/e; }
    if(l<.5) return vec4(max(0.,n3*.05+.006),1.,g3*.05);
    float t=(y+.51)/.35-l, a=lvl(s,l,D.w), k=.55+.45*a; vec2 A=stp(-.03,.56,t), B=stp(.70,1.04,t); float dh=(A.y*(1.-B.x)-A.x*B.y)/.35*.150*a; vec2 c=(g2*.090+g3*.060)*k;
    return vec4(max(.012,A.x*(1.-B.x)*.150*a+.035+(n2*.090+n3*.060)*k),1.,dh*(1.+g2.x*.10)+c.x,dh*g2.y*.10+c.y); }\n`;
  function mats() {
    tu = Tex.U; const v = 'attribute vec4 iA,iB,iC,iD; varying vec4 vD; varying vec4 vS; varying vec2 vG;\n', b = `vec2 r0=vec2(cos(iC.x),-sin(iC.x)), r1=vec2(cos(iC.y),-sin(iC.y)); float u=position.x, w=position.z; vec2 R=mix(r0,r1,w), c=mix(iA.xy,iA.zw,w)+R*u; float s=mix(iC.z,iC.w,w), e=iD.y>1e8?uEnd:iD.y, fin=step(iC.w+1.8,e)*step(iD.x+1.2,iC.z); vec2 H=sumH(u,s,iD,c,fin);
      float ln=max(iC.w-iC.z,.01), dd=distance(vec3(c.x,iB.x,c.y),cameraPosition); transformed=vec3(c.x,mix(iB.x,iB.y,w)+u*mix(iB.z,iB.w,w)+H.x+.006+min(dd*.0012,.12),c.y); vWp=transformed; vD=iD; vS=vec4(u,s,fin,0.); vG=vec2(mix(iB.z,iB.w,w),(iB.y-iB.x)/ln); vS.w=mix(iC.x,iC.y,w);`;
    const f = `float D=length(vWp-cameraPosition); vec2 p=vWp.xz, R=vec2(cos(vS.w),-sin(vS.w)), F=vec2(R.y,-R.x); float fd=smoothstep(80.,18.,D), hx, hs; vec2 H; if(vS.z>.5){ vec4 q=sumF(vS.x,vS.y,vD,p,R,F,smoothstep(22.,14.,D)); H=q.xy; hx=q.z; hs=q.w; } else { float e1=.022+D*.0011; H=sumH(vS.x,vS.y,vD,p,0.); hx=(sumH(vS.x+e1,vS.y,vD,p+R*e1,0.).x-H.x)/e1; hs=(sumH(vS.x,vS.y+e1,vD,p+F*e1,0.).x-H.x)/e1; } if(H.y<.5) discard;
      hx=clamp(hx,-1.9,1.9)*mix(.30,1.,fd); hs=clamp(hs,-1.5,1.5)*fd;
      vec3 N=vec3(-(hx+vG.x)*R.x-(hs+vG.y)*F.x,1.,-(hx+vG.x)*R.y-(hs+vG.y)*F.y);
      vec2 kv=R*H.x*1.15*(hx>0.?1.:-1.), gx=dFdx(p), gy=dFdy(p); mat2 Q=mat2(.8,.6,-.6,.8); vec3 a=textureGrad(tSC,vec3((p+kv)/1.15,7.),gx/1.15,gy/1.15).rgb, a2=textureGrad(tSC,vec3(Q*(p+kv)/.52,8.),Q*gx/.52,Q*gy/.52).rgb, av=textureLod(tSC,vec3(.5,.5,7.),12.).rgb, av2=textureLod(tSC,vec3(.5,.5,8.),12.).rgb; float l1=dot(a,vec3(.333))/dot(av,vec3(.333)), l2=dot(a2,vec3(.333))/dot(av2,vec3(.333));
      vec3 nn=vec3(0.); if(D<45.) nn=nXY(mix(textureGrad(tSN,vec3((p+kv)/1.15,7.),gx/1.15,gy/1.15).rgb,textureGrad(tSN,vec3(Q*(p+kv)/.52,8.),Q*gx/.52,Q*gy/.52).rgb,.45)); N=normalize(N); N=normalize(N+vec3(nn.x,0.,nn.y)*1.5*smoothstep(45.,8.,D));
      float nb=nz(p*.017), nc=nz(p*.19), hh=mix(.42,clamp(H.x/.16,0.,1.),smoothstep(.24,.07,length(fwidth(p)))); vec3 c=mix(vec3(.060,.039,.026),vec3(.104,.071,.048),clamp(.15+nb*.5+(hh-.4)*.45+(nc-.5)*.7,0.,1.)); c*=mix(1.,.30+.50*l1+.20*l2,smoothstep(70.,14.,D)*.95);
      float sm=smoothstep(.3,1.2,-hx)*fd*smoothstep(.40,.62,nc); // laydırın hamarladığı üz
      float gk=smoothstep(.60,.72,nz(p*.83+.11)*.6+nz(p*2.9)*.4)*smoothstep(.75,.15,hh)*(1.-uSn)*step(.04,H.x); vec3 g=texture(tSC,vec3(p/1.1,5.)).rgb; c=mix(c,g*vec3(1.,.92,.62)*.85,gk*.75*smoothstep(60.,20.,D));
      if(uSn>.5){ float k=smoothstep(.50,.66,nz(p*1.35)*.55+nz(p*.27)*.45+(hh-.5)*.10); c=mix(c*.9,snC(p),k*.62); }
      c*=1.-.36*uWet; float ao=mix(.42,1.,smoothstep(.0,.085,H.x)); if(vS.x<-.16&&vS.z>.5) ao*=mix(.55,1.,smoothstep(-.52,-.36,vS.x)); gAO=mix(.80,ao,fd); c*=mix(.84,1.,fd); gN=N; gR=mix(.97,mix(.62,.40,uWet),sm*.8+uWet*.25); diffuseColor=vec4(c,1.);`;
    return Tex.hook(new THREE.MeshStandardMaterial({ metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), 'sum', { uEnd }, 'uniform sampler2D tNz;\n' + v + SOIL, b, v.replace(/attribute[^;]*;/, '') + SOIL, f);
  }
  const col = (n, a = -.535, b = .915) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), C1 = [-.535, -.505, -.33, -.165, ...[0, 1, 2].flatMap(k => [.05, .30, .55, .72, .90].map(t => -.16 + (k + t) * W3)), .90, .92];
  function sheet(U, rows, cap) {
    const g = new THREE.InstancedBufferGeometry(), P = [], I = [], n = U.length; for (let j = 0; j <= rows; j++) for (const u of U) P.push(u, 0, j / rows); for (let j = 0; j < rows; j++) for (let i = 0; i + 1 < n; i++) { const a = j * n + i; I.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); const b = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 16), 16, 1); b.setUsage(THREE.DynamicDrawUsage); ['iA', 'iB', 'iC', 'iD'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, i * 4)));
    g.instanceCount = 0; const m = new THREE.Mesh(g, L ? L[0].m.material : mats()); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.visible = false; m.renderOrder = -8; scene.add(m); return { m, g, b, cap, n: 0 };
  }
  const put = (o, f) => { if (o.n < o.cap) { o.b.array.set(f, o.n * 16); o.n++; } }, done = o => { o.g.instanceCount = o.n; o.m.visible = o.n > 0; if (o.n) { o.b.clearUpdateRanges?.(); o.b.addUpdateRange?.(0, o.n * 16); o.b.needsUpdate = true; } };
  // kəsəklər: qatların üstünə səpələnən xırda torpaq parçaları
  function clods(cap) {
    const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const h = hash(Math.round(v.x * 50) + 7, Math.round(v.y * 50) * 3 + Math.round(v.z * 50) * 11), k = .72 + h * .5; P.setXYZ(i, v.x * k, v.y * k * .8, v.z * k); } g.computeVertexNormals(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); v.lerp(new THREE.Vector3().fromBufferAttribute(N, i), .55).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    const mt = Tex.hook(new THREE.MeshStandardMaterial({ metalness: 0 }), 'kesek', {}, 'varying vec3 vNw; varying float vK;\n', 'vec4 kp=instanceMatrix*vec4(transformed,1.); vWp=kp.xyz; vNw=normalize(mat3(instanceMatrix)*normal); vK=normal.y;', 'varying vec3 vNw; varying float vK;\n', `vec3 a=texture(tSC,vec3(vWp.xz/.6+vWp.y*1.7,8.)).rgb, av=textureLod(tSC,vec3(.5,.5,8.),12.).rgb; vec2 p=vWp.xz; vec3 c=mix(vec3(.060,.039,.026),vec3(.112,.078,.054),clamp(.1+nz(p*.017)*.4+(nz(p*2.3)-.35)*.9,0.,1.))*(.35+.65*dot(a,vec3(.333))/dot(av,vec3(.333))); vec3 N=normalize(vNw); if(uSn>.5) c=mix(c,snC(p),smoothstep(.55,.85,N.y)*step(.5,nz(p*1.1))*.8); c*=1.-.36*uWet; vec3 nn=nXY(texture(tSN,vec3(vWp.xz/.5+vWp.y,8.)).rgb); gN=normalize(N+vec3(nn.x,nn.y*.5,nn.y)*.8); gR=.96-.3*uWet; gAO=.45+.55*smoothstep(-.6,.5,N.y); diffuseColor=vec4(c,1.);`);
    const m = new THREE.InstancedMesh(g, mt, cap); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.count = 0; m.visible = false; scene.add(m); return m;
  }
  const QN = { low: [7, 18, 180, 0, 240], mid: [10, 27, 300, 0, 700], high: [16, 46, 440, 0, 1400] }, cap = (a, b, k) => Math.ceil(Math.PI * (a * a - b * b) / k * 1.25) + 200;
  function meshes() { // ilk şumda qurulur; keyfiyyət dəyişəndə təzələnir
    if (L && tu === Tex.U) return true; if (!scene || !Tex.U) return false; if (L) { for (const o of [...L, live]) { scene.remove(o.m); o.g.dispose(); } L[0].m.material.dispose(); scene.remove(clod); clod.geometry.dispose(); clod.material.dispose(); clod.dispose(); L = null; }
    const q = QN[Tex.q] || QN.mid; L = [sheet(C1, Tex.q === 'high' ? 2 : 1, cap(q[0] + 2, 0, .42))]; L.push(sheet([-.535, -.17, -.10, .07, .19, .25, .42, .54, .60, .77, .90, .92].filter((_, i) => i !== 5 && i !== 8), 1, cap(q[1] + 3, q[0], .78)), sheet([-.535, .92], 1, Tex.q === 'low' ? 9000 : 16000)); live = sheet(col(44), 5, 14); clod = clods(q[4]); S.q = q; dirty = 1; return true;
  }

  // ---------- gediş: kotanın orta korpusunun izi
  const Rx = a => Math.cos(a), Rz = a => -Math.sin(a), mk4 = (x, z, a) => { let m = 0; for (let l = 0; l < 4; l++) if (!S.can(x + Rx(a) * LC[l], z + Rz(a) * LC[l])) m |= 1 << l; return m; };
  function mark(x, z, P, l, cut) { const t = tileAt(x, z, 1), k = cell(x, z), v = (P.i % 16000 + 1) * 4 + l, o = t.o[k]; if (o && o >> 2 !== v >> 2) for (const a of [-1, 1]) for (const b of [-1, 1]) ow.add(key(Math.floor((x + a) / TS), Math.floor((z + b) / TS))); t.o[k] = v; if (cut && !t.c[k]) { t.c[k] = 1; S.area += CS * CS; S.ses += CS * CS; } }
  const hgt = (x, z) => Z.terr(x, z);
  function emit(P, a, b, lanes = 15) {
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ym = a.y + wrapPi(b.y - a.y) / 2, m = mk4(mx, mz, ym) & lanes; if (!m) return null; const f = new Float32Array(16), e = .7; f[0] = a.x; f[1] = a.z; f[2] = b.x; f[3] = b.z; f[4] = hgt(a.x, a.z); f[5] = hgt(b.x, b.z); f[6] = (hgt(a.x + Rx(a.y) * e, a.z + Rz(a.y) * e) - hgt(a.x - Rx(a.y) * e, a.z - Rz(a.y) * e)) / 2 / e; f[7] = (hgt(b.x + Rx(b.y) * e, b.z + Rz(b.y) * e) - hgt(b.x - Rx(b.y) * e, b.z - Rz(b.y) * e)) / 2 / e; f[8] = a.y; f[9] = a.y + wrapPi(b.y - a.y); f[10] = a.s; f[11] = b.s; f[12] = 0; f[13] = 1e9; f[14] = m; f[15] = P.i * .137 % 1;
    const g = { f, x: mx, z: mz, y: ym, m, P, i: P.g.length, l: null, h: null, n: null }, pv = P.g[g.i - 1]; if (pv) pv.n = g; g.h = g.i & 1 ? pv : g; g.l = g.i & 7 ? pv.l : g; g.l.e = g; P.g.push(g); tileAt(mx, mz, 1).s.push(g); const n = Math.max(1, Math.ceil((b.s - a.s) / .12)); for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = lerp(a.x, b.x, t), z = lerp(a.z, b.z, t), y = lerp(f[8], f[9], t); for (let u = -.47; u < .89; u += .115) { const l = clamp(Math.floor((u + .51) / W3), 0, 3); if (m >> l & 1) mark(x + Rx(y) * u, z + Rz(y) * u, P, l, l < 3); } } dirty = 1; return g;
  }
  const pt = (x, z, y, s) => ({ x, z, y, s }), ahead = (p, d) => pt(p.x - Math.sin(p.y) * d, p.z - Math.cos(p.y) * d, p.y, p.s + d);
  const start = p => { const P = { i: ++pn, p: [p], g: [] }; const a = ahead(p, -.72), b = ahead(p, -.36); emit(P, a, b, 3); emit(P, b, p, 3); return P; };
  const finish = (P, p) => { const l = P.p[P.p.length - 1]; if (p.s - l.s > .03) { emit(P, l, p); P.p.push(p); } const a = ahead(p, .38), b = ahead(p, .76); emit(P, p, a, 12); emit(P, a, b, 12); for (const g of P.g) g.f[13] = p.s; dirty = 1; };
  // sadələşdirmə (3 sm) və yaddaş: sm ilə fərqlər
  const simp = p => { const K = new Uint8Array(p.length), st = [[0, p.length - 1]]; K[0] = K[p.length - 1] = 1; while (st.length) { const [a, b] = st.pop(); let d = .03, k = -1; for (let i = a + 1; i < b; i++) { const q = segDist(p[i].x, p[i].z, p[a].x, p[a].z, p[b].x, p[b].z); if (q > d) { d = q; k = i; } } if (k > 0) { K[k] = 1; st.push([a, k], [k, b]); } } return p.filter((_, i) => K[i]); };
  const pack = P => { const o = []; let x = 0, z = 0; for (const q of simp(P.p)) { const a = Math.round(q.x * 100), b = Math.round(q.z * 100); o.push(a - x, b - z); x = a; z = b; } return o; };
  S.save = () => { try { const all = queue.concat(passes, cur && cur.p.length > 2 ? [pack(cur)] : []); let n = 0, i = all.length; while (i > 0 && n + all[i - 1].length < 60000) n += all[--i].length; localStorage.setItem('zq-sum', JSON.stringify({ v: 1, p: all.slice(i) })); } catch { /* yaddaş bağlıdır və ya doludur */ } };
  S.load = () => { try { queue = (JSON.parse(localStorage.getItem('zq-sum') || '{}').p || []).filter(p => Array.isArray(p) && p.length > 3 && p.every(Number.isFinite)); } catch { queue = []; } };
  function rebuild(o) { const p = []; let x = 0, z = 0; for (let i = 0; i < o.length; i += 2) { x += o[i]; z += o[i + 1]; p.push([x / 100, z / 100]); } const n = p.length, yw = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; return Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])); }; let s = 0, l = pt(p[0][0], p[0][1], yw(0), 0); const P = start(l), y = p.map((_, i) => yw(i)); for (let i = 0; i + 1 < n; i++) { const D = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), m = Math.max(1, Math.round(D / SEG)); for (let k = 1; k <= m; k++) { const t = k / m, q = pt(lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t), y[i] + wrapPi(y[i + 1] - y[i]) * t, s + D * t); emit(P, l, q); P.p.push(q); l = q; } s += D; } finish(P, l); passes.push(o); P.p = P.g = null; }
  S.clear = () => { tiles.clear(); passes = []; queue = []; cur = null; S.area = S.ses = 0; dirty = 1; lines = null; S.save(); };

  // ---------- siyahılar: yaxın parçalar relyefli, uzaqdakılar yastı
  function list(cx, cz) {
    if (!meshes()) return; dirty = 0; lx = cx; lz = cz; for (const k of ow) { const t = tiles.get(k); if (!t) continue; for (const g of t.s) { let m = 0; const id = g.P.i % 16000 + 1; for (let l = 0; l < 4; l++) { if (!(g.m >> l & 1)) continue; const x = g.x + Rx(g.y) * LC[l], z = g.z + Rz(g.y) * LC[l], u = tileAt(x, z); if (u && u.o[cell(x, z)] >> 2 === id) m |= 1 << l; } g.f[14] = m; } } ow.clear();
    const [r0, r1, R] = S.q, e = cur ? uEnd.value - 2.8 : 1e9; for (const o of L) o.n = 0; const near = [], D2 = R * R, dq = g => (g.x - cx) * (g.x - cx) + (g.z - cz) * (g.z - cz), cat = (a, b) => { const f = tmp2; f.set(a.f); const h = b.f; f[2] = h[2]; f[3] = h[3]; f[5] = h[5]; f[7] = h[7]; f[9] = h[9]; f[11] = h[11]; return f; }; for (const t of tiles.values()) { const d = Math.hypot((t.i + .5) * TS - cx, (t.j + .5) * TS - cz); if (d > R + 12 || !t.s.length) continue; for (const g of t.s) { if (cur === g.P) { if (g.f[11] > e || !g.f[14]) continue; const q = dq(g); put(L[q < r0 * r0 ? 0 : 1], g.f); if (q < r0 * r0) near.push(g); continue; }
        // uzaqda 8 parça bir lövhə, orta məsafədə iki parça bir yerdə, yaxında hər biri ayrıca
        const dl = dq(g.l); if (dl > r1 * r1) { if (g !== g.l || dl > D2) continue; const f = cat(g, g.e); f[14] = g.m; put(L[2], f); continue; } const h = g.h, dh = dq(h); if (dh > r0 * r0) { const o = h.n; if (o && o.f[14] === h.f[14]) { if (g === h && g.f[14]) put(L[1], cat(h, o)); } else if (g.f[14]) put(L[1], g.f); } else if (g.f[14]) { put(L[0], g.f); near.push(g); } } }
    L.forEach(done); { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), C = new THREE.Vector3(), cap = clod.instanceMatrix.count; let n = 0; const add = (g, k) => { const h = i => hash((g.x * 8 | 0) + k * 37 + i * 101, (g.z * 8 | 0) + k * 53 + i * 71), l = 1 + (h(0) * 3 | 0); if (!(g.f[14] >> l & 1)) return; const t = h(1), u = LC[l] - .175 + (.15 + .75 * h(2)) * W3, y = g.y, x = lerp(g.f[0], g.f[2], t) + Rx(y) * u, z = lerp(g.f[1], g.f[3], t) + Rz(y) * u, s = .012 + .056 * Math.pow(h(3), 2.2); V.set(x, lerp(g.f[4], g.f[5], t) + u * g.f[6] + .055 + .055 * h(4) + s * .25, z); E.set(h(5) * 6.28, h(6) * 6.28, h(7) * 6.28); C.set(s * (1 + h(8) * .7), s, s * (1 + h(9) * .4)); M.compose(V, Q.setFromEuler(E), C); M.toArray(clod.instanceMatrix.array, n++ * 16); }; const kn = Tex.q === 'low' ? 2 : 6; near.sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)); for (const g of near) for (let k = 0; k < kn && n < cap; k++) add(g, k); clod.count = n; clod.visible = n > 0; if (n) clod.instanceMatrix.needsUpdate = true; }
  }

  // ---------- kotanın 3D modeli və asmanın hərəkəti
  const rig = { g: null, k: -1 }; let M_ = null;
  const mat = () => M_ || (M_ = (() => { const m = (c, r, t, o) => { const x = CarModel.hook(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: t }), o); x.userData.own = 1; return x; }; return { red: m(0xa3200f, .46, .08, { dust: 1.0, map: 'float ru=smoothstep(.62,.78,texture2D(tNz,vLp.xz*1.7+vLp.y).r*.6+texture2D(tNz,vLp.zy*5.3).r*.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.075,.040),ru*.8);' }), pol: m(0xb9bcbd, .24, .92, { map: 'float sr=texture2D(tNz,vec2(vLp.y*9.+vLp.x*2.,vLp.z*.6)).r, ea=smoothstep(.60,.80,texture2D(tNz,vLp.zy*1.9+.4).r*.6+texture2D(tNz,vLp.xy*6.1).r*.4); diffuseColor.rgb*=.62+.55*sr; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.070,.046),ea*.92);', rough: undefined }), blk: m(0x3a2f28, .82, .15, { dust: 1 }), stl: m(0x6e6a66, .46, .75, { dust: .9 }), whl: m(0x7c756c, .52, .7, { dust: .9 }), dark: m(0x101112, .55, 0, { dust: .7 }), satin: m(0x8f9395, .35, .8, { dust: .7 }) }; })());
  // traktorun öz şəbəkəsindəki sabit dartqılar gizlədilir, yerinə hərəkətlilər qoyulur
  function hide(g, on) {
    if (g.userData.kt === undefined) { const P = g.attributes.position, I = g.index.array, A = [], B = [], box = i => { const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i); return z > 1.09 && z < 1.80 && y > .56 && y < 1.12 && x > .18 && x < .43; }, mid = i => Math.abs(P.getX(i)) < .032 && P.getZ(i) > 1.27 && P.getZ(i) < 1.6 && P.getY(i) > .97 && P.getY(i) < 1.17, out = i => P.getZ(i) > (P.getY(i) < .80 ? 1.30 : 1.36), ed = i => P.getZ(i) > 1.40;
      for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; (t.every(box) && t.some(out) || t.every(mid) && t.some(ed) ? B : A).push(...t); } if (B.length) { I.set(A); I.set(B, A.length); g.index.needsUpdate = true; } g.userData.kt = B.length; }
    if (g.userData.kt) g.setDrawRange(0, on ? g.index.count - g.userData.kt : Infinity);
  }
  S.fit = function (o, on) {
    if (rig.g) for (const k in rig.g) rig.g[k].removeFromParent(); rig.g = null; rig.k = -1; if (!o || !o.s.trk) return; o.ext.children.forEach(m => { if (m.isMesh && (m.userData.k === 'dark' || m.userData.k === 'satin')) hide(m.geometry, on); }); if (!on || !Res.bin.kotan) return;
    const B = Res.bin.kotan, mm = mat(), G = { '': new THREE.Group(), l: new THREE.Group(), a: new THREE.Group(), r: new THREE.Group(), t: new THREE.Group() }; for (const k in B) { const [p, n] = k.includes(':') ? k.split(':') : ['', k], m = new THREE.Mesh(B[k], mm[n] || mm.dark); m.castShadow = m.receiveShadow = true; G[p].add(m); } rig.g = G; for (const k in G) o.body.add(G[k]); S.pose(1);
  };
  const LT = Math.hypot(HX + .07 - 1.26, .40 + .55 - 1.03);
  S.pose = function (force) { // k: 0 qaldırılıb, 1 işlək dərinlikdə
    const G = rig.g; if (!G || !force && rig.k === S.k) return; rig.k = S.k; const k = S.k, yh = lerp(.80, .62 - DEEP, k), f = Math.asin((yh - .62) / .636), zh = 1.12 + .636 * Math.cos(f); G.l.position.set(0, .62, 1.12); G.l.rotation.x = -f;
    let a = -.6, b = .4; const mast = t => Math.hypot(zh + .55 * Math.sin(t) + .07 * Math.cos(t) - 1.26, yh + .55 * Math.cos(t) - .07 * Math.sin(t) - 1.03) - LT; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (mast(c) > 0) b = c; else a = c; } const t = (a + b) / 2; G[''].position.set(0, yh, zh); G[''].rotation.x = t; S.tilt = t;
    const mz = zh + .55 * Math.sin(t) + .07 * Math.cos(t), my = yh + .55 * Math.cos(t) - .07 * Math.sin(t); G.t.position.set(0, 1.03, 1.26); G.t.rotation.x = -Math.atan2(my - 1.03, mz - 1.26);
    const bz = 1.12 + .31 * Math.cos(f), by = .62 + .31 * Math.sin(f), d = Math.hypot(bz - 1.18, by - 1.03), q = Math.acos(clamp((d * d + .222 * .222 - .431 * .431) / (2 * d * .222), -1, 1)), w = Math.atan2(by - 1.03, bz - 1.18) + q, cz = 1.18 + .222 * Math.cos(w), cy = 1.03 + .222 * Math.sin(w); G.a.position.set(0, 1.03, 1.18); G.a.rotation.x = -w; G.r.position.set(0, cy, cz); G.r.rotation.x = Math.atan2(-(bz - cz), -(by - cy));
  };

  // ---------- oyun
  S.init = s => { scene = s; S.load(); };
  S.sot = m => (m / 100).toFixed(m < 1000 ? 1 : 0).replace('.', ',');
  S.fits = car => !!(car && car.s.trk && rig.g);
  const raise = (msg, X) => { if (!S.on) return; S.on = 0; Snd.hyd?.(1); if (msg) X.toast(msg, 'warn', 3200); };
  S.toggle = function (car, X) {
    if (!S.fits(car)) return; if (S.on) { raise('', X); if (S.ses > 1) X.toast(`Şumlandı: ${S.sot(S.ses)} sot`, 'good', 2600); return; } const p = ref(car); let ok = 0, why = ''; for (const l of LC.slice(0, 3)) { const w = S.can(p.x + Rx(p.y) * l, p.z + Rz(p.y) * l); if (w) why = w; else ok++; }
    if (!ok) { X.toast(why === 'yol' ? 'Yolda şumlamaq olmaz. Tarlaya çıx' : 'Burada şumlamaq olmaz. Tarlaya çıx', 'warn', 3200); Snd.click(); return; } if (car.gear < 0) { X.toast('Əvvəl irəli ver, sonra kotanı endir', 'warn', 2600); return; } S.on = 1; Snd.hyd?.(0); if (!hint) { hint = 1; X.toast('Kotan enir. Qaz ver və düz sür', '', 3600); }
  };
  const ref = car => { const s = Math.sin(car.yaw), c = Math.cos(car.yaw); return pt(car.x + s * REF, car.z + c * REF, car.yaw, 0); };
  S.stop = () => { if (cur) { const p = cur.at || cur.p[cur.p.length - 1]; finish(cur, p); if (cur.p.length > 1 && p.s > .5) passes.push(pack(cur)); cur.p = cur.g = null; cur = null; lines = null; S.save(); } };
  S.reset = () => { S.stop(); S.on = 0; S.k = 0; S.w = 0; S.pose(1); };
  let gt = 0; const wipe = P => { const p = P.at; if (!p) return; Flora.mow?.(p.x, p.z, 1.6); };
  S.update = function (dt, car, cam, X) {
    if (queue.length) { const t = performance.now(); for (let i = 0; i < queue.length && performance.now() - t < 5;) { const o = queue[i]; if (o[1] > 325000 && !Z.southDone) { i++; continue; } queue.splice(i, 1); const a = S.ses; rebuild(o); S.ses = a; lines = null; } }
    if (S.fits(car) && X) {
      const v = car.f; if (S.on && car.gear < 0 && S.k > .3) raise('Geri gedəndə kotan qaldırılır', X); const k0 = S.k; S.k = clamp(S.k + clamp((S.on ? 1 : 0) - S.k, -dt / 1.5, dt / 1.3), 0, 1); if (S.k !== k0) S.pose(); const p = ref(car);
      if (S.on && S.k > .72) {
        if (!cur) { if (v > .05) { cur = start(p); cur.at = p; uEnd.value = 0; } } else { const l = cur.p[cur.p.length - 1], a = cur.at, fw = -(p.x - a.x) * Math.sin(p.y) - (p.z - a.z) * Math.cos(p.y); if (Math.hypot(p.x - a.x, p.z - a.z) > 3) S.stop(); else if (fw > .002) { p.s = a.s + fw; cur.at = p; uEnd.value = p.s; if (p.s - l.s >= SEG) { const g = emit(cur, l, p); cur.p.push(p); Flora.mow?.(p.x, p.z, 1.7); if (!g || !(g.m & 7)) { if (++cur.no > 2) { const w = S.can(p.x, p.z); S.stop(); raise(w === 'yol' ? 'Yola çıxdın, kotan qaldırıldı' : 'Burada şumlamaq olmaz, kotan qaldırıldı', X); } } else cur.no = 0; } } }
        if (cur && cur.no === undefined) cur.no = 0; const sp = clamp(v / 1.6, 0, 1), m = cur && cur.g.length ? cur.g[cur.g.length - 1].m : 0, b = ((m & 1) + (m >> 1 & 1) + (m >> 2 & 1)) / 3; S.w = cur ? sp * b : 0; S.bod = cur ? b : 0;
        if (cur && S.w > .3 && !Sky.wet && !Sky.snow && (gt -= dt) < 0) { gt = .10 + Math.random() * .16; const l = (Math.random() * 3 | 0) - 1; X.puff(p.x + Rx(p.y) * (l * W3 + .3) - Math.sin(p.y) * l * .7, hgt(p.x, p.z) + .1, p.z + Rz(p.y) * (l * W3 + .3) - Math.cos(p.y) * l * .7, 1, .20 + S.w * .30); }
      } else { if (cur) S.stop(); S.w = S.bod = 0; }
      // fizika üçün: dərinlik, işləyən korpusların payı, havanın təsiri
      const F = car.plow || (car.plow = {}); F.k = S.k; F.on = S.on; F.w = S.w; F.b = S.on && S.k > .3 ? Math.max(S.bod || 0, cur ? 0 : .34) * S.k : 0; F.l = REF;
    } else { if (cur) S.stop(); if (car && car.plow && !rig.g) car.plow = null; }
    if (!tiles.size || !cam) return; if (!meshes()) return; const cx = cam.position.x, cz = cam.position.z; lt -= dt; if (dirty && lt < 0 || Math.hypot(cx - lx, cz - lz) > 3 || dirty === 2) { lt = .22; list(cx, cz); }
    live.n = 0; if (cur) { const G = cur.g, l = cur.p[cur.p.length - 1], p = cur.at; for (let i = G.length - 1; i >= 0 && live.n < 11; i--) if (G[i].f[11] > uEnd.value - 3.9 && G[i].f[14]) put(live, G[i].f); const one = (a, b) => { if (b.s - a.s < .004) return; const f = tmpf, e = .7; f[0] = a.x; f[1] = a.z; f[2] = b.x; f[3] = b.z; f[4] = hgt(a.x, a.z); f[5] = hgt(b.x, b.z); for (const [i, q] of [[6, a], [7, b]]) f[i] = (hgt(q.x + Rx(q.y) * e, q.z + Rz(q.y) * e) - hgt(q.x - Rx(q.y) * e, q.z - Rz(q.y) * e)) / 2 / e; f[8] = a.y; f[9] = a.y + wrapPi(b.y - a.y); f[10] = a.s; f[11] = b.s; f[12] = 0; f[13] = 1e9; f[14] = mk4((a.x + b.x) / 2, (a.z + b.z) / 2, a.y); f[15] = cur.i * .137 % 1; put(live, f); }; one(l, p); const h = ahead(p, .38); one(p, h); one(h, ahead(p, .76)); } done(live);
  };
  const tmpf = new Float32Array(16), tmp2 = new Float32Array(16);

  // ---------- xəritədə şumlanmış zolaqlar
  let lines = null; S.draw = function (x, px, sat) {
    if (!passes.length && !queue.length && !cur) return; if (!lines) { lines = new Path2D(); for (const o of passes.concat(queue)) { let a = o[0], b = o[1]; lines.moveTo(a / 100, b / 100); for (let i = 2; i < o.length; i += 2) lines.lineTo((a += o[i]) / 100, (b += o[i + 1]) / 100); } }
    x.save(); x.lineCap = 'butt'; x.lineJoin = 'round'; x.strokeStyle = sat ? '#5a3d2b' : '#9a7558'; x.lineWidth = Math.max(1.12, 1.1 * px); x.stroke(lines); if (cur) { x.beginPath(); for (const p of cur.p) x.lineTo(p.x, p.z); x.lineTo(cur.at.x, cur.at.z); x.stroke(); } x.restore();
  };
  // təkərin altında yumşaq torpaq: şırımda bir az aşağı, qatların üstündə yuxarı
  const g0 = Z.ground; Z.ground = (x, z, o) => { g0(x, z, o); if (!tiles.size || o.on) return o; const a = S.at(x, z); if (a) { o.surf = 6; o.h += a === 1 ? -.075 : .035; } return o; };
  S.dbg = { tiles, get cur() { return cur; }, get L() { return L; }, get live() { return live; }, get passes() { return passes; }, get queue() { return queue; }, get clod() { return clod; }, rig, uEnd, ref, start, emit, finish, rebuild };
}
