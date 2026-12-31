// Səma (Poly Haven fotoları, CC0), günəş, mühit işığı, iki kölgə kaskadı
const Sky = {};
{
  const S = Sky, E0 = 10;
  // az/el: günəşin yeri; şəkildə günəşin azimutu; üfüqün orta rəngi; günəş rəngi; ekspozisiya
  S.T = { morning: { az: 118, el: 24, im: 105, hz: [.0283, .0302, .0285], sun: [.87, .70, .50], ex: 1.35, warm: [1.02, 1, .97], fog: 1.15e-4 }, noon: { az: 200, el: 46, im: 185, hz: [.0431, .0493, .0585], sun: [.93, .837, .72], ex: .94, warm: [1.02, 1, .97], fog: 5.5e-5 }, dusk: { az: 243, el: 13.5, im: 236, hz: [.0438, .0332, .0265], sun: [.88, .57, .30], ex: 1.6, warm: [1.03, 1, .96], fog: 9e-5 } };
  S.url = t => `sky/${t}.webp`;
  S.init = (r, scene) => {
    S.r = r; S.main = scene; S.scene = new THREE.Scene(); S.cam = new THREE.PerspectiveCamera(60, 1, 10, 120000); S.tx = {};
    S.u = { tS: { value: null }, rot: { value: 0 }, dir: { value: N.U.sun.value }, disc: { value: new THREE.Vector3() }, gnd: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false, uniforms: S.u, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform sampler2D tS; uniform vec3 dir,disc,gnd,hor; uniform float rot;
      void main(){ vec3 v=normalize(d); float el=asin(clamp(v.y,0.,1.))/1.5707963; vec2 q=vec2(atan(v.x,-v.z)/6.2831853+rot,pow(el,.625));
        vec3 c=textureLod(tS,vec2(fract(q.x),1.-clamp(q.y,.002,.998)),0.).rgb*.5; float l=max(c.r,max(c.g,c.b)); c+=c*smoothstep(.30,.5,l)*1.2; c*=${E0}.; float cs=dot(v,dir); c+=disc*(smoothstep(.99995,.999972,cs)+pow(max(cs,0.),1400.)*.012+pow(max(cs,0.),160.)*.0012);
        c=mix(c,hor*1.06,smoothstep(.075,.0,v.y)*.72); c=mix(c,mix(hor,gnd,smoothstep(0.,-.10,v.y)),step(v.y,0.)); gl_FragColor=vec4(c,1.); }` });
    S.dome = new THREE.Mesh(new THREE.SphereGeometry(50000, 48, 32), mat); S.dome.frustumCulled = false; S.scene.add(S.dome); S.envScene = new THREE.Scene(); S.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), mat));
    S.sun = new THREE.DirectionalLight(); S.sun2 = new THREE.DirectionalLight(); scene.add(S.sun, S.sun.target); scene.fog = new THREE.FogExp2(0, 1e-4);
    // uzaq səhnə (dağlar) ayrıca çəkilir: öz günəşi və dumanı var
    S.fSun = new THREE.DirectionalLight(); S.scene.add(S.fSun); S.scene.fog = new THREE.FogExp2(0, 3e-5); S.pm = new THREE.PMREMGenerator(r);
  };
  S.shadows = () => {
    const q = N.q, two = q.casc === 2; S.casc = [[S.sun, q.r0], [S.sun2, q.r1]]; if (two) S.main.add(S.sun2, S.sun2.target); else S.main.remove(S.sun2, S.sun2.target);
    S.casc.forEach(([l, r], i) => { l.castShadow = !i || two; const s = l.shadow, c = s.camera; if (s.map) { s.map.dispose(); s.map = null; } s.mapSize.set(q.shadow, q.shadow); c.left = c.bottom = -r; c.right = c.top = r; c.near = 5; c.far = 520; c.updateProjectionMatrix(); s.bias = i ? -.0009 : -.00025; s.normalBias = i ? .22 : .035; s.radius = i ? 1 : 1.5; s.autoUpdate = !i; s.needsUpdate = true; }); S.n = 0; S.lx = 1e9;
  };
  const fw = new THREE.Vector3();
  S.follow = (x, y, z, cam) => {
    const d = S.u.dir.value, hl = Math.hypot(d.x, d.z) || 1, rx = d.z / hl, rz = -d.x / hl, ux = d.y * rz, uy = d.z * rx - d.x * rz, uz = -d.y * rx; cam.getWorldDirection(fw); S.n++;
    S.casc.forEach(([l, r], i) => { if (!l.castShadow) return; if (i && S.n % 4 !== 1 && Math.hypot(S.lx - x, S.lz - z) < 12) return; if (i) { S.lx = x; S.lz = z; l.shadow.needsUpdate = true; } const o = i ? r * .5 : r * .45; let cx = x + fw.x * o, cy = y, cz = z + fw.z * o; const k = r * 2 / l.shadow.mapSize.x, a = cx * rx + cz * rz, b = cx * ux + cy * uy + cz * uz, da = Math.round(a / k) * k - a, db = Math.round(b / k) * k - b; cx += rx * da + ux * db; cy += uy * db; cz += rz * da + uz * db; l.target.position.set(cx, cy, cz); l.position.set(cx + d.x * 260, cy + d.y * 260, cz + d.z * 260); l.target.updateMatrixWorld(); l.updateMatrixWorld(); });
  };
  S.set = time => {
    const t = S.T[time], az = t.az * Math.PI / 180, el = t.el * Math.PI / 180, u = S.u, V = (...a) => new THREE.Color(...a); if (!S.tx[time]) { const x = S.tx[time] = N.tex(S.url(time), true, N.q.k === 'low' ? 2048 : 4096, true, 1); x.wrapT = THREE.ClampToEdgeWrapping; x.generateMipmaps = false; x.minFilter = THREE.LinearFilter; for (const k in S.tx) if (k !== time) { S.tx[k].dispose(); delete S.tx[k]; } }
    S.time = time; u.tS.value = S.tx[time]; u.rot.value = (t.im - t.az) / 360; u.dir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); u.hor.value.setRGB(...t.hz).multiplyScalar(E0); u.disc.value.set(...t.sun).multiplyScalar(900);
    for (const l of [S.sun, S.sun2, S.fSun]) { l.color.setRGB(...t.sun); l.intensity = E0; } S.fSun.position.copy(u.dir.value); const gr = E0 * Math.sin(el), sk = t.hz.map(v => v * E0 * 2.2); u.gnd.value.setRGB(...[.105, .11, .075].map((a, i) => a / Math.PI * (gr * t.sun[i] + sk[i])));
    S.main.fog.color.copy(u.hor.value); S.main.fog.density = t.fog; S.scene.fog.color.copy(u.hor.value); S.scene.fog.density = 3.6e-5; const F = Gfx.fin.uniforms; F.warm.value.setRGB(...t.warm); F.sat.value = 1.22; Gfx.ex = t.ex; S.K = 1 / t.ex; Gfx.thr = 2.2 * S.K; Gfx.bloomK = .045;
    const d0 = u.disc.value.clone(); u.disc.value.set(0, 0, 0); const rt = S.pm.fromScene(S.envScene, 0, .1, 100); u.disc.value.copy(d0); if (S.env) S.env.dispose(); S.env = rt; S.main.environment = S.scene.environment = rt.texture; S.lx = 1e9; S.n = 0;
  };
  S.render = cam => { const c = S.cam; c.fov = cam.fov; c.aspect = cam.aspect; c.updateProjectionMatrix(); cam.matrixWorld.decompose(c.position, c.quaternion, c.scale); c.scale.set(1, 1, 1); S.dome.position.copy(c.position); S.dome.updateMatrixWorld(); S.r.render(S.scene, c); S.r.clearDepth(); };
}
