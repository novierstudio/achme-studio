/* Records corner — front-right of the studio (right wall only).
 * Local frame: origin = footprint centre on the floor, +z towards the viewer.
 * Right wall surface at x = +width/2 (3.2). No back wall (the studio zone sits behind).
 */
export default function build(k, zone) {
  const right = zone.width / 2;
  const PI = Math.PI;

  /* ---------- ink helpers ---------- */
  // horizontal circle (lies in XZ)
  const ringH = (parent, cx, y, cz, r, o = {}, n = 44) => {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; pts.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]); }
    return k.line(parent, pts, { closed: true, ...o });
  };
  // vertical circle facing +z (lies in XY)
  const ringV = (parent, cx, cy, z, r, o = {}, n = 40, a0 = 0, a1 = PI * 2) => {
    const pts = [];
    const closed = a1 - a0 >= PI * 2 - 1e-6;
    const m = closed ? n : n + 1;
    for (let i = 0; i < m; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    return k.line(parent, pts, { closed, ...o });
  };
  // rectangle facing +z
  const rectV = (parent, x0, y0, x1, y1, z, o = {}) =>
    k.line(parent, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], { closed: true, ...o });

  /* ---------- album cover artwork (cover-local: x ±0.155, y 0..0.31, facing +z) ---------- */
  const coverArt = (p, v, z) => {
    const c = 0.155;
    const w = 1.1;
    switch (v % 8) {
      case 0: // concentric target
        [0.11, 0.08, 0.05, 0.02].forEach((r, i) => ringV(p, 0, c, z, r, { color: i % 2 ? undefined : 'accent', width: w }));
        break;
      case 1: { // diagonal stripes
        const s = [];
        for (let i = -4; i <= 4; i++) {
          const a = i * 0.07;
          const x0 = Math.max(-0.135, a - 0.135), x1 = Math.min(0.135, a + 0.135);
          if (x1 > x0) s.push([[x0, 0.02 + (x0 - a + 0.135), z], [x1, 0.02 + (x1 - a + 0.135), z]]);
        }
        k.segments(p, s, { width: w });
        break;
      }
      case 2: // hand-lettered title
        k.text(p, 'achme', 0, 0.19, z, { size: 0.07, color: 'accent' });
        k.text(p, 'vol. 2', 0, 0.1, z, { size: 0.04, font: 'mono' });
        break;
      case 3: // mountain + sun
        k.line(p, [[-0.13, 0.05, z], [-0.05, 0.17, z], [0.0, 0.11, z], [0.06, 0.2, z], [0.13, 0.05, z]], { closed: true, width: w });
        ringV(p, 0.08, 0.25, z, 0.03, { color: 'accent', width: w });
        break;
      case 4: { // dot grid
        const s = [];
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          const x = -0.09 + i * 0.06, y = 0.065 + j * 0.06;
          s.push([[x - 0.012, y, z], [x + 0.012, y, z]], [[x, y - 0.012, z], [x, y + 0.012, z]]);
        }
        k.segments(p, s, { width: w, color: (v & 1) ? 'accent' : undefined });
        break;
      }
      case 5: // waves
        for (let j = 0; j < 5; j++) {
          const pts = [];
          for (let i = 0; i <= 16; i++) { const x = -0.13 + i * (0.26 / 16); pts.push([x, 0.07 + j * 0.045 + Math.sin(i * 0.8 + j) * 0.012, z]); }
          k.line(p, pts, { width: w, color: j === 2 ? 'accent' : undefined });
        }
        break;
      case 6: // smiling face
        ringV(p, 0, c, z, 0.09, { width: w });
        k.segments(p, [[[-0.03, 0.18, z], [-0.03, 0.2, z]], [[0.03, 0.18, z], [0.03, 0.2, z]]], { width: 1.4 });
        ringV(p, 0, c + 0.01, z, 0.05, { color: 'accent', width: w }, 16, PI * 1.15, PI * 1.85);
        break;
      default: { // sunset half-disc
        ringV(p, 0, 0.12, z, 0.09, { color: 'accent', width: w }, 24, 0, PI);
        const s = [];
        for (let j = 0; j < 4; j++) s.push([[-0.13, 0.1 - j * 0.022, z], [0.13, 0.1 - j * 0.022, z]]);
        k.segments(p, s, { width: w });
      }
    }
  };

  /* =====================================================================
   * 1. Record console (credenza) against the back of the footprint
   * ===================================================================== */
  const CW = 1.9, CD = 0.46, CTOP = 0.6;
  const cn = k.group(null, 0.2, 0, -2.15);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) =>
    k.cyl(cn, 0.018, 0.012, 0.14, sx * (CW / 2 - 0.06), 0, sz * (CD / 2 - 0.05), { color: 'ink', seg: 12 }));
  k.box(cn, CW, 0.025, CD, 0, 0.14, 0, { color: 'ink' });                              // bottom
  k.box(cn, CW + 0.02, 0.03, CD + 0.02, 0, CTOP - 0.03, 0, { color: 'ink' });          // top
  [-1, 1].forEach((s) => k.box(cn, 0.025, 0.405, CD, s * (CW / 2 - 0.0125), 0.165, 0, { color: 'ink' }));
  k.box(cn, CW - 0.05, 0.405, 0.02, 0, 0.165, -CD / 2 + 0.012, { color: 'ink' });      // back
  const bay = CW / 3;
  [-1, 1].forEach((s) => k.box(cn, 0.02, 0.405, CD - 0.04, s * (bay / 2), 0.165, -0.01, { color: 'ink' }));
  // two open bays of records, spines out
  [-bay, 0].forEach((bx, b) => {
    const bw = bay - 0.1, bh = 0.33, bd = 0.33;
    k.box(cn, bw, bh, bd, bx, 0.167, 0.0, { color: 'ink' });
    const s = [], sa = [];
    let x = bx - bw / 2 + 0.008;
    while (x < bx + bw / 2 - 0.006) {
      (k.rand() < 0.15 ? sa : s).push([[x, 0.17, bd / 2 + 0.003], [x, 0.167 + bh - 0.004, bd / 2 + 0.003]]);
      x += 0.008 + k.rand() * 0.01;
    }
    k.segments(cn, s, { color: 'ink', width: 0.8 });
    if (sa.length) k.segments(cn, sa, { color: 'accent', width: 0.9 });
    if (b === 0) k.text(cn, 'A–M', bx, 0.52, bd / 2 + 0.004, { size: 0.035, font: 'mono', color: 'ink' });
    else k.text(cn, 'N–Z', bx, 0.52, bd / 2 + 0.004, { size: 0.035, font: 'mono', color: 'ink' });
  });
  // cane-front door in the right bay
  const dw = bay - 0.045;
  k.box(cn, dw, 0.39, 0.02, bay, 0.172, CD / 2 + 0.002, { color: 'ink' });
  const cane = [];
  for (let i = 1; i < 12; i++) { const x = bay - dw / 2 + (dw / 12) * i; cane.push([[x, 0.2, CD / 2 + 0.015], [x, 0.53, CD / 2 + 0.015]]); }
  k.segments(cn, cane, { color: 'ink', width: 0.7, opacity: 0.7 });
  rectV(cn, bay - dw / 2 + 0.025, 0.2, bay + dw / 2 - 0.025, 0.53, CD / 2 + 0.015, { color: 'ink', width: 0.9 });
  k.box(cn, 0.015, 0.1, 0.02, bay - dw / 2 + 0.04, 0.33, CD / 2 + 0.022, { color: 'ink' });

  /* ---- turntable ---- */
  const tt = k.group(cn, -0.5, CTOP + 0.002, 0.0);
  k.box(tt, 0.46, 0.085, 0.36, 0, 0.012, 0, { r: 0.012 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => k.cyl(tt, 0.02, 0.024, 0.014, sx * 0.19, 0, sz * 0.14, { seg: 14 }));
  const TT = 0.097;                                    // plinth top
  const px = -0.06;
  k.cyl(tt, 0.152, 0.148, 0.026, px, TT + 0.001, 0, { seg: 48 });       // platter
  const RT = TT + 0.027;                               // record surface
  [0.145, 0.125, 0.1, 0.075].forEach((r, i) => ringH(tt, px, RT + 0.004, 0, r, { color: 'ink', width: i ? 0.9 : 1.2 }, 56));
  ringH(tt, px, RT + 0.004, 0, 0.048, { color: 'accent', width: 1.2 });
  ringH(tt, px, RT + 0.004, 0, 0.03, { color: 'accent', width: 0.8 });
  k.cyl(tt, 0.004, 0.004, 0.02, px, RT, 0, { color: 'ink', seg: 8 });  // spindle
  // tonearm
  k.cyl(tt, 0.032, 0.034, 0.025, 0.16, TT, -0.1, { seg: 20 });
  k.cyl(tt, 0.01, 0.01, 0.045, 0.16, TT + 0.025, -0.1, { seg: 10 });
  const AY = TT + 0.06;
  k.tube(tt, [[0.16, AY, -0.15], [0.16, AY, -0.1], [0.155, AY, 0.0], [0.12, AY - 0.003, 0.07], [0.06, AY - 0.008, 0.095]], 0.005);
  k.cyl(tt, 0.017, 0.017, 0.035, 0.16, AY, -0.185, { rx: PI / 2, color: 'ink', seg: 16 }); // counterweight
  k.box(tt, 0.022, 0.012, 0.042, 0.05, AY - 0.02, 0.1, { ry: 0.6, color: 'ink' });       // headshell
  k.cyl(tt, 0.006, 0.006, 0.04, 0.2, TT, 0.05, { color: 'ink', seg: 8 });                // arm rest
  k.box(tt, 0.05, 0.01, 0.035, -0.17, TT, 0.135, { color: 'accent' });                   // start / stop
  k.line(tt, [[0.2, TT + 0.003, 0.09], [0.2, TT + 0.003, 0.16]], { color: 'ink', width: 1 }); // pitch slider
  k.box(tt, 0.02, 0.008, 0.012, 0.2, TT, 0.12, { color: 'ink' });
  k.text(tt, '33 ⅓', -0.11, 0.055, 0.182, { size: 0.022, font: 'mono', color: 'ink' });
  k.pick(tt, { name: 'Turntable', desc: 'Direct drive and permanently on. Every project kick-off starts with a needle drop.', sound: 'scratch' });

  /* ---- now playing stand ---- */
  const np = k.group(cn, 0.0, CTOP + 0.002, 0.04);
  k.box(np, 0.3, 0.015, 0.09, 0, 0, 0, { color: 'ink' });
  k.box(np, 0.3, 0.035, 0.014, 0, 0.012, 0.04, { color: 'ink' });
  k.text(np, 'now playing', 0, 0.03, 0.05, { size: 0.022, color: 'accent' });
  const sl = k.group(np, 0, 0.017, 0.02);
  sl.rotation.x = -0.2;
  k.box(sl, 0.31, 0.31, 0.012, 0, 0, 0, { color: 'accent' });
  k.cyl(sl, 0.148, 0.148, 0.008, 0, 0.245, -0.018, { rx: PI / 2, color: 'ink', seg: 48 });
  [0.13, 0.11].forEach((r) => ringV(sl, 0, 0.245, -0.0085, r, { color: 'ink', width: 0.7 }, 48, 0.25, PI - 0.25));
  ringV(sl, 0, 0.17, 0.009, 0.075, { color: 'accent', width: 1.3 });
  for (let j = 0; j < 3; j++) {
    const pts = [];
    for (let i = 0; i <= 14; i++) { const x = -0.13 + i * (0.26 / 14); pts.push([x, 0.06 + j * 0.022 + Math.sin(i * 0.9 + j) * 0.008, 0.009]); }
    k.line(sl, pts, { color: 'ink', width: 1 });
  }
  k.text(sl, 'SIDE A', 0, 0.28, 0.009, { size: 0.022, font: 'mono', color: 'ink' });
  k.pick(np, { name: 'Now playing', desc: "Today's record, picked by whoever got in first. We tried democracy once. It went badly." });

  /* ---- cassette deck ---- */
  const cd = k.group(cn, 0.6, CTOP + 0.002, 0.0);
  k.box(cd, 0.44, 0.12, 0.32, 0, 0, 0, { r: 0.008, color: 'ink' });
  const fz = 0.163;
  rectV(cd, -0.2, 0.035, -0.035, 0.108, fz, { width: 1.1 });          // cassette door
  rectV(cd, -0.175, 0.05, -0.06, 0.09, fz, { width: 0.8 });           // window
  ringV(cd, -0.145, 0.07, fz, 0.013, { width: 0.9 }, 20);
  ringV(cd, -0.09, 0.07, fz, 0.013, { width: 0.9 }, 20);
  for (let i = 0; i < 5; i++) k.box(cd, 0.026, 0.014, 0.012, -0.19 + i * 0.033, 0.012, 0.162, { color: i === 1 ? 'accent' : 'ink' });
  [0.0, 0.09].forEach((x) => {
    rectV(cd, x, 0.06, x + 0.075, 0.102, fz, { width: 0.9 });
    k.line(cd, [[x + 0.0375, 0.064, fz], [x + 0.055, 0.094, fz]], { color: 'accent', width: 1 });
  });
  k.cyl(cd, 0.016, 0.016, 0.014, 0.04, 0.032, 0.159, { rx: PI / 2, seg: 18 });
  k.cyl(cd, 0.016, 0.016, 0.014, 0.13, 0.032, 0.159, { rx: PI / 2, color: 'accent', seg: 18 });
  k.text(cd, 'TAPE · TYPE II', 0.085, 0.112, fz, { size: 0.011, font: 'mono' });
  // a spare tape on top
  const tp = k.group(cd, 0.07, 0.122, -0.02, 0.25);
  k.box(tp, 0.1, 0.016, 0.064, 0, 0.002, 0, { color: 'accent' });
  ringH(tp, -0.022, 0.021, 0, 0.011, { color: 'ink', width: 0.8 }, 16);
  ringH(tp, 0.022, 0.021, 0, 0.011, { color: 'ink', width: 0.8 }, 16);
  k.pick(cd, { name: 'Cassette deck', desc: "We make every client a launch mixtape. It isn't in the contract, but it should be." });

  /* =====================================================================
   * 2. Speakers on stands, flanking the console
   * ===================================================================== */
  const speaker = (x, ry) => {
    const s = k.group(null, x, 0, -2.13, ry);
    k.box(s, 0.3, 0.025, 0.3, 0, 0, 0, { color: 'ink' });
    k.box(s, 0.06, 0.62, 0.06, 0, 0.025, 0, { color: 'ink' });
    k.box(s, 0.22, 0.02, 0.24, 0, 0.645, 0, { color: 'ink' });
    const by = 0.667;
    k.box(s, 0.24, 0.38, 0.28, 0, by, 0, { r: 0.012 });
    const f = 0.14;
    k.torus(s, 0.078, 0.009, 0, by + 0.13, f + 0.001);
    k.lathe(s, [[0.072, 0], [0.04, -0.02], [0.018, -0.03], [0, -0.03]], 0, by + 0.13, f + 0.002, { rx: PI / 2 });
    k.sphere(s, 0.022, 0, by + 0.13, f - 0.018, { scale: [1, 1, 0.6] });
    k.torus(s, 0.028, 0.006, 0, by + 0.29, f + 0.001);
    k.sphere(s, 0.016, 0, by + 0.29, f - 0.004, { scale: [1, 1, 0.5], color: 'accent' });
    ringV(s, 0, by + 0.035, f + 0.003, 0.016, { width: 0.9 }, 20);         // bass port
    return s;
  };
  speaker(-1.08, 0.12);
  speaker(1.48, -0.12);

  /* =====================================================================
   * 3. Guitar amp + acoustic guitar on a stand (back-left)
   * ===================================================================== */
  const amp = k.group(null, -2.6, 0, -2.05, 0.2);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => k.box(amp, 0.05, 0.025, 0.05, sx * 0.21, 0, sz * 0.09, { color: 'ink' }));
  const ab = 0.025;
  k.box(amp, 0.52, 0.44, 0.26, 0, ab, 0, { r: 0.02, color: 'ink' });
  const az = 0.133;
  rectV(amp, -0.23, ab + 0.03, 0.23, ab + 0.32, az, { width: 1.1 });
  const weave = [];
  for (let i = 1; i < 16; i++) { const x = -0.23 + i * (0.46 / 16); weave.push([[x, ab + 0.035, az], [x, ab + 0.315, az]]); }
  for (let j = 1; j < 10; j++) { const y = ab + 0.03 + j * (0.29 / 10); weave.push([[-0.225, y, az], [0.225, y, az]]); }
  k.segments(amp, weave, { width: 0.6, opacity: 0.55 });
  k.text(amp, 'achme', 0.13, ab + 0.07, az + 0.002, { size: 0.04, color: 'accent' });
  k.line(amp, [[-0.25, ab + 0.345, az], [0.25, ab + 0.345, az]], { color: 'ink', width: 1 });
  for (let i = 0; i < 6; i++) k.cyl(amp, 0.014, 0.016, 0.018, -0.12 + i * 0.05, ab + 0.39, 0.128, { rx: PI / 2, color: i === 5 ? 'accent' : undefined, seg: 16 });
  k.cyl(amp, 0.008, 0.008, 0.014, -0.2, ab + 0.39, 0.128, { rx: PI / 2, color: 'accent', seg: 12 });   // input jack
  k.tube(amp, [[-0.09, ab + 0.44, 0], [-0.08, ab + 0.485, 0], [0.08, ab + 0.485, 0], [0.09, ab + 0.44, 0]], 0.012);
  k.pick(amp, { name: 'Amp', desc: 'Goes to eleven, lives at three. The neighbours are also designers.' });

  // guitar + stand
  const gs = k.group(null, -1.85, 0, -1.6, 0.15);
  k.tube(gs, [[-0.15, 0.18, 0.06], [-0.14, 0.12, 0.06], [0.14, 0.12, 0.06], [0.15, 0.18, 0.06]], 0.011, { color: 'ink' });
  k.tube(gs, [[-0.14, 0.12, 0.06], [-0.2, 0.0, 0.17]], 0.01, { straight: true, color: 'ink' });
  k.tube(gs, [[0.14, 0.12, 0.06], [0.2, 0.0, 0.17]], 0.01, { straight: true, color: 'ink' });
  k.tube(gs, [[0, 0.12, 0.05], [0, 0.75, -0.11]], 0.011, { straight: true, color: 'ink' });
  k.tube(gs, [[0, 0.42, -0.026], [0, 0.0, -0.32]], 0.01, { straight: true, color: 'ink' });
  k.tube(gs, [[-0.045, 0.8, -0.075], [-0.035, 0.755, -0.11], [0.035, 0.755, -0.11], [0.045, 0.8, -0.075]], 0.008, { color: 'ink' });
  const g = k.group(gs, 0, 0.13, 0.06);
  g.rotation.x = -0.27;
  // body outline: union of lower + upper bout with a soft waist
  const bout = (y, cy, r) => (Math.abs(y - cy) < r ? Math.sqrt(r * r - (y - cy) ** 2) : 0);
  const half = (y) => {
    let w = Math.max(bout(y, 0.17, 0.17), bout(y, 0.38, 0.13));
    if (y > 0.17 && y < 0.38) w = Math.max(w, 0.112);
    return w;
  };
  const outline = [];
  const N = 36;
  for (let i = 0; i <= N; i++) { const y = 0.51 * (i / N); outline.push([half(y), y]); }
  for (let i = N - 1; i > 0; i--) { const y = 0.51 * (i / N); outline.push([-half(y), y]); }
  k.extrude(g, outline, 0.09, 0, 0, 0, { color: 'accent' });
  const GF = 0.045;                                    // front face of the body
  ringV(g, 0, 0.33, GF + 0.003, 0.045, { color: 'ink', width: 1.2 });
  ringV(g, 0, 0.33, GF + 0.003, 0.056, { color: 'ink', width: 0.7 });
  k.line(g, [[0.045, 0.27, GF + 0.003], [0.085, 0.25, GF + 0.003], [0.11, 0.29, GF + 0.003], [0.1, 0.35, GF + 0.003], [0.06, 0.375, GF + 0.003], [0.058, 0.33, GF + 0.003]], { closed: true, color: 'ink', width: 0.9 }); // pickguard
  k.box(g, 0.11, 0.022, 0.012, 0, 0.11, GF + 0.004, { color: 'ink' });           // bridge
  k.box(g, 0.052, 0.47, 0.028, 0, 0.45, 0.034, { color: 'ink' });               // neck
  const frets = [];
  for (let i = 0; i < 12; i++) { const y = 0.9 - 0.05 * i * (1 - i * 0.025); frets.push([[-0.026, y, 0.051], [0.026, y, 0.051]]); }
  k.segments(g, frets, { color: 'ink', width: 0.7 });
  k.box(g, 0.085, 0.17, 0.024, 0, 0.915, 0.03, { r: 0.008, color: 'ink' });      // headstock
  [0.96, 1.01, 1.06].forEach((y) => [-1, 1].forEach((s) =>
    k.cyl(g, 0.007, 0.007, 0.03, s > 0 ? 0.07 : -0.04, y, 0.03, { rz: PI / 2, color: 'ink', seg: 8 })));
  const strings = [];
  for (let i = 0; i < 6; i++) {
    const t = (i - 2.5) / 2.5;
    strings.push([[t * 0.024, 0.12, GF + 0.013], [t * 0.019, 0.915, 0.051]]);
  }
  k.segments(g, strings, { color: 'ink', width: 0.8 });
  k.pick(gs, { name: 'Guitar', desc: 'Three chords and a deadline. Played loudest when the kerning finally works.' });

  // patch cable from amp to guitar (stays on the floor)
  k.line(null, [[-2.77, 0.415, -1.86], [-2.8, 0.18, -1.8], [-2.72, 0.006, -1.66], [-2.45, 0.006, -1.5], [-2.1, 0.006, -1.42], [-1.9, 0.02, -1.42], [-1.84, 0.1, -1.47]], { color: 'ink', width: 1.1 });

  /* =====================================================================
   * 4. Synth on an X-stand (left-middle)
   * ===================================================================== */
  const sy = k.group(null, -2.3, 0, -0.55, 0.55);
  [-0.32, 0.32].forEach((x) => {
    k.tube(sy, [[x, 0.0, -0.24], [x, 0.69, 0.2]], 0.013, { straight: true, color: 'ink' });
    k.tube(sy, [[x, 0.0, 0.24], [x, 0.69, -0.2]], 0.013, { straight: true, color: 'ink' });
    k.tube(sy, [[x, 0.7, -0.22], [x, 0.7, 0.22]], 0.012, { straight: true, color: 'ink' });
  });
  k.tube(sy, [[-0.34, 0.345, 0], [0.34, 0.345, 0]], 0.012, { straight: true, color: 'ink' });
  const KB = 0.713;
  k.box(sy, 0.98, 0.085, 0.32, 0, KB, 0, { r: 0.012 });
  const KT = KB + 0.085;
  const kx0 = -0.38, kw = 0.84, nW = 15, ww = kw / nW, kz0 = -0.005, kz1 = 0.155;
  k.box(sy, kw, 0.02, kz1 - kz0, kx0 + kw / 2, KT - 0.006, (kz0 + kz1) / 2);
  const KY = KT + 0.014;
  const keyLines = [];
  for (let i = 1; i < nW; i++) keyLines.push([[kx0 + i * ww, KY + 0.003, kz0 + 0.002], [kx0 + i * ww, KY + 0.003, kz1]]);
  k.segments(sy, keyLines, { width: 0.8 });
  [0, 1].forEach((o) => [0, 1, 3, 4, 5].forEach((n) => {
    const i = o * 7 + n;
    k.box(sy, 0.03, 0.016, 0.092, kx0 + (i + 1) * ww, KY - 0.002, 0.04, { color: 'ink' });
  }));
  [-0.455, -0.415].forEach((x, i) => k.cyl(sy, 0.03, 0.03, 0.016, x + 0.008, KT - 0.012, 0.075, { rz: PI / 2, color: i ? 'accent' : undefined, seg: 20 }));
  for (let i = 0; i < 8; i++) k.cyl(sy, 0.013, 0.015, 0.016, -0.14 + i * 0.055, KT, -0.085, { color: i % 3 === 0 ? 'accent' : undefined, seg: 14 });
  // screen + sliders on the top panel (drawn flat)
  k.line(sy, [[-0.43, KT + 0.003, -0.13], [-0.25, KT + 0.003, -0.13], [-0.25, KT + 0.003, -0.04], [-0.43, KT + 0.003, -0.04]], { closed: true, width: 1 });
  k.text(sy, 'PATCH 042', -0.34, KT + 0.004, -0.085, { size: 0.016, font: 'mono', rx: -PI / 2, color: 'accent' });
  const sliders = [];
  for (let i = 0; i < 4; i++) { const x = 0.33 + i * 0.035; sliders.push([[x, KT + 0.003, -0.13], [x, KT + 0.003, -0.04]]); }
  k.segments(sy, sliders, { width: 1 });
  [0, 1, 2, 3].forEach((i) => k.box(sy, 0.022, 0.01, 0.012, 0.33 + i * 0.035, KT, -0.12 + ((i * 37) % 7) * 0.012, { color: 'ink' }));
  k.text(sy, 'ACHME-01', 0.32, KB + 0.04, 0.162, { size: 0.02, font: 'mono' });
  k.pick(sy, { name: 'Synth', desc: 'We score our motion work on it, and occasionally make the office sound like a spaceship.' });

  /* =====================================================================
   * 5. Rug, floor cushions, headphones, loose tapes (centre)
   * ===================================================================== */
  ringH(null, 0.5, 0.003, 0.75, 1.25, { width: 1.2, opacity: 0.75 }, 72);
  ringH(null, 0.5, 0.003, 0.75, 1.13, { width: 0.9, opacity: 0.55 }, 72);
  ringH(null, 0.5, 0.003, 0.75, 0.62, { width: 0.9, opacity: 0.45, color: 'accent' }, 56);

  const pouf = [[0, 0], [0.3, 0], [0.36, 0.04], [0.375, 0.1], [0.34, 0.16], [0.22, 0.188], [0, 0.195]];
  const cushion = (x, z, sc, c, tuft) => {
    k.lathe(null, pouf.map(([r, y]) => [r * sc, y * sc]), x, 0, z, { seg: 40, color: c });
    const top = 0.195 * sc;
    const tl = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2 + 0.2;
      tl.push([[x + Math.cos(a) * 0.03, top + 0.004, z + Math.sin(a) * 0.03], [x + Math.cos(a) * 0.2 * sc, top - 0.006 * sc, z + Math.sin(a) * 0.2 * sc]]);
    }
    if (tuft) k.segments(null, tl, { color: c, width: 0.9 });
    k.sphere(null, 0.02, x, top, z, { scale: [1, 0.5, 1], color: c });
  };
  cushion(0.15, 0.55, 1, undefined, false);
  cushion(1.0, 1.3, 0.85, 'accent', true);

  const hp = k.group(null, 0.15, 0.19, 0.55, -0.4);
  [-1, 1].forEach((s) => {
    k.cyl(hp, 0.048, 0.048, 0.038, s > 0 ? 0.104 : -0.066, 0.052, 0, { rz: PI / 2, seg: 24 }); // rz: extends towards -x
    k.torus(hp, 0.032, 0.011, s * 0.06, 0.052, 0, { ry: PI / 2, color: 'accent' });
    k.tube(hp, [[s * 0.1, 0.052, 0], [s * 0.112, 0.07, 0], [s * 0.11, 0.1, 0]], 0.006, { color: 'ink' });
  });
  k.torus(hp, 0.11, 0.009, 0, 0.1, 0, { arc: PI });
  k.tube(hp, [[-0.07, 0.185, 0], [0, 0.205, 0], [0.07, 0.185, 0]], 0.014, { color: 'ink' });
  k.pick(hp, { name: 'DJ headphones', desc: "For cueing up the next record before this one runs out. Also great for not hearing 'quick question?'" });
  // headphone cable trailing off the cushion
  k.line(null, [[0.0, 0.22, 0.62], [-0.08, 0.17, 0.82], [-0.12, 0.05, 0.9], [-0.05, 0.006, 1.05], [0.15, 0.006, 1.08], [0.25, 0.006, 0.98]], { color: 'ink', width: 1 });

  [[0.55, 1.75, 0.4, 'accent'], [0.7, 1.86, -0.3, null]].forEach(([x, z, ry, c]) => {
    const t = k.group(null, x, 0.002, z, ry);
    k.box(t, 0.1, 0.016, 0.064, 0, 0, 0, { color: c });
    ringH(t, -0.022, 0.019, 0, 0.011, { color: 'ink', width: 0.8 }, 16);
    ringH(t, 0.022, 0.019, 0, 0.011, { color: 'ink', width: 0.8 }, 16);
  });

  /* =====================================================================
   * 6. Vinyl crates along the right wall
   * ===================================================================== */
  const crate = (parent, x, y, z, ry, color, full) => {
    const c = k.group(parent, x, y, z, ry);
    const W = 0.36, H = 0.3, t = 0.015;
    k.box(c, W, t, W, 0, 0, 0, { color });
    [-1, 1].forEach((s) => {
      k.box(c, W, H - t, t, 0, t, s * (W / 2 - t / 2), { color });
      k.box(c, t, H - t, W - 2 * t - 0.002, s * (W / 2 - t / 2), t, 0, { color });
    });
    // handle slots + side slats
    const fzz = W / 2 + 0.003;
    k.line(c, [[-0.06, H - 0.07, fzz], [0.06, H - 0.07, fzz], [0.06, H - 0.04, fzz], [-0.06, H - 0.04, fzz]], { closed: true, color, width: 1 });
    const slats = [];
    for (let i = 0; i < 5; i++) { const xx = -0.12 + i * 0.06; slats.push([[xx, 0.04, fzz], [xx, H - 0.1, fzz]]); }
    for (let i = 0; i < 5; i++) { const zz = -0.12 + i * 0.06; slats.push([[W / 2 + 0.003, 0.04, zz], [W / 2 + 0.003, H - 0.1, zz]]); }
    k.segments(c, slats, { color, width: 0.8 });
    // records inside
    const rh = full ? 0.318 : 0.27, rd = 0.24, rz = -0.04;
    k.box(c, 0.318, rh, rd, 0, t + 0.002, rz, { color: 'ink' });
    const tops = [];
    for (let zz = rz - rd / 2 + 0.01; zz < rz + rd / 2; zz += 0.011 + k.rand() * 0.006) tops.push([[-0.158, t + rh + 0.004, zz], [0.158, t + rh + 0.004, zz]]);
    k.segments(c, tops, { color: 'ink', width: 0.7 });
    if (full) {
      const lean = k.group(c, 0, t + 0.002, 0.15);
      lean.rotation.x = -0.2;
      k.box(lean, 0.31, 0.31, 0.01, 0, 0, 0, { color: 'accent' });
      coverArt(lean, 6, 0.008);
    }
    return c;
  };
  // stack sits on open floor, well forward of the cube shelf so the corner reads cleanly
  crate(null, 2.74, 0, -0.62, 0.04, undefined, false);
  crate(null, 2.74, 0.302, -0.62, -0.03, 'accent', true);
  const dig = crate(null, 2.72, 0, 0.4, -0.12, undefined, true);
  k.pick(dig, { name: 'Record crate', desc: 'Crate digging counts as research. Every sleeve in here has inspired at least one brand palette.' });

  /* =====================================================================
   * 7. Right wall: record ledges, framed record, neon "side B"
   * ===================================================================== */
  // display ledges: a few covers each, turned ~32° towards the room so the art reads from the front
  const LD = 0.24;                                     // ledge depth (deep enough for angled sleeves)
  const ledge = (y, z0, z1) => {
    const L = z1 - z0, zc = (z0 + z1) / 2;
    k.box(null, LD, 0.025, L, right - 0.003 - LD / 2, y, zc, { color: 'ink' });
    k.box(null, 0.014, 0.05, L, right - 0.003 - LD + 0.007, y + 0.02, zc, { color: 'ink' });
    [z0 + 0.12, z1 - 0.12].forEach((bz) => k.box(null, 0.18, 0.08, 0.02, right - 0.093, y - 0.08, bz, { color: 'ink' }));
  };
  const CA = 0.56;                                     // turn towards +z (the room)
  const cover = (y, z, v, color) => {
    const o = k.group(null, right - 0.125, y, z, -PI / 2 + CA);
    const inner = k.group(o, 0, 0, 0);
    inner.rotation.x = -0.08;
    k.box(inner, 0.31, 0.31, 0.012, 0, 0, 0, { color });
    coverArt(inner, v, 0.009);
  };
  const L1 = 1.15, L2 = 1.7;
  ledge(L1, -1.75, 0.3);
  ledge(L2, -1.2, 0.35);
  [[-1.42, 'ink', 0], [-0.92, undefined, 3], [-0.42, 'accent', 2], [0.08, undefined, 5]].forEach(([z, c, v]) => cover(L1 + 0.028, z, v, c));
  [[-0.9, undefined, 7], [-0.38, 'ink', 4], [0.14, 'accent', 6]].forEach(([z, c, v]) => cover(L2 + 0.028, z, v, c));

  // framed first-pressing record
  const fr = k.group(null, right - 0.001, 1.3, 1.2, -PI / 2);
  k.box(fr, 0.46, 0.56, 0.035, 0, 0, 0.02, { color: 'ink' });
  const fzf = 0.0385;
  rectV(fr, -0.2, 0.04, 0.2, 0.52, fzf, { color: 'ink', width: 0.8 });
  [0.15, 0.13, 0.11, 0.09].forEach((r, i) => ringV(fr, 0, 0.31, fzf, r, { color: i ? 'ink' : 'accent', width: i ? 0.7 : 1.3 }, 56));
  ringV(fr, 0, 0.31, fzf, 0.045, { color: 'accent', width: 1.1 });
  ringV(fr, 0, 0.31, fzf, 0.006, { color: 'ink', width: 1 }, 10);
  k.text(fr, 'first client · 2019', 0, 0.1, fzf, { size: 0.022, font: 'mono', color: 'ink' });


  /* =====================================================================
   * 9. Cube shelf of records (back-right corner) with a lava lamp on top
   * ===================================================================== */
  const kx = k.group(null, 2.55, 0, -2.33);
  const KW = 0.77, KH = 1.47, KD = 0.39, kt = 0.035, dv = 0.016;
  const cellH = (KH - 2 * kt - 3 * dv) / 4, cellW = (KW - 2 * kt - dv) / 2;
  k.box(kx, KW, kt, KD, 0, 0, 0, { color: 'ink' });
  k.box(kx, KW, kt, KD, 0, KH - kt, 0, { color: 'ink' });
  [-1, 1].forEach((sx) => k.box(kx, kt, KH - 2 * kt, KD, sx * (KW / 2 - kt / 2), kt, 0, { color: 'ink' }));
  k.box(kx, dv, KH - 2 * kt, KD - 0.012, 0, kt, -0.004, { color: 'ink' });
  for (let i = 1; i < 4; i++) k.box(kx, KW - 2 * kt - 0.002, dv, KD - 0.012, 0, kt + i * (cellH + dv) - dv, -0.004, { color: 'ink' });
  k.box(kx, KW - 0.02, KH - 0.02, 0.01, 0, 0.01, -KD / 2 + 0.012, { color: 'ink' });
  const spines = [], spinesA = [];
  const cells = ['rec', 'rec', 'rec', 'cover', 'half', 'rec', 'cover', 'rec'];
  cells.forEach((kind, idx) => {
    const r = Math.floor(idx / 2), cxx = (idx % 2 ? 1 : -1) * (dv / 2 + cellW / 2);
    const y0 = kt + r * (cellH + dv) + 0.002;
    if (kind === 'cover') {
      const cv = k.group(kx, cxx, y0, 0.12);
      cv.rotation.x = -0.12;
      k.box(cv, 0.31, 0.31, 0.012, 0, 0, 0, { color: r === 1 ? 'accent' : undefined });
      coverArt(cv, r === 1 ? 7 : 3, 0.009);
      return;
    }
    const bw = kind === 'half' ? 0.16 : 0.31;
    const bx = kind === 'half' ? cxx - cellW / 2 + 0.01 + bw / 2 : cxx;
    k.box(kx, bw, 0.315, 0.32, bx, y0, -0.01, { color: 'ink' });
    for (let x = bx - bw / 2 + 0.006; x < bx + bw / 2 - 0.004; x += 0.007 + k.rand() * 0.009) {
      (k.rand() < 0.12 ? spinesA : spines).push([[x, y0 + 0.004, 0.153], [x, y0 + 0.31, 0.153]]);
    }
    if (kind === 'half') {
      const lean = k.group(kx, bx + bw / 2 + 0.01, y0, -0.01);
      lean.rotation.z = -0.38;
      k.box(lean, 0.012, 0.31, 0.31, 0.006, 0, 0, { color: 'accent' });
    }
  });
  k.segments(kx, spines, { color: 'ink', width: 0.75 });
  k.segments(kx, spinesA, { color: 'accent', width: 0.85 });
  // lava lamp
  const ll = k.group(kx, 0.18, KH + 0.002, 0);
  k.lathe(ll, [[0, 0], [0.07, 0], [0.045, 0.13], [0, 0.13]], 0, 0, 0, { color: 'accent' });
  k.lathe(ll, [[0.045, 0], [0.065, 0.1], [0.05, 0.25], [0.025, 0.3], [0, 0.3]], 0, 0.13, 0, { seg: 28 });
  k.lathe(ll, [[0.025, 0], [0.035, 0.06], [0, 0.07]], 0, 0.43, 0, { color: 'accent' });
  k.sphere(ll, 0.025, 0.0, 0.22, 0.0, { scale: [1, 1.3, 1], color: 'accent' });
  k.sphere(ll, 0.016, 0.012, 0.34, 0.0, { color: 'accent' });
  // a few loose sleeves on top
  k.box(kx, 0.31, 0.012, 0.31, -0.16, KH + 0.002, 0.0, { ry: 0.12, color: 'accent' });
  k.box(kx, 0.31, 0.012, 0.31, -0.18, KH + 0.016, 0.01, { ry: -0.1, color: 'ink' });

  /* =====================================================================
   * 10. Drum kit (front-left)
   * ===================================================================== */
  const dk = k.group(null, -1.85, 0, 1.6, 0.42);
  const tripod = (p, x, z, hub, spread, rot = 0) => {
    const f = [0, 1, 2].map((i) => { const a = rot + (i / 3) * PI * 2; return [x + Math.cos(a) * spread, 0.006, z + Math.sin(a) * spread]; });
    k.tube(p, [f[0], [x, hub, z], f[1]], 0.007, { straight: true, color: 'ink' });
    k.tube(p, [[x, hub, z], f[2]], 0.007, { straight: true, color: 'ink' });
  };
  const cymbal = (p, x, y, z, R, o = {}) => k.lathe(p, [[0.008, 0.024], [0.03, 0.02], [0.05, 0.01], [R, 0], [R, -0.003], [0.05, 0.005], [0.03, 0.013], [0.008, 0.016]], x, y, z, { seg: 40, color: 'accent', ...o });
  // kick drum
  k.cyl(dk, 0.25, 0.25, 0.36, 0, 0.27, -0.18, { rx: PI / 2, seg: 44 });
  [-0.18, 0.18].forEach((z) => k.torus(dk, 0.252, 0.014, 0, 0.27, z, { color: 'ink' }));
  ringV(dk, 0, 0.27, 0.186, 0.2, { width: 0.9 }, 48);
  k.text(dk, 'achme', 0, 0.3, 0.187, { size: 0.075, color: 'accent' });
  ringV(dk, 0.1, 0.16, 0.186, 0.045, { width: 1 }, 24);
  [-1, 1].forEach((sx) => k.tube(dk, [[sx * 0.2, 0.15, 0.1], [sx * 0.3, 0.006, 0.2]], 0.007, { straight: true, color: 'ink' }));
  // rack tom
  const tom = k.group(dk, 0.12, 0.6, -0.06);
  tom.rotation.x = -0.35;
  k.cyl(tom, 0.12, 0.12, 0.15, 0, 0, 0, { seg: 32 });
  k.torus(tom, 0.122, 0.009, 0, 0.15, 0, { rx: PI / 2, color: 'ink' });
  k.tube(dk, [[0.04, 0.5, -0.08], [0.1, 0.62, -0.06]], 0.01, { straight: true, color: 'ink' });
  // floor tom
  k.cyl(dk, 0.16, 0.16, 0.34, 0.5, 0.14, -0.34, { seg: 32 });
  k.torus(dk, 0.162, 0.01, 0.5, 0.48, -0.34, { rx: PI / 2, color: 'ink' });
  [0.5, 2.6, 4.4].forEach((a) => k.tube(dk, [[0.5 + Math.cos(a) * 0.165, 0.3, -0.34 + Math.sin(a) * 0.165], [0.5 + Math.cos(a) * 0.24, 0.006, -0.34 + Math.sin(a) * 0.24]], 0.007, { straight: true, color: 'ink' }));
  // snare on its stand
  k.cyl(dk, 0.17, 0.17, 0.12, -0.38, 0.5, -0.38, { seg: 36 });
  k.torus(dk, 0.172, 0.01, -0.38, 0.62, -0.38, { rx: PI / 2, color: 'ink' });
  k.tube(dk, [[-0.38, 0.5, -0.38], [-0.38, 0.24, -0.38]], 0.009, { straight: true, color: 'ink' });
  tripod(dk, -0.38, -0.38, 0.24, 0.2, 0.3);
  k.tube(dk, [[-0.5, 0.635, -0.28], [-0.2, 0.64, -0.47]], 0.006, { straight: true, color: 'ink' });
  k.tube(dk, [[-0.52, 0.635, -0.35], [-0.22, 0.64, -0.26]], 0.006, { straight: true, color: 'ink' });
  // hi-hat
  k.tube(dk, [[-0.72, 0.3, -0.12], [-0.72, 0.98, -0.12]], 0.008, { straight: true, color: 'ink' });
  tripod(dk, -0.72, -0.12, 0.3, 0.22, 0.9);
  cymbal(dk, -0.72, 0.84, -0.12, 0.17);
  cymbal(dk, -0.72, 0.872, -0.12, 0.17);
  // crash on a boom stand
  k.tube(dk, [[0.62, 0.3, 0.12], [0.62, 1.02, 0.12]], 0.009, { straight: true, color: 'ink' });
  tripod(dk, 0.62, 0.12, 0.3, 0.24, 0.2);
  k.tube(dk, [[0.62, 1.02, 0.12], [0.42, 1.17, 0.0]], 0.008, { straight: true, color: 'ink' });
  cymbal(dk, 0.42, 1.17, 0.0, 0.22, { rx: 0.25, rz: 0.22 });
  // throne
  k.cyl(dk, 0.17, 0.16, 0.07, 0.0, 0.47, -0.72, { color: 'ink', seg: 28 });
  k.tube(dk, [[0.0, 0.47, -0.72], [0.0, 0.22, -0.72]], 0.012, { straight: true, color: 'ink' });
  tripod(dk, 0.0, -0.72, 0.22, 0.22, 0.5);
  k.pick(dk, { name: 'Drum kit', desc: 'Small kit, big feelings. Strictly for after six, or right after a client says yes.' });

  /* =====================================================================
   * 11. Flight case side table with a mug and a sleeve stack
   * ===================================================================== */
  const fc = k.group(null, 1.45, 0, 0.15, -0.25);
  k.box(fc, 0.62, 0.42, 0.42, 0, 0, 0, { r: 0.012, color: 'ink' });
  const trims = [];
  [0.04, 0.3, 0.385].forEach((y) => trims.push([[-0.31, y, 0.213], [0.31, y, 0.213]], [[0.313, y, -0.21], [0.313, y, 0.21]]));
  k.segments(fc, trims, { color: 'ink', width: 0.9 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => k.box(fc, 0.055, 0.05, 0.055, sx * 0.29, 0.378, sz * 0.19, { r: 0.008, color: 'ink' }));
  [-0.16, 0.16].forEach((x) => k.box(fc, 0.05, 0.05, 0.02, x, 0.275, 0.213, { r: 0.006, color: 'accent' }));
  k.tube(fc, [[0.315, 0.22, -0.08], [0.345, 0.24, -0.06], [0.345, 0.24, 0.06], [0.315, 0.22, 0.08]], 0.009, { color: 'ink' });
  k.text(fc, 'ACHME · HANDLE WITH CARE', 0, 0.16, 0.214, { size: 0.022, font: 'mono', color: 'ink' });
  k.box(fc, 0.31, 0.012, 0.31, -0.08, 0.422, -0.02, { ry: 0.2 });
  k.box(fc, 0.31, 0.012, 0.31, -0.06, 0.436, 0.0, { ry: -0.15, color: 'accent' });
  const mug = k.group(fc, 0.19, 0.422, 0.08);
  k.lathe(mug, [[0, 0], [0.042, 0], [0.046, 0.1], [0.04, 0.1], [0.036, 0.01], [0, 0.01]], 0, 0, 0);
  k.torus(mug, 0.025, 0.006, 0.05, 0.05, 0);
  k.line(null, [[1.614, 0.56, 0.275], [1.64, 0.63, 0.275], [1.6, 0.7, 0.275], [1.63, 0.77, 0.275]], { width: 1 }); // steam

  /* =====================================================================
   * 12. Boombox on the floor (front)
   * ===================================================================== */
  const bx2 = k.group(null, -0.05, 0, 2.2, 0.18);
  k.box(bx2, 0.56, 0.28, 0.15, 0, 0.004, 0, { r: 0.02, color: 'ink' });
  const bz = 0.077;
  [-0.175, 0.175].forEach((x) => {
    k.torus(bx2, 0.072, 0.009, x, 0.13, bz, {});
    ringV(bx2, x, 0.13, bz + 0.003, 0.05, { width: 0.9 }, 32);
    k.sphere(bx2, 0.022, x, 0.13, bz - 0.006, { scale: [1, 1, 0.5], color: 'accent' });
  });
  rectV(bx2, -0.075, 0.055, 0.075, 0.16, bz + 0.003, { width: 1.1, color: 'ink' });
  ringV(bx2, -0.03, 0.105, bz + 0.003, 0.014, { width: 0.9, color: 'ink' }, 18);
  ringV(bx2, 0.03, 0.105, bz + 0.003, 0.014, { width: 0.9, color: 'ink' }, 18);
  k.line(bx2, [[-0.25, 0.235, bz + 0.003], [0.25, 0.235, bz + 0.003]], { color: 'ink', width: 0.9 });
  k.text(bx2, '♪ FM · AM · TAPE', -0.12, 0.255, bz + 0.003, { size: 0.016, font: 'mono', color: 'ink' });
  for (let i = 0; i < 4; i++) k.box(bx2, 0.035, 0.015, 0.03, -0.06 + i * 0.04, 0.282, -0.03, { color: i === 0 ? 'accent' : 'ink' });
  k.tube(bx2, [[-0.21, 0.284, 0.0], [-0.19, 0.36, 0.0], [0.19, 0.36, 0.0], [0.21, 0.284, 0.0]], 0.011, { color: 'ink' });
  k.line(bx2, [[0.25, 0.284, -0.04], [0.33, 0.62, -0.1]], { color: 'ink', width: 1.3 });

  /* =====================================================================
   * 8. Floor plant (front-right corner)
   * ===================================================================== */
  const pl = k.group(null, 2.6, 0, 2.2);
  k.lathe(pl, [[0, 0], [0.13, 0], [0.17, 0.36], [0.15, 0.36], [0, 0.34]], 0, 0, 0, { color: 'accent' });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2 + k.rand() * 0.5;
    const h = 0.55 + k.rand() * 0.55;
    const ex = Math.cos(a) * 0.3, ez = Math.sin(a) * 0.3;
    k.line(pl, [[0, 0.34, 0], [ex * 0.4, 0.34 + h * 0.65, ez * 0.4], [ex * 0.75, 0.34 + h, ez * 0.75]], { width: 1.1 });
    // leaf outline at the tip
    const lx = ex * 0.75, ly = 0.34 + h, lz = ez * 0.75;
    const dx = Math.cos(a) * 0.16, dz = Math.sin(a) * 0.16, px2 = -Math.sin(a) * 0.06, pz2 = Math.cos(a) * 0.06;
    k.line(pl, [[lx, ly, lz], [lx + dx * 0.5 + px2, ly + 0.04, lz + dz * 0.5 + pz2], [lx + dx, ly - 0.03, lz + dz], [lx + dx * 0.5 - px2, ly - 0.02, lz + dz * 0.5 - pz2]], { closed: true, width: 1.1 });
  }
}
