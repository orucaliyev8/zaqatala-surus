// Fəsillər: yaz, yay, payız, qış — hava rəngi, çılpaq budaqlar, sakit qar, yol kənarında qar yığını, düşən yarpaq və ləçəklər
{
  const S = Sky, F = Flora;
  S.SE = {
    yaz: { n: 'Yaz', t: [9, 17, 15, 8], i: 'M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z' },
    yay: { n: 'Yay', t: [21, 24, 23, 14], i: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3L19 19M5 19l1.7-1.7M17.3 6.7L19 5' },
    payiz: { n: 'Payız', t: [8, 14, 12, 6], i: 'M5 20C4 10 10 4 20 4c0 10-5 15-13 14M5 20c2-5 5-8 9-10' },
    qis: { n: 'Qış', t: [-5, -2, -3, -8], i: 'M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5' },
  };
  S.season = 'yay'; S.temp = () => S.SE[S.season].t[{ morning: 0, noon: 1, dusk: 2, night: 3 }[S.time] ?? 1];

  // ---------- çılpaq budaq şəkli (qışda yarpaq lövhələrinin yerinə): qabıq rəngi, üstündə qar; ikinci lövhədə budaqda qalmış xurma
  F.twigs = (fruit, mask) => (x, s) => {
    const r = rng(fruit ? 41 : 17), k = s / 512, L = []; x.fillStyle = mask ? '#000' : '#7b736d'; x.fillRect(0, 0, s, s); x.lineCap = 'round'; x.lineJoin = 'round';
    const br = (px, py, a, len, w, d) => { const P = [[px, py]]; let X = px, Y = py; const n = d ? 5 : 7; for (let i = 0; i < n; i++) { a += (r() - .5) * .34; X += Math.sin(a) * len / n; Y -= Math.cos(a) * len / n; P.push([X, Y]); if (d < 2 && i > 0) { const sd = (i & 1 ? 1 : -1) * (d & 1 ? -1 : 1); if (r() < (d ? .62 : .92)) br(X, Y, a + sd * (.50 + r() * .45), len * (d ? .42 : .52) * (1.15 - i / n * .6), w * .55, d + 1); } } L.push([P, w, d]); };
    br(256, 511, 0, 455, 7.5, 0); L.sort((a, b) => a[2] - b[2]);
    const W = '#fff', go = (dx, dy, kw, c) => { for (const [P, w, d] of L) for (let i = 0; i + 1 < P.length; i++) { x.strokeStyle = typeof c === 'string' ? c : c[d]; x.lineWidth = Math.max(1.9, w * (1 - i / P.length * .5)) * kw * k; x.beginPath(); x.moveTo((P[i][0] + dx) * k, (P[i][1] + dy) * k); x.lineTo((P[i + 1][0] + dx) * k, (P[i + 1][1] + dy) * k); x.stroke(); } };
    go(0, 0, 1, mask ? W : ['#453a32', '#4a3e35', '#55463b', '#5a4a3e']); if (!mask) go(-.6, -1.5, .55, '#e9eef4'); // qar budağın üst tərəfində
    for (const [P, , d] of L) if (d > 1) { const [X, Y] = P[P.length - 1]; x.fillStyle = mask ? W : '#6d4f3c'; x.beginPath(); x.arc(X * k, Y * k, 2.6 * k, 0, 7); x.fill(); }
    if (fruit) for (const [X, Y] of [[190, 250], [318, 196], [262, 330], [232, 128]]) { const g = x.createRadialGradient((X - 7) * k, (Y - 8) * k, 2 * k, X * k, Y * k, 25 * k); g.addColorStop(0, '#ffab4a'); g.addColorStop(.6, '#ee6f16'); g.addColorStop(1, '#b8460c'); x.fillStyle = mask ? W : g; x.beginPath(); x.ellipse(X * k, Y * k, 25 * k, 22 * k, 0, 0, 7); x.fill(); x.fillStyle = mask ? W : '#eef2f7'; x.beginPath(); x.ellipse(X * k, (Y - 17) * k, 18 * k, 7 * k, 0, 0, 7); x.fill(); }
  };
  // qışda enliyarpaqlılar çılpaqdır; uzaq ağacların şəkli həmin görünüşlə təzədən çəkilir
  F.season = function (r) { const w = S.season === 'qis'; if (F.wn === w && F.wr === F.rc) return; F.wn = w; F.layers(w); F.paint(r); F.wr = F.rc; F.last = [1e9, 0]; };

  // ---------- hava zərrələri: qar (yaxın və uzaq qat), payızda yarpaq, yazda ləçək. Hamısı videokartda hesablanır
  const N = 3400, CNT = { low: 1500, mid: 2400, high: 3400 };
  S.flakes = function (scene) {
    const g = new THREE.InstancedBufferGeometry(), r = rng(9), A = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) A[i] = r();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('s', new THREE.InstancedBufferAttribute(A, 4));
    const V3 = () => ({ value: new THREE.Vector3() }), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: World.U.time, c: V3(), v: V3(), fd: V3(), cf: V3(), cp: { value: new THREE.Vector4() }, cs: { value: new THREE.Vector4(.92, 2.4, 1.5, 0) }, w: { value: new THREE.Vector4() }, col: V3(), bm: V3(), k: { value: 0 }, sz: { value: 1 }, px: { value: 720 } },
      vertexShader: `attribute vec4 s; uniform float t,k,px,sz; uniform vec3 c,v,fd,col,bm,cf; uniform vec4 cp,cs,w; varying vec2 q; varying vec4 vC; varying float vL;
      void main(){ bool fr=k<.5&&s.w>.30; vec3 B=k>.5?vec3(34.,16.,34.):fr?vec3(50.,26.,50.):vec3(17.,11.,17.); float r2=fract(s.w*57.31), fall=w.y*(.80+.45*r2); vec3 W=vec3(w.x,-fall,w.z);
        vec3 p=s.xyz*B+W*t; float ph=s.x*40.+s.z*17., f=k>.5?1.7:2.3; vec2 tb=k>.5?vec2(.75,.6):vec2(.30,.24); p.xz+=tb*vec2(sin(t*f+ph),cos(t*f*.83+ph*1.7)); p.x+=w.w*2.2*sin(t*.37)*.9; // küləyin dalğası
        vec3 c2=c+cf*B.x*.40+vec3(0.,B.y*.10,0.); p=mod(p-c2+B*.5,B)-B*.5+c2; // qutu kameranın önündədir ki, zərrələr boşa getməsin
        vec3 vr=W-v; vr.xz+=tb*f*vec2(cos(t*f+ph),-sin(t*f*.83+ph*1.7)*.83); vec3 p1=p-vr*(k>.5?.001:.0045); vec4 a=projectionMatrix*viewMatrix*vec4(p,1.), b=projectionMatrix*viewMatrix*vec4(p1,1.); float D=distance(p,c);
        vec3 l=p-cp.xyz; vec2 lc=vec2(l.x*fd.z-l.z*fd.x,l.x*fd.x+l.z*fd.z); bool in_=abs(lc.x)<cs.x&&abs(lc.y)<cs.y&&l.y<cs.z&&l.y>-1.; // maşının içinə düşmür
        if(a.w<.35||b.w<.35||in_){ gl_Position=vec4(2.,2.,2.,1.); vC=vec4(0.); q=vec2(0.); vL=1.; return; }
        vec2 as=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.), A=a.xy/a.w*as, Bn=b.xy/b.w*as, d=A-Bn; float L=length(d); vec2 u=L>1e-5?d/L:vec2(0.,1.); float R=sz*(k>.5?(.030+.022*r2):fr?(.024+.024*r2):(.0070+.0095*r2))*projectionMatrix[1][1]/a.w, mn=(fr?1.05:.80)/px*2., al=min(1.,R*R/(mn*mn)*1.6+.40); R=max(R,mn); L=min(L,.13);
        if(k>.5){ float ro=ph+t*(2.+3.*r2), sq=abs(sin(t*(2.5+2.*r2)+ph))*.8+.2; vec2 e=vec2(position.x*2.-1.,position.y*sq)*R; e=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*e; gl_Position=vec4((A+e)/as*a.w,a.z,a.w); q=vec2(position.x*2.-1.,position.y); vL=0.; al=1.; }
        else { vec2 o=u*mix(-R,L+R,position.x)+vec2(-u.y,u.x)*R*position.y; gl_Position=vec4((Bn+o)/as*a.w,a.z,a.w); q=vec2(mix(-1.,L/R+1.,position.x),position.y); vL=L/R; al*=mix(1.,.72,clamp(vL/16.,0.,1.)); }
        float far=k>.5?16.:fr?40.:14.; al*=(k>.5?smoothstep(.9,2.1,D):smoothstep(2.6,6.,D)*mix(1.,.55,clamp(length(v)/24.,0.,1.)))*smoothstep(far,far*.62,D)*(fr?smoothstep(4.,7.5,D):1.); // qar kameranın yanından keçmir ki, görünüşü bağlamasın
        vec3 lm=p-cp.xyz-fd*cs.y*.95-vec3(0.,.65,0.); float ld=length(lm), cn=smoothstep(.90,.985,dot(lm/ld,normalize(fd-vec3(0.,.03,0.))));
        vC=vec4(col*(.85+.3*r2)+bm*cn/(1.+ld*ld*.018),al); if(k>1.5) vC.rgb*=mix(vec3(1.,.72,.80),vec3(1.),r2); else if(k>.5) vC.rgb*=mix(vec3(.85,.50,.06),mix(vec3(.72,.24,.04),vec3(.35,.17,.06),step(.6,s.x)),step(.45,r2)); }`,
      fragmentShader: `uniform float k; varying vec2 q; varying vec4 vC; varying float vL; void main(){ float a; if(k>.5){ float e=1.-q.x*q.x; a=smoothstep(0.,.25,e*.62-abs(q.y)); } else { float x=clamp(q.x,0.,vL); a=1.-smoothstep(.25,1.,length(q-vec2(x,0.))); } if(a*vC.a<.01) discard; gl_FragColor=vec4(vC.rgb,a*vC.a); }` });
    S.sn = new THREE.Mesh(g, m); S.sn.frustumCulled = false; S.sn.visible = false; S.sn.renderOrder = 9; scene.add(S.sn);
  };
  // hər kadr: kamera, maşın və faranın işığı
  S.flow = function (cam, vel, car, beam) {
    const o = S.sn; if (!o.visible) return; const u = o.material.uniforms; u.c.value.copy(cam.position); u.v.value.copy(vel); cam.getWorldDirection(u.cf.value); if (car) { u.cp.value.set(car.x, car.y, car.z, 0); u.fd.value.set(-Math.sin(car.yaw), 0, -Math.cos(car.yaw)); u.bm.value.set(1, .97, .90).multiplyScalar((beam || 0) * .0021); }
    u.px.value = Gfx.rt ? Gfx.rt.height : innerHeight; const q = World.q === World.Q.low ? 'low' : World.q === World.Q.high ? 'high' : 'mid'; o.geometry.instanceCount = S.snow ? CNT[q] * { rain: 1, cloud: .45, fog: .35, clear: .14 }[S.weather] | 0 : q === 'low' ? 60 : 130;
  };
  // fəsil dəyişəndə zərrələrin növü: qar yavaş və yumşaq düşür
  S.kind = function (hz) {
    const u = S.sn.material.uniforms, au = S.season === 'payiz', sp = S.season === 'yaz', st = S.weather === 'rain'; S.sn.visible = !!S.snow || (au || sp) && !S.wet && S.weather !== 'fog'; if (!S.sn.visible) return;
    u.k.value = S.snow ? 0 : au ? 1 : 2; u.sz.value = sp ? .55 : 1; if (S.snow) { u.w.value.set(st ? .9 : .5, st ? 1.7 : 1.3, st ? .4 : .25, .25); u.col.value.set(hz.r, hz.g, hz.b).multiplyScalar(S.isNight ? 1.5 : 2.05).addScalar(.012 * S.K); } else { u.w.value.set(1.2, au ? 1.15 : .8, .5, 1); u.col.value.set(hz.r, hz.g, hz.b).multiplyScalar(1.1); }
  };

  // ---------- yol kənarında kürənmiş qar: hər hissə üçün bir dəfə, yalnız qışda qurulur
  const W = World, nq = (s, k) => { const i = Math.floor(s), f = s - i, u = f * f * (3 - 2 * f); return lerp(hash(i, k), hash(i + 1, k), u); };
  W.bankSnow = function (C) {
    const d = W.cd.get(C.key), P = [], I = [], t = {}; C.sb = new THREE.Group(); C.sb.matrixAutoUpdate = false; if (!d) return;
    for (const [E, l] of d.e) { if (E.c > 6 && E.c !== 8 || E.len < 16) continue; const hw = E.w / 2, wk = E.walk, X = wk ? [-.42, -.16, .06, .26, .52] : [-.36, .02, .42, .95, 1.75], hf = [0, .72, 1, .55, 0], big = E.c <= 2 ? 1.25 : 1;
      for (const g of [-1, 1]) { let prev = -1; for (const i of l) { if (E.br[i]) { prev = -1; continue; } const L = E.s[i + 1] - E.s[i], n = Math.max(1, Math.round(L / 2.2)); for (let q = prev < 0 ? 0 : 1; q <= n; q++) { const u = q / n, s = E.s[i] + L * u, cx = lerp(E.x[i], E.x[i + 1], u), cz = lerp(E.z[i], E.z[i + 1], u), nx = lerp(E.nx[i], E.nx[i + 1], u) * g, nz = lerp(E.nz[i], E.nz[i + 1], u) * g, k = E.i * 7 + (g > 0 ? 3 : 0);
        const r = Z.road(cx + nx * (hw + .5), cz + nz * (hw + .5), t), oth = r.e && r.e !== E && r.edge < 1.6 && r.e.c < 8, H = (wk ? .22 : .31) * big * (.55 + .9 * nq(s / 7.3, k) + .5 * nq(s / 1.9, k + 1)) * sstep(hw + 1.5, hw + 5, s) * sstep(hw + 1.5, hw + 5, E.len - s) * sstep(.24, .40, nq(s / 11, k + 2)) * (oth || Z.pad(cx + nx * (hw + .9), cz + nz * (hw + .9), 1) ? 0 : 1), b = P.length / 3;
        for (let c = 0; c < 5; c++) { const o = hw + X[c] * (c > 1 ? .8 + .4 * nq(s / 3.1, k + 4) : 1), x = cx + nx * o, z = cz + nz * o, y0 = c < 2 ? Z.base(x, z) + .028 : wk ? Z.base(x, z) + .125 : Z.terr(x, z); P.push(x, y0 + H * hf[c] * (.85 + .3 * hash(s * 3 | 0, c + k)) - (c === 0 || c === 4 || H < .02 ? .035 : 0), z); }
        if (prev >= 0) for (let c = 0; c < 4; c++) { const a = prev + c, e = b + c; if (g > 0) I.push(a, a + 1, e, a + 1, e + 1, e); else I.push(a, e, a + 1, a + 1, e, e + 1); } prev = b; } } } }
    if (I.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, W.mSnow); m.receiveShadow = true; m.matrixAutoUpdate = false; C.sb.add(m); }
    C.grp.add(C.sb); C.sb.updateMatrixWorld(true);
  };
}
