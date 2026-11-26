/* Studio — back-right corner of the room (back wall + right wall).
 * Where the design work happens: two desks along the back wall, a whiteboard,
 * a shelf of binders, a 3D printer, a plan chest + pegboard on the right wall,
 * a shared work table, a mood board easel and a big plant.
 * Local frame: origin = footprint centre on the floor, +z towards the viewer.
 * Back wall surface at z = -depth/2 (-2.8), right wall surface at x = +width/2 (3.2).
 */
export default function build(kit, zone) {
  /* Ink batching: every k.line / k.segments call is collected per (parent, colour,
   * width, opacity) and flushed as ONE LineSegments2, which keeps the zone's draw
   * calls low. Batches inside a pickable are flushed before it is registered. */
  const k = Object.create(kit);
  const batches = new Map();
  const addInk = (parent, pairs, o, defWidth) => {
    const par = parent || kit.root;
    const key = `${par.uuid}|${o.color ?? ''}|${o.width ?? defWidth}|${o.opacity ?? 1}`;
    if (!batches.has(key)) batches.set(key, { par, o: { color: o.color, width: o.width ?? defWidth, opacity: o.opacity ?? 1 }, pairs: [] });
    batches.get(key).pairs.push(...pairs);
  };
  const flush = (within) => {
    for (const [key, b] of batches) {
      let p = b.par;
      while (within && p && p !== within) p = p.parent;
      if (within && !p) continue;
      kit.segments(b.par === kit.root ? null : b.par, b.pairs, b.o);
      batches.delete(key);
    }
  };
  k.segments = (parent, pairs, o = {}) => addInk(parent, pairs, o, 1.0);
  k.line = (parent, pts, o = {}) => {
    const pairs = [];
    for (let i = 0; i < pts.length - 1; i++) pairs.push([pts[i], pts[i + 1]]);
    addInk(parent, pairs, o, 1.3);
  };
  k.pick = (obj, info) => { flush(obj); return kit.pick(obj, info); };

  const back = -zone.depth / 2;
  const right = zone.width / 2;
  const PI = Math.PI;

  /* object-family inks (zone blue = screens & tech, accent = highlights) */
  const CHAIR = '#364fc7';
  const GREEN = '#2f9e44';
  const STICKY = '#f59f00';

  /* ---- little ink helpers ---- */
  const rect = (x0, y0, x1, y1, z) => [
    [[x0, y0, z], [x1, y0, z]], [[x1, y0, z], [x1, y1, z]],
    [[x1, y1, z], [x0, y1, z]], [[x0, y1, z], [x0, y0, z]],
  ];
  const rectXZ = (x0, z0, x1, z1, y) => [
    [[x0, y, z0], [x1, y, z0]], [[x1, y, z0], [x1, y, z1]],
    [[x1, y, z1], [x0, y, z1]], [[x0, y, z1], [x0, y, z0]],
  ];
  const circ = (cx, cy, r, z, n = 24) => {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    return p;
  };
  const circSegs = (cx, cy, r, z, n = 16) => {
    const p = circ(cx, cy, r, z, n), s = [];
    for (let i = 0; i < n; i++) s.push([p[i], p[i + 1]]);
    return s;
  };
  const hline = (x0, x1, y, z) => [[x0, y, z], [x1, y, z]];

  /* ================================================================ */
  /* Desks along the back wall                                         */
  /* ================================================================ */
  const DT = 0.75;                      // desk top height
  const deskD = 0.75;
  const deskZ = back + deskD / 2 + 0.04;
  function desk(cx, w, pedSide) {
    const g = k.group(null, cx, 0, deskZ);
    k.box(g, w, 0.035, deskD, 0, DT - 0.035, 0, { r: 0.008, color: 'ink' });
    [-1, 1].forEach((s) => {
      const x = s * (w / 2 - 0.06);
      k.tube(g, [[x, 0.02, -deskD / 2 + 0.07], [x, DT - 0.038, -deskD / 2 + 0.07], [x, DT - 0.038, deskD / 2 - 0.07], [x, 0.02, deskD / 2 - 0.07]], 0.016, { straight: true, color: 'ink' });
      k.box(g, 0.05, 0.02, deskD - 0.08, x, 0, 0, { color: 'ink', r: 0.008 });
    });
    k.box(g, w - 0.14, 0.05, 0.02, 0, 0.55, -deskD / 2 + 0.07, { color: 'ink' });   // modesty rail
    // drawer pedestal
    const px = pedSide * (w / 2 - 0.32);
    k.box(g, 0.42, 0.6, 0.56, px, 0.03, -0.06, { r: 0.012, color: 'ink' });
    const fz = -0.06 + 0.28 + 0.003;
    k.segments(g, [
      hline(px - 0.2, px + 0.2, 0.25, fz), hline(px - 0.2, px + 0.2, 0.44, fz),
      hline(px - 0.06, px + 0.06, 0.2, fz), hline(px - 0.06, px + 0.06, 0.4, fz), hline(px - 0.06, px + 0.06, 0.57, fz),
    ], { color: 'ink', width: 1.1 });
    return g;
  }
  const axA = -2.15, axB = -0.55;
  desk(axA, 1.4, -1);
  desk(axB, 1.4, 1);

  /* ---- Monitor (desk A) with a design tool on screen ---- */
  {
    const m = k.group(null, axA + 0.02, DT, deskZ - 0.13);
    k.box(m, 0.26, 0.016, 0.19, 0, 0, 0, { r: 0.006 });
    k.box(m, 0.05, 0.3, 0.022, 0, 0.012, -0.045, { r: 0.006 });
    k.box(m, 0.86, 0.42, 0.03, 0, 0.17, -0.02, { r: 0.012 });
    const z = -0.02 + 0.015 + 0.003;
    const X0 = -0.405, X1 = 0.405, Y0 = 0.195, Y1 = 0.565;
    const s = [
      ...rect(X0, Y0, X1, Y1, z),
      hline(X0, X1, 0.54, z),                                   // title bar
      [[-0.37, Y0, z], [-0.37, 0.54, z]],                        // tool rail
      [[-0.24, Y0, z], [-0.24, 0.54, z]],                        // layers panel
      [[0.27, Y0, z], [0.27, 0.54, z]],                          // inspector
      ...rect(-0.2, 0.225, 0.23, 0.515, z),                      // artboard
      hline(-0.17, 0.02, 0.29, z), hline(-0.17, 0.08, 0.27, z), hline(-0.17, -0.02, 0.25, z),
    ];
    for (let i = 0; i < 6; i++) s.push(...rect(-0.395, 0.5 - i * 0.045, -0.375, 0.52 - i * 0.045, z));
    for (let i = 0; i < 8; i++) s.push(hline(-0.36 + (i % 3 ? 0.015 : 0), -0.31 + (i % 2) * 0.03, 0.515 - i * 0.035, z));
    for (let i = 0; i < 5; i++) {
      const y = 0.51 - i * 0.06;
      s.push(hline(0.285, 0.39, y, z), hline(0.285, 0.35, y - 0.02, z));
    }
    k.segments(m, s, { width: 1.0 });
    k.line(m, circ(0.02, 0.41, 0.065, z, 32), { color: 'accent', width: 1.4 });  // logo on the artboard
    k.line(m, [[-0.025, 0.37, z], [0.02, 0.46, z], [0.065, 0.37, z]], { color: 'accent', width: 1.4 });
    k.line(m, [[0.0, 0.4, z], [0.04, 0.4, z]], { color: 'accent', width: 1.4 });
    k.segments(m, rect(-0.04, 0.33, 0.08, 0.49, z + 0.0005), { color: 'accent', width: 0.8, opacity: 0.7 }); // selection box
    k.text(m, 'logo_final_v7.fig', 0, 0.552, z, { size: 0.012, font: 'mono' });
    k.pick(m, { name: 'Monitor', desc: "Where every pixel gets argued over. Currently open: 'logo_final_v7', which is not final." });
  }

  /* ---- Keyboard + mouse (desk A) ---- */
  {
    const kb = k.group(null, axA - 0.04, DT, deskZ + 0.16);
    k.box(kb, 0.44, 0.022, 0.14, 0, 0, 0, { r: 0.006 });
    const y = 0.025, s = [];
    for (let r = 0; r <= 5; r++) s.push([[-0.205, y, -0.058 + r * 0.0232], [0.205, y, -0.058 + r * 0.0232]]);
    for (let c = 0; c <= 15; c++) {
      const x = -0.205 + c * (0.41 / 15);
      s.push([[x, y, -0.058], [x, y, 0.058 - (c > 4 && c < 11 ? 0.0232 : 0)]]);
    }
    k.segments(kb, s, { width: 0.8 });
    k.pick(kb, { name: 'Keyboard', desc: 'Clicky, loud and loved. The Cmd and Z keys are worn perfectly smooth.' });

    const mx = axA + 0.33, mz = deskZ + 0.17;
    k.sphere(null, 0.03, mx, DT + 0.01, mz, { scale: [0.9, 0.5, 1.5] });
    k.segments(null, rectXZ(mx - 0.12, mz - 0.1, mx + 0.12, mz + 0.1, DT + 0.002), { width: 0.9 });
    k.line(null, [[mx, DT + 0.01, mz - 0.045], [mx + 0.02, DT + 0.003, mz - 0.2], [mx - 0.1, DT + 0.003, mz - 0.33]], { width: 0.9 });
  }

  /* ---- Desk lamp (desk A) ---- */
  {
    const l = k.group(null, axA - 0.56, DT, deskZ - 0.18, 0.35);
    const o = { color: 'accent' };
    k.cyl(l, 0.075, 0.08, 0.025, 0, 0, 0, o);
    k.cyl(l, 0.014, 0.014, 0.05, 0, 0.025, 0, o);
    k.sphere(l, 0.02, 0, 0.075, 0, o);
    k.tube(l, [[0, 0.075, 0], [0.07, 0.47, 0]], 0.01, { straight: true, ...o });
    k.sphere(l, 0.018, 0.07, 0.47, 0, o);
    k.tube(l, [[0.07, 0.47, 0], [0.36, 0.52, 0]], 0.01, { straight: true, ...o });
    k.line(l, [[0.025, 0.09, 0.016], [0.088, 0.44, 0.016]], { color: 'accent', width: 1 });      // springs
    k.line(l, [[0.1, 0.49, 0.016], [0.33, 0.53, 0.016]], { color: 'accent', width: 1 });
    const h = k.group(l, 0.36, 0.52, 0);
    h.rotation.z = -0.55;
    k.sphere(h, 0.016, 0, 0, 0, o);
    k.lathe(h, [[0, -0.02], [0.026, -0.02], [0.03, -0.04], [0.078, -0.15], [0.074, -0.152]], 0, 0, 0, o);
    k.sphere(h, 0.026, 0, -0.12, 0, {});
    k.pick(l, { name: 'Desk lamp', desc: "Bends to any angle except 'we'll fix it in post'. Warm light for late-night kerning." });
  }

  /* ---- pencil cup + mug (desk A) ---- */
  {
    const px = axA + 0.56, pz = deskZ - 0.2;
    k.lathe(null, [[0, 0], [0.04, 0], [0.042, 0.11], [0.038, 0.11], [0.036, 0.005], [0, 0.005]], px, DT, pz, { color: 'ink' });
    [[0.012, 0.0, 0.15, '#1971c2'], [-0.014, 0.008, -0.2, 'accent'], [0.0, -0.014, 0.05, GREEN]].forEach(([dx, dz, rz, c]) => {
      k.cyl(null, 0.005, 0.005, 0.19, px + dx, DT + 0.01, pz + dz, { rz, color: c, seg: 6 });
    });
    const mx = axA + 0.6, mz = deskZ + 0.18;
    k.lathe(null, [[0, 0], [0.04, 0], [0.043, 0.095], [0.038, 0.095], [0.035, 0.008], [0, 0.008]], mx, DT, mz, { color: 'accent' });
    k.torus(null, 0.024, 0.006, mx + 0.047, DT + 0.05, mz, { color: 'accent' });
  }

  /* ---- iMac-style display (desk B) with app mock-ups ---- */
  {
    const g = k.group(null, axB + 0.0, DT, deskZ - 0.13);
    k.box(g, 0.18, 0.012, 0.16, 0, 0, -0.02, { r: 0.004 });
    k.box(g, 0.15, 0.27, 0.02, 0, 0.006, -0.07, { rx: -0.17 });
    k.box(g, 0.66, 0.47, 0.022, 0, 0.12, -0.104, { r: 0.01 });
    const z = -0.104 + 0.011 + 0.003;
    const s = [hline(-0.33, 0.33, 0.19, z), ...rect(-0.31, 0.205, 0.31, 0.575, z)];
    [-0.19, 0, 0.19].forEach((cx, i) => {
      const x0 = cx - 0.06, x1 = cx + 0.06, y0 = 0.24, y1 = 0.545;
      s.push(...rect(x0, y0, x1, y1, z), hline(x0, x1, y1 - 0.03, z), hline(cx - 0.015, cx + 0.015, y1 - 0.012, z));
      if (i === 0) { s.push(...rect(x0 + 0.01, 0.39, x1 - 0.01, 0.5, z), [[x0 + 0.01, 0.39, z], [x1 - 0.01, 0.5, z]], [[x0 + 0.01, 0.5, z], [x1 - 0.01, 0.39, z]]); }
      if (i === 1) { s.push(...circSegs(cx, 0.45, 0.035, z, 18)); }
      if (i === 2) { for (let r = 0; r < 4; r++) s.push(...rect(x0 + 0.01, 0.48 - r * 0.045, x1 - 0.01, 0.51 - r * 0.045, z)); }
      for (let r = 0; r < 3; r++) s.push(hline(x0 + 0.012, x1 - 0.012 - r * 0.02, 0.36 - r * 0.02, z));
    });
    k.segments(g, s, { width: 0.9 });
    [-0.19, 0, 0.19].forEach((cx) => k.segments(g, rect(cx - 0.045, 0.255, cx + 0.045, 0.28, z + 0.0005), { color: 'accent', width: 1.2 }));
    k.line(g, [[-0.125, 0.47, z], [-0.075, 0.47, z]], { color: 'accent', width: 1.2 });
    k.line(g, [[0.075, 0.47, z], [0.125, 0.47, z]], { color: 'accent', width: 1.2 });
  }

  /* ---- Drawing tablet + pen (desk B) ---- */
  {
    const t = k.group(null, axB - 0.08, DT, deskZ + 0.17, -0.06);
    k.box(t, 0.4, 0.014, 0.26, 0, 0, 0, { r: 0.006 });
    const y = 0.0175;
    const s = [...rectXZ(-0.12, -0.105, 0.185, 0.105, y)];
    for (let i = 0; i < 4; i++) s.push(...rectXZ(-0.185, -0.085 + i * 0.045, -0.155, -0.055 + i * 0.045, y));
    k.segments(t, s, { width: 0.9 });
    k.line(t, [[-0.07, y, 0.05], [-0.03, y, -0.03], [0.02, y, 0.04], [0.06, y, -0.04], [0.11, y, 0.02]], { color: 'accent', width: 1.2 });
    k.cyl(t, 0.0065, 0.0065, 0.15, 0.17, 0.021, 0.075, { rz: PI / 2, ry: 0.4, color: 'ink', seg: 10 });
    k.pick(t, { name: 'Drawing tablet', desc: 'Most of our logos start as a wobbly line right here. The pen never runs out of ink, only patience.', sound: 'scratch' });
  }

  /* ---- Headphones on a stand (desk B) ---- */
  {
    const h = k.group(null, axB + 0.53, DT, deskZ - 0.03, -0.3);
    k.cyl(h, 0.06, 0.065, 0.018, 0, 0, 0, { color: 'ink' });
    k.cyl(h, 0.009, 0.009, 0.27, 0, 0.018, 0, { color: 'ink', seg: 12 });
    k.cyl(h, 0.012, 0.012, 0.1, 0, 0.29, -0.05, { rx: PI / 2, color: 'ink', seg: 12 });
    k.torus(h, 0.085, 0.011, 0, 0.228, 0, { arc: PI });
    [-1, 1].forEach((s) => {
      k.cyl(h, 0.044, 0.044, 0.034, s > 0 ? 0.118 : -0.084, 0.19, 0, { rz: PI / 2 });
      k.cyl(h, 0.038, 0.038, 0.014, s > 0 ? 0.088 : -0.074, 0.19, 0, { rz: PI / 2, color: 'accent' });
      k.tube(h, [[s * 0.085, 0.228, 0], [s * 0.1, 0.228, 0], [s * 0.1, 0.225, 0]], 0.006, {});
    });
    k.line(h, [[0.1, 0.15, 0], [0.12, 0.08, 0.03], [0.07, 0.02, 0.06], [0.0, 0.004, 0.09]], { width: 1 });
    k.pick(h, { name: 'Studio headphones', desc: 'Closed-back, for when the kerning needs total silence. The stand was a 3D-printed side project.' });
  }

  /* ---- mug + succulent (desk B) ---- */
  {
    const mx = axB - 0.52, mz = deskZ + 0.12;
    k.lathe(null, [[0, 0], [0.04, 0], [0.043, 0.095], [0.038, 0.095], [0.035, 0.008], [0, 0.008]], mx, DT, mz, {});
    k.torus(null, 0.024, 0.006, mx - 0.047, DT + 0.05, mz, {});
    const sx = axB - 0.55, sz = deskZ - 0.2;
    k.lathe(null, [[0, 0], [0.05, 0], [0.06, 0.08], [0.055, 0.08], [0, 0.07]], sx, DT, sz, { color: 'accent' });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2;
      k.line(null, [[sx, DT + 0.075, sz], [sx + Math.cos(a) * 0.04, DT + 0.12 + (i % 2) * 0.03, sz + Math.sin(a) * 0.04], [sx + Math.cos(a) * 0.055, DT + 0.15 + (i % 3) * 0.02, sz + Math.sin(a) * 0.055]], { color: GREEN, width: 1.3 });
    }
  }

  /* ---- Office chairs ---- */
  function officeChair(x, z, ry) {
    const g = k.group(null, x, 0, z, ry);
    const o = { color: CHAIR };
    k.cyl(g, 0.045, 0.05, 0.06, 0, 0.065, 0, o);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2 + 0.3;
      const ex = Math.sin(a) * 0.29, ez = Math.cos(a) * 0.29;
      k.tube(g, [[0, 0.095, 0], [ex * 0.6, 0.085, ez * 0.6], [ex, 0.065, ez]], 0.016, { ...o, segments: 8 });
      k.sphere(g, 0.025, ex, 0.026, ez, o);
    }
    k.cyl(g, 0.022, 0.022, 0.26, 0, 0.12, 0, { ...o, seg: 14 });
    k.box(g, 0.2, 0.04, 0.2, 0, 0.37, 0, o);
    k.box(g, 0.5, 0.075, 0.48, 0, 0.405, 0.02, { ...o, r: 0.03 });
    k.tube(g, [[0, 0.41, -0.1], [0, 0.43, -0.25], [0, 0.62, -0.3]], 0.02, o);
    k.box(g, 0.46, 0.5, 0.06, 0, 0.58, -0.31, { ...o, r: 0.03, rx: -0.1 });
    [-1, 1].forEach((s) => {
      k.tube(g, [[s * 0.18, 0.44, -0.03], [s * 0.255, 0.47, -0.03], [s * 0.255, 0.63, -0.02]], 0.013, o);
      k.box(g, 0.07, 0.03, 0.24, s * 0.255, 0.625, 0.0, { ...o, r: 0.012 });
    });
    return g;
  }
  officeChair(axA + 0.05, -1.52, PI + 0.12);
  officeChair(axB + 0.2, -1.42, PI - 0.45);

  /* ================================================================ */
  /* Whiteboard + clock on the back wall                               */
  /* ================================================================ */
  {
    const wx = -1.3, wy = 1.42, ww = 2.0, wh = 1.0;
    const g = k.group(null, wx, 0, back);
    k.box(g, ww, wh, 0.02, 0, wy, 0.012, { r: 0.01, color: 'ink' });
    k.box(g, 0.7, 0.025, 0.06, -0.3, wy - 0.035, 0.035, { color: 'ink' });           // marker tray
    [['#1971c2', -0.5], ['#f08c00', -0.38], ['#2a2b30', -0.26]].forEach(([c, x]) => {
      k.cyl(g, 0.009, 0.009, 0.12, x, wy - 0.001, 0.04, { rz: PI / 2, color: c, seg: 10 });
    });
    const z = 0.022 + 0.003;
    // heading
    k.text(g, 'brand sprint  wk 2', -0.55, wy + 0.9, z, { size: 0.07 });
    k.line(g, [[-0.88, wy + 0.85, z], [-0.2, wy + 0.85, z]], { width: 1.2 });
    // sitemap / user flow
    const s = [];
    const boxes = [[-0.85, 0.62], [-0.55, 0.62], [-0.55, 0.38], [-0.25, 0.62], [-0.25, 0.38], [-0.25, 0.14]];
    boxes.forEach(([x, y]) => s.push(...rect(x - 0.1, wy + y - 0.06, x + 0.1, wy + y + 0.06, z)));
    s.push(
      [[-0.75, wy + 0.62, z], [-0.65, wy + 0.62, z]], [[-0.45, wy + 0.62, z], [-0.35, wy + 0.62, z]],
      [[-0.55, wy + 0.56, z], [-0.55, wy + 0.44, z]], [[-0.45, wy + 0.38, z], [-0.35, wy + 0.38, z]],
      [[-0.25, wy + 0.32, z], [-0.25, wy + 0.2, z]],
      [[-0.68, wy + 0.64, z], [-0.65, wy + 0.62, z]], [[-0.68, wy + 0.6, z], [-0.65, wy + 0.62, z]],
      [[-0.38, wy + 0.64, z], [-0.35, wy + 0.62, z]], [[-0.38, wy + 0.6, z], [-0.35, wy + 0.62, z]],
    );
    k.segments(g, s, { width: 1.2 });
    ['home', 'work', 'case', 'about', 'team', 'jobs'].forEach((t, i) => k.text(g, t, boxes[i][0], wy + boxes[i][1], z, { size: 0.04 }));
    // logo explorations
    k.line(g, circ(0.2, wy + 0.55, 0.12, z, 36), { color: 'accent', width: 1.4 });
    k.line(g, [[0.12, wy + 0.47, z], [0.2, wy + 0.66, z], [0.28, wy + 0.47, z]], { color: 'accent', width: 1.4 });
    k.line(g, [[0.155, wy + 0.54, z], [0.245, wy + 0.54, z]], { color: 'accent', width: 1.4 });
    k.segments(g, [...rect(0.06, wy + 0.12, 0.2, wy + 0.26, z), ...circSegs(0.32, wy + 0.19, 0.07, z, 20)], { width: 1.1 });
    k.line(g, [[0.38, wy + 0.6, z], [0.44, wy + 0.66, z], [0.5, wy + 0.6, z], [0.44, wy + 0.54, z], [0.38, wy + 0.6, z]], { width: 1.1 });
    k.text(g, '<- this one!', 0.53, wy + 0.4, z, { size: 0.045, color: 'accent' });
    k.line(g, [[0.32, wy + 0.42, z], [0.25, wy + 0.47, z]], { color: 'accent', width: 1.2 });
    // sticky notes (one is pickable, further down)
    [[0.62, 0.78, STICKY, 0.05], [0.76, 0.76, '#1971c2', -0.06], [0.62, 0.63, STICKY, -0.04], [0.78, 0.6, STICKY, 0.08], [0.7, 0.18, '#1971c2', 0.03]].forEach(([x, y, c, rz], i) => {
      const n = k.group(g, x, wy + y, 0.032);
      n.rotation.z = rz;
      k.box(n, 0.09, 0.09, 0.01, 0, -0.045, 0, { color: c });
      k.line(n, [[-0.03, 0.01, 0.008], [0.025, 0.01, 0.008]], { color: c, width: 1 });
      k.line(n, [[-0.03, -0.01, 0.008], [0.01 + (i % 2) * 0.015, -0.01, 0.008]], { color: c, width: 1 });
    });
  }
  {
    // the pickable sticky note
    const n = k.group(null, -1.3 + 0.52, 1.42 + 0.2, back + 0.032);
    n.rotation.z = -0.09;
    k.box(n, 0.11, 0.11, 0.01, 0, -0.055, 0, { color: STICKY });
    k.text(n, 'less, but', 0, 0.015, 0.008, { size: 0.022, color: STICKY });
    k.text(n, 'better.', 0, -0.015, 0.008, { size: 0.022, color: STICKY });
    k.pick(n, { name: 'Sticky note', desc: "It says 'less, but better'. It has outlived three projects and two whiteboard markers." });
  }
  {
    // wall clock
    const cx = -2.75, cy = 2.05, z0 = back + 0.004;
    k.cyl(null, 0.17, 0.17, 0.04, cx, cy, z0, { rx: PI / 2, color: 'ink', seg: 40 });
    const z = z0 + 0.043, s = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2, r0 = i % 3 ? 0.13 : 0.115;
      s.push([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, z], [cx + Math.cos(a) * 0.145, cy + Math.sin(a) * 0.145, z]]);
    }
    s.push([[cx, cy, z], [cx + 0.05, cy + 0.06, z]], [[cx, cy, z], [cx - 0.01, cy + 0.11, z]]);
    k.segments(null, s, { color: 'ink', width: 1.2 });
    k.line(null, [[cx - 0.03, cy - 0.02, z + 0.001], [cx + 0.1, cy + 0.07, z + 0.001]], { color: 'accent', width: 1 });
  }

  /* ================================================================ */
  /* Shelf with binders (back wall)                                    */
  /* ================================================================ */
  {
    const sw = 1.1, sd = 0.32, sh = 1.95;
    const g = k.group(null, 0.95, 0, back + sd / 2 + 0.01);
    [-1, 1].forEach((s) => k.box(g, 0.025, sh, sd, s * (sw / 2 - 0.0125), 0, 0, { color: 'ink' }));
    [0.06, 0.5, 0.95, 1.4, sh - 0.025].forEach((y) => k.box(g, sw - 0.05, 0.025, sd - 0.02, 0, y, -0.01, { color: 'ink' }));
    k.box(g, sw - 0.05, 0.06, 0.02, 0, 0, sd / 2 - 0.03, { color: 'ink' });
    const fz = 0.13 + 0.003;
    // bottom: storage boxes
    [-0.25, 0.25].forEach((x) => {
      k.box(g, 0.44, 0.3, 0.27, x, 0.085, -0.01, { color: 'ink', r: 0.008 });
      k.segments(g, [...rect(x - 0.08, 0.27, x + 0.08, 0.33, 0.128), ...rect(x - 0.05, 0.14, x + 0.05, 0.17, 0.128)], { color: 'ink', width: 1 });
    });
    // binders
    const lab = [];
    for (let i = 0; i < 7; i++) {
      const x = -0.47 + i * 0.075;
      k.box(g, 0.068, 0.33, 0.25, x, 0.525, -0.02, { color: i % 3 === 1 ? 'accent' : null, r: 0.005 });
      const bz = -0.02 + 0.125 + 0.003;
      lab.push(...rect(x - 0.022, 0.72, x + 0.022, 0.8, bz), ...circSegs(x, 0.6, 0.012, bz, 10));
    }
    k.segments(g, lab, { width: 0.9 });
    k.box(g, 0.068, 0.33, 0.25, 0.1, 0.527, -0.02, { rz: -0.32, r: 0.005 });
    // books + a little plant
    [[0.035, 0.26, null], [0.04, 0.3, 'ink'], [0.03, 0.24, 'accent'], [0.05, 0.28, null], [0.035, 0.22, 'ink']].reduce((x, [t, h, c]) => {
      k.box(g, t, h, 0.2, x + t / 2, 0.975, -0.04, { color: c });
      return x + t + 0.004;
    }, -0.5);
    k.box(g, 0.04, 0.25, 0.2, -0.27, 0.977, -0.04, { rz: -0.25, color: 'ink' });
    k.box(g, 0.22, 0.05, 0.16, 0.05, 0.975, -0.02, { color: 'accent' });
    k.box(g, 0.2, 0.04, 0.15, 0.05, 1.025, -0.02, {});
    k.lathe(g, [[0, 0], [0.055, 0], [0.065, 0.1], [0.06, 0.1], [0, 0.09]], 0.36, 0.975, 0, { color: 'accent' });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2 + 0.3;
      k.line(g, [[0.36, 1.07, 0], [0.36 + Math.cos(a) * 0.08, 1.12, Math.sin(a) * 0.05], [0.36 + Math.cos(a) * 0.16, 1.02 - (i % 2) * 0.06, Math.sin(a) * 0.08]], { color: GREEN, width: 1.2 });
    }
    // magazine files + award
    [-0.42, -0.31, -0.2].forEach((x, i) => {
      k.extrude(g, [[-0.12, 0], [0.12, 0], [0.12, 0.3], [-0.12, 0.13]], 0.09, x, 1.425, -0.01, { ry: PI / 2, color: i === 1 ? null : 'ink' });
    });
    k.lathe(g, [[0, 0], [0.06, 0], [0.06, 0.03], [0.015, 0.04], [0.012, 0.12], [0.05, 0.16], [0.065, 0.26], [0.06, 0.26], [0, 0.17]], 0.25, 1.425, 0, { color: 'accent' });
    k.text(g, 'best in show', 0.25, 1.48, 0.075, { size: 0.025, font: 'sans', color: 'accent' });
    // top: rolled drawings in a bin
    k.lathe(g, [[0, 0], [0.08, 0], [0.09, 0.26], [0.085, 0.26], [0.075, 0.01], [0, 0.01]], -0.3, sh, 0, { color: 'ink' });
    [[-0.03, 0.02, 0.1, 0.55], [0.03, -0.01, -0.12, 0.6], [0.0, 0.03, 0.04, 0.48], [-0.02, -0.03, -0.05, 0.62]].forEach(([dx, dz, rz, h], i) => {
      k.cyl(g, 0.026, 0.026, h, -0.3 + dx, sh + 0.02, dz, { rz, color: i % 2 ? 'accent' : null, seg: 14 });
    });
    k.box(g, 0.3, 0.22, 0.24, 0.2, sh, -0.02, { color: 'ink', r: 0.006 });
    k.segments(g, rect(0.12, sh + 0.08, 0.28, sh + 0.14, 0.103), { color: 'ink', width: 1 });
  }

  /* ---- bin with crumpled ideas ---- */
  {
    const bx = 0.48, bz = -1.85;
    k.lathe(null, [[0, 0], [0.11, 0], [0.14, 0.3], [0.133, 0.3], [0.105, 0.008], [0, 0.008]], bx, 0, bz, { color: 'ink' });
    const crumple = (r, x, y, z, rot) => k.mesh(null, new k.THREE.IcosahedronGeometry(r, 0), x, y, z, { rx: rot, ry: rot * 1.7 });
    crumple(0.05, bx + 0.02, 0.29, bz - 0.01, 0.3);
    crumple(0.045, bx - 0.04, 0.27, bz + 0.03, 1.1);
    crumple(0.042, bx + 0.25, 0.04, bz + 0.12, 0.7);
  }

  /* ================================================================ */
  /* 3D printer on a cabinet (back-right corner)                       */
  /* ================================================================ */
  {
    const cx = 2.45, cz = back + 0.32;
    k.box(null, 0.78, 0.6, 0.55, cx, 0.02, cz, { color: 'ink', r: 0.01 });
    k.box(null, 0.74, 0.02, 0.5, cx, 0, cz - 0.01, { color: 'ink' });
    const fz = cz + 0.275 + 0.003;
    k.segments(null, [[[cx, 0.06, fz], [cx, 0.58, fz]], [[cx - 0.04, 0.45, fz], [cx - 0.04, 0.53, fz]], [[cx + 0.04, 0.45, fz], [cx + 0.04, 0.53, fz]]], { color: 'ink', width: 1.1 });

    const p = k.group(null, cx, 0.623, cz + 0.01);
    k.box(p, 0.42, 0.05, 0.38, 0, 0, 0, { r: 0.008 });
    k.box(p, 0.12, 0.06, 0.04, 0.12, 0.0, 0.2, { r: 0.006 });
    k.segments(p, rect(0.075, 0.015, 0.14, 0.05, 0.223), { width: 0.9 });
    k.cyl(p, 0.008, 0.008, 0.01, 0.165, 0.03, 0.22, { rx: PI / 2, color: 'accent', seg: 10 });
    k.box(p, 0.08, 0.025, 0.3, 0, 0.05, 0.02);
    k.box(p, 0.3, 0.02, 0.3, 0, 0.072, 0.02, { r: 0.004 });
    const by = 0.095, gs = [];
    for (let i = 0; i <= 5; i++) {
      const t = -0.14 + i * 0.056;
      gs.push([[t, by, -0.12], [t, by, 0.16]], [[-0.14, by, t + 0.02], [0.14, by, t + 0.02]]);
    }
    k.segments(p, gs, { width: 0.7, opacity: 0.7 });
    [-1, 1].forEach((s) => k.box(p, 0.035, 0.48, 0.035, s * 0.2, 0.05, -0.14));
    k.box(p, 0.44, 0.035, 0.04, 0, 0.53, -0.14, { r: 0.004 });
    k.box(p, 0.37, 0.03, 0.025, 0, 0.3, -0.125);
    k.box(p, 0.08, 0.09, 0.07, 0.03, 0.26, -0.09, { r: 0.008, color: 'accent' });
    k.cyl(p, 0.012, 0.003, 0.03, 0.03, 0.23, -0.07, { color: 'accent', seg: 10 });
    // half-printed vase
    k.lathe(p, [[0, 0], [0.035, 0], [0.045, 0.04], [0.04, 0.08], [0.03, 0.105], [0.026, 0.105], [0.036, 0.08], [0.041, 0.04], [0.031, 0.004], [0, 0.004]], 0.03, 0.092, -0.06, { color: 'accent' });
    const ls = [];
    for (let i = 1; i < 7; i++) {
      const yy = 0.092 + i * 0.015, rr = i < 3 ? 0.035 + i * 0.004 + 0.002 : 0.047 - (i - 3) * 0.004;
      ls.push(...circSegs(0, 0, rr, 0, 20).map(([a, b]) => [[0.03 + a[0], yy, -0.06 + a[1]], [0.03 + b[0], yy, -0.06 + b[1]]]));
    }
    k.segments(p, ls, { color: 'accent', width: 0.6, opacity: 0.6 });
    // spool
    k.box(p, 0.02, 0.15, 0.02, -0.06, 0.565, -0.14);
    k.lathe(p, [[0.02, -0.035], [0.095, -0.035], [0.095, -0.028], [0.075, -0.028], [0.075, 0.028], [0.095, 0.028], [0.095, 0.035], [0.02, 0.035]], -0.06, 0.71, -0.14, { rx: PI / 2 });
    k.line(p, circ(0, 0, 0.022, 0, 20).map(([a, b]) => [-0.06 + a, 0.71 + b, -0.14 + 0.038]), { width: 1 });
    k.line(p, [[-0.06, 0.635, -0.13], [0.0, 0.5, -0.08], [0.04, 0.38, -0.08], [0.03, 0.35, -0.09]], { color: 'accent', width: 1.1 });
    k.pick(p, { name: '3D printer', desc: 'Prototypes overnight, spaghetti occasionally. Currently printing a tiny vase nobody asked for.' });
  }

  /* ================================================================ */
  /* Right wall: plan chest + pegboard                                 */
  /* ================================================================ */
  {
    // plan chest (front faces into the room, -x)
    const g = k.group(null, right - 0.33, 0, -0.85, -PI / 2);
    k.box(g, 1.36, 0.06, 0.56, 0, 0, -0.01, { color: 'ink' });
    k.box(g, 1.4, 0.82, 0.6, 0, 0.06, 0, { color: 'ink', r: 0.008 });
    k.box(g, 1.44, 0.03, 0.62, 0, 0.88, 0, { color: 'ink', r: 0.006 });
    const fz = 0.303, s = [];
    for (let i = 1; i < 5; i++) s.push(hline(-0.69, 0.69, 0.06 + (0.82 * i) / 5, fz));
    for (let i = 0; i < 5; i++) {
      const y = 0.06 + 0.82 * (i + 0.5) / 5;
      s.push(hline(-0.16, 0.16, y - 0.02, fz), ...rect(-0.05, y + 0.02, 0.05, y + 0.05, fz));
    }
    k.segments(g, s, { color: 'ink', width: 1 });
    for (let i = 0; i < 5; i++) k.box(g, 0.3, 0.015, 0.02, 0, 0.06 + 0.82 * (i + 0.5) / 5 - 0.03, 0.31, { color: 'ink' });
    // on top: cutting mat, paper stack, ruler, roll
    const ty = 0.913;
    k.box(g, 0.62, 0.012, 0.46, -0.3, ty, 0.03, { color: GREEN });
    const ms = [];
    for (let i = 1; i < 12; i++) ms.push([[-0.61 + i * 0.05, ty + 0.015, -0.19], [-0.61 + i * 0.05, ty + 0.015, 0.25]]);
    for (let i = 1; i < 9; i++) ms.push([[-0.6, ty + 0.015, -0.2 + i * 0.05], [0.0, ty + 0.015, -0.2 + i * 0.05]]);
    k.segments(g, ms, { color: GREEN, width: 0.7, opacity: 0.7 });
    k.line(g, [[-0.55, ty + 0.016, 0.18], [-0.05, ty + 0.016, -0.1]], { color: 'ink', width: 2 });
    k.box(g, 0.32, 0.035, 0.23, 0.3, ty, 0.04, { r: 0.004 });
    k.segments(g, [hline(0.14, 0.46, ty + 0.012, 0.157), hline(0.14, 0.46, ty + 0.024, 0.157)], { width: 0.7 });
    k.cyl(g, 0.04, 0.04, 0.55, 0.42, ty + 0.04, -0.2, { rz: PI / 2, color: 'accent' });
    k.text(g, 'proofs', 0.3, ty + 0.0365, 0.06, { size: 0.04, rx: -PI / 2 });

    // pegboard
    const pg = k.group(null, right - 0.016, 0, -0.85, -PI / 2);
    const P0 = 1.1, PH = 1.0, PW = 1.4;
    k.box(pg, PW, PH, 0.018, 0, P0, 0, { color: 'ink', r: 0.004 });
    const hz = 0.0095 + 0.002, holes = [];
    for (let ix = 0; ix < 27; ix++) for (let iy = 0; iy < 19; iy++) {
      const x = -0.65 + ix * 0.05, y = P0 + 0.05 + iy * 0.05;
      holes.push([[x, y - 0.003, hz], [x, y + 0.003, hz]]);
    }
    k.segments(pg, holes, { color: 'ink', width: 1.2, opacity: 0.45 });
    k.text(pg, 'put it back!', -0.35, P0 + PH - 0.07, hz + 0.002, { size: 0.05, color: 'accent' });
    // ruler
    k.box(pg, 0.045, 0.6, 0.012, -0.6, P0 + 0.12, 0.016);
    const rt = [];
    for (let i = 0; i < 30; i++) rt.push([[-0.6225, P0 + 0.14 + i * 0.019, 0.0255], [-0.6225 + (i % 5 ? 0.012 : 0.022), P0 + 0.14 + i * 0.019, 0.0255]]);
    k.segments(pg, rt, { width: 0.8 });
    // scissors
    k.torus(pg, 0.026, 0.007, -0.47, P0 + 0.8, 0.02, { color: 'accent' });
    k.torus(pg, 0.026, 0.007, -0.41, P0 + 0.8, 0.02, { color: 'accent' });
    k.extrude(pg, [[-0.012, 0], [0.008, 0], [0.003, -0.2], [-0.002, -0.2]], 0.008, -0.445, P0 + 0.78, 0.02, { rz: 0.07, color: 'ink' });
    k.extrude(pg, [[-0.008, 0], [0.012, 0], [0.002, -0.2], [-0.003, -0.2]], 0.008, -0.435, P0 + 0.78, 0.03, { rz: -0.07, color: 'ink' });
    // set square
    k.extrude(pg, [[0, 0], [0.24, 0], [0, 0.24]], 0.008, -0.36, P0 + 0.12, 0.016, { color: 'accent' });
    k.line(pg, [[0.04, 0.035, 0.0055], [0.16, 0.035, 0.0055], [0.04, 0.155, 0.0055], [0.04, 0.035, 0.0055]].map(([a, b, c]) => [-0.36 + a, P0 + 0.12 + b, 0.016 + c]), { color: 'accent', width: 1 });
    // tape roll
    k.torus(pg, 0.045, 0.02, -0.18, P0 + 0.78, 0.03, {});
    k.line(pg, [[-0.18, P0 + 0.83, 0.012], [-0.18, P0 + 0.83, 0.05]], { color: 'ink', width: 1.6 });
    // swatch cards
    const sc = ['#1971c2', 'accent', GREEN, CHAIR, 'ink', STICKY];
    sc.forEach((c, i) => {
      const x = 0.0 + (i % 3) * 0.11, y = P0 + 0.62 - Math.floor(i / 3) * 0.17;
      k.box(pg, 0.09, 0.13, 0.01, x, y, 0.016, { color: c });
      k.segments(pg, [hline(x - 0.03, x + 0.03, y + 0.025, 0.0245), [[x - 0.035, y + 0.045, 0.0245], [x + 0.035, y + 0.045, 0.0245]], ...rect(x - 0.035, y + 0.06, x + 0.035, y + 0.12, 0.0245)], { color: c, width: 0.9 });
    });
    // french curve
    const fc = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; fc.push([t * 0.22, Math.sin(t * PI) * 0.09 + t * 0.05]); }
    for (let i = 16; i >= 0; i--) { const t = i / 16; fc.push([t * 0.22, Math.sin(t * PI) * 0.09 * 0.45 + t * 0.05 - 0.03]); }
    k.extrude(pg, fc, 0.008, 0.38, P0 + 0.75, 0.016, {});
    // little shelf with spray cans + brush jar
    k.box(pg, 0.42, 0.02, 0.13, 0.15, P0 + 0.13, 0.075, { color: 'ink' });
    [[-0.01, '#1971c2'], [0.06, 'accent']].forEach(([x, c]) => {
      k.cyl(pg, 0.028, 0.028, 0.15, x, P0 + 0.15, 0.075, { color: c });
      k.cyl(pg, 0.016, 0.022, 0.03, x, P0 + 0.3, 0.075, { color: c });
    });
    k.lathe(pg, [[0, 0], [0.04, 0], [0.045, 0.1], [0.041, 0.1], [0.037, 0.005], [0, 0.005]], 0.22, P0 + 0.15, 0.075, {});
    [[-0.02, 0.15], [0.0, -0.05], [0.02, -0.2]].forEach(([dx, rz]) => {
      k.line(pg, [[0.22 + dx, P0 + 0.17, 0.075], [0.22 + dx - Math.sin(rz) * 0.2, P0 + 0.37, 0.075]], { color: 'ink', width: 1.6 });
    });
    // pliers (ink)
    k.line(pg, [[0.5, P0 + 0.55, 0.012], [0.53, P0 + 0.4, 0.012], [0.535, P0 + 0.3, 0.012]], { color: 'accent', width: 2.2 });
    k.line(pg, [[0.51, P0 + 0.55, 0.012], [0.555, P0 + 0.41, 0.012], [0.575, P0 + 0.31, 0.012]], { color: 'accent', width: 2.2 });
    k.line(pg, [[0.5, P0 + 0.55, 0.012], [0.505, P0 + 0.63, 0.012], [0.51, P0 + 0.55, 0.012]], { color: 'ink', width: 1.6 });
  }

  /* ================================================================ */
  /* Shared work table (front)                                         */
  /* ================================================================ */
  const tx = -0.9, tz = 1.0, TT = 0.75;
  {
    // rug
    const rs = [...rectXZ(tx - 1.35, tz - 0.9, tx + 1.35, tz + 0.9, 0.003), ...rectXZ(tx - 1.25, tz - 0.8, tx + 1.25, tz + 0.8, 0.003)];
    for (let i = 0; i <= 26; i++) {
      const x = tx - 1.3 + i * 0.1;
      rs.push([[x, 0.003, tz - 0.9], [x, 0.003, tz - 0.96]], [[x, 0.003, tz + 0.9], [x, 0.003, tz + 0.96]]);
    }
    k.segments(null, rs, { color: 'accent', width: 1, opacity: 0.7 });

    const t = k.group(null, tx, 0, tz);
    k.box(t, 2.0, 0.04, 0.9, 0, TT - 0.04, 0, { color: 'ink', r: 0.01 });
    [[-0.92, -0.38], [0.92, -0.38], [-0.92, 0.38], [0.92, 0.38]].forEach(([x, z]) => k.cyl(t, 0.026, 0.02, TT - 0.04, x, 0, z, { color: 'ink', seg: 12 }));
    k.box(t, 1.78, 0.06, 0.02, 0, TT - 0.1, -0.38, { color: 'ink' });

    // laptop
    const lp = k.group(t, -0.55, TT, -0.05, 0.18);
    k.box(lp, 0.33, 0.014, 0.23, 0, 0, 0, { r: 0.005 });
    const ks = [];
    for (let r = 0; r <= 4; r++) ks.push([[-0.14, 0.0165, -0.1 + r * 0.025], [0.14, 0.0165, -0.1 + r * 0.025]]);
    for (let c = 0; c <= 12; c++) ks.push([[-0.14 + c * (0.28 / 12), 0.0165, -0.1], [-0.14 + c * (0.28 / 12), 0.0165, 0.0]]);
    ks.push(...rectXZ(-0.05, 0.03, 0.05, 0.095, 0.0165));
    k.segments(lp, ks, { width: 0.7 });
    const lid = k.group(lp, 0, 0.012, -0.112);
    lid.rotation.x = -0.28;
    k.box(lid, 0.33, 0.22, 0.01, 0, 0, 0, { r: 0.004 });
    const z = 0.0085, ls = [
      ...rect(-0.15, 0.015, 0.15, 0.205, z), hline(-0.15, 0.15, 0.185, z),
      ...rect(-0.13, 0.11, 0.0, 0.17, z), ...rect(0.02, 0.11, 0.13, 0.17, z),
      ...rect(-0.13, 0.03, -0.055, 0.095, z), ...rect(-0.04, 0.03, 0.035, 0.095, z), ...rect(0.05, 0.03, 0.13, 0.095, z),
      hline(-0.12, -0.03, 0.155, z), hline(-0.12, -0.06, 0.14, z),
    ];
    k.segments(lid, ls, { width: 0.8 });
    k.segments(lid, rect(-0.12, 0.118, -0.07, 0.13, z + 0.0005), { color: 'accent', width: 1.1 });

    // sketchbook (pickable)
    const sb = k.group(t, 0.12, TT, 0.08, 0.22);
    k.box(sb, 0.45, 0.01, 0.31, 0, 0, 0, { color: 'accent', r: 0.003 });
    const pL = k.group(sb, -0.11, 0.012, 0); pL.rotation.z = -0.035;
    const pR = k.group(sb, 0.11, 0.012, 0); pR.rotation.z = 0.035;
    k.box(pL, 0.21, 0.012, 0.296, 0, 0, 0, {});
    k.box(pR, 0.21, 0.012, 0.296, 0, 0, 0, {});
    const py = 0.0145;
    // left page: logo thumbnails
    const lsk = [];
    [[-0.05, -0.08], [0.05, -0.08], [-0.05, 0.03], [0.05, 0.03]].forEach(([x, zz], i) => {
      if (i === 0) lsk.push(...circSegs(0, 0, 0.032, 0, 16).map(([a, b]) => [[x + a[0], py, zz + a[1]], [x + b[0], py, zz + b[1]]]));
      else if (i === 1) lsk.push(...rectXZ(x - 0.03, zz - 0.03, x + 0.03, zz + 0.03, py));
      else if (i === 2) lsk.push([[x - 0.03, py, zz + 0.03], [x, py, zz - 0.03]], [[x, py, zz - 0.03], [x + 0.03, py, zz + 0.03]], [[x - 0.03, py, zz + 0.03], [x + 0.03, py, zz + 0.03]]);
      else lsk.push(...circSegs(0, 0, 0.03, 0, 16).map(([a, b]) => [[x + a[0], py, zz + a[1]], [x + b[0], py, zz + b[1]]]), [[x - 0.03, py, zz], [x + 0.03, py, zz]]);
    });
    lsk.push(hline(-0.08, 0.06, py, 0.1).map((p) => p), [[-0.08, py, 0.12], [0.02, py, 0.12]]);
    k.segments(pL, lsk, { width: 1 });
    k.line(pL, circ(0, 0, 0.04, 0, 18).map(([a, b]) => [0.05 + a, py, 0.03 + b]), { color: 'accent', width: 1.3 });
    // right page: desk lamp sketch + arrows
    k.line(pR, [[-0.06, py, 0.1], [0.02, py, 0.1]], { width: 1.1 });
    k.line(pR, [[-0.02, py, 0.1], [-0.05, py, -0.01], [0.03, py, -0.07]], { width: 1.1 });
    k.line(pR, [[0.03, py, -0.07], [0.07, py, -0.03], [0.01, py, -0.11], [0.03, py, -0.07]], { width: 1.1 });
    k.line(pR, [[0.05, py, 0.02], [0.07, py, 0.06], [0.06, py, 0.1]], { color: 'accent', width: 1.1 });
    k.cyl(pR, 0.0045, 0.0045, 0.17, 0.06, py + 0.004, -0.02, { rz: PI / 2, ry: 0.5, color: 'accent', seg: 6 });
    // spiral binding
    const sp = [];
    for (let i = 0; i < 10; i++) {
      const zz = -0.135 + i * 0.03;
      const loop = circ(0, 0, 0.012, 0, 10).map(([a, b]) => [a, 0.012 + b, zz]);
      for (let j = 0; j < loop.length - 1; j++) sp.push([loop[j], loop[j + 1]]);
    }
    k.segments(sb, sp, { color: 'ink', width: 1 });
    k.pick(sb, { name: 'Sketchbook', desc: "Every project starts here, on paper, badly. That's the whole point.", sound: 'scratch' });

    // swatch fan
    const fan = k.group(t, 0.68, TT, 0.12);
    const fc = ['#1971c2', 'accent', GREEN, CHAIR, 'ink', STICKY];
    fc.forEach((c, i) => {
      const f = k.group(fan, 0, i * 0.011, 0, -0.5 + i * 0.22);
      k.box(f, 0.055, 0.01, 0.24, 0, 0, -0.1, { color: c, r: 0.003 });
      k.segments(f, [hline(-0.02, 0.02, 0.0115, -0.19), hline(-0.02, 0.01, 0.0115, -0.17)], { color: c, width: 0.9 });
    });
    k.cyl(fan, 0.008, 0.008, 0.08, 0, 0, 0.01, { color: 'ink', seg: 10 });

    // printed proof with crop marks + marker
    const pp = k.group(t, -0.15, TT, -0.28, -0.12);
    k.box(pp, 0.3, 0.012, 0.21, 0, 0, 0, {});
    const cy = 0.0145;
    k.segments(pp, [
      ...rectXZ(-0.11, -0.07, 0.11, 0.07, cy),
      [[-0.14, cy, -0.07], [-0.12, cy, -0.07]], [[-0.11, cy, -0.1], [-0.11, cy, -0.08]],
      [[0.12, cy, 0.07], [0.14, cy, 0.07]], [[0.11, cy, 0.08], [0.11, cy, 0.1]],
      hline(-0.09, 0.02, cy, -0.03).map((p) => [p[0], p[1], -0.03]), [[-0.09, cy, -0.005], [0.06, cy, -0.005]], [[-0.09, cy, 0.02], [0.04, cy, 0.02]],
    ], { width: 0.9 });
    k.line(pp, circ(0, 0, 0.022, 0, 16).map(([a, b]) => [0.07 + a, cy, -0.03 + b]), { color: 'accent', width: 1.4 });
    k.cyl(pp, 0.009, 0.009, 0.13, 0.17, 0.009, 0.05, { rz: PI / 2, ry: -0.6, color: 'accent', seg: 10 });

    // stools
    [[-1.45, 1.78], [-0.2, 1.82]].forEach(([x, z], i) => {
      const s = k.group(null, x, 0, z, i * 0.6);
      k.cyl(s, 0.17, 0.16, 0.045, 0, 0.6, 0, { color: CHAIR });
      for (let j = 0; j < 3; j++) {
        const a = (j / 3) * PI * 2;
        k.tube(s, [[Math.sin(a) * 0.1, 0.6, Math.cos(a) * 0.1], [Math.sin(a) * 0.19, 0.0, Math.cos(a) * 0.19]], 0.013, { straight: true, color: CHAIR, segments: 4 });
      }
      k.torus(s, 0.155, 0.009, 0, 0.24, 0, { rx: PI / 2, color: CHAIR });
    });
  }

  /* ================================================================ */
  /* Mood board on an easel                                            */
  /* ================================================================ */
  {
    const e = k.group(null, 1.45, 0, 0.75, -0.32);
    const o = { color: 'ink' };
    k.tube(e, [[-0.32, 0, 0.14], [-0.07, 1.75, -0.02]], 0.017, { straight: true, segments: 4, ...o });
    k.tube(e, [[0.32, 0, 0.14], [0.07, 1.75, -0.02]], 0.017, { straight: true, segments: 4, ...o });
    k.tube(e, [[0, 0, -0.5], [0, 1.62, -0.05]], 0.015, { straight: true, segments: 4, ...o });
    k.box(e, 0.84, 0.035, 0.08, 0, 0.78, 0.09, o);
    const b = k.group(e, 0, 0.815, 0.075);
    b.rotation.x = -0.1;
    k.box(b, 0.86, 0.64, 0.022, 0, 0, 0, { r: 0.004 });
    const z = 0.011 + 0.003, s = [];
    // photo card: mountains + sun
    s.push(...rect(-0.39, 0.33, -0.12, 0.6, z), [[-0.38, 0.36, z], [-0.3, 0.47, z]], [[-0.3, 0.47, z], [-0.24, 0.41, z]], [[-0.24, 0.41, z], [-0.18, 0.5, z]], [[-0.18, 0.5, z], [-0.13, 0.43, z]]);
    s.push(...circSegs(-0.33, 0.54, 0.025, z, 14));
    // chair photo
    s.push(...rect(-0.08, 0.36, 0.14, 0.6, z), [[-0.03, 0.4, z], [-0.03, 0.5, z]], [[-0.03, 0.47, z], [0.08, 0.47, z]], [[0.08, 0.47, z], [0.08, 0.4, z]], [[-0.03, 0.5, z], [-0.02, 0.57, z]]);
    // colour chips
    for (let i = 0; i < 4; i++) s.push(...rect(0.18 + i * 0.05, 0.5, 0.22 + i * 0.05, 0.58, z));
    // texture swatch (hatched)
    s.push(...rect(-0.39, 0.05, -0.17, 0.27, z));
    for (let i = 1; i < 8; i++) s.push([[-0.39 + i * 0.0275, 0.05, z], [-0.39, 0.05 + i * 0.0275, z]], [[-0.17, 0.27 - i * 0.0275, z], [-0.17 - i * 0.0275, 0.27, z]]);
    // type specimen
    s.push(...rect(0.18, 0.06, 0.4, 0.44, z));
    k.segments(b, s, { width: 0.9 });
    k.text(b, 'Aa', 0.29, 0.33, z, { size: 0.08, font: 'sans', weight: 700 });
    k.text(b, 'calm · crafted · bold', 0.29, 0.15, z, { size: 0.022, font: 'sans' });
    k.text(b, 'mood', -0.02, 0.2, z, { size: 0.07, color: 'accent' });
    k.segments(b, [...rect(0.18, 0.5, 0.22, 0.58, z + 0.0005), hline(-0.11, 0.07, 0.15, z)], { color: 'accent', width: 1.3 });
    [[-0.255, 0.6], [0.03, 0.6], [-0.28, 0.27], [0.29, 0.44]].forEach(([x, y]) => k.sphere(b, 0.009, x, y, 0.014, { color: 'accent' }));
    k.pick(e, { name: 'Mood board', desc: 'Textures, colours and a photo of a very good chair. The feeling comes first, the pixels follow.' });
  }

  /* ================================================================ */
  /* Drafting table + tall stool (front-left)                          */
  /* ================================================================ */
  {
    const d = k.group(null, -2.5, 0, -0.3);
    const o = { color: 'ink' };
    [-1, 1].forEach((s) => {
      const x = s * 0.4;
      k.tube(d, [[x, 0.02, 0.26], [x, 0.84, 0.0], [x, 0.02, -0.26]], 0.017, { straight: true, segments: 6, ...o });
      k.box(d, 0.05, 0.025, 0.62, x, 0, 0, { ...o, r: 0.008 });
      k.cyl(d, 0.03, 0.03, 0.04, x - s * 0.01, 0.8, 0, { rz: PI / 2, ...o, seg: 16 });
    });
    k.cyl(d, 0.014, 0.014, 0.8, 0.4, 0.3, 0, { rz: PI / 2, ...o, seg: 10 });   // stretcher
    const bd = k.group(d, 0, 0.86, 0.0);
    bd.rotation.x = 0.42;
    k.box(bd, 0.96, 0.025, 0.66, 0, 0, 0, { ...o, r: 0.006 });
    k.box(bd, 0.96, 0.04, 0.03, 0, 0.0, 0.345, o);                            // pencil ledge
    const y = 0.028, s = [];
    s.push(...rectXZ(-0.33, -0.25, 0.25, 0.2, y));
    // technical drawing of a stool: front + side elevation with dimension lines
    s.push([[-0.24, y, -0.12], [-0.08, y, -0.12]], [[-0.22, y, -0.12], [-0.25, y, 0.13]], [[-0.1, y, -0.12], [-0.07, y, 0.13]], [[-0.235, y, 0.03], [-0.085, y, 0.03]]);
    s.push([[0.0, y, -0.12], [0.16, y, -0.12]], [[0.02, y, -0.12], [0.0, y, 0.13]], [[0.14, y, -0.12], [0.16, y, 0.13]], [[0.03, y, -0.12], [0.03, y, -0.2]], [[0.13, y, -0.12], [0.13, y, -0.2]]);
    s.push([[-0.25, y, 0.17], [-0.07, y, 0.17]], [[-0.25, y, 0.16], [-0.25, y, 0.18]], [[-0.07, y, 0.16], [-0.07, y, 0.18]]);
    s.push(...rectXZ(0.17, 0.12, 0.25, 0.2, y), hline(0.18, 0.24, y, 0.15).map((p) => [p[0], y, 0.15]));
    k.segments(bd, s, { width: 0.9 });
    k.line(bd, [[-0.08, y, -0.2], [-0.16, y, -0.2], [-0.16, y, -0.14]], { color: 'accent', width: 1.1 });
    k.text(bd, '420', -0.16, y, 0.205, { size: 0.025, font: 'mono', rx: -PI / 2 });
    k.box(bd, 0.9, 0.012, 0.045, 0.0, 0.026, -0.02, { color: 'accent', r: 0.003 });  // parallel rule
    k.box(bd, 0.06, 0.03, 0.06, -0.47, 0.0, -0.02, { color: 'accent' });
    k.extrude(bd, [[0, 0], [0.18, 0], [0, 0.11]], 0.008, 0.12, 0.034, 0.08, { rx: -PI / 2 });  // triangle
    k.cyl(bd, 0.005, 0.005, 0.15, 0.3, 0.035, 0.3, { rz: PI / 2, ry: 0.2, color: 'accent', seg: 6 });

    // tall drafting stool
    const st = k.group(null, -2.45, 0, 0.5, 0.4);
    k.cyl(st, 0.18, 0.17, 0.05, 0, 0.72, 0, { color: CHAIR });
    k.cyl(st, 0.03, 0.03, 0.4, 0, 0.32, 0, { color: CHAIR, seg: 14 });
    for (let j = 0; j < 4; j++) {
      const a = (j / 4) * PI * 2 + 0.4;
      k.tube(st, [[0, 0.34, 0], [Math.sin(a) * 0.14, 0.2, Math.cos(a) * 0.14], [Math.sin(a) * 0.25, 0.03, Math.cos(a) * 0.25]], 0.014, { color: CHAIR, segments: 8 });
    }
    k.torus(st, 0.19, 0.01, 0, 0.12, 0, { rx: PI / 2, color: CHAIR });
  }

  /* ================================================================ */
  /* Fiddle-leaf fig (front-right)                                     */
  /* ================================================================ */
  {
    const px = 2.62, pz = 1.95;
    const pl = k.group(null, px, 0, pz);
    k.lathe(pl, [[0, 0], [0.16, 0], [0.2, 0.42], [0.185, 0.42], [0, 0.39]], 0, 0, 0, { color: 'accent' });
    k.tube(pl, [[0, 0.38, 0], [0.03, 0.8, 0.02], [-0.02, 1.2, -0.01], [0.02, 1.55, 0.02]], 0.014, { color: GREEN });
    const leaf = [];
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * PI * 2;
      const r = 1 - 0.15 * Math.cos(a);
      leaf.push([Math.sin(a) * 0.075 * r, (1 - Math.cos(a)) * 0.12]);
    }
    const leaves = [[0.7, 0.9, 0.2], [0.8, -1.0, 2.1], [0.95, 1.0, 3.6], [1.05, -0.8, 1.0], [1.2, 0.85, 4.6], [1.3, -0.9, 2.8], [1.42, 0.7, 0.4], [1.5, -0.6, 5.4], [1.58, 0.2, 1.7]];
    leaves.forEach(([y, rz, ry]) => {
      const lg = k.group(pl, 0, y, 0, ry);
      lg.rotation.z = rz;
      k.extrude(lg, leaf, 0.008, 0, 0, 0, { color: GREEN });
      k.line(lg, [[0, 0, 0.006], [0, 0.22, 0.006]], { color: GREEN, width: 0.9 });
    });
  }

  flush(null);
}
