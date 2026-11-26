/* Print shop — front-centre of the studio, free-standing (no walls).
 * Local frame: origin = footprint centre on the floor, +x right, +y up, +z towards the viewer.
 * Footprint x ∈ [-3.2, 3.2], z ∈ [-2.8, 2.8]. Everything stays inside with ~0.15 m margin.
 *
 * Ink families: green (zone colour) = furniture & paper, slate = machines & casework,
 * red (accent) + yellow = inks, tapes, stools and fresh prints.
 */
export default function build(k, zone) {
  const PI = Math.PI;
  const Y = '#f08c00'; // riso yellow
  const G = null;      // zone green
  const R = 'accent';  // red
  const M = '#495057'; // slate: machines & casework (reads in both themes)

  /* ---------- little ink helpers ---------- */
  const circleXY = (cx, cy, z, r, n = 28) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
  });
  const circleXZ = (cx, y, cz, r, n = 28) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2; return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
  });
  const rectXY = (p, cx, cy, z, w, h, o = {}) => k.line(p, [[cx - w / 2, cy - h / 2, z], [cx + w / 2, cy - h / 2, z], [cx + w / 2, cy + h / 2, z], [cx - w / 2, cy + h / 2, z]], { closed: true, ...o });
  const rectXZ = (p, cx, y, cz, w, d, o = {}) => k.line(p, [[cx - w / 2, y, cz - d / 2], [cx + w / 2, y, cz - d / 2], [cx + w / 2, y, cz + d / 2], [cx - w / 2, y, cz + d / 2]], { closed: true, ...o });

  /* Poster artwork drawn in the XY plane, centred on (0, cy), at depth z. */
  function posterArt(p, kind, w, h, cy, z, color) {
    const o = { color, width: 1.3 };
    if (kind === 'sun') {
      k.line(p, circleXY(0, cy + h * 0.08, z, w * 0.28), { ...o, closed: true, width: 1.8 });
      k.segments(p, [-0.3, -0.18, -0.06].map((dy) => [[-w * 0.38, cy + h * dy, z], [w * 0.38, cy + h * dy, z]]), o);
    } else if (kind === 'waves') {
      for (let j = 0; j < 5; j++) {
        const yy = cy - h * 0.3 + j * h * 0.13;
        k.line(p, Array.from({ length: 13 }, (_, i) => [-w * 0.38 + (i / 12) * w * 0.76, yy + Math.sin(i * 0.9 + j) * h * 0.03, z]), o);
      }
    } else if (kind === 'tri') {
      [0.36, 0.25, 0.14].forEach((s) => k.line(p, [[-w * s, cy - h * s * 0.75, z], [w * s, cy - h * s * 0.75, z], [0, cy + h * s * 0.85, z]], { ...o, closed: true }));
    } else if (kind === 'dots') {
      const pairs = [];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 8; j++) {
        const x = -w * 0.33 + i * w * 0.11, yy = cy - h * 0.35 + j * h * 0.1, d = 0.002 + (i + j) * 0.0007;
        pairs.push([[x - d, yy, z], [x + d, yy, z]]);
      }
      k.segments(p, pairs, { color, width: 3.2 });
    }
  }

  /* ================================================================
   * Floor mat under the workbench
   * ================================================================ */
  // drawn as ink only: a 12 mm slab outlined just its front lip, which read as a stray line across the view
  rectXZ(null, 0, 0.006, 0.15, 3.3, 2.2, { color: M, width: 1.3, opacity: 0.6 });
  k.grid(null, 3.2, 2.1, 0.35, 0, 0.008, 0.15, { color: M, opacity: 0.22 });

  /* ================================================================
   * Big central workbench
   * ================================================================ */
  const bw = 2.4, bd = 1.1, bh = 0.92, bz = 0.15;
  const B = k.group(null, 0, 0, bz);
  k.box(B, bw, 0.07, bd, 0, bh - 0.07, 0, { r: 0.01 });                         // butcher-block top
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
    k.box(B, 0.08, bh - 0.07, 0.08, sx * (bw / 2 - 0.1), 0.01, sz * (bd / 2 - 0.1)); // legs
  }));
  [-1, 1].forEach((sz) => k.box(B, bw - 0.28, 0.1, 0.03, 0, bh - 0.18, sz * (bd / 2 - 0.1)));  // aprons
  k.box(B, bw - 0.16, 0.035, bd - 0.16, 0, 0.2, 0);                              // lower shelf
  k.line(B, [[-bw / 2, bh - 0.035, bd / 2 + 0.003], [bw / 2, bh - 0.035, bd / 2 + 0.003]], { width: 0.9, opacity: 0.7 }); // laminate seam
  // front drawer in the apron
  k.box(B, 0.5, 0.085, 0.02, 0.55, bh - 0.17, bd / 2 - 0.07, { color: M });
  k.box(B, 0.12, 0.018, 0.025, 0.55, bh - 0.135, bd / 2 - 0.05, { color: M });
  // shelf contents: paper reams + a carton
  [[-0.75, 0], [-0.42, 0.04]].forEach(([x, z]) => {
    for (let i = 0; i < 2; i++) k.box(B, 0.3, 0.06, 0.21, x + (i % 2) * 0.01, 0.238 + i * 0.062, z);
  });
  k.box(B, 0.45, 0.3, 0.35, 0.55, 0.237, -0.05, { color: M });
  k.line(B, [[0.55, 0.54, -0.225], [0.55, 0.54, 0.128], [0.55, 0.4, 0.128]], { color: M, width: 1.6 }); // parcel tape

  const top = bh; // world y of the bench top (bench sits on the floor)
  const tz = (z) => bz + z; // bench-local z -> zone z

  /* ---- cutting mat (ink grid) + ruler + scalpel + stencil ---- */
  const mx = -0.25, mz = tz(0.1), mw = 1.0, md = 0.7;
  rectXZ(null, mx, top + 0.003, mz, mw, md, { width: 2 });
  rectXZ(null, mx, top + 0.003, mz, mw - 0.06, md - 0.06, { width: 0.9, opacity: 0.8 });
  k.grid(null, mw - 0.06, md - 0.06, 0.0485, mx, top + 0.003, mz, { opacity: 0.4, width: 0.7 });
  k.segments(null, [
    [[mx - 0.32, top + 0.003, mz + 0.32], [mx + 0.32, top + 0.003, mz - 0.32]],
    [[mx - 0.12, top + 0.003, mz + 0.32], [mx + 0.47, top + 0.003, mz - 0.27]],
  ], { width: 0.8, opacity: 0.6 });
  // stencil sheet being cut: star shape
  const sx0 = mx + 0.12, sz0 = mz - 0.02;
  rectXZ(null, sx0, top + 0.004, sz0, 0.42, 0.3, { color: M, width: 1.2 });
  k.line(null, Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 0.045 : 0.1;
    return [sx0 + Math.cos(a) * r, top + 0.005, sz0 + Math.sin(a) * r];
  }), { color: R, width: 1.4, closed: true });
  // steel ruler
  k.box(null, 0.62, 0.012, 0.05, mx - 0.12, top + 0.004, mz + 0.24, { color: M });
  k.segments(null, Array.from({ length: 13 }, (_, i) => {
    const x = mx - 0.42 + i * 0.05, l = i % 2 ? 0.012 : 0.022;
    return [[x, top + 0.019, mz + 0.215], [x, top + 0.019, mz + 0.215 + l]];
  }), { color: M, width: 0.9 });
  // scalpel
  k.tube(null, [[mx + 0.2, top + 0.012, mz + 0.22], [mx + 0.34, top + 0.012, mz + 0.17]], 0.007, { straight: true, color: M });
  k.cyl(null, 0.0, 0.007, 0.03, mx + 0.34, top + 0.012, mz + 0.17, { rz: -PI / 2, ry: 0.34, color: R, seg: 8 });

  /* ---- inking slab + brayer ---- */
  const ix = -0.97, iz = tz(0.2);
  k.box(null, 0.28, 0.015, 0.36, ix, top + 0.002, iz, { color: M });
  k.segments(null, [-0.05, -0.02, 0.01, 0.04, 0.07].map((dz, i) => [[ix - 0.1, top + 0.02, iz + dz], [ix + 0.08 - (i % 2) * 0.03, top + 0.02, iz + dz]]), { color: R, width: 2.6, opacity: 0.85 });
  const br = k.group(null, ix + 0.02, top + 0.017, iz + 0.12);
  k.cyl(br, 0.03, 0.03, 0.16, 0.08, 0.03, 0, { rz: PI / 2, color: R });         // roller
  k.tube(br, [[-0.085, 0.03, 0], [-0.09, 0.07, 0.05], [0.0, 0.08, 0.1]], 0.006, { color: M });
  k.tube(br, [[0.085, 0.03, 0], [0.09, 0.07, 0.05], [0.0, 0.08, 0.1]], 0.006, { color: M });
  k.cyl(br, 0.014, 0.012, 0.12, 0.0, 0.08, 0.1, { rx: PI / 2 - 0.35, color: Y });  // handle

  /* ---- pencil jar ---- */
  const pj = k.group(null, 1.02, top, tz(0.38));
  k.lathe(pj, [[0, 0], [0.05, 0], [0.052, 0.13], [0.046, 0.13], [0.044, 0.01], [0, 0.01]], 0, 0.001, 0, { color: M });
  [[0.012, 0.0, 0.2, 0.12, R], [-0.015, 0.01, -0.15, 0.14, G], [0.0, -0.016, 0.05, 0.16, Y], [0.02, 0.015, 0.3, 0.13, M]].forEach(([x, z, a, h, c]) => {
    k.cyl(pj, 0.006, 0.006, h, x, 0.02, z, { rz: a, rx: a * 0.5, color: c, seg: 6 });
  });

  /* ---- PICK: ink tins ---- */
  const tins = k.group(null, -0.98, top, tz(-0.32));
  [[-0.1, 0.02, R], [0.04, -0.03, G], [0.17, 0.04, Y]].forEach(([x, z, c], i) => {
    k.cyl(tins, 0.058, 0.058, 0.085, x, 0.001, z, { color: c });
    k.cyl(tins, 0.061, 0.061, 0.014, x, 0.086, z, { color: c });
    k.line(tins, circleXZ(x, 0.045, z, 0.0605), { closed: true, color: c, width: 1.1 }); // label band
  });
  // an open tin with a palette knife
  k.lathe(tins, [[0, 0], [0.055, 0], [0.055, 0.07], [0.051, 0.07], [0.051, 0.006], [0, 0.006]], 0.06, 0.001, 0.12, { color: R });
  k.cyl(tins, 0.05, 0.05, 0.004, 0.06, 0.05, 0.12, { color: R });
  k.box(tins, 0.022, 0.006, 0.16, 0.075, 0.07, 0.17, { rx: -0.45, color: M });
  k.pick(tins, { name: 'Ink tins', desc: 'Fluoro pink, spot green and a red we mixed once and can never mix again. Label your tins, kids.' });

  /* ---- PICK: Pantone-style swatch fan ---- */
  const fan = k.group(null, 0.52, top, tz(0.42));
  const fanCols = [G, R, Y, M, G, R, Y];
  fanCols.forEach((c, i) => {
    const a = -0.85 + i * (1.7 / (fanCols.length - 1));
    const bl = k.group(fan, 0, 0.002 + i * 0.012, 0, a);
    k.box(bl, 0.05, 0.011, 0.25, 0, 0, -0.115, { color: c });
    k.segments(bl, [-0.07, -0.11, -0.15, -0.19].map((z) => [[-0.025, 0.014, z], [0.025, 0.014, z]]), { color: c, width: 1 });
  });
  k.cyl(fan, 0.012, 0.012, 0.1, 0, 0, 0, { color: M, seg: 12 });             // rivet
  k.pick(fan, { name: 'Swatch fan', desc: 'Two thousand colours on a stick. We still spend forty minutes choosing between two greens.' });

  /* ---- PICK: tape rolls ---- */
  const tape = k.group(null, 0.95, top, tz(-0.25));
  const ring = (ri, ro, h) => [[ri, 0], [ro, 0], [ro, h], [ri, h], [ri, 0]];
  k.lathe(tape, ring(0.036, 0.058, 0.024), 0, 0.001, 0, { color: Y });
  k.lathe(tape, ring(0.036, 0.052, 0.024), 0, 0.027, 0, { color: R });
  k.lathe(tape, ring(0.03, 0.05, 0.05), 0.15, 0.03, 0.04, { color: G, rx: PI / 2, rz: 0.4 }); // standing roll
  k.line(tape, [[0.058, 0.012, 0.0], [0.12, 0.003, -0.02], [0.17, 0.003, -0.06]], { color: Y, width: 1.4 }); // tail of tape
  k.pick(tape, { name: 'Tape rolls', desc: 'Masking, washi and the good black gaffer. Holding this studio together, quite literally.' });

  /* ---- PICK: poster stack ---- */
  const ps = k.group(null, 0.35, top, tz(-0.22));
  const sheetCols = [G, Y, R, G, M];
  sheetCols.forEach((c, i) => {
    const sg = k.group(ps, (k.rand() - 0.5) * 0.03, 0.002 + i * 0.0125, (k.rand() - 0.5) * 0.02, (k.rand() - 0.5) * 0.12);
    k.box(sg, 0.42, 0.011, 0.3, 0, 0, 0, { color: c });
    if (i === sheetCols.length - 1) {
      const yy = 0.014;
      k.line(sg, circleXZ(-0.08, yy, 0.0, 0.08), { closed: true, color: R, width: 1.8 });
      k.text(sg, 'PRINT', 0.08, yy, 0.03, { size: 0.05, font: 'sans', weight: 800, rx: -PI / 2, color: M });
      k.text(sg, 'club no.7', 0.08, yy, 0.085, { size: 0.03, font: 'mono', rx: -PI / 2, color: R });
    }
  });
  k.pick(ps, { name: 'Poster stack', desc: 'Fifty numbered prints, forty-eight good ones, two that are now very expensive coasters.' });

  /* ================================================================
   * Risograph on its stand — back left
   * ================================================================ */
  const rs = k.group(null, -2.25, 0, -1.95);
  k.box(rs, 0.72, 0.05, 0.56, 0, 0, 0, { color: M });                       // plinth
  k.box(rs, 0.76, 0.4, 0.6, 0, 0.05, 0, { color: M });                      // stand cabinet
  k.line(rs, [[0, 0.08, 0.303], [0, 0.42, 0.303]], { color: M, width: 1 });
  [-0.06, 0.06].forEach((x) => k.box(rs, 0.016, 0.1, 0.02, x, 0.28, 0.31, { color: M }));
  k.box(rs, 0.72, 0.43, 0.62, 0, 0.455, 0, { color: M, r: 0.035 });          // body
  k.box(rs, 0.68, 0.055, 0.42, 0, 0.887, -0.09, { color: M, r: 0.015 });     // scanner lid
  k.box(rs, 0.2, 0.025, 0.04, 0, 0.94, 0.08, { color: M });                 // lid handle
  const panel = k.group(rs, 0, 0.884, 0.215);
  panel.rotation.x = 0.32;
  k.box(panel, 0.66, 0.03, 0.15, 0, 0, 0, { color: M });
  rectXZ(panel, -0.16, 0.034, 0, 0.18, 0.08, { color: G, width: 1.2 });          // LCD
  k.text(panel, '0042', -0.16, 0.035, 0, { size: 0.035, font: 'mono', rx: -PI / 2, color: G });
  [[0.06, R], [0.12, G], [0.18, M], [0.24, M]].forEach(([x, c], i) => k.cyl(panel, i < 2 ? 0.018 : 0.012, i < 2 ? 0.018 : 0.012, 0.014, x, 0.03, 0.0, { color: c, seg: 16 }));
  // front: drum door
  rectXY(rs, -0.04, 0.63, 0.313, 0.5, 0.26, { color: M, width: 1.1 });
  k.box(rs, 0.16, 0.025, 0.03, -0.04, 0.72, 0.31, { color: M });
  k.line(rs, [[-0.36, 0.8, 0.313], [0.36, 0.8, 0.313]], { color: M, width: 1 });
  k.text(rs, 'duplicator  2-colour', 0.0, 0.535, 0.315, { size: 0.026, font: 'mono', color: M });
  // paper feed tray (right) with blank stock
  k.box(rs, 0.04, 0.12, 0.2, 0.38, 0.5, 0.0, { color: M });
  k.box(rs, 0.3, 0.02, 0.38, 0.52, 0.6, 0.0, { color: M });
  k.box(rs, 0.23, 0.05, 0.31, 0.51, 0.622, 0.0, { color: G });
  [-0.17, 0.17].forEach((z) => k.box(rs, 0.24, 0.05, 0.015, 0.51, 0.62, z, { color: M })); // guides
  // output tray (left) with fresh two-colour prints
  k.box(rs, 0.3, 0.02, 0.36, -0.51, 0.53, 0.0, { color: M, rz: -0.1 });
  k.box(rs, 0.02, 0.07, 0.3, -0.66, 0.53, 0.0, { color: M });
  k.box(rs, 0.22, 0.025, 0.3, -0.51, 0.555, 0.0, { color: R, rz: -0.1 });
  k.line(rs, circleXZ(-0.53, 0.596, -0.03, 0.05), { closed: true, color: R, width: 1.6 });
  k.line(rs, circleXZ(-0.48, 0.591, 0.03, 0.05), { closed: true, color: Y, width: 1.6 });
  k.pick(rs, { name: 'Risograph', desc: 'Half photocopier, half screen printer, fully temperamental. Every print comes out slightly different and we love it for that.' });

  /* ================================================================
   * Drying line with hanging prints — back centre
   * ================================================================ */
  const rk = k.group(null, 0, 0, -2.3);
  const rx0 = 1.15;
  [-rx0, rx0].forEach((x) => {
    k.box(rk, 0.07, 0.04, 0.6, x, 0, 0, { r: 0.012 });                           // feet
    k.box(rk, 0.045, 1.92, 0.045, x, 0.04, 0);                                    // posts
  });
  k.box(rk, 2 * rx0 + 0.045, 0.04, 0.04, 0, 1.92, 0);                             // top rail
  k.box(rk, 2 * rx0, 0.03, 0.03, 0, 0.3, 0);                                      // bottom stretcher
  const sag = (y, s) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [-rx0 + t * 2 * rx0, y - Math.sin(t * PI) * s, 0]; });
  k.line(rk, sag(1.8, 0.03), { color: M, width: 1.1 });
  k.line(rk, sag(1.22, 0.025), { color: M, width: 1.1 });
  const hang = (x, y, w, h, c, kind, artCol) => {
    const g = k.group(rk, x, y, 0);
    k.box(g, w, h, 0.012, 0, -h - 0.012, 0, { color: c });
    [-1, 1].forEach((s) => k.box(g, 0.03, 0.05, 0.026, s * (w / 2 - 0.05), -0.04, 0, { color: R }));
    posterArt(g, kind, w, h, -h / 2 - 0.012, 0.009, artCol);
    return g;
  };
  const upY = (x) => 1.8 - Math.sin(((x + rx0) / (2 * rx0)) * PI) * 0.03;
  const loY = (x) => 1.22 - Math.sin(((x + rx0) / (2 * rx0)) * PI) * 0.025;
  hang(-0.78, upY(-0.78), 0.42, 0.54, G, 'sun', R);
  const pw2 = hang(-0.27, upY(-0.27), 0.42, 0.54, R, 'waves', G);
  k.text(pw2, 'make', 0, -0.13, 0.009, { size: 0.07, font: 'hand', color: R });
  hang(0.25, upY(0.25), 0.42, 0.54, Y, 'tri', M);
  hang(0.77, upY(0.77), 0.42, 0.54, M, 'dots', R);
  hang(-0.55, loY(-0.55), 0.32, 0.4, R, 'dots', Y);
  const pz = hang(0.0, loY(0.0), 0.32, 0.4, G, 'sun', G);
  k.text(pz, 'zine fair', 0, -0.35, 0.009, { size: 0.035, font: 'mono', color: G });
  hang(0.55, loY(0.55), 0.32, 0.4, Y, 'waves', R);

  /* ================================================================
   * Flat-file cabinet + guillotine — back right
   * ================================================================ */
  const ff = k.group(null, 2.2, 0, -1.95);
  k.box(ff, 1.14, 0.08, 0.78, 0, 0, 0, { color: M });                       // plinth
  k.box(ff, 1.2, 0.66, 0.84, 0, 0.08, 0, { color: M });                     // carcass
  k.box(ff, 1.25, 0.03, 0.88, 0, 0.742, 0, { color: M, r: 0.008 });          // top
  for (let i = 0; i < 5; i++) {
    const y0 = 0.1 + i * 0.125;
    rectXY(ff, 0, y0 + 0.06, 0.423, 1.14, 0.112, { color: M, width: 1 });
    k.box(ff, 0.32, 0.022, 0.025, 0, y0 + 0.035, 0.43, { color: M, r: 0.008 });
    rectXY(ff, 0.32, y0 + 0.07, 0.424, 0.1, 0.04, { color: R, width: 1 });         // label holder
  }
  k.text(ff, 'A1 · A2 · misc', 0.32, 0.67, 0.426, { size: 0.016, font: 'mono', color: R });
  // reams on top
  for (let i = 0; i < 2; i++) k.box(ff, 0.3, 0.06, 0.22, 0.4 + (i % 2) * 0.012, 0.774 + i * 0.062, 0.12, { color: G });
  k.line(ff, [[0.25, 0.81, 0.233], [0.55, 0.81, 0.233]], { color: R, width: 2.2 });

  /* ---- PICK: guillotine ---- */
  const gu = k.group(null, 1.95, 0.774, -2.0);
  k.box(gu, 0.58, 0.035, 0.46, 0, 0, 0, { r: 0.006 });
  k.grid(gu, 0.48, 0.38, 0.04, -0.03, 0.038, 0.01, { opacity: 0.45, width: 0.7 });
  k.box(gu, 0.5, 0.045, 0.025, -0.03, 0.035, -0.205, { color: M });          // back fence
  k.box(gu, 0.025, 0.045, 0.4, -0.27, 0.035, 0.0, { color: M });             // side fence
  k.box(gu, 0.26, 0.014, 0.2, -0.1, 0.037, -0.07, { color: R });                // sheet being trimmed
  k.cyl(gu, 0.028, 0.028, 0.07, 0.28, 0.06, -0.195, { rz: PI / 2, color: M }); // hinge
  const arm = k.group(gu, 0.255, 0.06, -0.195);
  arm.rotation.x = -0.75;
  k.box(arm, 0.035, 0.03, 0.56, 0, -0.015, 0.28, { color: M });
  k.line(arm, [[-0.019, -0.012, 0.03], [-0.019, -0.012, 0.54]], { color: R, width: 1.8 }); // blade edge
  k.cyl(arm, 0.02, 0.024, 0.12, 0, 0.0, 0.54, { color: R });                      // handle
  k.tube(gu, [[0.27, 0.04, 0.2], [0.33, 0.12, 0.05], [0.31, 0.2, -0.12]], 0.007, { color: M }); // finger guard
  k.pick(gu, { name: 'Guillotine', desc: 'Cuts two hundred sheets in one satisfying chunk. Fingers stay on the green side of the line, always.' });

  /* ================================================================
   * Screen-printing press — right
   * ================================================================ */
  const pr = k.group(null, 2.35, 0, 0.2);
  const pt = 0.82;
  k.box(pr, 0.86, 0.05, 0.8, 0, pt - 0.05, 0, { r: 0.01 });                     // table top
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => k.box(pr, 0.05, pt - 0.05, 0.05, sx * 0.38, 0, sz * 0.35)));
  k.box(pr, 0.76, 0.03, 0.7, 0, 0.18, 0);                                         // shelf
  // spare screens on the shelf
  [0, 1].forEach((i) => {
    k.box(pr, 0.5, 0.032, 0.4, -0.02 + i * 0.03, 0.212 + i * 0.034, 0.02 - i * 0.02, { color: M });
  });
  rectXZ(pr, 0.01, 0.282, 0.0, 0.4, 0.3, { color: M, width: 1 });
  // platen + hinge clamp
  k.box(pr, 0.5, 0.03, 0.42, 0, pt, 0.02, { color: M });
  k.box(pr, 0.72, 0.06, 0.07, 0, pt, -0.3, { color: M });
  [-0.24, 0.24].forEach((x) => k.box(pr, 0.07, 0.1, 0.09, x, pt + 0.06, -0.29, { color: M, r: 0.01 }));
  // print on the platen
  rectXZ(pr, 0, pt + 0.033, 0.03, 0.3, 0.36, { color: M, width: 1.1 });
  k.line(pr, circleXZ(0, pt + 0.034, -0.01, 0.08), { closed: true, color: R, width: 2 });
  k.text(pr, 'achme', 0, pt + 0.034, 0.14, { size: 0.045, font: 'hand', rx: -PI / 2, color: R });
  // screen frame, hinged and lifted
  const sc = k.group(pr, 0, pt + 0.11, -0.27);
  sc.rotation.x = -0.62;
  k.box(sc, 0.6, 0.035, 0.04, 0, 0, 0.02);
  k.box(sc, 0.6, 0.035, 0.04, 0, 0, 0.5);
  [-1, 1].forEach((s) => k.box(sc, 0.04, 0.035, 0.44, s * 0.28, 0, 0.26));
  k.grid(sc, 0.52, 0.44, 0.04, 0, 0.0175, 0.26, { opacity: 0.32, width: 0.6 });
  k.line(sc, circleXZ(0, 0.019, 0.24, 0.08), { closed: true, color: M, width: 1.6 });
  k.line(sc, [[-0.22, 0.02, 0.08], [0.22, 0.02, 0.08]], { color: R, width: 4 });   // flood of ink
  // kick leg
  k.tube(sc, [[0.3, 0.0, 0.45], [0.32, -0.08, 0.5], [0.33, -0.14, 0.55]], 0.006, { color: M });
  // screen wash bottle
  const sp = k.group(pr, 0.34, pt, 0.3);
  k.lathe(sp, [[0, 0], [0.04, 0], [0.042, 0.14], [0.02, 0.17], [0.016, 0.2], [0, 0.2]], 0, 0.001, 0, { color: G });
  k.box(sp, 0.035, 0.04, 0.05, 0, 0.2, 0.01, { color: G });
  k.tube(sp, [[0, 0.215, 0.035], [0, 0.18, 0.06], [0.0, 0.14, 0.055]], 0.006, { color: G });

  /* ---- PICK: squeegee, lying on the press table ---- */
  const sq = k.group(null, 2.33, pt + 0.025, 0.535);
  sq.rotation.x = -PI / 2;
  k.extrude(sq, [[-0.018, 0], [0.018, 0], [0.02, 0.035], [0.013, 0.055], [0.024, 0.08], [0.02, 0.1], [-0.02, 0.1], [-0.024, 0.08], [-0.013, 0.055], [-0.02, 0.035]], 0.42, 0, 0, 0, { ry: PI / 2, color: Y }); // wooden handle
  k.box(sq, 0.414, 0.05, 0.012, 0, -0.042, 0, { color: R });                      // rubber blade
  k.segments(sq, [0.02, 0.07, 0.09].map((y) => [[-0.19, y, 0.0215 + (y > 0.06 ? 0.004 : -0.001)], [0.19, y, 0.0215 + (y > 0.06 ? 0.004 : -0.001)]]), { color: Y, width: 0.9, opacity: 0.8 }); // grain
  k.pick(sq, { name: 'Squeegee', desc: 'One firm, even pull. We have ruined many shirts learning that sentence.', sound: 'scratch' });

  /* ================================================================
   * Large-format plotter — front left
   * ================================================================ */
  const pl = k.group(null, -2.05, 0, 1.95);
  [-1, 1].forEach((s) => {
    k.box(pl, 0.07, 0.04, 0.56, s * 0.64, 0.03, 0, { r: 0.012, color: M });   // feet
    k.box(pl, 0.06, 0.8, 0.06, s * 0.64, 0.07, 0, { color: M });             // legs
  });
  k.tube(pl, [[-0.64, 0.32, 0], [0.64, 0.32, 0]], 0.016, { straight: true, color: M });
  k.box(pl, 1.36, 0.26, 0.42, 0, 0.86, 0, { color: M, r: 0.06 });            // body
  [-1, 1].forEach((s) => k.box(pl, 0.12, 0.31, 0.46, s * 0.72, 0.84, 0, { color: M, r: 0.04 })); // end caps
  k.cyl(pl, 0.06, 0.06, 1.3, 0.65, 1.08, -0.27, { rz: PI / 2, color: G });      // paper roll
  k.cyl(pl, 0.02, 0.02, 1.38, 0.69, 1.08, -0.27, { rz: PI / 2, color: M, seg: 10 });   // spindle
  k.line(pl, [[-0.66, 0.92, 0.213], [0.66, 0.92, 0.213]], { color: M, width: 1.2 }); // output slot
  k.line(pl, [[-0.6, 1.05, 0.16], [0.6, 1.05, 0.16]], { color: M, width: 0.9 });     // cover seam
  rectXZ(pl, 0.72, 1.153, 0.02, 0.08, 0.16, { color: G, width: 1.2 });                    // control screen
  [[0.72, 0.13, R], [0.72, -0.1, M]].forEach(([x, z, c]) => k.cyl(pl, 0.015, 0.015, 0.01, x, 1.15, z, { color: c, seg: 12 }));
  k.text(pl, '36"', -0.72, 0.99, 0.232, { size: 0.03, font: 'mono', color: M });
  // the plotted sheet curling out and down
  const curve = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, u = 1 - t;
    curve.push([u * u * 0.215 + 2 * u * t * 0.5 + t * t * 0.4, u * u * 0.925 + 2 * u * t * 0.88 + t * t * 0.58]);
  }
  const sheetOutline = [...curve.map(([z, y]) => [z, y]), ...curve.slice().reverse().map(([z, y]) => [z - 0.012, y - 0.004])];
  k.extrude(pl, sheetOutline, 1.0, 0, 0, 0, { ry: -PI / 2, color: G });
  // plotted lines on the sheet (follow its outer face)
  [0.35, 0.5, 0.65, 0.8].forEach((t, j) => {
    const i = Math.round(t * 14), [z, y] = curve[i];
    k.line(pl, [[-0.38, y + 0.004, z + 0.004], [-0.05 + j * 0.06, y + 0.004, z + 0.004]], { color: R, width: 1.2 });
  });
  k.line(pl, curve.slice(4, 14).map(([z, y], i) => [0.2 + Math.sin(i * 1.3) * 0.08, y + 0.004, z + 0.004]), { color: R, width: 1.2 }); // plotted squiggle
  // catch basket
  k.tube(pl, [[-0.64, 0.42, 0.03], [-0.64, 0.42, 0.42], [0.64, 0.42, 0.42], [0.64, 0.42, 0.03]], 0.011, { straight: true, color: M });
  k.segments(pl, [-0.5, -0.25, 0, 0.25, 0.5].map((x) => [[x, 0.42, 0.42], [x, 0.3, 0.2]]), { color: M, width: 0.8, opacity: 0.7 });
  k.pick(pl, { name: 'Plotter', desc: 'Draws a metre of perfect lines while we make tea. Jealous? Constantly.' });

  /* ================================================================
   * Rolling paper cart — front right
   * ================================================================ */
  const ct = k.group(null, 2.3, 0, 1.95);
  [0.12, 0.44, 0.74].forEach((y) => k.box(ct, 0.8, 0.035, 0.5, 0, y, 0, { r: 0.01 }));
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
    k.cyl(ct, 0.014, 0.014, 0.72, sx * 0.37, 0.07, sz * 0.22, { seg: 10 });
    k.sphere(ct, 0.035, sx * 0.37, 0.04, sz * 0.22, { color: M });
  }));
  k.tube(ct, [[0.37, 0.8, -0.22], [0.48, 0.92, -0.22], [0.48, 0.92, 0.22], [0.37, 0.8, 0.22]], 0.012, { straight: true }); // push handle
  // reams on the bottom shelf
  [[-0.18, 0], [0.18, 0]].forEach(([x, z], j) => {
    for (let i = 0; i < 3 - j; i++) k.box(ct, 0.3, 0.07, 0.21, x + (i % 2) * 0.01, 0.157 + i * 0.072, z, { color: j ? Y : G });
  });
  // spare tins on the middle shelf
  [-0.27, -0.12, 0.03].forEach((x, i) => {
    const c = [R, Y, G][i];
    k.cyl(ct, 0.05, 0.05, 0.08, x, 0.477, 0.02, { color: c });
    k.cyl(ct, 0.052, 0.052, 0.012, x, 0.557, 0.02, { color: c });
  });
  k.box(ct, 0.22, 0.14, 0.18, 0.22, 0.477, 0.0, { color: M });
  k.text(ct, 'drums', 0.22, 0.55, 0.093, { size: 0.03, font: 'mono', color: M });
  // top: a fresh stack of A3 sheets
  for (let i = 0; i < 3; i++) k.box(ct, 0.46, 0.012, 0.33, -0.08 + (i % 2) * 0.012, 0.777 + i * 0.013, 0, { color: i === 2 ? R : G, ry: (i - 1) * 0.03 });
  k.line(ct, circleXZ(-0.08, 0.817, 0, 0.07), { closed: true, color: Y, width: 1.6 });

  /* ---- paper roll bin ---- */
  const bn = k.group(null, 1.35, 0, 2.2);
  k.lathe(bn, [[0, 0], [0.16, 0], [0.18, 0.5], [0.17, 0.5], [0.15, 0.02], [0, 0.02]], 0, 0, 0, { color: M });
  k.torus(bn, 0.175, 0.008, 0, 0.5, 0, { rx: PI / 2, color: M });
  [[0.05, 0.03, 0.95, 0.06, 0.1, G], [-0.06, 0.04, 0.85, -0.1, 0.05, R], [0.0, -0.07, 1.0, 0.02, -0.12, Y], [0.08, -0.05, 0.8, 0.14, -0.04, G], [-0.07, -0.04, 0.9, -0.08, -0.1, M]].forEach(([x, z, h, rz, rx, c]) => {
    k.cyl(bn, 0.032, 0.032, h, x, 0.02, z, { rz, rx, color: c, seg: 14 });
  });

  /* ================================================================
   * A-frame chalk sign — front centre
   * ================================================================ */
  const sb = k.group(null, 0.2, 0, 2.15);
  const tilt = 0.2;
  [[1, 0.19], [-1, -0.19]].forEach(([s, z]) => {
    const f = k.group(sb, 0, 0, z);
    f.rotation.x = -s * tilt;
    k.box(f, 0.6, 0.95, 0.03, 0, 0, 0, { r: 0.008 });
  });
  const face = k.group(sb, 0, 0, 0.19);
  face.rotation.x = -tilt;
  rectXY(face, 0, 0.5, 0.019, 0.5, 0.78, { color: M, width: 1.2 });
  k.text(face, 'print shop', 0, 0.76, 0.02, { size: 0.08, font: 'hand', color: G });
  k.line(face, [[-0.18, 0.69, 0.02], [0.18, 0.69, 0.02]], { color: R, width: 1.6 });
  k.text(face, 'riso · screen', 0, 0.6, 0.02, { size: 0.035, font: 'mono', color: M });
  k.text(face, 'zines · posters', 0, 0.53, 0.02, { size: 0.035, font: 'mono', color: M });
  k.text(face, 'open!', 0, 0.36, 0.02, { size: 0.08, font: 'hand', color: R });
  k.line(face, circleXY(0.17, 0.3, 0.02, 0.04, 10).map(([x, y], i) => [x, y + (i % 2 ? 0.0 : 0.012), 0.02]), { color: Y, closed: true, width: 1.4 });

  /* ================================================================
   * Stools
   * ================================================================ */
  [[-1.62, 0.1], [0.62, -0.92]].forEach(([x, z]) => {
    const s = k.group(null, x, 0, z);
    k.cyl(s, 0.17, 0.16, 0.045, 0, 0.62, 0, { color: R });
    k.torus(s, 0.13, 0.009, 0, 0.26, 0, { rx: PI / 2, color: M });
    [0, 1, 2, 3].forEach((i) => {
      const a = (i / 4) * PI * 2 + PI / 4;
      k.tube(s, [[Math.sin(a) * 0.1, 0.62, Math.cos(a) * 0.1], [Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17]], 0.012, { straight: true, color: M });
    });
  });
}
