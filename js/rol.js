// Ekrandakı rol: şəkli seçilmiş maşının öz 3D sükanından bir dəfə çəkilir, barmaqla fırladılır, buraxanda özü ortaya qayıdır.
// Sükanın qiyməti: -1 sağ .. 1 sol (car.js ilə eyni)
const Rol = { rot: 0, held: false, max: { soft: 150, mid: 112, sharp: 78 } };
{
  const T = Rol, PX = 420; let el = null, cv = null, pid = null, lx = 0, ly = 0, cx = 0, cy = 0, rad = 1, done = '', lim = 112;
  T.mount = () => {
    el = document.getElementById('prol'); cv = el.querySelector('canvas'); cv.width = cv.height = PX;
    const end = e => { if (e.pointerId === pid) { pid = null; T.held = false; el.classList.remove('on'); } };
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (pid !== null) return; const r = el.getBoundingClientRect(); pid = e.pointerId; el.setPointerCapture(pid); cx = r.left + r.width / 2; cy = r.top + r.height / 2; rad = r.width / 2; lx = e.clientX; ly = e.clientY; T.held = true; el.classList.add('on'); });
    el.addEventListener('pointermove', e => { // barmağın çevrə boyu yolu; mərkəzə yaxın toxunuşda da sıçramır
      if (e.pointerId !== pid) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const x = lx - cx, y = ly - cy, dx = q.clientX - lx, dy = q.clientY - ly, m = Math.max(Math.hypot(x, y), rad * .55); T.rot = Math.min(lim, Math.max(-lim, T.rot + (x * dy - y * dx) / (m * m) * 57.2958)); lx = q.clientX; ly = q.clientY; }
    });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, end); el.addEventListener('contextmenu', e => e.preventDefault());
  };
  T.reset = () => { T.rot = 0; T.held = false; pid = null; el?.classList.remove('on'); };
  T.steer = (dt, k) => {
    lim = T.max[k] || 112; if (!T.held) { const s = Math.abs(T.rot), d = Math.min(s, (90 + s * 7) * dt); T.rot -= Math.sign(T.rot) * d; }
    if (el) { const a = T.rot.toFixed(1); if (T.last !== a) { T.last = a; cv.style.transform = `rotate(${a}deg)`; el.setAttribute('aria-valuenow', Math.round(T.rot)); } }
    const u = Math.min(1, Math.max(0, (Math.abs(T.rot) - 1.5) / (lim - 1.5))); return -Math.sign(T.rot) * Math.pow(u, 1.25);
  };
  // sükanın şəkli: ayrıca kiçik səhnədə, öz işığı ilə (gecə də görünsün)
  T.draw = (R, id, sw) => {
    if (!cv || !sw || done === id) return; done = id; const sc = new THREE.Scene(), g = new THREE.Group(), own = new Map(), box = new THREE.Box3(), M = new THREE.Matrix4(), inv = new THREE.Matrix4(); sw.updateWorldMatrix(true, true); inv.copy(sw.matrixWorld).invert();
    const gm = s => { s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', 'gl_FragColor.rgb = pow( clamp( gl_FragColor.rgb, 0., 1. ), vec3( .4545 ) );'); };
    sw.traverse(o => { if (!o.isMesh || !o.geometry) return; const m = o.material; if (!own.has(m) && m.isMeshBasicMaterial) { const n = m.clone(); n.onBeforeCompile = gm; own.set(m, n); } if (!own.has(m)) { const metal = Math.min(m.metalness || 0, 1), n = new THREE.MeshStandardMaterial({ color: m.color ? m.color.clone() : 0x222222, map: m.map || null, roughness: Math.max(.34, m.roughness ?? .6), metalness: metal * .35, vertexColors: !!m.vertexColors, transparent: !!m.transparent, alphaTest: m.alphaTest || 0, side: THREE.DoubleSide, polygonOffset: !!m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor || 0, polygonOffsetUnits: m.polygonOffsetUnits || 0 }); n.onBeforeCompile = gm; own.set(m, n); }
      const c = new THREE.Mesh(o.geometry, own.get(m)); c.matrixAutoUpdate = false; c.matrix.multiplyMatrices(inv, o.matrixWorld); c.renderOrder = o.renderOrder; c.frustumCulled = false; g.add(c); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(M.copy(c.matrix) && o.geometry.boundingBox.clone().applyMatrix4(c.matrix)); });
    sc.add(g, new THREE.HemisphereLight(0xf4f7ff, 0x5a5550, 2.1)); for (const [x, y, z, i] of [[-.5, 1.1, 1.2, 3.4], [1.3, .3, .7, 1.1], [.1, -1, .6, .5]]) { const l = new THREE.DirectionalLight(0xffffff, i); l.position.set(x, y, z); sc.add(l); }
    const rr = Math.max(-box.min.x, box.max.x, -box.min.y, box.max.y) * 1.015, cam = new THREE.OrthographicCamera(-rr, rr, rr, -rr, .01, 4), S = PX * 2, rt = new THREE.WebGLRenderTarget(S, S), buf = new Uint8Array(S * S * 4); cam.position.z = 2;
    const t0 = R.getRenderTarget(), a0 = R.getClearAlpha(), c0 = R.getClearColor(new THREE.Color()), ac = R.autoClear, sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.autoClear = true; R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, S, S, buf); R.setRenderTarget(t0); R.setClearColor(c0, a0); R.autoClear = ac; R.shadowMap.autoUpdate = sh;
    const im = new ImageData(S, S); for (let y = 0; y < S; y++) im.data.set(buf.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); rt.dispose(); for (const n of own.values()) n.dispose();
    const c2 = document.createElement('canvas'); c2.width = c2.height = S; c2.getContext('2d').putImageData(im, 0, 0); const x = cv.getContext('2d'); x.clearRect(0, 0, PX, PX); x.imageSmoothingQuality = 'high'; x.drawImage(c2, 0, 0, PX, PX); c2.width = c2.height = 1;
  };
}
