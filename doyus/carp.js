// Toqquşma: dönmüş qutular, ağac gövdələri, relyef; şüa, döşəmə hündürlüyü, kapsul hərəkəti
{
  const Y = Yer, CS = 8, G = new Map(), key = (i, j) => (i + 512) * 2048 + j + 512, add = (o, x, z, r) => { for (let j = Math.floor((z - r) / CS); j <= Math.floor((z + r) / CS); j++) for (let i = Math.floor((x - r) / CS); i <= Math.floor((x + r) / CS); i++) { const k = key(i, j); let a = G.get(k); if (!a) G.set(k, a = { b: [], t: [] }); a[o.r ? 't' : 'b'].push(o); } };
  // qutu: [x,z,yaw,hx,hz,y0,y1,növ] – 1 divar, 2 taxta, 3 alçaq sipər, 4 üstündə gəzilən
  Y.collInit = () => { G.clear(); Y.boxes = []; Y.trunks = []; };
  Y.addBox = b => { const o = { x: b[0], z: b[1], c: Math.cos(b[2]), s: Math.sin(b[2]), hx: b[3], hz: b[4], y0: b[5], y1: b[6], k: b[7] }; o.R = Math.hypot(o.hx, o.hz); Y.boxes.push(o); add(o, o.x, o.z, o.R + .1); return o; };
  Y.addTrunk = (x, z, r, y0, y1) => { const o = { x, z, r, y0, y1 }; Y.trunks.push(o); add(o, x, z, r); };
  const cell = (x, z) => G.get(key(Math.floor(x / CS), Math.floor(z / CS)));
  // döşəmə: y-dən ən çox `up` yuxarıda olan üst səthlər
  Y.floor = (x, z, y, up = .55, pad = .12) => { let h = Y.h(x, z); const c = cell(x, z); if (c) for (const b of c.b) { if (b.y1 <= h || b.y1 > y + up) continue; const dx = x - b.x, dz = z - b.z, u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c; if (Math.abs(u) < b.hx + pad && Math.abs(v) < b.hz + pad) h = b.y1; } return h; };
  // kapsulu maneələrdən kənara itələyir; p {x,z}, y ayaq hündürlüyü
  Y.push = (p, y, r, hgt = 1.6, up = .55) => { let hit = 0; for (let it = 0; it < 3; it++) { let mv = 0; const seen = new Set(); for (let j = -1; j < 2; j += 2) for (let i = -1; i < 2; i += 2) { const c = cell(p.x + i * r, p.z + j * r); if (!c || seen.has(c)) continue; seen.add(c);
    for (const b of c.b) { if (b.y1 < y + up || b.y0 > y + hgt) continue; const dx = p.x - b.x, dz = p.z - b.z; let u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c; const qu = clamp(u, -b.hx, b.hx), qv = clamp(v, -b.hz, b.hz); let eu = u - qu, ev = v - qv, d = Math.hypot(eu, ev); if (d >= r) continue; if (d < 1e-5) { const a = b.hx - Math.abs(u), e = b.hz - Math.abs(v); if (a < e) { eu = Math.sign(u) || 1; ev = 0; d = -a; } else { eu = 0; ev = Math.sign(v) || 1; d = -e; } } else { eu /= d; ev /= d; } const m = r - d; u = eu * m; v = ev * m; p.x += u * b.c + v * b.s; p.z += -u * b.s + v * b.c; mv = 1; hit = b.k; }
    for (const t of c.t) { if (t.y1 < y + up || t.y0 > y + hgt) continue; const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz), R = r + t.r; if (d >= R || d < 1e-5) continue; p.x += dx / d * (R - d); p.z += dz / d * (R - d); mv = 1; hit = 5; } } if (!mv) break; } return hit; };
  // şüa: o + d*t; qaytarır {t, n, k} (k: 0 yer, 1.. qutu, 5 ağac)
  const res = { t: 0, x: 0, y: 1, z: 0, k: -1 };
  Y.ray = (ox, oy, oz, dx, dy, dz, max, soft = 0) => {
    let best = max, k = -1, nx = 0, ny = 1, nz = 0; const hl = Math.hypot(dx, dz);
    // xanalar üzrə addım (DDA)
    let i = Math.floor(ox / CS), j = Math.floor(oz / CS); const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1, tdx = Math.abs(CS / (dx || 1e-9)), tdz = Math.abs(CS / (dz || 1e-9)); let tx = ((i + (dx > 0)) * CS - ox) / (dx || 1e-9), tz = ((j + (dz > 0)) * CS - oz) / (dz || 1e-9), t0 = 0;
    for (let n = 0; n < 200 && t0 < best; n++) { const c = G.get(key(i, j)); if (c) {
      for (const b of c.b) { if (soft && b.k === 3 && 0) continue; const px = ox - b.x, pz = oz - b.z, u = px * b.c - pz * b.s, v = px * b.s + pz * b.c, du = dx * b.c - dz * b.s, dv = dx * b.s + dz * b.c; let a = 0, e = best, ax = 0; const sl = (p, d, lo, hi, id) => { if (Math.abs(d) < 1e-9) return p >= lo && p <= hi; let q = (lo - p) / d, w = (hi - p) / d; if (q > w) { const s = q; q = w; w = s; } if (q > a) { a = q; ax = id; } if (w < e) e = w; return a <= e; }; if (!sl(u, du, -b.hx, b.hx, 1) || !sl(v, dv, -b.hz, b.hz, 2) || !sl(oy, dy, b.y0, b.y1, 3) || !ax || a >= best) continue; best = a; k = b.k; if (ax === 3) { nx = nz = 0; ny = -Math.sign(dy); } else { const s = ax === 1 ? -Math.sign(du) : -Math.sign(dv), a1 = ax === 1 ? s : 0, b1 = ax === 2 ? s : 0; nx = a1 * b.c + b1 * b.s; nz = -a1 * b.s + b1 * b.c; ny = 0; } }
      for (const t of c.t) { const px = ox - t.x, pz = oz - t.z, A = hl * hl, B = px * dx + pz * dz, C = px * px + pz * pz - t.r * t.r, D = B * B - A * C; if (D < 0 || A < 1e-9) continue; const q = (-B - Math.sqrt(D)) / A; if (q < 0 || q >= best) continue; const y = oy + dy * q; if (y < t.y0 || y > t.y1) continue; best = q; k = 5; nx = (px + dx * q) / t.r; nz = (pz + dz * q) / t.r; ny = 0; } }
      if (tx < tz) { t0 = tx; tx += tdx; i += si; } else { t0 = tz; tz += tdz; j += sj; } if (hl < 1e-6) break; }
    // relyef: addım yerdən hündürlüyə görə
    let t = 0, pt = 0; for (let n = 0; n < 220 && t < best; n++) { const y = oy + dy * t - Y.h(ox + dx * t, oz + dz * t); if (y < 0) { let a = pt, b = t; for (let q = 0; q < 8; q++) { const m = (a + b) / 2; if (oy + dy * m - Y.h(ox + dx * m, oz + dz * m) < 0) b = m; else a = m; } if (b < best) { best = b; k = 0; const o = Y.nrm(ox + dx * b, oz + dz * b); nx = o.x; ny = o.y; nz = o.z; } break; } pt = t; t += Math.max(.35, y * .45); }
    res.t = best; res.k = k; res.x = nx; res.y = ny; res.z = nz; return res;
  };
  Y.los = (ax, ay, az, bx, by, bz) => { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1; return Y.ray(ax, ay, az, dx / l, dy / l, dz / l, l - .05).k < 0; };
}
