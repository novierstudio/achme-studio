/* Gallery — back-centre of the studio (back wall only).
 * Our work on the walls: a salon hang of framed prints, picture lights, a neon
 * sign over an awards shelf and plan chest, plinths with logo studies, a gallery
 * bench, an easel with the current project, a visitor book and a step ladder
 * for the next hang.
 * Local frame: origin = footprint centre on the floor, +z towards the viewer.
 * Back wall surface at z = -depth/2 (-2.8).
 */
export default function build(k, zone) {
  const { THREE } = k;
  const back = -zone.depth / 2;
  const TAU = Math.PI * 2;

  // object-family inks (one colour family: violet / blue / neon pink / brass)
  const PINK = '#e64980';
  const GOLD = '#f59f00';
  const BLUE = 'accent';

  /* ---------------- ink helpers ---------------- */
  const rect = (p, x0, y0, x1, y1, z, o = {}) =>
    k.line(p, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], { closed: true, ...o });
  const ring = (p, cx, cy, r, z, o = {}, n = 44) =>
    k.line(p, Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
    }), { closed: true, ...o });
  const poly = (p, pts, z, o = {}) => k.line(p, pts.map(([x, y]) => [x, y, z]), o);

  // the Achme "A" mark, unit height (outline + counter)
  const A_OUT = [[-0.5, 0], [-0.12, 1], [0.12, 1], [0.5, 0], [0.28, 0], [0.2, 0.24], [-0.2, 0.24], [-0.28, 0]];
  const A_IN = [[-0.14, 0.42], [0.14, 0.42], [0, 0.82]];
  const markInk = (p, cx, by, s, z, o = {}) => {
    poly(p, A_OUT.map(([x, y]) => [cx + x * s, by + y * s]), z, { closed: true, ...o });
    poly(p, A_IN.map(([x, y]) => [cx + x * s, by + y * s]), z, { closed: true, ...o });
  };

  /* ---------------- picture frame ----------------
   * Group origin = frame centre on the wall surface. Returns { g, z, iw, ih }:
   * z = paper surface + 3 mm (where artwork ink goes), iw/ih = paper opening. */
  const D = 0.045;
  function frame(cx, cy, w, h, o = {}) {
    const b = o.border || 0.035;
    const g = k.group(null, cx, cy, back);
    const s = new THREE.Shape();
    s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-w / 2 + b, -h / 2 + b); hole.lineTo(-w / 2 + b, h / 2 - b); hole.lineTo(w / 2 - b, h / 2 - b); hole.lineTo(w / 2 - b, -h / 2 + b); hole.closePath();
    s.holes.push(hole);
    k.mesh(g, new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }), 0, 0, 0.002, { color: o.color });
    const iw = w - 2 * b, ih = h - 2 * b;
    k.box(g, iw + 0.01, ih + 0.01, 0.012, 0, -ih / 2 - 0.005, 0.008, { color: o.color }); // paper / backing
    // the engine outlines the moulding, but its outer edge breaks up against the wall
    // at grazing angles, so keep one ink rectangle there (the inner one doubled up and is gone)
    rect(g, -w / 2, -h / 2, w / 2, h / 2, D + 0.004, { color: o.color, width: 1.3 });
    const z = 0.017;
    if (o.mat !== false) { // passe-partout window
      const m = o.mat || 0.035;
      rect(g, -iw / 2 + m, -ih / 2 + m, iw / 2 - m, ih / 2 - m, z, { color: o.color, width: 0.9, opacity: 0.7 });
    }
    return { g, z, iw, ih };
  }

  /* ---------------- picture light (brass) ---------------- */
  function pictureLight(cx, y, len) {
    k.box(null, 0.07, 0.07, 0.015, cx, y - 0.035, back + 0.0085, { color: GOLD, r: 0.006 }); // wall plate
    k.tube(null, [[cx, y, back + 0.012], [cx, y + 0.07, back + 0.08], [cx, y + 0.08, back + 0.17]], 0.011, { color: GOLD });
    k.cyl(null, 0.032, 0.032, len, cx + len / 2, y + 0.06, back + 0.2, { rz: Math.PI / 2, color: GOLD, seg: 20 });
    // faint light wash
    const fan = [];
    for (let i = -2; i <= 2; i++) fan.push([[cx + i * len * 0.18, y + 0.03, back + 0.19], [cx + i * len * 0.34, y - 0.36, back + 0.06]]);
    k.segments(null, fan, { color: GOLD, width: 0.8, opacity: 0.35 });
  }

  /* =========================================================
   * SALON HANG on the back wall
   * ========================================================= */

  /* -- one-line portrait (small) -- */
  {
    const f = frame(-2.75, 2.25, 0.42, 0.56, { color: 'ink' });
    const S = 0.3;
    const sc = (pts) => pts.map(([x, y]) => [x * S, y * S]);
    poly(f.g, sc([[0.05, -0.42], [-0.16, -0.36], [-0.27, -0.14], [-0.29, 0.12], [-0.19, 0.34], [0.02, 0.42], [0.21, 0.34], [0.28, 0.1], [0.24, -0.12], [0.12, -0.32], [0.05, -0.42]]), f.z, { color: PINK, width: 1.2 });
    poly(f.g, sc([[0.0, 0.16], [-0.06, -0.03], [0.04, -0.05]]), f.z, { color: PINK, width: 1.1 });
    poly(f.g, sc([[-0.16, 0.14], [-0.1, 0.18], [-0.04, 0.14]]), f.z, { color: PINK, width: 1.1 });
    poly(f.g, sc([[0.05, 0.14], [0.11, 0.18], [0.17, 0.14]]), f.z, { color: PINK, width: 1.1 });
    poly(f.g, sc([[-0.09, -0.18], [0, -0.22], [0.09, -0.17]]), f.z, { color: PINK, width: 1.1 });
  }

  /* -- little landscape (small) -- */
  {
    const f = frame(-2.75, 1.5, 0.42, 0.34, { color: 'ink', mat: 0.025 });
    const hw = f.iw / 2 - 0.03;
    poly(f.g, [[-hw, -0.06], [-0.1, 0.05], [-0.03, -0.01], [0.05, 0.07], [hw, -0.04]], f.z, { color: BLUE, width: 1.1 });
    poly(f.g, [[-hw, -0.07], [hw, -0.07]], f.z, { color: BLUE, width: 0.9 });
    ring(f.g, 0.08, 0.04, 0.025, f.z, { color: GOLD, width: 1.0 }, 20);
  }

  /* -- TYPE SPECIMEN "Aa" -- */
  {
    const f = frame(-1.95, 1.75, 0.8, 1.1);
    k.text(f.g, 'Aa', 0, 0.14, f.z, { font: 'sans', weight: 700, size: 0.34 });
    k.text(f.g, 'Specimen No. 03', -f.iw / 2 + 0.06, f.ih / 2 - 0.08, f.z, { font: 'mono', size: 0.026, align: 'left' });
    k.text(f.g, 'Achme Grotesk', -f.iw / 2 + 0.06, -0.14, f.z, { font: 'sans', weight: 700, size: 0.05, align: 'left' });
    k.text(f.g, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', -f.iw / 2 + 0.06, -0.23, f.z, { font: 'mono', size: 0.026, align: 'left', color: BLUE });
    k.text(f.g, 'abcdefghijklmnopqrstuvwxyz', -f.iw / 2 + 0.06, -0.29, f.z, { font: 'mono', size: 0.026, align: 'left', color: BLUE });
    k.text(f.g, '0123456789 &!?', -f.iw / 2 + 0.06, -0.35, f.z, { font: 'mono', size: 0.026, align: 'left', color: BLUE });
    poly(f.g, [[-f.iw / 2 + 0.06, -0.185], [f.iw / 2 - 0.06, -0.185]], f.z, { width: 0.9 });
    // baseline / x-height guides behind the glyphs
    k.segments(f.g, [-0.02, 0.17, 0.33].map((y) => [[-f.iw / 2 + 0.06, y, f.z - 0.001], [f.iw / 2 - 0.06, y, f.z - 0.001]]), { color: BLUE, width: 0.7, opacity: 0.5 });
    k.pick(f.g, { name: 'Type specimen', desc: 'Our first custom typeface, drawn one curve at a time. The lowercase "a" took three weeks and two arguments.' });
  }
  pictureLight(-2.2, 2.44, 0.5);
  // wall label
  rect(null, -1.49, 1.24, -1.37, 1.32, back + 0.004, { color: 'ink', width: 0.9 });
  k.segments(null, [[[-1.48, 1.3, back + 0.004], [-1.39, 1.3, back + 0.004]], [[-1.48, 1.28, back + 0.004], [-1.41, 1.28, back + 0.004]], [[-1.48, 1.26, back + 0.004], [-1.42, 1.26, back + 0.004]]], { color: 'ink', width: 0.7 });

  /* -- CIRCLES POSTER -- */
  {
    const f = frame(-1.0, 2.12, 0.62, 0.82, { color: BLUE });
    ring(f.g, -0.07, 0.08, 0.13, f.z, { width: 1.3 });
    ring(f.g, 0.07, 0.08, 0.13, f.z, { color: BLUE, width: 1.3 });
    ring(f.g, 0, -0.04, 0.13, f.z, { color: PINK, width: 1.3 });
    ring(f.g, 0, 0.03, 0.035, f.z, { color: GOLD, width: 1.1 }, 20);
    k.text(f.g, 'circles, mostly.', -f.iw / 2 + 0.05, -f.ih / 2 + 0.07, f.z, { font: 'mono', size: 0.024, align: 'left' });
    poly(f.g, [[-f.iw / 2 + 0.05, f.ih / 2 - 0.06], [f.iw / 2 - 0.05, f.ih / 2 - 0.06]], f.z, { width: 0.9 });
    k.pick(f.g, { name: 'Circles poster', desc: 'Three circles, eleven rounds of feedback. Somehow it got better every time, which never happens.' });
  }

  /* -- LOGO GRID (3 × 3 marks) -- */
  {
    const f = frame(-1.0, 1.22, 0.62, 0.62, { color: BLUE, mat: false });
    const c = 0.15, r = 0.045, z = f.z;
    const cells = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) cells.push([(i - 1) * c, (1 - j) * c]);
    k.segments(f.g, [
      [[-1.5 * c, -0.5 * c, z], [1.5 * c, -0.5 * c, z]], [[-1.5 * c, 0.5 * c, z], [1.5 * c, 0.5 * c, z]],
      [[-0.5 * c, -1.5 * c, z], [-0.5 * c, 1.5 * c, z]], [[0.5 * c, -1.5 * c, z], [0.5 * c, 1.5 * c, z]],
    ], { color: BLUE, width: 0.7, opacity: 0.6 });
    rect(f.g, -1.5 * c, -1.5 * c, 1.5 * c, 1.5 * c, z, { color: BLUE, width: 0.8, opacity: 0.6 });
    const [c0, c1, c2, c3, c4, c5, c6, c7, c8] = cells;
    ring(f.g, c0[0], c0[1], r, z, { width: 1.2 }, 24);
    poly(f.g, [[c1[0] - r, c1[1] - r * 0.8], [c1[0] + r, c1[1] - r * 0.8], [c1[0], c1[1] + r]], z, { closed: true, width: 1.2, color: PINK });
    poly(f.g, [[c2[0], c2[1] - r], [c2[0] + r, c2[1]], [c2[0], c2[1] + r], [c2[0] - r, c2[1]]], z, { closed: true, width: 1.2 });
    ring(f.g, c3[0], c3[1], r, z, { width: 1.2, color: BLUE }, 24); ring(f.g, c3[0], c3[1], r * 0.35, z, { width: 1.2, color: BLUE }, 14);
    markInk(f.g, c4[0], c4[1] - r, r * 2, z, { width: 1.2 });
    k.segments(f.g, [[[c5[0] - r, c5[1], z], [c5[0] + r, c5[1], z]], [[c5[0], c5[1] - r, z], [c5[0], c5[1] + r, z]]], { width: 1.4, color: PINK });
    k.line(f.g, Array.from({ length: 13 }, (_, i) => { const a = Math.PI / 2 + (i / 12) * Math.PI; return [c6[0] + Math.cos(a) * r, c6[1] + Math.sin(a) * r, z]; }), { width: 1.2, color: GOLD });
    poly(f.g, [[c7[0] - r, c7[1] - r * 0.5], [c7[0], c7[1] + r * 0.5], [c7[0] + r, c7[1] - r * 0.5]], z, { width: 1.3 });
    poly(f.g, Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i / 10) * TAU; const rr = i % 2 ? r * 0.42 : r; return [c8[0] + Math.cos(a) * rr, c8[1] + Math.sin(a) * rr]; }), z, { closed: true, width: 1.1, color: BLUE });
  }

  /* -- BRAND MARK -- */
  {
    const f = frame(0.05, 1.75, 0.9, 1.1);
    markInk(f.g, 0, -0.08, 0.42, f.z, { color: BLUE, width: 1.8 });
    ring(f.g, 0, 0.13, 0.3, f.z, { width: 1.1 }, 60);
    k.text(f.g, 'achme', 0, -0.27, f.z, { font: 'sans', weight: 700, size: 0.075 });
    k.text(f.g, 'creative custom studio', 0, -0.35, f.z, { font: 'mono', size: 0.022, color: BLUE });
    k.pick(f.g, { name: 'Brand mark', desc: 'Our own logo, which we redesign roughly once a year. This one is staying. Probably.' });
  }
  pictureLight(-0.2, 2.44, 0.5);

  /* -- colour swatches (small) -- */
  {
    const f = frame(0.85, 2.1, 0.4, 0.5, { color: 'ink' });
    const sq = 0.1, z = f.z;
    [[-0.06, 0.07, 'violet'], [0.06, 0.07, BLUE], [-0.06, -0.05, PINK], [0.06, -0.05, GOLD]].forEach(([x, y, col], n) => {
      const c = col === 'violet' ? undefined : col;
      rect(f.g, x - sq / 2, y - sq / 2, x + sq / 2, y + sq / 2, z, { color: c, width: 1.1 });
      const hatch = [];
      const step = [0.012, 0.018, 0.026, 0.04][n];
      for (let t = -sq; t <= sq; t += step) {
        const a = [Math.max(-sq / 2, t - sq / 2), 0], b = [Math.min(sq / 2, t + sq / 2), 0];
        a[1] = a[0] - t; b[1] = b[0] - t;
        hatch.push([[x + a[0], y + a[1], z], [x + b[0], y + b[1], z]]);
      }
      k.segments(f.g, hatch, { color: c, width: 0.8 });
    });
    k.text(f.g, 'palette v2', 0, -0.15, f.z, { font: 'mono', size: 0.02 });
  }

  /* -- chair sketch (small) -- */
  {
    const f = frame(0.85, 1.4, 0.4, 0.5, { color: 'ink' });
    const z = f.z;
    poly(f.g, [[-0.07, -0.02], [0.06, -0.02], [0.09, 0.01], [-0.04, 0.01]], z, { closed: true, color: PINK });
    k.segments(f.g, [
      [[-0.07, -0.02, z], [-0.08, -0.13, z]], [[0.06, -0.02, z], [0.07, -0.13, z]], [[0.09, 0.01, z], [0.09, -0.1, z]],
      [[-0.04, 0.01, z], [-0.05, 0.12, z]], [[0.09, 0.01, z], [0.08, 0.12, z]],
    ], { color: PINK, width: 1.1 });
    k.line(f.g, [[-0.05, 0.12, z], [0.0, 0.135, z], [0.08, 0.12, z]], { color: PINK, width: 1.1 });
    k.text(f.g, 'chair, 2019', 0, -0.16, z, { font: 'mono', size: 0.02 });
  }

  /* =========================================================
   * RIGHT OF THE WALL: plan chest, awards shelf, neon sign
   * ========================================================= */
  const pcx = 2.28, pcw = 1.3, pcd = 0.68, pch = 0.82;
  const pcz = back + pcd / 2 + 0.02;
  k.box(null, pcw - 0.06, 0.06, pcd - 0.06, pcx, 0, pcz - 0.01, { color: 'ink' });            // plinth
  k.box(null, pcw, pch - 0.1, pcd, pcx, 0.06, pcz, { color: 'ink' });                         // carcass
  k.box(null, pcw + 0.04, 0.04, pcd + 0.04, pcx, pch - 0.04 + 0.003, pcz + 0.005, { color: 'ink' }); // top
  {
    const fz = pcz + pcd / 2 + 0.003;
    const ys = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.775];
    k.segments(null, ys.slice(1, -1).map((y) => [[pcx - pcw / 2 + 0.02, y, fz], [pcx + pcw / 2 - 0.02, y, fz]]), { color: 'ink', width: 0.9 });
    for (let i = 0; i < ys.length - 1; i++) {
      const my = (ys[i] + ys[i + 1]) / 2;
      k.box(null, 0.24, 0.022, 0.025, pcx, my - 0.03, fz + 0.0095, { color: 'ink', r: 0.008 });
      rect(null, pcx - 0.05, my + 0.0, pcx + 0.05, my + 0.03, fz, { color: 'ink', width: 0.8 });
    }
  }
  // poster tubes + art books on the chest
  k.cyl(null, 0.045, 0.045, 0.8, pcx + 0.2, pch + 0.045, pcz + 0.14, { rz: Math.PI / 2, ry: 0.12, color: BLUE });
  k.cyl(null, 0.04, 0.04, 0.62, pcx + 0.12, pch + 0.04 + 0.002, pcz + 0.24, { rz: Math.PI / 2, ry: -0.08, color: BLUE });
  [[0.06, 0.32, 0.24, 0.1], [0.05, 0.3, 0.22, -0.12], [0.04, 0.27, 0.2, 0.05]].reduce((y, [h, w, d, ry]) => {
    k.box(null, w, h, d, pcx - 0.38, y, pcz - 0.08, { ry, r: 0.004 });
    return y + h + 0.002;
  }, pch + 0.002);

  // floating awards shelf
  const sy = 1.47;
  k.box(null, 1.2, 0.035, 0.22, pcx, sy, back + 0.112, { color: 'ink' });
  const st = sy + 0.035;
  {
    // pencil award
    const pa = k.group(null, pcx - 0.38, st, back + 0.11);
    k.box(pa, 0.1, 0.04, 0.1, 0, 0.001, 0, { color: 'ink', r: 0.006 });
    k.cyl(pa, 0.032, 0.032, 0.26, 0, 0.042, 0, { seg: 6, color: GOLD });
    k.cyl(pa, 0.0, 0.032, 0.07, 0, 0.302, 0, { seg: 6, color: GOLD });
    k.cyl(pa, 0.033, 0.033, 0.03, 0, 0.042 + 0.21, 0, { seg: 6, color: GOLD });
    k.pick(pa, { name: 'Pencil award', desc: 'Our first proper award. We keep it pointed at the ceiling so it does not get ideas.' });

    // trophy cup
    const tr = k.group(null, pcx + 0.02, st, back + 0.11);
    k.lathe(tr, [[0, 0], [0.065, 0], [0.065, 0.03], [0.04, 0.04], [0.018, 0.06], [0.015, 0.12], [0.03, 0.14], [0.075, 0.18], [0.085, 0.27], [0.078, 0.27], [0, 0.2]], 0, 0.001, 0, { color: GOLD });
    k.torus(tr, 0.035, 0.007, 0.08, 0.215, 0, { arc: Math.PI, rz: -Math.PI / 2, color: GOLD });
    k.torus(tr, 0.035, 0.007, -0.08, 0.215, 0, { arc: Math.PI, rz: Math.PI / 2, color: GOLD });

    // glass block award
    k.box(null, 0.14, 0.03, 0.08, pcx + 0.36, st + 0.001, back + 0.11, { color: 'ink' });
    k.box(null, 0.12, 0.18, 0.05, pcx + 0.36, st + 0.033, back + 0.11, { color: BLUE, r: 0.006 });
    markInk(null, pcx + 0.36, st + 0.1, 0.06, back + 0.138, { color: BLUE, width: 1 });
    k.segments(null, [[[pcx + 0.32, st + 0.07, back + 0.138], [pcx + 0.4, st + 0.07, back + 0.138]], [[pcx + 0.33, st + 0.055, back + 0.138], [pcx + 0.39, st + 0.055, back + 0.138]]], { color: BLUE, width: 0.8 });
  }

  // neon sign on a clear acrylic panel
  {
    const ny = 2.3, nw = 1.55, nh = 0.42;
    k.box(null, nw, nh, 0.012, pcx, ny - nh / 2, back + 0.042, { color: PINK, r: 0.004 });
    rect(null, pcx - nw / 2, ny - nh / 2, pcx + nw / 2, ny + nh / 2, back + 0.052, { color: PINK, width: 1.0, opacity: 0.6 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy2]) =>
      k.cyl(null, 0.014, 0.014, 0.036, pcx + sx * (nw / 2 - 0.05), ny + sy2 * (nh / 2 - 0.05), back + 0.001, { rx: Math.PI / 2, color: PINK, seg: 14 }));
    k.text(null, 'make it feel right', pcx, ny + 0.02, back + 0.056, { size: 0.19, color: PINK });
    k.line(null, [[pcx - 0.55, ny - 0.13, back + 0.056], [pcx - 0.2, ny - 0.15, back + 0.056], [pcx + 0.15, ny - 0.12, back + 0.056], [pcx + 0.5, ny - 0.14, back + 0.056]], { color: PINK, width: 2.2 });
    // cable down to the plan chest
    k.line(null, [[pcx + nw / 2 - 0.08, ny - nh / 2, back + 0.03], [pcx + nw / 2 - 0.06, ny - nh / 2 - 0.25, back + 0.01], [pcx + nw / 2 - 0.04, sy + 0.04, back + 0.006], [pcx + nw / 2 - 0.04, sy - 0.1, back + 0.006], [pcx + nw / 2 - 0.1, pch + 0.002, back + 0.03]], { color: 'ink', width: 1.0 });
  }

  /* =========================================================
   * FLOOR
   * ========================================================= */

  /* -- gallery bench + portfolio -- */
  {
    const b = k.group(null, -0.9, 0, -1.55);
    k.box(b, 2.1, 0.1, 0.46, 0, 0.36, 0, { r: 0.035 });
    k.segments(b, [[[-1.02, 0.41, 0.234], [1.02, 0.41, 0.234]]], { width: 0.8, opacity: 0.7 });
    const tufts = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) {
      const x = -0.84 + i * 0.28 + (j ? 0.14 : 0), z = j ? 0.09 : -0.09;
      if (x > 0.95) continue;
      tufts.push([[x - 0.012, 0.463, z], [x + 0.012, 0.463, z]], [[x, 0.463, z - 0.012], [x, 0.463, z + 0.012]]);
    }
    k.segments(b, tufts, { width: 1.0 });
    [-0.88, 0.88].forEach((x) =>
      k.tube(b, [[x, 0, -0.19], [x, 0.36, -0.19], [x, 0.36, 0.19], [x, 0, 0.19]], 0.018, { straight: true, color: 'ink' }));
    k.tube(b, [[-0.88, 0.12, 0], [0.88, 0.12, 0]], 0.015, { straight: true, color: 'ink' });
    [-0.88, 0.88].forEach((x) => k.tube(b, [[x, 0.12, -0.19], [x, 0.12, 0.19]], 0.015, { straight: true, color: 'ink' }));

    const pf = k.group(b, 0.62, 0.462, 0.0);
    k.box(pf, 0.52, 0.04, 0.38, 0, 0, 0, { color: 'ink', r: 0.006, ry: 0.05 });
    k.box(pf, 0.5, 0.035, 0.36, 0.01, 0.042, 0.005, { r: 0.006, ry: -0.08 });
    k.box(pf, 0.48, 0.04, 0.36, -0.01, 0.079, 0, { color: 'ink', r: 0.006, ry: 0.14 });
    const pg = k.group(pf, -0.01, 0.122, 0, 0.14);
    k.text(pg, 'PORTFOLIO', 0, 0, 0.02, { font: 'sans', weight: 700, size: 0.04, rx: -Math.PI / 2, color: 'ink' });
    k.text(pg, '2019 – now', 0, 0, 0.08, { font: 'mono', size: 0.022, rx: -Math.PI / 2, color: 'ink' });
    k.segments(pg, [[[0.17, 0.001, -0.185], [0.17, 0.001, 0.185]]], { color: PINK, width: 1.6 }); // elastic strap
    k.pick(pf, { name: 'Portfolio', desc: 'Every project we are proud of, plus a few we are proud we survived. Heavier than it looks.' });
  }

  /* -- easel with the current project board -- */
  {
    const e = k.group(null, -1.95, 0, 0.3, 0.32);
    const fr = k.group(e, 0, 0, 0);
    fr.rotation.x = -0.17;
    k.tube(fr, [[-0.36, 0, 0], [-0.04, 1.85, 0]], 0.02, { straight: true, color: 'ink' });
    k.tube(fr, [[0.36, 0, 0], [0.04, 1.85, 0]], 0.02, { straight: true, color: 'ink' });
    k.tube(fr, [[0, 0.55, -0.03], [0, 1.98, -0.03]], 0.018, { straight: true, color: 'ink' });
    k.box(fr, 1.0, 0.035, 0.1, 0, 0.74, 0.03, { color: 'ink' });                 // ledge
    k.box(fr, 1.0, 0.03, 0.02, 0, 0.774, 0.072, { color: 'ink' });               // lip
    k.box(fr, 0.12, 0.05, 0.06, 0, 1.5, 0.0, { color: 'ink' });                  // top clamp
    // the board
    const bw = 0.92, bh = 0.68, bz = 0.045;
    k.box(fr, bw, bh, 0.02, 0, 0.778, bz);
    const z = bz + 0.013, y0 = 0.778, L = -bw / 2 + 0.05;
    rect(fr, -bw / 2, y0, bw / 2, y0 + bh, z, { width: 1.2 });
    ring(fr, L + 0.14, y0 + 0.47, 0.12, z, { color: BLUE, width: 1.2 }, 40);
    markInk(fr, L + 0.14, y0 + 0.39, 0.14, z, { color: BLUE, width: 1.2 });
    [0, 1, 2, 3].forEach((i) => rect(fr, 0.02 + i * 0.1, y0 + 0.5, 0.1 + i * 0.1, y0 + 0.58, z, { color: [undefined, BLUE, PINK, GOLD][i], width: 1.0 }));
    k.text(fr, 'Aa', 0.06, y0 + 0.4, z, { font: 'sans', weight: 700, size: 0.07, align: 'left' });
    k.segments(fr, [0.36, 0.33, 0.3].map((y, i) => [[0.18, y0 + y, z], [0.38 - i * 0.04, y0 + y, z]]), { width: 0.8 });
    rect(fr, L, y0 + 0.06, L + 0.38, y0 + 0.28, z, { width: 1.0 });                 // app screen wireframe
    k.segments(fr, [[[L, y0 + 0.24, z], [L + 0.38, y0 + 0.24, z]], [[L + 0.03, y0 + 0.2, z], [L + 0.2, y0 + 0.2, z]], [[L + 0.03, y0 + 0.17, z], [L + 0.15, y0 + 0.17, z]]], { width: 0.8 });
    rect(fr, L + 0.24, y0 + 0.09, L + 0.35, y0 + 0.13, z, { color: BLUE, width: 1.0 });
    // sticky note
    k.box(fr, 0.13, 0.13, 0.004, 0.3, y0 + 0.1, bz + 0.012, { color: GOLD, rz: 0.08 });
    k.text(fr, 'v7 FINAL', 0.3, y0 + 0.17, bz + 0.018, { size: 0.03, color: GOLD, rz: 0.08 });
    k.text(fr, 'final', 0.3, y0 + 0.135, bz + 0.018, { size: 0.03, color: GOLD, rz: 0.08 });
    // back leg
    k.tube(e, [[0, 1.8, -0.31], [0, 0, -0.78]], 0.018, { straight: true, color: 'ink' });
    k.pick(e, { name: 'Project board', desc: 'Version seven of the final final. We pin it up here so the whole studio can squint at it over coffee.' });
  }

  /* -- logo study: plinth + torus knot behind a velvet rope -- */
  {
    const px = 0.92, pz = -0.62, ph = 1.0;
    k.box(null, 0.46, ph, 0.46, px, 0, pz);
    k.box(null, 0.5, 0.03, 0.5, px, ph, pz);
    rect(null, px - 0.08, 0.72, px + 0.08, 0.78, pz + 0.233, { width: 0.9 });
    k.segments(null, [[[px - 0.06, 0.76, pz + 0.233], [px + 0.05, 0.76, pz + 0.233]], [[px - 0.06, 0.74, pz + 0.233], [px + 0.02, 0.74, pz + 0.233]]], { width: 0.7 });
    const ls = k.group(null, px, ph + 0.03, pz);
    k.cyl(ls, 0.09, 0.1, 0.025, 0, 0.001, 0, { color: 'ink' });
    k.cyl(ls, 0.012, 0.012, 0.1, 0, 0.026, 0, { color: 'ink', seg: 12 });
    k.mesh(ls, new THREE.TorusKnotGeometry(0.13, 0.038, 120, 14, 2, 3), 0, 0.29, 0, { color: BLUE });
    k.pick(ls, { name: 'Logo study', desc: 'A 3D-printed logo exploration that went beautifully off-brief. The client picked a circle. We kept this.' });

    // stanchions + rope
    const ropeZ = 0.08;
    [0.38, 1.46].forEach((x) => {
      k.cyl(null, 0.12, 0.13, 0.03, x, 0, ropeZ, { color: GOLD });
      k.cyl(null, 0.022, 0.022, 0.88, x, 0.03, ropeZ, { color: GOLD, seg: 16 });
      k.sphere(null, 0.04, x, 0.93, ropeZ, { color: GOLD });
    });
    k.tube(null, [[0.4, 0.88, ropeZ], [0.64, 0.74, ropeZ], [0.92, 0.69, ropeZ], [1.2, 0.74, ropeZ], [1.44, 0.88, ropeZ]], 0.017, { color: PINK, segments: 40 });
  }

  /* -- printed "A": plinth + turntable -- */
  {
    const px = 2.3, pz = 0.45, ph = 0.8;
    k.box(null, 0.42, ph, 0.42, px, 0, pz);
    k.box(null, 0.46, 0.03, 0.46, px, ph, pz);
    const ag = k.group(null, px, ph + 0.03, pz, -0.35);
    k.cyl(ag, 0.16, 0.16, 0.025, 0, 0.001, 0, { color: 'ink' });
    const S = 0.38;
    const sh = new THREE.Shape(A_OUT.map(([x, y]) => new THREE.Vector2(x * S, y * S)));
    sh.holes.push(new THREE.Path(A_IN.slice().reverse().map(([x, y]) => new THREE.Vector2(x * S, y * S))));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false });
    geo.translate(0, 0, -0.035);
    k.mesh(ag, geo, 0, 0.027, 0, { color: BLUE });
    k.pick(ag, { name: 'Printed A', desc: 'Our brand mark, 3D-printed at 1:1 to check it has presence. It does. It also makes a decent doorstop.' });
  }

  /* -- vessel on a low plinth -- */
  {
    const px = -0.55, pz = 1.0;
    k.box(null, 0.5, 0.5, 0.5, px, 0, pz);
    k.lathe(null, [[0, 0], [0.08, 0], [0.12, 0.12], [0.13, 0.22], [0.09, 0.36], [0.05, 0.45], [0.065, 0.52], [0.055, 0.52], [0.04, 0.46], [0, 0.46]], px, 0.502, pz, { color: PINK });
  }

  /* -- visitor book on a lectern -- */
  {
    const lc = k.group(null, 1.25, 0, 1.75, -0.3);
    // weighted foot: a solid 6 cm stepped disc so it reads as one outlined shape
    k.lathe(lc, [[0, 0], [0.22, 0], [0.225, 0.008], [0.22, 0.04], [0.16, 0.05], [0.075, 0.062], [0.05, 0.075], [0, 0.075]], 0, 0, 0, { color: 'ink', seg: 40 });
    k.cyl(lc, 0.03, 0.03, 0.958, 0, 0.072, 0, { color: 'ink', seg: 16 });
    const tg = k.group(lc, 0, 1.03, 0);
    tg.rotation.x = 0.38;
    k.box(tg, 0.5, 0.03, 0.38, 0, -0.015, 0, { color: 'ink' });
    k.box(tg, 0.5, 0.04, 0.02, 0, -0.005, 0.2, { color: 'ink' });
    k.box(tg, 0.2, 0.02, 0.28, -0.103, 0.016, -0.01, { rz: 0.04 });
    k.box(tg, 0.2, 0.02, 0.28, 0.103, 0.016, -0.01, { rz: -0.04 });
    const ty = 0.041;
    const lines = [];
    for (let i = 0; i < 6; i++) {
      const zz = -0.11 + i * 0.04;
      lines.push([[-0.19, ty, zz], [-0.03 - (i % 3) * 0.02, ty, zz]]);
      if (i < 3) lines.push([[0.03, ty, zz], [0.17 - (i % 2) * 0.04, ty, zz]]);
    }
    k.segments(tg, lines, { width: 0.8 });
    k.text(tg, 'nice chairs!', 0.1, ty + 0.001, 0.05, { size: 0.026, rx: -Math.PI / 2, color: PINK });
    k.tube(tg, [[0.14, 0.03, 0.1], [0.22, 0.05, 0.02]], 0.007, { straight: true, color: BLUE }); // pen
    k.pick(lc, { name: 'Visitor book', desc: 'Leave us a note. Our favourite entry so far just says "nice chairs", and honestly, fair.' });
  }

  /* -- sandwich board -- */
  {
    const sb = k.group(null, -2.45, 0, 1.85, 0.38);
    const H = 0.85, spread = 0.17, a = Math.asin(spread / H);
    const fp = k.group(sb, 0, 0, spread); fp.rotation.x = -a;
    const bp = k.group(sb, 0, 0, -spread); bp.rotation.x = a;
    k.box(fp, 0.56, H, 0.025, 0, 0, 0, { color: 'ink' });
    k.box(bp, 0.56, H, 0.025, 0, 0, 0, { color: 'ink' });
    const z = 0.0155;
    rect(fp, -0.24, 0.06, 0.24, H - 0.06, z, { width: 0.9 });
    k.text(fp, 'now showing', 0, 0.66, z, { size: 0.07 });
    k.text(fp, 'OUR WORK', 0, 0.5, z, { font: 'sans', weight: 800, size: 0.075 });
    k.text(fp, '(mostly)', 0, 0.38, z, { size: 0.06, color: PINK });
    k.line(fp, [[-0.12, 0.2, z], [0.1, 0.2, z]], { width: 1.4 });
    k.line(fp, [[0.05, 0.24, z], [0.11, 0.2, z], [0.05, 0.16, z]], { width: 1.4 });
  }

  /* -- next hang: frames leaning on the wall + step ladder -- */
  {
    const lean = (x, w, h, zb, colour, wrapped) => {
      const a = Math.asin(Math.min(0.95, (zb - back - 0.008) / h));
      const g = k.group(null, x, 0, zb);
      g.rotation.x = -a;
      k.box(g, w, h, 0.04, 0, 0.002, -0.02, { color: colour });
      if (wrapped) {
        const hatch = [];
        for (let t = -w; t < h; t += 0.09) {
          const p0 = [-w / 2, t], p1 = [w / 2, t + w];
          const clip = ([px, py]) => [Math.max(-w / 2, Math.min(w / 2, px)), Math.max(0.01, Math.min(h - 0.01, py))];
          hatch.push([[...clip(p0), 0.003], [...clip(p1), 0.003]].map(([px, py, pz]) => [px, py, pz]));
        }
        k.segments(g, hatch.filter(([p, q]) => Math.abs(p[1] - q[1]) > 0.02), { color: colour, width: 0.7, opacity: 0.6 });
        k.segments(g, [[[-w / 2, h * 0.6, 0.004], [w / 2, h * 0.6, 0.004]], [[0.06, 0.01, 0.004], [0.06, h - 0.01, 0.004]]], { color: GOLD, width: 1.8 });
      } else {
        rect(g, -w / 2 + 0.06, 0.06, w / 2 - 0.06, h - 0.06, 0.003, { color: colour, width: 0.9 });
        ring(g, 0, h * 0.55, w * 0.18, 0.003, { color: BLUE, width: 1.1 }, 30);
      }
    };
    lean(-2.62, 0.72, 1.0, back + 0.26, undefined, false);
    lean(-2.42, 0.55, 0.72, back + 0.4, 'ink', true);

    const ld = k.group(null, 1.36, 0, -2.25, -0.12);
    [-1, 1].forEach((s) => {
      k.tube(ld, [[s * 0.21, 0, 0.26], [s * 0.17, 1.16, 0]], 0.016, { straight: true, color: 'ink' });
      k.tube(ld, [[s * 0.21, 0, -0.32], [s * 0.17, 1.13, -0.03]], 0.016, { straight: true, color: 'ink' });
    });
    [0.32, 0.62, 0.92].forEach((y) => k.box(ld, 0.38, 0.03, 0.11, 0, y, 0.26 * (1 - y / 1.16) + 0.01, { color: 'ink' }));
    k.box(ld, 0.42, 0.04, 0.24, 0, 1.15, -0.02, { color: 'ink' });
    k.line(ld, [[-0.19, 0.5, 0.15], [0, 0.42, -0.08], [0.19, 0.5, 0.15]], { color: 'ink', width: 1.0 }); // spreader strap
    k.box(ld, 0.42, 0.035, 0.04, 0, 1.192, 0.02, { color: BLUE, r: 0.006, ry: 0.15 });        // spirit level
    ring(ld, 0, 1.21, 0.012, 0.043, { color: BLUE, width: 1.0 }, 14);
  }

  /* -- shipping crate for the next show -- */
  {
    const cw = 0.84, chh = 0.56, cd = 0.4;
    const cr = k.group(null, 2.45, 0, 1.75, -0.22);
    k.box(cr, cw, chh, cd, 0, 0, 0, { color: 'ink' });
    const z = cd / 2 + 0.003;
    // battens round the front face
    k.box(cr, cw + 0.02, 0.06, 0.02, 0, 0.0, cd / 2 + 0.01, { color: 'ink' });
    k.box(cr, cw + 0.02, 0.06, 0.02, 0, chh - 0.06, cd / 2 + 0.01, { color: 'ink' });
    k.segments(cr, [0.17, 0.28, 0.39].map((y) => [[-cw / 2, y, z], [cw / 2, y, z]]), { color: 'ink', width: 0.7, opacity: 0.6 });
    k.text(cr, 'FRAGILE', -0.08, 0.31, z + 0.022, { font: 'mono', weight: 700, size: 0.07 });
    k.text(cr, 'art inside · be nice', -0.08, 0.2, z + 0.022, { font: 'mono', size: 0.025 });
    [0.28, 0.35].forEach((x) => k.line(cr, [[x - 0.025, 0.31, z + 0.022], [x, 0.36, z + 0.022], [x + 0.025, 0.31, z + 0.022]], { width: 1.3 }));
    k.segments(cr, [[[0.28, 0.24, z + 0.022], [0.28, 0.355, z + 0.022]], [[0.35, 0.24, z + 0.022], [0.35, 0.355, z + 0.022]]], { width: 1.3 });
  }
}
