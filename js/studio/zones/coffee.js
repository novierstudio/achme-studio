/* Coffee corner — back-left of the studio (back wall + left wall).
 * A kitchenette run along the back wall (pink retro fridge, espresso machine, grinder,
 * pour-over station, sink, dish rack, toaster, cake stand), upper cabinets + open shelves,
 * a chalk menu, a window seat on the left wall, a bistro table under a pendant lamp,
 * milk crates, an A-frame sign, sacks of beans on a pallet, bins and a big plant.
 * Local frame: origin = footprint centre on the floor, +x right, +y up, +z towards the viewer.
 * Back wall surface at z = -depth/2 (-2.8), left wall surface at x = -width/2 (-3.2).
 * The front-centre (z > 1.6, |x| < 1) is kept open so the corner reads from the overview.
 *
 * Ink families: pink (zone) = coffee gear & the fridge, slate = casework & metal,
 * orange (accent) = stools, crates, toaster & highlights, brown = beans, bread & cake.
 */
export default function build(kit, zone) {
  /* Ink batching: every k.line / k.segments call is collected per (parent, colour,
   * width, opacity) and flushed as ONE LineSegments2 to keep draw calls low.
   * Batches inside a pickable are flushed before it is registered. */
  const k = Object.create(kit);
  const batches = new Map();
  const addInk = (parent, pairs, o, defWidth) => {
    const par = parent || kit.root;
    const w0 = o.width ?? defWidth;
    const w = w0 < 1.15 ? 1.0 : w0 < 1.5 ? 1.3 : w0 < 2.2 ? 1.8 : 2.8; // few widths = few draw calls
    const op = o.opacity ?? 1;
    const key = `${par.uuid}|${o.color ?? ''}|${w}|${op}`;
    if (!batches.has(key)) batches.set(key, { par, o: { color: o.color, width: w, opacity: op }, pairs: [] });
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
    const p = o.closed ? [...pts, pts[0]] : pts;
    const pairs = [];
    for (let i = 0; i < p.length - 1; i++) pairs.push([p[i], p[i + 1]]);
    addInk(parent, pairs, o, 1.3);
  };
  k.pick = (obj, info) => { flush(obj); return kit.pick(obj, info); };

  const PI = Math.PI;
  const back = -zone.depth / 2;   // -2.8
  const left = -zone.width / 2;   // -3.2

  const P = null;          // zone pink
  const O = 'accent';      // orange
  const M = '#495057';     // slate: casework, metal
  const B = '#a0682f';     // brown: beans, bread, cake
  const GREEN = '#2f9e44';

  /* ---- little ink helpers (return segment pairs / point lists) ---- */
  const rectXY = (x0, y0, x1, y1, z) => [[[x0, y0, z], [x1, y0, z]], [[x1, y0, z], [x1, y1, z]], [[x1, y1, z], [x0, y1, z]], [[x0, y1, z], [x0, y0, z]]];
  const rectXZ = (x0, z0, x1, z1, y) => [[[x0, y, z0], [x1, y, z0]], [[x1, y, z0], [x1, y, z1]], [[x1, y, z1], [x0, y, z1]], [[x0, y, z1], [x0, y, z0]]];
  const rectYZ = (y0, z0, y1, z1, x) => [[[x, y0, z0], [x, y0, z1]], [[x, y0, z1], [x, y1, z1]], [[x, y1, z1], [x, y1, z0]], [[x, y1, z0], [x, y0, z0]]];
  const circXY = (cx, cy, z, r, n = 24) => Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; });
  const circXZ = (cx, y, cz, r, n = 24) => Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2; return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]; });
  const circYZ = (x, cy, cz, r, n = 24) => Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2; return [x, cy + Math.sin(a) * r, cz + Math.cos(a) * r]; });
  const steam = (x, y, z, h = 0.24, phase = 0) => Array.from({ length: 7 }, (_, i) => [x + Math.sin(i * 1.3 + phase) * 0.018, y + (i / 6) * h, z]);

  const top = 0.9; // worktop height

  /* ================================================================
   * Counter run along the back wall
   * ================================================================ */
  const cx0 = -2.38, cx1 = 1.22, cw = cx1 - cx0, ccx = (cx0 + cx1) / 2;
  const cz = back + 0.33;              // cabinet centre: back at -2.77, front at -2.17
  const cf = cz + 0.3;                 // cabinet front face
  k.box(null, cw - 0.04, 0.1, 0.52, ccx, 0, cz - 0.03, { color: M });               // recessed plinth
  k.box(null, cw, 0.75, 0.6, ccx, 0.1, cz, { color: M });                           // cabinets
  k.box(null, cw + 0.04, 0.05, 0.655, ccx, top - 0.05, back + 0.3425, { color: M, r: 0.008 }); // worktop
  {
    const s = [];
    const fz = cf + 0.003;
    for (let i = 1; i < 6; i++) s.push([[cx0 + 0.6 * i, 0.12, fz], [cx0 + 0.6 * i, top - 0.06, fz]]); // door seams
    s.push([[cx0 + 0.6, 0.35, fz], [cx0 + 1.2, 0.35, fz]], [[cx0 + 0.6, 0.6, fz], [cx0 + 1.2, 0.6, fz]]); // drawers
    k.segments(null, s, { color: M, width: 1 });
    // handles: doors get a vertical bar near the seam, drawers a horizontal one
    [[0, 0.24], [2, -0.24], [3, 0.24], [4, -0.24], [5, -0.24]].forEach(([i, dx]) => k.box(null, 0.018, 0.12, 0.02, cx0 + 0.3 + 0.6 * i + dx, 0.66, cf + 0.01, { color: P }));
    [0.22, 0.47, 0.72].forEach((y) => k.box(null, 0.14, 0.018, 0.02, cx0 + 0.9, y, cf + 0.01, { color: P }));
  }

  /* subway-tile splashback between worktop and shelves */
  {
    const s = [], z = back + 0.003, x0 = cx0, x1 = 0.55, th = 0.075, tw = 0.15;
    for (let r = 0; r <= 8; r++) s.push([[x0, top + r * th, z], [x1, top + r * th, z]]);
    for (let r = 0; r < 8; r++) {
      for (let x = x0 + (r % 2 ? tw / 2 : tw); x < x1 - 0.01; x += tw) s.push([[x, top + r * th, z], [x, top + (r + 1) * th, z]]);
    }
    k.segments(null, s, { color: M, width: 0.8, opacity: 0.32 });
  }

  /* ---- PICK: espresso machine ---- */
  const em = k.group(null, -1.98, top, back + 0.33);
  k.box(em, 0.52, 0.05, 0.48, 0, 0, 0, { color: M, r: 0.012 });                  // drip-tray base
  k.box(em, 0.48, 0.42, 0.36, 0, 0.05, -0.05, { r: 0.035 });                     // body
  k.box(em, 0.5, 0.03, 0.38, 0, 0.47, -0.05, { color: M, r: 0.01 });             // cup-warmer top
  k.cyl(em, 0.045, 0.045, 0.02, 0, 0.33, 0.13, { rx: PI / 2, color: M });        // pressure gauge
  [-0.11, 0.11].forEach((x) => {
    k.box(em, 0.08, 0.06, 0.06, x, 0.2, 0.15, { color: M, r: 0.01 });           // group-head block
    k.cyl(em, 0.04, 0.042, 0.035, x, 0.17, 0.17, { color: M });                  // group head
  });
  k.cyl(em, 0.036, 0.03, 0.03, -0.11, 0.14, 0.17, { color: M });                 // portafilter basket
  k.tube(em, [[-0.11, 0.155, 0.2], [-0.11, 0.15, 0.34]], 0.011, { straight: true, color: 'ink' }); // handle
  k.lathe(em, [[0, 0], [0.026, 0], [0.032, 0.055], [0.028, 0.055], [0.022, 0.006], [0, 0.006]], -0.11, 0.05, 0.17, { color: O }); // cup
  k.tube(em, [[0.2, 0.33, 0.12], [0.25, 0.28, 0.19], [0.27, 0.16, 0.22], [0.27, 0.1, 0.22]], 0.008, { color: M });   // steam wand
  k.tube(em, [[-0.2, 0.33, 0.12], [-0.24, 0.3, 0.18], [-0.25, 0.2, 0.2]], 0.007, { color: M });                      // hot water
  [-0.19, 0.19].forEach((x) => k.cyl(em, 0.022, 0.022, 0.03, x, 0.5, 0.07, { color: O }));                          // knobs
  [[-0.08, -0.12], [0.08, -0.1]].forEach(([x, z]) => k.lathe(em, [[0, 0], [0.026, 0], [0.032, 0.05], [0.028, 0.05], [0.022, 0.006], [0, 0.006]], x, 0.5, z, { color: P }));
  {
    const s = [];
    // gauge needle + ticks
    s.push([[0, 0.33, 0.153], [0.028, 0.345, 0.153]]);
    for (let i = 0; i < 5; i++) { const a = PI * 0.9 - i * PI * 0.2; s.push([[Math.cos(a) * 0.032, 0.33 + Math.sin(a) * 0.032, 0.153], [Math.cos(a) * 0.04, 0.33 + Math.sin(a) * 0.04, 0.153]]); }
    // drip-tray grille
    for (let x = -0.22; x <= 0.221; x += 0.04) s.push([[x, 0.052, 0.14], [x, 0.052, 0.23]]);
    // panel seam
    s.push([[-0.24, 0.27, 0.133], [0.24, 0.27, 0.133]]);
    k.segments(em, s, { color: M, width: 1 });
    k.text(em, 'achme', 0, 0.42, 0.135, { size: 0.03, font: 'sans', weight: 700 });
  }
  k.pick(em, { name: 'Espresso machine', desc: "The most important tool in the studio. Don't tell the computers.", sound: 'hiss' });
  // steam from the warming cups and the wand (decor on the zone root)
  k.line(null, steam(-2.06, top + 0.58, back + 0.21, 0.26, 0), { width: 1.1, opacity: 0.8 });
  k.line(null, steam(-1.9, top + 0.57, back + 0.23, 0.2, 2), { width: 1.1, opacity: 0.8 });

  /* knock box + tamping mat */
  k.cyl(null, 0.055, 0.05, 0.1, -1.62, top, back + 0.53, { color: M });
  k.tube(null, [[-1.675, top + 0.085, back + 0.53], [-1.565, top + 0.085, back + 0.53]], 0.007, { straight: true, color: M });
  k.box(null, 0.13, 0.01, 0.12, -1.62, top, back + 0.3, { color: O, r: 0.004 });
  k.cyl(null, 0.029, 0.029, 0.02, -1.62, top + 0.01, back + 0.3, { color: M });
  k.lathe(null, [[0, 0], [0.012, 0], [0.012, 0.04], [0.02, 0.06], [0.0, 0.075]], -1.62, top + 0.03, back + 0.3, { color: 'ink' });

  /* ---- PICK: grinder ---- */
  const gr = k.group(null, -1.38, top, back + 0.3);
  k.box(gr, 0.18, 0.04, 0.26, 0, 0, 0.02, { color: M, r: 0.01 });
  k.box(gr, 0.16, 0.3, 0.18, 0, 0.04, -0.02, { r: 0.025 });
  k.cyl(gr, 0.07, 0.07, 0.04, 0, 0.34, -0.02, { color: M });                    // burr collar
  k.lathe(gr, [[0.045, 0], [0.105, 0.2], [0.098, 0.2], [0.04, 0.012], [0, 0.012]], 0, 0.38, -0.02); // hopper
  k.cyl(gr, 0.108, 0.108, 0.018, 0, 0.58, -0.02, { color: M });                 // lid
  k.box(gr, 0.05, 0.035, 0.05, 0, 0.16, 0.085, { color: M });                   // chute
  k.lathe(gr, [[0, 0], [0.032, 0], [0.034, 0.05], [0.03, 0.05], [0.028, 0.004], [0, 0.004]], 0, 0.04, 0.1, { color: M }); // dosing cup
  k.line(gr, circYZ(0.082, 0.24, -0.02, 0.035, 18), { closed: true, color: M, width: 1.1 });       // dial
  {
    const s = [];
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.02 + (i % 3) * 0.022; s.push([[Math.cos(a) * r - 0.004, 0.5, Math.sin(a) * r - 0.02], [Math.cos(a) * r + 0.004, 0.5, Math.sin(a) * r - 0.02]]); }
    k.segments(gr, s, { color: B, width: 3 }); // beans in the hopper
  }
  k.pick(gr, { name: 'Grinder', desc: 'Dialled in every morning. 18 grams in, 36 out, no exceptions.' });

  /* ---- pour-over station: bag of beans, scale, carafe + dripper ---- */
  k.box(null, 0.1, 0.17, 0.065, -1.17, top, back + 0.2, { color: O, r: 0.006 });
  k.box(null, 0.1, 0.03, 0.03, -1.17, top + 0.168, back + 0.2, { color: O });
  k.line(null, [[-1.205, top + 0.06, back + 0.235], [-1.135, top + 0.06, back + 0.235], [-1.135, top + 0.12, back + 0.235], [-1.205, top + 0.12, back + 0.235]], { closed: true, color: O, width: 1 });
  k.text(null, 'beans', -1.17, top + 0.09, back + 0.236, { size: 0.02, color: O });
  k.box(null, 0.17, 0.022, 0.17, -0.97, top, back + 0.42, { color: M, r: 0.006 });   // scale
  k.segments(null, rectXZ(-1.02, back + 0.485, -0.92, back + 0.5, top + 0.023), { color: M, width: 1 });
  k.lathe(null, [[0, 0], [0.065, 0], [0.07, 0.05], [0.046, 0.11], [0.04, 0.14], [0.052, 0.16], [0.046, 0.163], [0, 0.15]], -0.97, top + 0.022, back + 0.4, { color: P }); // carafe
  k.lathe(null, [[0, 0], [0.036, 0], [0.04, 0.01], [0.078, 0.088], [0.073, 0.092], [0.035, 0.02], [0, 0.02]], -0.97, top + 0.18, back + 0.4, { color: P }); // dripper
  k.tube(null, [[-0.9, top + 0.25, back + 0.4], [-0.87, top + 0.23, back + 0.4], [-0.885, top + 0.2, back + 0.4]], 0.006, { color: P });
  k.line(null, circXZ(-0.97, top + 0.245, back + 0.4, 0.055, 18), { closed: true, color: B, width: 1.2 }); // grounds bloom
  k.segments(null, [[[-0.995, top + 0.245, back + 0.4], [-0.945, top + 0.245, back + 0.4]]], { color: B, width: 2.4 });
  k.segments(null, [0.05, 0.08, 0.11].map((y) => [[-1.03, top + 0.022 + y, back + 0.465], [-0.91, top + 0.022 + y, back + 0.465]]), { color: B, width: 0.9, opacity: 0.6 });

  /* ---- PICK: gooseneck kettle ---- */
  const kt = k.group(null, -0.62, top, back + 0.38);
  k.cyl(kt, 0.085, 0.09, 0.02, 0, 0, 0, { color: M });                            // base
  k.lathe(kt, [[0, 0], [0.084, 0], [0.09, 0.02], [0.088, 0.12], [0.064, 0.16], [0.034, 0.17], [0, 0.17]], 0, 0.02, 0, { color: 'ink' });
  k.sphere(kt, 0.016, 0, 0.2, 0, { color: P });
  k.tube(kt, [[-0.07, 0.05, 0], [-0.13, 0.08, 0], [-0.155, 0.15, 0], [-0.19, 0.2, 0], [-0.22, 0.195, 0]], 0.008, { color: 'ink' }); // gooseneck
  k.tube(kt, [[0.075, 0.15, 0], [0.14, 0.15, 0], [0.15, 0.09, 0], [0.085, 0.045, 0]], 0.011, { color: 'ink' });                       // handle
  k.line(kt, circXZ(0, 0.08, 0, 0.0905, 24), { closed: true, color: P, width: 1.1 });
  k.pick(kt, { name: 'Gooseneck kettle', desc: 'For pour-overs on slow Fridays. 94°C, always.' });

  /* ---- sink + tap + soap + sponge ---- */
  k.box(null, 0.52, 0.012, 0.42, -0.2, top + 0.001, back + 0.34, { color: M });
  k.segments(null, [
    ...rectXZ(-0.42, back + 0.19, 0.02, back + 0.5, top + 0.0145),
    ...rectXZ(-0.39, back + 0.22, -0.01, back + 0.47, top + 0.0145),
    [[-0.42, top + 0.0145, back + 0.19], [-0.39, top + 0.0145, back + 0.22]], [[0.02, top + 0.0145, back + 0.19], [-0.01, top + 0.0145, back + 0.22]],
  ], { color: M, width: 1 });
  k.line(null, circXZ(-0.2, top + 0.0145, back + 0.35, 0.025, 14), { closed: true, color: M, width: 1 });
  k.cyl(null, 0.024, 0.026, 0.04, -0.2, top + 0.013, back + 0.165, { color: M });
  k.tube(null, [[-0.2, top + 0.05, back + 0.165], [-0.2, top + 0.27, back + 0.165], [-0.2, top + 0.32, back + 0.2], [-0.2, top + 0.31, back + 0.27], [-0.2, top + 0.26, back + 0.31]], 0.011, { color: M });
  k.tube(null, [[-0.2, top + 0.075, back + 0.165], [-0.13, top + 0.09, back + 0.165]], 0.006, { straight: true, color: M });
  k.lathe(null, [[0, 0], [0.03, 0], [0.032, 0.11], [0.016, 0.13], [0.01, 0.15], [0, 0.15]], 0.0, top + 0.013, back + 0.17, { color: P });
  k.tube(null, [[0.0, top + 0.16, back + 0.17], [0.0, top + 0.18, back + 0.17], [0.03, top + 0.18, back + 0.17]], 0.006, { straight: true, color: P });
  k.box(null, 0.08, 0.03, 0.05, -0.38, top + 0.013, back + 0.17, { color: O, r: 0.006 });

  /* ---- dish rack ---- */
  k.box(null, 0.3, 0.02, 0.36, 0.28, top, back + 0.34, { color: M, r: 0.005 });
  [0.2, 0.25, 0.3].forEach((x) => k.cyl(null, 0.1, 0.1, 0.012, x, top + 0.12, back + 0.33, { rz: PI / 2, color: P }));
  k.lathe(null, [[0, 0], [0.032, 0], [0.028, 0.1], [0, 0.1]], 0.38, top + 0.02, back + 0.46, { color: M });
  {
    const s = [];
    for (let x = 0.15; x <= 0.42; x += 0.045) [back + 0.18, back + 0.5].forEach((z) => s.push([[x, top + 0.02, z], [x, top + 0.1, z]]));
    s.push([[0.13, top + 0.1, back + 0.18], [0.43, top + 0.1, back + 0.18]], [[0.13, top + 0.1, back + 0.5], [0.43, top + 0.1, back + 0.5]]);
    k.segments(null, s, { color: M, width: 0.9 });
  }

  /* ---- PICK: toaster ---- */
  const ts = k.group(null, 0.66, top, back + 0.33);
  k.box(ts, 0.26, 0.012, 0.15, 0, 0, 0, { color: M });
  k.box(ts, 0.28, 0.19, 0.16, 0, 0.012, 0, { color: O, r: 0.045 });
  [-0.035, 0.035].forEach((z) => k.box(ts, 0.13, 0.11, 0.014, 0, 0.13, z, { color: B, r: 0.012 }));  // toast
  k.box(ts, 0.025, 0.02, 0.04, 0.152, 0.13, 0, { color: M, r: 0.005 });                                 // lever
  k.cyl(ts, 0.018, 0.018, 0.012, 0.08, 0.07, 0.08, { rx: PI / 2, color: M });                          // dial
  k.segments(ts, [
    ...rectXZ(-0.085, -0.048, 0.085, -0.022, 0.204), ...rectXZ(-0.085, 0.022, 0.085, 0.048, 0.204),
    [[-0.1, 0.16, 0.0805], [-0.07, 0.13, 0.0805]], [[-0.085, 0.165, 0.0805], [-0.055, 0.135, 0.0805]],    // chrome glints
  ], { color: O, width: 1 });
  k.segments(ts, [[0.17, 0.003, 0.05], [0.2, 0.003, 0.02], [0.19, 0.003, 0.08], [0.22, 0.003, 0.06]].map(([x, y, z]) => [[x - 0.004, y, z], [x + 0.004, y, z]]), { color: B, width: 2.6 });
  k.pick(ts, { name: 'Toaster', desc: 'Two slots, one setting: slightly too dark. Our best ideas arrive with a faint smell of burnt sourdough.' });

  /* ---- PICK: cake stand ---- */
  const cs = k.group(null, 1.02, top, back + 0.33);
  k.lathe(cs, [[0, 0], [0.09, 0], [0.086, 0.014], [0.022, 0.03], [0.016, 0.15], [0.03, 0.162], [0.15, 0.166], [0.152, 0.18], [0, 0.18]]);
  {
    const R = 0.12, gap = 0.5, pts = [[0, 0]];
    for (let i = 0; i <= 24; i++) { const a = -PI / 2 + gap / 2 + (i / 24) * (PI * 2 - gap); pts.push([Math.cos(a) * R, Math.sin(a) * R]); }
    k.extrude(cs, pts, 0.09, 0, 0.226, 0, { rx: -PI / 2, color: B });             // cake with a slice missing (cut faces the viewer)
    const ring = [];
    for (let i = 0; i <= 24; i++) { const a = -PI / 2 + gap / 2 + (i / 24) * (PI * 2 - gap); ring.push([Math.cos(a) * (R + 0.002), 0.225, -Math.sin(a) * (R + 0.002)]); }
    for (let i = 0; i < ring.length - 1; i++) k.segments(cs, [[ring[i], ring[i + 1]]], { color: P, width: 1.6 });   // jam layer
    k.segments(cs, [[[0, 0.225, 0], ring[0]], [[0, 0.225, 0], ring[ring.length - 1]]], { color: P, width: 1.6 });
    // frosting drips
    const dr = [];
    for (let i = 0; i < 9; i++) { const a = -PI / 2 + gap / 2 + 0.3 + i * 0.6; dr.push([[Math.cos(a) * 0.123, 0.27, -Math.sin(a) * 0.123], [Math.cos(a) * 0.123, 0.27 - 0.015 - (i % 3) * 0.01, -Math.sin(a) * 0.123]]); }
    k.segments(cs, dr, { color: P, width: 1.4 });
  }
  [[0.0, -0.04], [0.05, 0.03], [-0.05, 0.02]].forEach(([x, z]) => k.sphere(cs, 0.014, x, 0.284, z, { color: O }));  // berries
  k.pick(cs, { name: 'Cake stand', desc: "Somebody's birthday, every single week. We have stopped asking whose and started bringing forks." });

  /* croissants on a little board */
  k.box(null, 0.26, 0.014, 0.11, 0.98, top, back + 0.6, { color: B, r: 0.004 });
  [[0.92, -0.2], [1.04, 0.3]].forEach(([x, a]) => k.torus(null, 0.034, 0.02, x, top + 0.032, back + 0.6, { arc: PI * 1.2, rx: -PI / 2, rz: a - 0.4, color: B }));

  /* ================================================================
   * Above the counter: upper cabinets, open shelves, mugs, jars
   * ================================================================ */
  // upper cabinets over the espresso machine
  k.box(null, 1.2, 0.7, 0.34, -1.78, 1.64, back + 0.185, { color: M });
  k.segments(null, [[[-1.78, 1.66, back + 0.358], [-1.78, 2.32, back + 0.358]]], { color: M, width: 1 });
  [-1.83, -1.73].forEach((x) => k.box(null, 0.018, 0.12, 0.02, x, 1.68, back + 0.365, { color: P }));
  k.segments(null, rectXY(-2.18, 2.06, -1.98, 2.24, back + 0.358), { color: O, width: 1 });            // sticky note
  k.text(null, 'filters!', -2.08, 2.15, back + 0.36, { size: 0.03, color: O });

  // open shelving
  const shZ = back + 0.135;
  [1.5, 1.92].forEach((y) => {
    k.box(null, 1.6, 0.03, 0.24, -0.25, y, shZ, { color: M });
    [-0.95, 0.45].forEach((x) => k.box(null, 0.02, 0.13, 0.2, x, y - 0.13, back + 0.12, { color: M }));
  });
  // coffee jars, lower shelf
  [[-0.94, 0.15], [-0.81, 0.12], [-0.68, 0.17]].forEach(([x, h], i) => {
    k.lathe(null, [[0, 0], [0.052, 0], [0.054, h], [0.04, h + 0.012], [0, h + 0.012]], x, 1.531, shZ, { color: i === 1 ? O : P });
    k.segments(null, [[[x - 0.04, 1.531 + h * 0.4, shZ + 0.054], [x + 0.04, 1.531 + h * 0.4, shZ + 0.054]]], { color: B, width: 1 });
    const s = [];
    for (let j = 0; j < 6; j++) { const yy = 1.545 + (j % 3) * 0.022 + 0.01, xx = x - 0.03 + (j * 0.013) % 0.06; s.push([[xx - 0.004, yy, shZ + 0.055], [xx + 0.004, yy, shZ + 0.055]]); }
    k.segments(null, s, { color: B, width: 2.4 });
  });

  /* ---- PICK: team mugs (spell ACHME) ---- */
  const mg = k.group(null, -0.22, 1.531, shZ);
  ['A', 'C', 'H', 'M', 'E'].forEach((ch, i) => {
    const x = -0.23 + i * 0.115, c = [P, O, M, P, O][i];
    k.lathe(mg, [[0, 0], [0.042, 0], [0.044, 0.1], [0.039, 0.1], [0.036, 0.01], [0, 0.01]], x, 0, 0, { color: c });
    k.torus(mg, 0.024, 0.006, x + 0.048, 0.05, 0, { color: c });
    k.text(mg, ch, x, 0.05, 0.047, { size: 0.04, font: 'sans', weight: 700, color: c });
  });
  k.pick(mg, { name: 'Team mugs', desc: 'One per person, one letter each. Together we spell ACHME, as long as nobody takes the E home again.' });

  // espresso cup stacks
  [0.25, 0.37].forEach((x) => [0, 1, 2].forEach((j) => k.lathe(null, [[0, 0], [0.024, 0], [0.032, 0.045], [0.029, 0.045], [0, 0.01]], x, 1.531 + j * 0.032, shZ, { color: j === 2 ? O : M })));

  // upper shelf: plates, tins, trailing plant, cookbooks
  k.cyl(null, 0.1, 0.1, 0.06, -0.86, 1.951, shZ, { color: M });
  k.segments(null, [0.015, 0.03, 0.045].map((y) => circXZ(-0.86, 1.951 + y, shZ, 0.1005, 20)).flatMap((c) => c.map((p, i) => [p, c[(i + 1) % c.length]])).filter((pr) => pr[0][2] > shZ - 0.02), { color: M, width: 0.8 });
  [[-0.63, 0.12], [-0.51, 0.09]].forEach(([x, h]) => {
    k.cyl(null, 0.04, 0.04, h, x, 1.951, shZ, { color: O });
    k.segments(null, [[[x - 0.04, 1.951 + h * 0.3, shZ + 0.041], [x + 0.04, 1.951 + h * 0.3, shZ + 0.041]], [[x - 0.04, 1.951 + h * 0.7, shZ + 0.041], [x + 0.04, 1.951 + h * 0.7, shZ + 0.041]]], { color: O, width: 0.9 });
  });
  k.lathe(null, [[0, 0], [0.055, 0], [0.065, 0.1], [0.06, 0.1], [0, 0.09]], -0.2, 1.951, shZ, { color: O });
  {
    const vines = [];
    [[-0.26, 0.04, 0.26], [-0.22, 0.08, 0.2], [-0.15, 0.06, 0.3], [-0.12, 0.02, 0.16]].forEach(([x, dz, len], vi) => {
      const pts = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([x + Math.sin(t * 5 + vi) * 0.025, 2.04 - t * len, shZ + 0.06 + dz * t + 0.03]); }
      for (let i = 0; i < pts.length - 1; i++) vines.push([pts[i], pts[i + 1]]);
      for (let i = 1; i < pts.length; i += 2) { const [px, py, pz] = pts[i]; vines.push([[px, py, pz], [px + (i % 4 ? 0.025 : -0.025), py + 0.012, pz + 0.01]]); }
    });
    for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2; vines.push([[-0.2, 2.04, shZ], [-0.2 + Math.cos(a) * 0.08, 2.1 + (i % 2) * 0.03, shZ + Math.sin(a) * 0.06]]); }
    k.segments(null, vines, { color: GREEN, width: 1.2 });
  }
  k.box(null, 0.035, 0.24, 0.17, 0.1, 1.951, shZ, { color: P, rz: 0.12 });
  k.box(null, 0.03, 0.22, 0.17, 0.15, 1.951, shZ, { color: M });
  k.box(null, 0.2, 0.035, 0.16, 0.34, 1.951, shZ, { color: O });
  k.box(null, 0.17, 0.03, 0.14, 0.33, 1.986, shZ, { color: B, ry: 0.15 });

  /* ---- chalk menu board on the back wall ---- */
  {
    const mx = 1.7, my0 = 1.35, mw = 0.9, mh = 0.9, fz = back + 0.033;
    k.box(null, mw, mh, 0.025, mx, my0, back + 0.0165, { color: M, r: 0.006 });
    k.segments(null, rectXY(mx - mw / 2 + 0.04, my0 + 0.04, mx + mw / 2 - 0.04, my0 + mh - 0.04, back + 0.031), { color: M, width: 1 });
    k.text(null, 'menu', mx, 2.12, fz, { size: 0.09 });
    k.line(null, [[mx - 0.16, 2.05, fz], [mx - 0.05, 2.04, fz], [mx + 0.06, 2.05, fz], [mx + 0.16, 2.04, fz]], { width: 1.3 });
    const items = [['espresso', '2.50'], ['flat white', '3.40'], ['oat latte', '3.60'], ['pour-over', '4.00'], ['cortado', '3.00'], ['decaf', 'why?']];
    const lead = [];
    items.forEach(([n, p], i) => {
      const y = 1.965 - i * 0.082;
      k.text(null, n, mx - 0.38, y, fz, { size: 0.042, font: 'mono', align: 'left', color: M });
      k.text(null, p, mx + 0.38, y, fz, { size: 0.042, font: 'mono', align: 'right', color: i === 5 ? O : P });
      for (let x = mx + 0.02 + (n.length > 8 ? 0.04 : 0); x < mx + 0.25; x += 0.03) lead.push([[x, y - 0.012, fz], [x + 0.008, y - 0.012, fz]]);
    });
    k.segments(null, lead, { color: M, width: 1, opacity: 0.6 });
    k.text(null, 'milk: oat, whole, or yes', mx, 1.43, fz, { size: 0.045, color: O });
    // cup doodle, top-right
    const dx = mx + 0.36, dy = 2.08;
    k.line(null, [[dx - 0.035, dy + 0.03, fz], [dx - 0.028, dy - 0.03, fz], [dx + 0.028, dy - 0.03, fz], [dx + 0.035, dy + 0.03, fz]], { closed: true, color: O, width: 1.2 });
    k.line(null, circXY(dx + 0.045, dy + 0.005, fz, 0.016, 12).slice(9).concat(circXY(dx + 0.045, dy + 0.005, fz, 0.016, 12).slice(0, 4)), { color: O, width: 1.2 });
    k.line(null, steam(dx - 0.01, dy + 0.045, fz, 0.06, 1), { color: O, width: 1 });
    k.line(null, steam(dx + 0.012, dy + 0.045, fz, 0.05, 3), { color: O, width: 1 });
  }

  /* ---- wall clock ---- */
  {
    const x = 2.45, y = 2.22, fz = back + 0.042;
    k.cyl(null, 0.17, 0.17, 0.035, x, y, back + 0.004, { rx: PI / 2, color: M });
    const s = [];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, r0 = i % 3 ? 0.135 : 0.12; s.push([[x + Math.cos(a) * r0, y + Math.sin(a) * r0, fz], [x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15, fz]]); }
    k.segments(null, s, { color: M, width: 1.1 });
    k.segments(null, [[[x, y, fz], [x - 0.07, y + 0.04, fz]], [[x, y, fz], [x + 0.08, y + 0.075, fz]]], { color: P, width: 2 });
    k.text(null, 'coffee time', x, y - 0.07, fz, { size: 0.025, color: O });
  }

  /* ================================================================
   * Pink retro fridge in the back-left corner
   * ================================================================ */
  const fr = k.group(null, left + 0.39, 0, back + 0.37);
  k.box(fr, 0.74, 1.8, 0.7, 0, 0, 0, { r: 0.06 });
  k.box(fr, 0.03, 0.26, 0.04, 0.29, 1.3, 0.365, { color: M, r: 0.01 });
  k.box(fr, 0.03, 0.36, 0.04, 0.29, 0.75, 0.365, { color: M, r: 0.01 });
  [[-0.18, 1.05, O], [0.05, 0.98, M], [-0.05, 0.6, O]].forEach(([x, y, c]) => k.cyl(fr, 0.018, 0.018, 0.012, x, y, 0.35, { rx: PI / 2, color: c }));
  {
    const fz = 0.353, s = [];
    s.push([[-0.34, 1.22, fz], [0.34, 1.22, fz]]);                               // door split
    for (let i = 0; i < 5; i++) s.push([[-0.22 + i * 0.06, 0.06, fz], [-0.22 + i * 0.06, 0.12, fz]]); // kick vent
    k.segments(fr, s, { color: P, width: 1.1 });
    k.segments(fr, [...rectXY(-0.27, 0.78, -0.08, 1.04, fz), ...rectXY(-0.02, 0.84, 0.15, 0.98, fz), ...rectXY(-0.15, 0.4, 0.06, 0.6, fz)], { color: M, width: 1 });
    k.text(fr, 'oat milk', -0.175, 0.98, fz + 0.001, { size: 0.026, color: M });
    k.text(fr, 'more oat milk', -0.175, 0.93, fz + 0.001, { size: 0.022, color: M });
    k.text(fr, 'cold brew', -0.175, 0.88, fz + 0.001, { size: 0.026, color: O });
    k.segments(fr, [[[-0.24, 0.832, fz + 0.001], [-0.11, 0.832, fz + 0.001]]], { color: M, width: 1 });
    k.line(fr, circXY(0.065, 0.91, fz + 0.001, 0.035, 16), { closed: true, color: O, width: 1.2 });   // polaroid: a sun
    k.segments(fr, [[[-0.12, 0.45, fz + 0.001], [-0.05, 0.53, fz + 0.001]], [[-0.05, 0.53, fz + 0.001], [0.0, 0.47, fz + 0.001]], [[0.0, 0.47, fz + 0.001], [0.04, 0.5, fz + 0.001]]], { color: P, width: 1.1 }); // kid-style drawing
    k.text(fr, 'achme', -0.12, 1.66, fz + 0.001, { size: 0.05 });
  }
  // filters + biscuit jar on top (inside the group so they come along)
  k.box(fr, 0.2, 0.13, 0.12, -0.15, 1.8, 0.05, { color: O });
  k.lathe(fr, [[0, 0], [0.065, 0], [0.07, 0.13], [0.04, 0.15], [0.045, 0.17], [0, 0.17]], 0.15, 1.8, 0.0, { color: M });
  k.pick(fr, { name: 'Fridge', desc: 'Oat milk, cold brew and one mysterious jar nobody will claim.' });

  /* ================================================================
   * Left wall: apron hook, window + window seat, side table
   * ================================================================ */
  // apron on a hook rail
  k.box(null, 0.03, 0.04, 0.5, left + 0.019, 1.64, -1.65, { color: M });
  [-1.78, -1.52].forEach((z) => k.cyl(null, 0.009, 0.009, 0.05, left + 0.034, 1.66, z, { rz: -PI / 2, color: M }));
  {
    const ap = [[-0.09, 0], [0.09, 0], [0.11, -0.17], [0.24, -0.25], [0.22, -0.8], [-0.22, -0.8], [-0.24, -0.25], [-0.11, -0.17]];
    const ax = left + 0.06, ay = 1.6, az = -1.78;
    k.extrude(null, ap, 0.012, ax, ay, az, { ry: PI / 2, color: O });
    const fx = ax + 0.008;
    k.segments(null, [
      ...rectYZ(ay - 0.5, az - 0.1, ay - 0.36, az + 0.1, fx),
      [[fx, ay - 0.5, az], [fx, ay - 0.36, az]],
      [[fx, ay - 0.25, az - 0.235], [fx, ay - 0.34, az - 0.33]], [[fx, ay - 0.25, az + 0.235], [fx, ay - 0.36, az + 0.31]],
      [[fx, ay, az - 0.08], [fx, ay + 0.07, az]], [[fx, ay, az + 0.08], [fx, ay + 0.07, az]],
    ], { color: O, width: 1.2 });
    k.text(null, 'barista-ish', fx + 0.002, ay - 0.27, az, { size: 0.03, color: O, ry: PI / 2 });
  }

  // window
  const wz = -0.3, wW = 1.7, wy0 = 1.0, wy1 = 2.3;
  k.box(null, 0.17, 0.035, wW + 0.14, left + 0.089, wy0 - 0.035, wz, { color: M, r: 0.004 });   // sill
  k.box(null, 0.05, 0.07, wW, left + 0.03, wy0 - 0.01, wz, { color: M });                         // bottom rail
  k.box(null, 0.05, 0.06, wW, left + 0.03, wy1 - 0.06, wz, { color: M });                         // top rail
  [-1, 1].forEach((s) => k.box(null, 0.05, wy1 - wy0 - 0.06, 0.06, left + 0.03, wy0 + 0.0, wz + s * (wW / 2 - 0.03), { color: M }));
  k.box(null, 0.035, wy1 - wy0 - 0.1, 0.035, left + 0.022, wy0 + 0.05, wz, { color: M });          // mullion
  k.box(null, 0.035, 0.035, wW - 0.1, left + 0.022, 1.86, wz, { color: M });                       // transom
  {
    const x = left + 0.003, s = [];
    // the view: rolling hills, a tree, a sun, two birds
    const hill = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; hill.push([x, 1.22 + Math.sin(t * 5.5 + 0.6) * 0.06 + t * 0.05, wz - 0.8 + t * 1.6]); }
    for (let i = 0; i < hill.length - 1; i++) s.push([hill[i], hill[i + 1]]);
    k.segments(null, s, { color: GREEN, width: 1.1, opacity: 0.7 });
    k.line(null, circYZ(x, 1.46, wz - 0.48, 0.1, 18), { closed: true, color: GREEN, width: 1.1, opacity: 0.7 });
    k.segments(null, [[[x, 1.2, wz - 0.48], [x, 1.36, wz - 0.48]]], { color: GREEN, width: 1.1, opacity: 0.7 });
    k.line(null, circYZ(x, 2.04, wz + 0.42, 0.07, 18), { closed: true, color: O, width: 1.2, opacity: 0.8 });
    k.segments(null, Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * PI * 2; return [[x, 2.04 + Math.sin(a) * 0.09, wz + 0.42 + Math.cos(a) * 0.09], [x, 2.04 + Math.sin(a) * 0.12, wz + 0.42 + Math.cos(a) * 0.12]]; }), { color: O, width: 1, opacity: 0.8 });
    k.segments(null, [[[x, 2.02, wz - 0.2], [x, 2.0, wz - 0.17]], [[x, 2.0, wz - 0.17], [x, 2.02, wz - 0.14]], [[x, 2.1, wz - 0.05], [x, 2.085, wz - 0.03]], [[x, 2.085, wz - 0.03], [x, 2.1, wz - 0.01]]], { color: M, width: 1, opacity: 0.7 });
    // glass glints
    k.segments(null, [[[left + 0.02, 1.65, wz - 0.7], [left + 0.02, 1.75, wz - 0.6]], [[left + 0.02, 1.62, wz - 0.62], [left + 0.02, 1.68, wz - 0.56]], [[left + 0.02, 2.0, wz + 0.15], [left + 0.02, 2.1, wz + 0.25]]], { color: M, width: 0.9, opacity: 0.5 });
  }
  // succulent on the sill
  k.lathe(null, [[0, 0], [0.045, 0], [0.055, 0.07], [0.05, 0.07], [0, 0.06]], left + 0.09, 1.0, wz + 0.55, { color: O });
  k.sphere(null, 0.05, left + 0.09, 1.09, wz + 0.55, { color: GREEN, scale: [1, 0.6, 1] });

  // window seat
  const bz = wz, bL = wW;
  k.box(null, 0.44, 0.38, bL, left + 0.24, 0, bz, { color: M });
  [-0.45, 0.45].forEach((dz) => {
    k.box(null, 0.32, 0.24, 0.6, left + 0.32, 0.07, bz + dz, { color: O, r: 0.012 });             // basket
    const fx = left + 0.483;
    k.segments(null, [0.12, 0.17, 0.22, 0.27].map((y) => [[fx, y, bz + dz - 0.28], [fx, y, bz + dz + 0.28]]), { color: O, width: 0.9 });
    k.segments(null, rectYZ(0.04, bz + dz - 0.33, 0.34, bz + dz + 0.33, left + 0.463), { color: M, width: 1 });
  });
  k.box(null, 0.46, 0.08, bL - 0.02, left + 0.245, 0.38, bz, { r: 0.03 });                       // seat cushion
  [-0.5, 0.1].forEach((dz) => k.box(null, 0.12, 0.42, 0.55, left + 0.12, 0.46, bz + dz, { r: 0.04, rz: 0.12 }));
  k.box(null, 0.12, 0.26, 0.3, left + 0.22, 0.46, bz + 0.6, { color: O, r: 0.05, rz: 0.25, ry: 0.2 });
  k.box(null, 0.16, 0.025, 0.22, left + 0.35, 0.46, bz - 0.05, { color: M, ry: 0.3 });             // open book
  k.segments(null, [[[left + 0.35 - 0.033, 0.486, bz - 0.05 - 0.1], [left + 0.35 + 0.033, 0.486, bz - 0.05 + 0.1]]], { color: M, width: 1 });

  // side table by the window seat
  {
    const x = -2.3, z = -0.35;
    k.cyl(null, 0.24, 0.24, 0.025, x, 0.52, z, { color: M });
    k.cyl(null, 0.02, 0.02, 0.5, x, 0.02, z, { color: M });
    k.cyl(null, 0.14, 0.16, 0.02, x, 0, z, { color: M });
    k.lathe(null, [[0, 0], [0.035, 0], [0.042, 0.06], [0.018, 0.13], [0.022, 0.15], [0, 0.14]], x - 0.08, 0.545, z - 0.08, { color: P });
    k.segments(null, [[[x - 0.08, 0.69, z - 0.08], [x - 0.11, 0.84, z - 0.09]], [[x - 0.08, 0.69, z - 0.08], [x - 0.04, 0.8, z - 0.06]]], { color: GREEN, width: 1.1 });
    k.line(null, circXY(x - 0.11, 0.86, z - 0.09, 0.022, 10), { closed: true, color: O, width: 1.4 });
    k.line(null, circXY(x - 0.04, 0.82, z - 0.06, 0.018, 10), { closed: true, color: P, width: 1.4 });
    k.cyl(null, 0.085, 0.085, 0.008, x + 0.07, 0.545, z + 0.05, { color: M });
    k.torus(null, 0.034, 0.02, x + 0.07, 0.572, z + 0.05, { arc: PI * 1.2, rx: -PI / 2, rz: 0.3, color: B });
  }

  /* ================================================================
   * Rug, bistro table, stools, pendant lamp
   * ================================================================ */
  const tx = 0.35, tz = -0.1;
  k.box(null, 2.2, 0.01, 1.7, tx, 0.002, tz, { color: O });
  {
    const y = 0.0135, s = [...rectXZ(tx - 1.0, tz - 0.75, tx + 1.0, tz + 0.75, y), ...rectXZ(tx - 0.94, tz - 0.69, tx + 0.94, tz + 0.69, y)];
    // a row of kilim diamonds down the middle + stripes at both ends
    for (let i = -3; i <= 3; i++) {
      const cx = tx + i * 0.24, dw = 0.1, dd = 0.18;
      s.push([[cx, y, tz - dd], [cx + dw, y, tz]], [[cx + dw, y, tz], [cx, y, tz + dd]], [[cx, y, tz + dd], [cx - dw, y, tz]], [[cx - dw, y, tz], [cx, y, tz - dd]]);
      s.push([[cx, y, tz - dd * 0.45], [cx + dw * 0.45, y, tz]], [[cx + dw * 0.45, y, tz], [cx, y, tz + dd * 0.45]], [[cx, y, tz + dd * 0.45], [cx - dw * 0.45, y, tz]], [[cx - dw * 0.45, y, tz], [cx, y, tz - dd * 0.45]]);
    }
    [-1, 1].forEach((sx) => [0.82, 0.76, 0.7].forEach((d) => s.push([[tx + sx * d, y, tz - 0.6], [tx + sx * d, y, tz + 0.6]])));
    s.push([[tx - 0.62, y, tz - 0.5], [tx + 0.62, y, tz - 0.5]], [[tx - 0.62, y, tz + 0.5], [tx + 0.62, y, tz + 0.5]]);
    k.segments(null, s, { color: O, width: 0.9, opacity: 0.7 });
    const f = [];
    for (let zz = tz - 0.82; zz <= tz + 0.82; zz += 0.06) [-1, 1].forEach((sx) => f.push([[tx + sx * 1.1, 0.004, zz], [tx + sx * 1.16, 0.004, zz]]));
    k.segments(null, f, { color: O, width: 0.9 });
  }

  const t = k.group(null, tx, 0, tz);
  k.cyl(t, 0.38, 0.38, 0.03, 0, 0.74, 0);
  k.cyl(t, 0.025, 0.025, 0.72, 0, 0.02, 0, { color: M });
  k.cyl(t, 0.2, 0.22, 0.02, 0, 0.012, 0, { color: M });
  [[-0.68, 0.06], [0.68, -0.2], [0.05, 0.66]].forEach(([x, z]) => {
    const s = k.group(t, x, 0, z);
    k.cyl(s, 0.17, 0.17, 0.04, 0, 0.62, 0, { color: O });
    [0, 1, 2].forEach((i) => {
      const a = (i / 3) * PI * 2 + 0.4;
      k.tube(s, [[Math.sin(a) * 0.09, 0.62, Math.cos(a) * 0.09], [Math.sin(a) * 0.16, 0.012, Math.cos(a) * 0.16]], 0.012, { straight: true });
    });
    k.torus(s, 0.133, 0.008, 0, 0.25, 0, { rx: PI / 2 });
  });
  // sugar jar + "reserved" tent card
  k.lathe(t, [[0, 0], [0.035, 0], [0.038, 0.08], [0.02, 0.095], [0.008, 0.11], [0, 0.11]], -0.14, 0.77, -0.16, { color: M });
  {
    const tc = k.group(t, -0.13, 0.77, 0.15, 0.35);
    [-1, 1].forEach((sd) => k.box(tc, 0.14, 0.085, 0.004, 0, 0, sd * 0.016, { rx: -sd * 0.2, color: P }));
    k.text(tc, 'reserved for', 0, 0.055, 0.0345, { size: 0.012, color: P, rx: -0.2 });
    k.text(tc, 'good ideas', 0, 0.035, 0.0385, { size: 0.016, color: O, rx: -0.2 });
  }

  /* ---- PICK: flat white ---- */
  const cup = k.group(t, 0.12, 0.77, 0.04);
  k.cyl(cup, 0.075, 0.07, 0.008, 0, 0, 0, { color: M });
  k.lathe(cup, [[0, 0], [0.036, 0], [0.046, 0.075], [0.04, 0.075], [0.033, 0.012], [0, 0.012]], 0, 0.008, 0, { color: P });
  k.torus(cup, 0.022, 0.006, 0.05, 0.05, 0, { color: P });
  k.line(cup, [[0, 0.075, 0.022], [-0.02, 0.075, 0.0], [-0.012, 0.075, -0.015], [0, 0.075, -0.006], [0.012, 0.075, -0.015], [0.02, 0.075, 0.0]], { closed: true, color: B, width: 1.3 }); // latte-art heart
  k.pick(cup, { name: 'Flat white', desc: 'Someone left this here an hour ago. It has achieved room temperature.' });
  k.line(null, steam(tx + 0.11, 0.9, tz + 0.04, 0.16, 1), { width: 1, opacity: 0.55 });

  // pendant lamp over the table, cord up to the ceiling
  k.cyl(null, 0.06, 0.06, 0.03, tx, 2.97, tz, { color: M });
  const ly = 1.42;
  k.line(null, [[tx, 2.97, tz], [tx, ly + 0.26, tz]], { color: M, width: 1.3 });
  k.cyl(null, 0.026, 0.03, 0.05, tx, ly + 0.24, tz, { color: M });
  k.lathe(null, [[0.03, 0.25], [0.05, 0.22], [0.11, 0.16], [0.18, 0.05], [0.2, 0.0]], tx, ly, tz, {});
  k.sphere(null, 0.045, tx, ly + 0.015, tz, { color: O });
  k.segments(null, Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * PI * 2 + 0.2, r0 = 0.12, r1 = 0.2;
    return [[tx + Math.cos(a) * r0, ly - 0.08, tz + Math.sin(a) * r0], [tx + Math.cos(a) * r1, ly - 0.2, tz + Math.sin(a) * r1]];
  }), { color: O, width: 1, opacity: 0.45 });

  /* ================================================================
   * Front: milk crates, A-frame sign, beans on a pallet
   * ================================================================ */
  const crate = (x, y, z, ry) => {
    const g = k.group(null, x, y, z, ry);
    k.box(g, 0.36, 0.27, 0.36, 0, 0, 0, { color: O, r: 0.01 });
    const s = [], f = 0.183;
    for (const xx of [-0.12, -0.04, 0.04, 0.12]) s.push([[xx, 0.03, f], [xx, 0.17, f]], [[f, 0.03, xx], [f, 0.17, xx]]);
    s.push([[-0.16, 0.1, f], [0.16, 0.1, f]], [[f, 0.1, -0.16], [f, 0.1, 0.16]]);
    s.push(...rectXY(-0.08, 0.2, 0.08, 0.235, f), ...rectYZ(0.2, -0.08, 0.235, 0.08, f));
    k.segments(g, s, { color: O, width: 1 });
    return g;
  };
  crate(-2.97, 0, 1.78, 0.04);
  crate(-2.96, 0.272, 1.77, -0.08);
  const c3 = crate(-2.94, 0, 1.3, -0.12);
  [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]].forEach(([x, z]) => {
    k.lathe(c3, [[0, 0], [0.045, 0], [0.045, 0.18], [0.03, 0.25], [0.025, 0.29], [0.028, 0.3], [0, 0.3]], x, 0.1, z, { color: M });
  });
  k.segments(c3, [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]].map(([x, z]) => [[x - 0.045, 0.3, z + 0.046], [x + 0.045, 0.3, z + 0.046]]), { color: P, width: 1.6 });

  // A-frame chalk sign
  {
    const af = k.group(null, -1.9, 0, 1.7, 0.45);
    const bw = 0.5, bh = 0.8;
    const fb = k.group(af, 0, 0, 0.16); fb.rotation.x = -0.2;
    const bb = k.group(af, 0, 0, -0.16); bb.rotation.x = 0.2;
    k.box(fb, bw, bh, 0.025, 0, 0, 0, { color: M, r: 0.008 });
    k.box(bb, bw, bh, 0.025, 0, 0, 0, { color: M, r: 0.008 });
    const z = 0.016;
    k.segments(fb, rectXY(-bw / 2 + 0.035, 0.035, bw / 2 - 0.035, bh - 0.035, z), { color: M, width: 1 });
    k.text(fb, 'today', 0, 0.66, z, { size: 0.075 });
    k.line(fb, [[-0.12, 0.6, z], [0.0, 0.595, z], [0.12, 0.6, z]], { width: 1.2 });
    k.text(fb, 'cinnamon buns', 0, 0.5, z, { size: 0.042, color: O });
    k.text(fb, 'oat flat whites', 0, 0.42, z, { size: 0.042, color: O });
    k.text(fb, '+ good chat', 0, 0.34, z, { size: 0.042, color: O });
    k.text(fb, 'free', 0, 0.2, z, { size: 0.06 });
    // tiny cup doodle
    k.line(fb, [[-0.17, 0.12, z], [-0.165, 0.07, z], [-0.125, 0.07, z], [-0.12, 0.12, z]], { closed: true, width: 1.1 });
    k.line(fb, steam(-0.145, 0.13, z, 0.05, 0), { width: 1 });
    k.line(fb, [[0.1, 0.08, z], [0.18, 0.12, z], [0.15, 0.06, z]], { color: O, width: 1.1 }); // arrow-ish flourish
  }

  // pallet + bean sacks
  {
    const px = 2.2, pz = 1.2;
    k.box(null, 1.0, 0.12, 0.8, px, 0, pz, { color: B });
    const s = [];
    for (const dx of [-0.3, -0.1, 0.1, 0.3]) s.push([[px + dx, 0.121, pz - 0.4], [px + dx, 0.121, pz + 0.4]]);
    s.push(...rectXY(px - 0.42, 0.025, px - 0.08, 0.095, pz + 0.402), ...rectXY(px + 0.08, 0.025, px + 0.42, 0.095, pz + 0.402));
    s.push(...rectYZ(0.025, pz - 0.32, 0.095, pz - 0.06, px + 0.502), ...rectYZ(0.025, pz + 0.06, 0.095, pz + 0.32, px + 0.502));
    k.segments(null, s, { color: B, width: 1 });

    /* ---- PICK: bean sack ---- */
    const bs = k.group(null, px, 0.12, pz);
    // upright sack, sewn across the top
    const sa = k.group(bs, -0.2, 0, 0.04, 0.12);
    k.box(sa, 0.44, 0.5, 0.3, 0, 0, 0, { color: B, r: 0.1 });
    k.box(sa, 0.38, 0.1, 0.1, 0, 0.45, 0, { color: B, r: 0.04 });
    const fz = 0.153;
    k.text(sa, 'ACHME', 0, 0.3, fz, { size: 0.07, font: 'sans', weight: 800, color: B });
    k.text(sa, 'house roast', 0, 0.22, fz, { size: 0.03, font: 'mono', color: B });
    k.text(sa, 'no. 04', 0, 0.16, fz, { size: 0.032, font: 'mono', color: O });
    k.line(sa, Array.from({ length: 15 }, (_, i) => [-0.17 + i * 0.0243, 0.52 + (i % 2) * 0.016, 0.052]), { color: O, width: 1.2 }); // stitching
    k.segments(sa, [[[-0.16, 0.08, fz], [0.16, 0.08, fz]], [[-0.16, 0.1, fz], [0.16, 0.1, fz]]], { color: O, width: 1.2 });
    // second sack lying on its side
    const sb = k.group(bs, 0.2, 0, -0.02, -0.45);
    k.box(sb, 0.58, 0.22, 0.38, 0, 0, 0, { color: B, r: 0.1 });
    k.box(sb, 0.09, 0.16, 0.32, 0.3, 0.03, 0, { color: B, r: 0.035 });
    k.segments(sb, [-0.12, -0.08, 0.08, 0.12].map((x) => [[x, 0.222, -0.17], [x, 0.222, 0.17]]), { color: O, width: 1.2 });
    // spilled beans
    k.segments(bs, [[0.1, 0.3], [0.16, 0.34], [0.05, 0.36], [0.24, 0.3]].map(([x, z]) => [[x - 0.006, 0.002, z], [x + 0.006, 0.002, z]]), { color: B, width: 3 });
    k.pick(bs, { name: 'Bean sack', desc: 'Sixty kilos from the roastery down the road. We measure project timelines in sacks, and this one is looking worryingly flat.' });
  }

  /* ================================================================
   * Back right: bin, recycling, big plant
   * ================================================================ */
  k.cyl(null, 0.15, 0.135, 0.5, 1.58, 0, back + 0.22, { color: M });
  k.lathe(null, [[0, 0], [0.155, 0], [0.155, 0.02], [0.12, 0.05], [0, 0.06]], 1.58, 0.5, back + 0.22, { color: M });
  k.box(null, 0.1, 0.02, 0.06, 1.58, 0.01, back + 0.38, { color: M });
  k.segments(null, [0.15, 0.3].map((y) => circXZ(1.58, y, back + 0.22, 0.145, 20)).flatMap((c) => c.map((p, i) => [p, c[(i + 1) % c.length]])).filter((pr) => pr[0][2] > back + 0.2), { color: M, width: 0.8, opacity: 0.6 });

  k.box(null, 0.34, 0.42, 0.3, 2.0, 0, back + 0.19, { color: GREEN, r: 0.012 });
  k.box(null, 0.22, 0.012, 0.2, 1.98, 0.43, back + 0.18, { color: P, rz: 0.25, rx: -0.15 });   // paper cups' sleeve
  k.box(null, 0.2, 0.15, 0.012, 2.05, 0.35, back + 0.2, { color: B, rx: -0.12 });                // flattened bean bag
  {
    const z = back + 0.343, cx = 2.0, cy = 0.22, r = 0.06, s = [];
    for (let i = 0; i < 3; i++) {
      const a0 = (i / 3) * PI * 2 + PI / 2, a1 = a0 + PI * 0.5;
      const p0 = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z], p1 = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, z];
      s.push([p0, p1]);
      const ah = a1 - 0.35;
      s.push([p1, [cx + Math.cos(ah) * r * 0.75, cy + Math.sin(ah) * r * 0.75, z]], [p1, [cx + Math.cos(ah) * r * 1.25, cy + Math.sin(ah) * r * 1.25, z]]);
    }
    k.segments(null, s, { color: GREEN, width: 1.3 });
    k.text(null, 'cups + paper', cx, 0.1, z, { size: 0.026, font: 'mono', color: GREEN });
  }

  // big rubber plant
  {
    const pg = k.group(null, 2.62, 0, -1.25);
    k.lathe(pg, [[0, 0], [0.15, 0], [0.19, 0.38], [0.215, 0.4], [0.215, 0.44], [0.195, 0.44], [0.0, 0.42]], 0, 0, 0, { color: O });
    const leaf = [[0, 0], [0.06, 0.05], [0.085, 0.15], [0.06, 0.26], [0, 0.32], [-0.06, 0.26], [-0.085, 0.15], [-0.06, 0.05]];
    const stems = [];
    for (let i = 0; i < 11; i++) {
      const a = i * 2.39 + 0.3, h = 0.8 + ((i * 7) % 11) / 11 * 0.85, tilt = 1.25 - (h - 0.8) * 0.8, sc = 0.85 + ((i * 5) % 7) / 7 * 0.45;
      const r = 0.05 + tilt * 0.12;
      const tip = [Math.sin(a) * r, h, Math.cos(a) * r];
      const mid = [tip[0] * 0.35, (0.42 + h) / 2, tip[2] * 0.35];
      stems.push([[0, 0.42, 0], mid], [mid, tip]);
      const lg = k.group(pg, tip[0], tip[1], tip[2], a);
      k.extrude(lg, leaf, 0.006, 0, 0, 0, { rx: tilt, color: GREEN, scale: [sc, sc, 1] });
      // midrib, on the upper face of the tilted leaf
      const d = [Math.sin(a) * Math.sin(tilt), Math.cos(tilt), Math.cos(a) * Math.sin(tilt)];
      const n = [-Math.sin(a) * Math.cos(tilt) * 0.006, Math.sin(tilt) * 0.006, -Math.cos(a) * Math.cos(tilt) * 0.006];
      stems.push([[tip[0] + d[0] * 0.02 * sc + n[0], tip[1] + d[1] * 0.02 * sc + n[1], tip[2] + d[2] * 0.02 * sc + n[2]], [tip[0] + d[0] * 0.29 * sc + n[0], tip[1] + d[1] * 0.29 * sc + n[1], tip[2] + d[2] * 0.29 * sc + n[2]]]);
    }
    k.segments(pg, stems, { color: GREEN, width: 1.2 });
  }

  flush();
}
