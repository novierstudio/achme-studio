/* Lounge — front-left of the studio (left wall only).
 * Breaks, games and Friday crits.
 * Local frame: origin = footprint centre on the floor, +z towards the viewer.
 * Left wall surface at x = -width/2 (-3.2). No back wall (the coffee corner is behind us).
 */
export default function build(k, zone) {
  const left = -zone.width / 2;
  const PI = Math.PI;
  const AMBER = '#f08c00';
  const GREEN = '#2f9e44';

  /* small helpers ------------------------------------------------------ */
  const rectXY = (x0, y0, x1, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const rectSegs = (x0, y0, x1, y1, z) => {
    const p = rectXY(x0, y0, x1, y1, z);
    return [[p[0], p[1]], [p[1], p[2]], [p[2], p[3]], [p[3], p[0]]];
  };
  const circleXY = (cx, cy, r, z, n = 20) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
  });
  const circleXZ = (cx, y, cz, r, n = 24) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2;
    return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
  });
  /* puffy square pillow: W×H face in XY, T thick at the centre, seams pinched to a thin rim.
   * Returned geometry is centred on its bottom edge (y = 0 .. H) like k.box. */
  const pillowSurf = (W, H, T) => {
    const f = (u, v) => Math.pow(Math.max(0, 1 - u * u), 0.42) * Math.pow(Math.max(0, 1 - v * v), 0.42);
    // front-surface point for normalised (u, v) in [-1, 1]
    const at = (u, v, lift = 0.003) => [
      u * (W / 2) * (1 - 0.09 * (1 - v * v)),
      H / 2 + v * (H / 2) * (1 - 0.09 * (1 - u * u)),
      (T / 2) * (0.12 + 0.88 * f(u, v)) + lift,
    ];
    const geo = new k.THREE.BoxGeometry(2, 2, 2, 14, 14, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i), v = pos.getY(i), s = pos.getZ(i);
      const [x, y, zf] = at(u, v, 0);
      pos.setXYZ(i, x, y, s * zf);
    }
    geo.computeVertexNormals();
    return { geo, at };
  };
  // soft curved wrinkles pinching in from each corner, plus faint bulge arcs at the edge middles
  const pinchLines = (at) => {
    const out = [];
    const curve = (pts) => { for (let i = 0; i < pts.length - 1; i++) out.push([pts[i], pts[i + 1]]); };
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([su, sv]) => {
      // two wrinkles per corner, bending away from the diagonal
      [[0.66, 0.84, 0.06], [0.84, 0.66, -0.06]].forEach(([a, b, bend]) => {
        const pts = [];
        for (let i = 0; i <= 5; i++) {
          const t = i / 5, w = Math.sin(PI * t) * bend;
          const u = 0.94 + (a - 0.94) * t + w, v = 0.94 + (b - 0.94) * t - w;
          pts.push(at(su * u, sv * v, 0.004));
        }
        curve(pts);
      });
    });
    return out;
  };
  const bulgeArcs = (at) => {
    const out = [];
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([eu, ev]) => {
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const t = -0.3 + (i / 6) * 0.6, r = 0.8 + 0.04 * Math.cos((t / 0.3) * PI / 2);
        pts.push(eu ? at(eu * r, t, 0.004) : at(t, ev * r, 0.004));
      }
      for (let i = 0; i < pts.length - 1; i++) out.push([pts[i], pts[i + 1]]);
    });
    return out;
  };
  const mug = (parent, x, y, z, color) => {
    k.lathe(parent, [[0, 0], [0.04, 0], [0.044, 0.095], [0.038, 0.095], [0.034, 0.01], [0, 0.01]], x, y, z, { color });
    k.torus(parent, 0.024, 0.006, x + 0.048, y + 0.048, z, { color });
  };

  /* ================= rug (pure ink) ================= */
  {
    const rx = -0.95, rz = 0.15, W = 3.1, D = 2.5, y = 0.004;
    const x0 = rx - W / 2, x1 = rx + W / 2, z0 = rz - D / 2, z1 = rz + D / 2;
    const segs = [];
    const rect = (a, b, c, d) => {
      segs.push([[a, y, b], [c, y, b]], [[c, y, b], [c, y, d]], [[c, y, d], [a, y, d]], [[a, y, d], [a, y, b]]);
    };
    rect(x0 + 0.1, z0 + 0.1, x1 - 0.1, z1 - 0.1);
    rect(x0 + 0.22, z0 + 0.22, x1 - 0.22, z1 - 0.22);
    // zig-zag band between the two borders
    const zig = (ax, az, bx, bz, n) => {
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 0.5) / n, t2 = (i + 1) / n;
        const p = (t) => [ax + (bx - ax) * t, az + (bz - az) * t];
        const off = (t, s) => { const [px, pz] = p(t); return ax === bx ? [px + s, y, pz] : [px, y, pz + s]; };
        segs.push([off(t0, -0.04), off(t1, 0.04)], [off(t1, 0.04), off(t2, -0.04)]);
      }
    };
    zig(x0 + 0.16, z0 + 0.16, x1 - 0.16, z0 + 0.16, 28);
    zig(x0 + 0.16, z1 - 0.16, x1 - 0.16, z1 - 0.16, 28);
    zig(x0 + 0.16, z0 + 0.16, x0 + 0.16, z1 - 0.16, 22);
    zig(x1 - 0.16, z0 + 0.16, x1 - 0.16, z1 - 0.16, 22);
    // medallion: nested diamonds + side diamonds
    const diamond = (cx, cz, sx, sz) => {
      const a = [cx - sx, y, cz], b = [cx, y, cz - sz], c = [cx + sx, y, cz], d = [cx, y, cz + sz];
      segs.push([a, b], [b, c], [c, d], [d, a]);
    };
    [0.75, 0.55, 0.32].forEach((s) => diamond(rx, rz, s * 1.3, s));
    [-1, 1].forEach((sgn) => { diamond(rx + sgn * 1.05, rz, 0.18, 0.3); diamond(rx + sgn * 1.05, rz, 0.08, 0.14); });
    // fringe on the short ends
    for (let zz = z0 + 0.04; zz <= z1 - 0.03; zz += 0.07) {
      segs.push([[x0, y, zz], [x0 - 0.08, y, zz + 0.01]], [[x1, y, zz], [x1 + 0.08, y, zz - 0.01]]);
    }
    k.segments(null, segs, { color: 'accent', width: 1.1, opacity: 0.85 });
    k.line(null, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], { color: 'accent', width: 1.5, closed: true });
  }

  /* ================= sofa against the left wall, facing +x ================= */
  const sofa = k.group(null, left + 0.65, 0, 0.1, PI / 2);
  {
    const sw = 2.2;
    [[-1.0, -0.38], [1.0, -0.38], [-1.0, 0.36], [1.0, 0.36]].forEach(([x, z]) => k.cyl(sofa, 0.025, 0.018, 0.1, x, 0, z, { color: 'ink' }));
    k.box(sofa, sw - 0.04, 0.2, 0.9, 0, 0.09, 0, { r: 0.03 });                 // base
    k.box(sofa, sw - 0.08, 0.5, 0.24, 0, 0.27, -0.35, { r: 0.05 });            // back frame
    [-1, 1].forEach((s) => k.box(sofa, 0.2, 0.47, 0.92, s * 1.0, 0.16, 0, { r: 0.07 })); // arms
    for (let i = 0; i < 3; i++) {
      const x = -0.6 + i * 0.6;
      k.box(sofa, 0.58, 0.16, 0.7, x, 0.292, 0.09, { r: 0.05 });                // seat cushions
      k.box(sofa, 0.58, 0.4, 0.17, x, 0.43, -0.16, { r: 0.07, rx: -0.14 });      // back cushions
      // button tufts on the back cushions
      k.segments(sofa, [[[x - 0.002, 0.62, -0.05], [x + 0.002, 0.64, -0.05]]], { width: 2 });
    }
    // seat cushion piping
    k.line(sofa, [[-0.9, 0.455, 0.44], [0.9, 0.455, 0.44]], { width: 0.9, opacity: 0.6 });

    // decorative second cushion (non-pickable), amber
    const c2 = k.group(sofa, 0.62, 0.44, -0.02);
    c2.rotation.set(-0.3, 0, -0.12);
    {
      const P = pillowSurf(0.4, 0.4, 0.16);
      k.mesh(c2, P.geo, 0, 0, 0, { color: AMBER });
      // woven stripes, following the puff
      k.segments(c2, [-0.4, 0, 0.4].flatMap((v) => Array.from({ length: 8 }, (_, i) => {
        const u0 = -0.8 + i * 0.2;
        return [P.at(u0, v), P.at(u0 + 0.2, v)];
      })), { color: AMBER, width: 1 });
      k.segments(c2, pinchLines(P.at), { color: AMBER, width: 0.9, opacity: 0.85 });
    }

    // pickable cushion
    const cu = k.group(sofa, -0.6, 0.44, -0.01);
    const cin = k.group(cu);
    cin.rotation.set(-0.28, 0, 0.14);
    {
      const P = pillowSurf(0.42, 0.42, 0.2);
      k.mesh(cin, P.geo, 0, 0, 0, { color: 'accent' });
      k.segments(cin, pinchLines(P.at), { color: 'accent', width: 1, opacity: 0.9 });
      // embroidered smiley, stitched onto the curved front (u, v are normalised)
      const ring = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * PI * 2; return P.at(Math.cos(a) * 0.46, 0.04 + Math.sin(a) * 0.46, 0.004); });
      k.line(cin, ring, { color: 'accent', width: 1.2, closed: true });
      k.line(cin, [[-0.24, -0.06], [-0.1, -0.2], [0.1, -0.2], [0.24, -0.06]].map(([u, v]) => P.at(u, v, 0.004)), { color: 'accent', width: 1.2 });
      k.segments(cin, [-0.16, 0.16].map((u) => [P.at(u, 0.14, 0.004), P.at(u, 0.22, 0.004)]), { color: 'accent', width: 1.8 });
      k.segments(cin, bulgeArcs(P.at), { color: 'accent', width: 0.8, opacity: 0.45 });
    }
    k.pick(cu, { name: 'Cushion', desc: 'Officially decorative. Unofficially the best nap pillow in the building, and we have tested them all.' });
  }

  /* ================= wall: picture ledge, frames, sign ================= */
  {
    const wx = left + 0.003;
    // deep picture shelf (depth along x) with a front lip and two brackets
    const LD = 0.25, lz0 = -0.85, lz1 = 1.0, lzc = (lz0 + lz1) / 2;
    k.box(null, LD, 0.035, lz1 - lz0, wx + LD / 2, 1.22, lzc, { color: 'ink', r: 0.006 });
    k.box(null, 0.014, 0.03, lz1 - lz0 - 0.02, wx + LD - 0.01, 1.253, lzc, { color: 'ink' });
    [lz0 + 0.2, lz1 - 0.2].forEach((z) => k.extrude(null, [[0, 0], [0.16, 0], [0, -0.16]], 0.02, wx, 1.22, z, { ry: 0, color: 'ink' }));
    const ledgeTop = 1.255;
    // frames lean on the shelf, swivelled ~24° toward the room so they read from the zone camera.
    // Group local +z is the picture face; the +z-most edge tucks against the wall.
    const SW = 0.42;                               // swivel (rad)
    const frame = (zc, w, h, color, s = 1.08) => {
      const ws = w * s;
      const cx = wx + 0.016 + (ws / 2) * Math.sin(SW) + 0.015 * Math.cos(SW);
      const g = k.group(null, cx, ledgeTop + 0.002, zc, PI / 2 - SW);
      const inner = k.group(g);
      inner.rotation.x = -0.07;
      inner.scale.setScalar(s);
      k.box(inner, w, h, 0.025, 0, 0, 0, { color });
      k.line(inner, rectXY(-w / 2 + 0.04, 0.04, w / 2 - 0.04, h - 0.04, 0.0155), { color, width: 1, closed: true });
      return { g, inner };
    };
    // poster: abstract shapes
    const p1 = frame(-0.42, 0.42, 0.58, 'ink');
    k.line(p1.inner, circleXY(-0.04, 0.36, 0.09, 0.016, 28), { color: 'accent', width: 1.4, closed: true });
    k.line(p1.inner, [[-0.02, 0.12, 0.016], [0.13, 0.12, 0.016], [0.055, 0.32, 0.016]], { color: AMBER, width: 1.4, closed: true });
    k.text(p1.inner, 'achme', -0.09, 0.09, 0.016, { size: 0.035, font: 'sans', weight: 700, color: 'ink', align: 'left' });

    // team photo (pickable)
    const p2 = frame(0.15, 0.34, 0.44, AMBER);
    {
      const z = 0.016, s = [];
      [-0.09, -0.03, 0.03, 0.09].forEach((x, i) => {
        const hy = 0.25 + (i % 2) * 0.02;
        k.line(p2.inner, circleXY(x, hy, 0.022, z, 14), { color: 'accent', width: 1, closed: true });
        s.push([[x, hy - 0.022, z], [x, hy - 0.11, z]], [[x, hy - 0.05, z], [x - 0.03, hy - 0.08, z]], [[x, hy - 0.05, z], [x + 0.03, hy - 0.03 - (i === 3 ? 0.0 : 0.05), z]]);
        s.push([[x, hy - 0.11, z], [x - 0.02, hy - 0.17, z]], [[x, hy - 0.11, z], [x + 0.02, hy - 0.17, z]]);
      });
      s.push([[-0.13, 0.07, z], [0.13, 0.07, z]]);
      k.segments(p2.inner, s, { color: 'accent', width: 1 });
      k.text(p2.inner, 'offsite 24', 0, 0.37, z, { size: 0.022, color: 'accent' });
      k.pick(p2.g, { name: 'Team photo', desc: 'Our first offsite. We designed the T-shirts the night before, and it shows.' });
    }

    // small sun print
    const p3 = frame(0.62, 0.26, 0.32, 'ink');
    k.line(p3.inner, circleXY(0, 0.17, 0.045, 0.016, 18), { color: 'accent', width: 1.2, closed: true });
    k.segments(p3.inner, Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * PI * 2;
      return [[Math.cos(a) * 0.06, 0.17 + Math.sin(a) * 0.06, 0.016], [Math.cos(a) * 0.085, 0.17 + Math.sin(a) * 0.085, 0.016]];
    }), { color: AMBER, width: 1.2 });

    // neon blade sign: hangs off a wall bracket, square to the room so it faces the viewer
    {
      const sz = -0.95, by = 2.56;
      k.box(null, 0.02, 0.16, 0.1, wx + 0.01, by - 0.08, sz, { color: 'ink', r: 0.004 });     // wall plate
      k.tube(null, [[wx + 0.02, by, sz], [wx + 0.86, by, sz]], 0.011, { straight: true, color: 'ink' });
      k.sphere(null, 0.016, wx + 0.86, by, sz, { color: 'ink' });
      const sg = k.group(null, wx + 0.47, 2.1, sz);
      const PW = 0.72, PH = 0.34;
      // hanging wires
      k.segments(null, [-0.27, 0.27].map((x) => [[wx + 0.47 + x, 2.1 + PH, sz], [wx + 0.47 + x, by, sz]]), { color: 'ink', width: 1 });
      k.box(sg, PW, PH, 0.03, 0, 0, 0, { color: 'ink', r: 0.012 });                         // backing board
      const fz = 0.018;
      k.line(sg, rectXY(-PW / 2 + 0.035, 0.035, PW / 2 - 0.035, PH - 0.035, fz), { color: 'accent', width: 1.6, closed: true });
      k.line(sg, rectXY(-PW / 2 + 0.035, 0.035, PW / 2 - 0.035, PH - 0.035, fz - 0.001), { color: 'accent', width: 4.5, opacity: 0.2, closed: true });
      k.text(sg, 'take five', 0, 0.19, fz, { size: 0.12, color: 'accent' });
      k.line(sg, [[-0.24, 0.115, fz], [-0.06, 0.106, fz], [0.12, 0.115, fz], [0.24, 0.108, fz]], { color: 'accent', width: 1.4 });
      // power cord back to the wall
      k.line(null, [[wx + 0.11, 2.1, sz], [wx + 0.06, 1.98, sz + 0.02], [wx + 0.005, 1.9, sz + 0.02], [wx + 0.005, 1.3, sz + 0.02]], { color: 'ink', width: 0.9, opacity: 0.8 });
      k.pick(sg, { name: 'Neon sign', desc: 'Our only house rule, in glowing pink. It flickers on Fridays, which we choose to read as encouragement.' });
    }
  }

  /* ================= side table + headphones ================= */
  {
    const st = k.group(null, left + 0.48, 0, 1.62);
    k.cyl(st, 0.23, 0.23, 0.03, 0, 0.52, 0, { color: AMBER, seg: 36 });
    k.cyl(st, 0.025, 0.025, 0.5, 0, 0.02, 0, { color: AMBER });
    k.cyl(st, 0.15, 0.16, 0.02, 0, 0, 0, { color: AMBER });
    mug(st, 0.1, 0.552, 0.1, 'accent');

    const hp = k.group(st, -0.05, 0.553, -0.04);
    k.torus(hp, 0.085, 0.011, 0, 0.034, 0, { rx: -PI / 2, arc: PI, color: 'accent' });
    [-1, 1].forEach((s) => {
      k.cyl(hp, 0.042, 0.042, 0.038, s * 0.085, 0, 0, { color: 'accent' });
      k.line(hp, circleXZ(s * 0.085, 0.041, 0, 0.024, 16), { color: 'accent', width: 1, closed: true });
    });
    k.line(hp, [[0.085, 0.01, 0.04], [0.12, 0.004, 0.1], [0.17, 0.004, 0.08], [0.2, 0.004, 0.14], [0.22, -0.02, 0.15]], { color: 'accent', width: 1 });
    k.pick(hp, { name: 'Headphones', desc: 'The universal sign for "deep in the zone, please send snacks, not questions".' });
  }

  /* ================= arc floor lamp ================= */
  {
    const lp = k.group(null, left + 0.42, 0, -1.55);
    k.lathe(lp, [[0, 0], [0.17, 0], [0.17, 0.035], [0.12, 0.06], [0, 0.065]], 0, 0, 0, { color: AMBER });
    // straight pole, then an elliptical arc reaching out over the coffee table
    const dir = [0.75, 0.66], a = 0.85, b = 1.0, y0 = 1.25, th1 = 0.775;
    const path = [[0, 0.06, 0], [0, 0.7, 0]];
    for (let i = 0; i <= 16; i++) {
      const th = PI + (th1 - PI) * (i / 16);
      const h = a + a * Math.cos(th);
      path.push([dir[0] * h, y0 + b * Math.sin(th), dir[1] * h]);
    }
    const end = path[path.length - 1];
    k.tube(lp, path, 0.014, { color: AMBER, segments: 90 });
    k.lathe(lp, [[0.015, 0.03], [0.07, 0.0], [0.15, -0.08], [0.2, -0.2]], end[0], end[1] + 0.01, end[2], { color: AMBER, seg: 36 });
    k.sphere(lp, 0.04, end[0], end[1] - 0.14, end[2], { color: AMBER });
    k.pick(lp, { name: 'Arc lamp', desc: 'It leans over the sofa like an art director over your shoulder. Warmer, though.' });
    // three short glow dashes just beyond the shade's front rim (the side the camera sees)
    k.segments(lp, [-0.55, 0, 0.55].map((da) => {
      const a = Math.atan2(0.85, 0.5) + da, c = Math.cos(a), sn = Math.sin(a), y = end[1] - 0.22;
      return [[end[0] + c * 0.2, y, end[2] + sn * 0.2], [end[0] + c * 0.24, y - 0.07, end[2] + sn * 0.24]];
    }), { color: AMBER, width: 1.1, opacity: 0.75 });
  }

  /* ================= big plant (fiddle-leaf fig) ================= */
  {
    const pl = k.group(null, left + 0.55, 0, -2.3);
    k.lathe(pl, [[0, 0], [0.15, 0], [0.19, 0.38], [0.205, 0.4], [0.17, 0.4], [0, 0.37]], 0, 0, 0, {});
    k.line(pl, circleXZ(0, 0.33, 0, 0.183, 28), { width: 1, closed: true });
    k.tube(pl, [[0, 0.37, 0], [0.03, 0.8, 0.02], [-0.02, 1.25, 0.0], [0.02, 1.65, -0.02]], 0.016, { color: GREEN });
    k.tube(pl, [[0.01, 0.95, 0.01], [0.15, 1.15, 0.06], [0.24, 1.38, 0.08]], 0.01, { color: GREEN });
    // leaf shape (tip up), shared geometry
    const T = k.THREE;
    const L = 0.3, Wd = 0.2, half = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; half.push([Wd * 0.5 * Math.sin(PI * Math.pow(t, 0.72)), t * L]); }
    const shape = new T.Shape([...half.map(([x, y]) => new T.Vector2(x, y)), ...half.slice(1, -1).reverse().map(([x, y]) => new T.Vector2(-x, y))]);
    const leafGeo = new T.ShapeGeometry(shape);
    const leaves = [
      [0.0, 1.7, 0.0, 0.0, 0.25], [0.02, 1.58, 0.02, 1.6, 0.8], [0.0, 1.52, -0.01, 3.6, 0.85], [0.01, 1.42, 0.02, 5.3, 0.95],
      [0.0, 1.32, 0.0, 0.7, 1.05], [-0.01, 1.2, 0.0, 2.6, 1.0], [0.0, 1.08, 0.0, 4.4, 1.1], [0.24, 1.38, 0.08, 1.2, 0.5],
      [0.2, 1.3, 0.07, 0.2, 1.0], [0.22, 1.32, 0.08, 2.5, 1.0], [0.0, 0.98, 0.01, 5.9, 1.2], [0.01, 0.9, 0.0, 1.9, 1.25],
    ];
    leaves.forEach(([x, y, z, a, tilt], i) => {
      const g = k.group(pl, x, y, z, a);
      const inner = k.group(g);
      inner.rotation.x = tilt;
      const s = 0.85 + ((i * 37) % 10) / 30;
      k.mesh(inner, leafGeo, 0, 0, 0, { color: GREEN, scale: s });
      k.line(inner, [[0, 0, 0.003], [0, L * s * 0.55, 0.004], [0, L * s * 0.92, 0.003]], { color: GREEN, width: 0.9 });
    });
    k.pick(pl, { name: 'Fiddle-leaf fig', desc: 'The diva of the studio. Move it ten centimetres and it drops a leaf in protest.' });
  }

  /* ================= media console + TV ================= */
  {
    const mz = -2.4, mx = -0.25, mw = 1.9, md = 0.42;
    const mc = k.group(null, mx, 0, mz);
    [[-0.88, -0.17], [0.88, -0.17], [-0.88, 0.17], [0.88, 0.17]].forEach(([x, z]) => k.cyl(mc, 0.022, 0.014, 0.1, x, 0, z, { color: 'ink' }));
    k.box(mc, mw, 0.42, md, 0, 0.09, 0, { r: 0.015, color: 'ink' });
    const f = md / 2 + 0.003, dw = mw / 3;
    const segs = [];
    [-1, 1].forEach((s) => {                                      // door seams
      const x = s * dw / 2;
      segs.push([[x, 0.12, f], [x, 0.49, f]]);
    });
    [-1, 1].forEach((s) => {                                      // cane-slat doors
      for (let i = 1; i < 14; i++) {
        const x = s * (dw / 2 + (dw / 14) * i);
        if (Math.abs(x) < mw / 2 - 0.03) segs.push([[x, 0.15, f], [x, 0.46, f]]);
      }
    });
    segs.push([[-dw / 2 + 0.05, 0.3, f], [dw / 2 - 0.05, 0.3, f]]);  // middle shelf line
    k.segments(mc, segs, { color: 'ink', width: 0.8, opacity: 0.8 });
    // game box spines in the open middle shelf
    k.segments(mc, [0, 1, 2, 3].map((i) => [[-0.2 + i * 0.03, 0.31, f], [-0.2 + i * 0.03, 0.46, f]]), { color: 'accent', width: 1 });
    [-1, 1].forEach((s) => k.cyl(mc, 0.012, 0.012, 0.02, s * (dw / 2 + 0.05), 0.33, md / 2, { rx: PI / 2, color: 'ink' }));
    const top = 0.513;

    // TV
    const tv = k.group(mc, 0, top + 0.002, -0.04);
    k.box(tv, 0.42, 0.016, 0.2, 0, 0, 0, { r: 0.006, color: 'ink' });
    k.box(tv, 0.08, 0.12, 0.03, 0, 0.012, -0.03, { color: 'ink' });
    k.box(tv, 1.26, 0.74, 0.045, 0, 0.11, -0.01, { r: 0.012, color: 'ink' });
    const sz = -0.01 + 0.0225 + 0.003;
    k.line(tv, rectXY(-0.6, 0.14, 0.6, 0.82, sz), { color: 'ink', width: 1, closed: true });
    // a paused platformer on screen
    const g = [];
    g.push([[-0.58, 0.24, sz], [-0.18, 0.24, sz]], [[-0.18, 0.24, sz], [-0.18, 0.18, sz]], [[0.0, 0.18, sz], [0.0, 0.3, sz]], [[0.0, 0.3, sz], [0.58, 0.3, sz]]);
    g.push(...rectSegs(-0.1, 0.48, 0.02, 0.54, sz), ...rectSegs(0.02, 0.48, 0.08, 0.54, sz), ...rectSegs(0.25, 0.52, 0.31, 0.58, sz));
    g.push([[-0.36, 0.25, sz], [-0.37, 0.31, sz]], [[-0.36, 0.25, sz], [-0.34, 0.31, sz]], [[-0.355, 0.31, sz], [-0.355, 0.37, sz]], [[-0.355, 0.35, sz], [-0.39, 0.33, sz]], [[-0.355, 0.35, sz], [-0.32, 0.37, sz]]);
    k.segments(tv, g, { color: 'accent', width: 1.1 });
    k.line(tv, circleXY(-0.355, 0.39, 0.022, sz, 12), { color: 'accent', width: 1.1, closed: true });
    [[0.14, 0.42], [0.2, 0.44], [0.26, 0.42]].forEach(([x, y]) => k.line(tv, circleXY(x, y, 0.014, sz, 10), { color: AMBER, width: 1, closed: true }));
    k.line(tv, [[0.36, 0.3, sz], [0.36, 0.42, sz], [0.44, 0.39, sz], [0.36, 0.36, sz]], { color: GREEN, width: 1.1 });
    k.text(tv, 'PAUSED', 0, 0.66, sz, { size: 0.06, font: 'mono', weight: 700, color: 'accent' });
    k.text(tv, '♥♥♡', -0.5, 0.77, sz, { size: 0.035, font: 'sans', color: 'accent', align: 'left' });
    k.text(tv, '00420', 0.5, 0.77, sz, { size: 0.03, font: 'mono', color: 'accent', align: 'right' });

    // soundbar, game console, small plant
    k.box(mc, 0.8, 0.06, 0.08, 0, top + 0.002, 0.14, { r: 0.025, color: 'ink' });
    k.segments(mc, Array.from({ length: 18 }, (_, i) => { const x = -0.34 + i * 0.04; return [[x, top + 0.02, 0.183], [x, top + 0.045, 0.183]]; }), { color: 'ink', width: 0.7, opacity: 0.7 });
    const gc = k.group(mc, 0.7, top + 0.002, 0.02);
    k.box(gc, 0.3, 0.065, 0.22, 0, 0, 0, { r: 0.015, color: 'ink' });
    k.line(gc, [[-0.13, 0.034, 0.113], [0.06, 0.034, 0.113]], { color: 'accent', width: 1.2 });
    k.line(gc, circleXY(0.11, 0.034, 0.01, 0.113, 10), { color: 'ink', width: 1, closed: true });
    const sp = k.group(mc, -0.72, top + 0.002, 0.02);
    k.lathe(sp, [[0, 0], [0.06, 0], [0.075, 0.11], [0.065, 0.11], [0, 0.1]], 0, 0, 0, { color: 'accent' });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2;
      const h = 0.18 + (i % 3) * 0.06;
      k.line(sp, [[0, 0.1, 0], [Math.cos(a) * 0.05, 0.1 + h * 0.65, Math.sin(a) * 0.05], [Math.cos(a) * 0.11, 0.1 + h, Math.sin(a) * 0.11]], { color: GREEN, width: 1.1 });
    }
  }

  /* ================= coffee table + magazines + game + controller ================= */
  {
    const ct = k.group(null, -1.0, 0, 0.1);
    const tw = 1.1, td = 0.6, th = 0.42;
    k.box(ct, tw, 0.04, td, 0, th - 0.04, 0, { r: 0.015, color: 'ink' });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => k.cyl(ct, 0.02, 0.014, th - 0.04, sx * (tw / 2 - 0.07), 0, sz * (td / 2 - 0.07), { color: 'ink' }));
    k.box(ct, tw - 0.1, 0.025, td - 0.1, 0, 0.1, 0, { r: 0.008, color: 'ink' });
    // books + game box on the lower shelf
    [[0.04, 0.24, 0.17, 0.1], [0.035, 0.22, 0.16, -0.08], [0.03, 0.2, 0.14, 0.15]].reduce((y, [h, w, d, a], i) => {
      k.box(ct, w, h, d, -0.28, y, 0.02, { ry: a, color: i === 1 ? 'accent' : 'ink', r: 0.004 });
      return y + h + 0.002;
    }, 0.127);
    k.box(ct, 0.34, 0.05, 0.34, 0.25, 0.127, -0.02, { r: 0.006, color: AMBER, ry: 0.06 });
    k.text(ct, 'checkers!', 0.25, 0.18, -0.02, { rx: -PI / 2, size: 0.045, color: AMBER });
    const tt = th + 0.002;

    // magazines
    const mg = k.group(ct, -0.3, tt, 0.04);
    [[0.18, 'ink'], [-0.12, 'ink'], [0.06, 'accent']].forEach(([a, c], i) => {
      k.box(mg, 0.21, 0.012, 0.28, i * 0.012, i * 0.0135, -i * 0.008, { ry: a, color: c });
    });
    {
      const m3 = k.group(mg, 0.024, 0.0405, -0.016, 0.06);
      const z = 0.003;
      k.text(m3, 'FORM', 0, z, -0.085, { rx: -PI / 2, size: 0.045, font: 'sans', weight: 800, color: 'accent' });
      k.line(m3, circleXZ(0.0, z, 0.03, 0.055, 22), { color: 'accent', width: 1, closed: true });
      k.segments(m3, [[[-0.08, z, 0.115], [0.04, z, 0.115]], [[-0.08, z, 0.1], [0.0, z, 0.1]], [[-0.035, z, 0.03], [0.035, z, 0.03]]], { color: 'accent', width: 0.9 });
    }
    k.pick(mg, { name: 'Magazines', desc: 'Strictly research. The crossword in the back is also, technically, research.' });

    // board game (checkers mid-game)
    const bg = k.group(ct, 0.24, tt, -0.03, -0.12);
    k.box(bg, 0.34, 0.014, 0.34, 0, 0, 0, { r: 0.004, color: AMBER });
    {
      const y = 0.017, n = 8, c = 0.3 / n, hatch = [];
      k.grid(bg, 0.3, 0.3, c, 0, y, 0, { color: AMBER, opacity: 0.9, width: 0.9 });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if ((i + j) % 2) continue;
        const x0 = -0.15 + i * c, z0 = -0.15 + j * c;
        hatch.push([[x0 + c * 0.25, y, z0 + c * 0.75], [x0 + c * 0.75, y, z0 + c * 0.25]]);
      }
      k.segments(bg, hatch, { color: AMBER, width: 0.8, opacity: 0.8 });
      const sq = (i, j) => [-0.15 + (i + 0.5) * c, -0.15 + (j + 0.5) * c];
      [[1, 0, 'accent'], [3, 0, 'accent'], [2, 1, 'accent'], [5, 2, 'accent'], [4, 5, 'ink'], [6, 7, 'ink'], [1, 6, 'ink'], [3, 4, 'ink']].forEach(([i, j, col]) => {
        const [x, z] = sq(i, j);
        k.cyl(bg, 0.015, 0.015, 0.012, x, 0.0145, z, { color: col, seg: 20 });
      });
      k.box(bg, 0.026, 0.026, 0.026, 0.22, -0.0, 0.1, { r: 0.005, ry: 0.5, color: 'accent' });
    }
    k.pick(bg, { name: 'Board game', desc: 'The studio checkers league. Current champion: the intern, and she will not let us forget it.' });

    // controller
    const co = k.group(ct, 0.0, tt, 0.17, 0.35);
    {
      const ctrl = [[0, 0.034], [0.045, 0.037], [0.068, 0.03], [0.08, 0.01], [0.086, -0.02], [0.082, -0.05], [0.068, -0.064], [0.052, -0.058], [0.036, -0.028], [0, -0.024]];
      const full = ctrl.concat(ctrl.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
      const curve = new k.THREE.CatmullRomCurve3(full.map(([x, y]) => new k.THREE.Vector3(x, y, 0)), true, 'centripetal');
      const outline = curve.getPoints(72).slice(0, -1).map((v) => [v.x, v.y]);
      k.extrude(co, outline, 0.024, 0, 0.012, 0, { rx: -PI / 2, color: 'ink' });
      const yt = 0.024;
      [[-0.024, 0.014], [0.024, 0.014]].forEach(([x, z]) => {
        k.cyl(co, 0.006, 0.006, 0.006, x, yt, z, { color: 'ink', seg: 12 });
        k.cyl(co, 0.0095, 0.0095, 0.004, x, yt + 0.006, z, { color: 'ink', seg: 16 });
      });
      k.segments(co, [[[-0.012, yt + 0.002, -0.022], [-0.004, yt + 0.002, -0.022]], [[0.004, yt + 0.002, -0.022], [0.012, yt + 0.002, -0.022]]], { color: 'ink', width: 1.4 });
      [[0.052, -0.022], [0.064, -0.01], [0.052, 0.002], [0.04, -0.01]].forEach(([x, z]) => k.sphere(co, 0.0055, x, yt + 0.0005, z, { color: 'accent' }));
      k.segments(co, [[[-0.066, yt + 0.003, -0.01], [-0.038, yt + 0.003, -0.01]], [[-0.052, yt + 0.003, -0.024], [-0.052, yt + 0.003, 0.004]]], { color: 'ink', width: 2.2 });
    }
    k.pick(co, { name: 'Controller', desc: 'Player two has been "just checking one thing" since lunch. Highly productive breaks only.' });
    mug(ct, -0.43, tt, -0.18, 'ink');
  }

  /* ================= armchair facing the sofa ================= */
  {
    const ac = k.group(null, 0.6, 0, 0.5, -1.2);
    [[-0.34, -0.32], [0.34, -0.32], [-0.34, 0.32], [0.34, 0.32]].forEach(([x, z]) => k.cyl(ac, 0.022, 0.015, 0.14, x, 0, z, { color: 'ink', rx: z * 0.35, rz: -x * 0.35 }));
    k.box(ac, 0.8, 0.24, 0.78, 0, 0.12, 0, { r: 0.04 });
    k.box(ac, 0.54, 0.12, 0.6, 0, 0.362, 0.07, { r: 0.045 });
    k.box(ac, 0.78, 0.52, 0.2, 0, 0.3, -0.3, { r: 0.07, rx: -0.12 });
    [-1, 1].forEach((s) => k.box(ac, 0.13, 0.32, 0.76, s * 0.345, 0.26, 0.01, { r: 0.055 }));
    k.line(ac, [[-0.26, 0.484, 0.372], [0.26, 0.484, 0.372]], { width: 0.9, opacity: 0.6 });
    // knitted throw over the arm
    k.box(ac, 0.17, 0.14, 0.36, 0.345, 0.5, 0.05, { r: 0.05, color: 'accent' });
    k.segments(ac, [-0.12, -0.04, 0.04, 0.12].map((dz) => [[0.43, 0.52, 0.05 + dz], [0.43, 0.62, 0.05 + dz]]), { color: 'accent', width: 0.9 });
  }

  /* ================= pouf ================= */
  {
    const pf = k.group(null, -0.65, 0, 0.98);
    k.lathe(pf, [[0, 0], [0.22, 0], [0.26, 0.06], [0.27, 0.18], [0.24, 0.32], [0.18, 0.36], [0, 0.365]], 0, 0, 0, { color: AMBER, seg: 36 });
    k.segments(pf, Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * PI * 2; const c = Math.cos(a), s = Math.sin(a);
      return [[c * 0.274, 0.08, s * 0.274], [c * 0.262, 0.27, s * 0.262]];
    }), { color: AMBER, width: 0.9, opacity: 0.8 });
  }

  /* ================= bean bag ================= */
  {
    const bb = k.group(null, 1.8, 0, 1.6, -0.5);
    const prof = [[0, 0], [0.36, 0.01], [0.45, 0.1], [0.46, 0.22], [0.4, 0.38], [0.28, 0.52], [0.16, 0.57], [0.06, 0.54], [0, 0.53]];
    k.lathe(bb, prof, 0, 0, 0, { color: 'accent', scale: [1, 1, 0.92], seg: 40 });
    k.segments(bb, [0.3, 1.9, 3.5, 5.1].flatMap((a) => {
      const out = [];
      for (let i = 1; i < prof.length - 2; i++) {
        const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
        out.push([[Math.cos(a) * (r0 + 0.004), y0, Math.sin(a) * (r0 + 0.004) * 0.92], [Math.cos(a) * (r1 + 0.004), y1, Math.sin(a) * (r1 + 0.004) * 0.92]]);
      }
      return out;
    }), { color: 'accent', width: 0.9, opacity: 0.8 });
  }

  /* ================= crit board on castors ================= */
  {
    const cb = k.group(null, 2.05, 0, -1.75, -0.35);
    [-1, 1].forEach((s) => {
      k.box(cb, 0.06, 0.04, 0.5, s * 0.672, 0.05, 0, { color: 'ink', r: 0.01 });
      k.box(cb, 0.04, 1.8, 0.04, s * 0.672, 0.088, 0, { color: 'ink' });
      [-0.22, 0.22].forEach((z) => k.sphere(cb, 0.028, s * 0.672, 0.028, z, { color: 'ink' }));
    });
    k.box(cb, 1.3, 0.92, 0.03, 0, 0.84, 0, { color: 'ink' });
    k.box(cb, 1.2, 0.03, 0.06, 0, 0.8, 0.02, { color: 'ink' });              // marker tray
    [[-0.3, 'accent'], [-0.22, AMBER]].forEach(([x, c]) => k.cyl(cb, 0.008, 0.008, 0.12, x, 0.84, 0.035, { rz: PI / 2, color: c }));
    const z = 0.018, segs = [], pins = [];
    // sheet 1: phone wireframe
    segs.push(...rectSegs(-0.6, 1.0, -0.3, 1.52, z), ...rectSegs(-0.52, 1.08, -0.38, 1.42, z), [[-0.5, 1.37, z], [-0.4, 1.37, z]], [[-0.5, 1.3, z], [-0.42, 1.3, z]], ...rectSegs(-0.5, 1.13, -0.4, 1.24, z));
    pins.push([-0.45, 1.5]);
    // sheet 2: logo explorations
    segs.push(...rectSegs(-0.22, 1.12, 0.18, 1.66, z));
    pins.push([-0.02, 1.64]);
    // sheet 3: colour swatches
    segs.push(...rectSegs(0.26, 1.2, 0.6, 1.62, z));
    pins.push([0.43, 1.6]);
    // sheet 4 below
    segs.push(...rectSegs(-0.2, 0.9, 0.16, 1.07, z), [[-0.16, 1.02, z], [0.1, 1.02, z]], [[-0.16, 0.98, z], [0.05, 0.98, z]], [[-0.16, 0.94, z], [0.08, 0.94, z]]);
    pins.push([-0.02, 1.05]);
    k.segments(cb, segs, { color: 'ink', width: 1 });
    [[-0.12, 1.42], [0.06, 1.42], [-0.12, 1.24], [0.06, 1.24]].forEach(([x, y], i) => {
      if (i === 3) k.line(cb, [[x - 0.05, y - 0.04, z], [x + 0.05, y - 0.04, z], [x, y + 0.05, z]], { color: 'accent', width: 1.2, closed: true });
      else k.line(cb, circleXY(x, y, 0.05 - i * 0.008, z, 18), { color: i === 1 ? AMBER : 'accent', width: 1.2, closed: true });
    });
    k.segments(cb, [[[0.02, 1.2, z], [0.1, 1.28, z]]], { color: 'accent', width: 1.6 });       // "x" through one
    k.segments(cb, [[[0.1, 1.2, z], [0.02, 1.28, z]]], { color: 'accent', width: 1.6 });
    [['accent', 0.3, 1.5], [AMBER, 0.42, 1.5], [GREEN, 0.54, 1.5], ['#e8590c', 0.3, 1.32], ['ink', 0.42, 1.32]].forEach(([c, x, y]) => {
      k.line(cb, rectXY(x - 0.045, y - 0.07, x + 0.045, y + 0.07, z), { color: c, width: 1.1, closed: true });
      k.segments(cb, [[[x - 0.035, y - 0.04, z], [x + 0.035, y + 0.06, z]], [[x - 0.035, y - 0.0, z], [x + 0.01, y + 0.06, z]]], { color: c, width: 0.8, opacity: 0.8 });
    });
    // sticky notes
    [[0.3, 1.0], [0.44, 0.96], [0.56, 1.04]].forEach(([x, y]) => {
      k.line(cb, rectXY(x - 0.045, y - 0.045, x + 0.045, y + 0.045, z), { color: AMBER, width: 1.1, closed: true });
      k.segments(cb, [[[x - 0.03, y + 0.01, z], [x + 0.03, y + 0.01, z]], [[x - 0.03, y - 0.015, z], [x + 0.015, y - 0.015, z]]], { color: AMBER, width: 0.8 });
    });
    pins.forEach(([x, y]) => k.sphere(cb, 0.011, x, y, 0.026, { color: 'accent' }));
    k.text(cb, 'crit · fri 4pm', -0.36, 1.68, z, { size: 0.05, color: 'accent' });
    k.pick(cb, { name: 'Crit board', desc: 'Where ideas get pinned up and lovingly torn apart. Mostly lovingly. Bring snacks.' });
  }

  /* ================= skateboard on the floor ================= */
  {
    const sk = k.group(null, 0.75, 0, 2.15, 0.5);
    const deck = [];
    for (let i = 0; i <= 12; i++) { const a = -PI / 2 + (i / 12) * PI; deck.push([0.31 + Math.cos(a) * 0.105, Math.sin(a) * 0.105]); }
    for (let i = 0; i <= 12; i++) { const a = PI / 2 + (i / 12) * PI; deck.push([-0.31 + Math.cos(a) * 0.105, Math.sin(a) * 0.105]); }
    k.extrude(sk, deck, 0.016, 0, 0.085, 0, { rx: -PI / 2, color: 'accent' });
    [-0.24, 0.24].forEach((x) => {
      k.box(sk, 0.05, 0.03, 0.17, x, 0.047, 0, { color: 'ink', r: 0.008 });
      [-0.075, 0.075].forEach((z) => k.cyl(sk, 0.027, 0.027, 0.03, x, 0.027, z + Math.sign(z) * 0.0, { rx: PI / 2, color: 'ink', seg: 18 }));
    });
    k.line(sk, [[-0.28, 0.0945, -0.03], [-0.16, 0.0945, 0.04], [0.0, 0.0945, -0.04], [0.16, 0.0945, 0.04], [0.28, 0.0945, -0.02]], { color: 'accent', width: 1.2 });
  }

  /* ================= snake plant ================= */
  {
    const sn = k.group(null, 2.6, 0, 2.25);
    k.cyl(sn, 0.17, 0.15, 0.36, 0, 0, 0, { color: AMBER, seg: 32 });
    k.line(sn, circleXZ(0, 0.3, 0, 0.167, 28), { color: AMBER, width: 1, closed: true });
    const blade = [[-0.035, 0], [-0.04, 0.3], [-0.02, 0.62], [0, 0.72], [0.02, 0.6], [0.04, 0.28], [0.035, 0]];
    [[0, 0, 0.0, 0.05, 1.0], [0.06, 0.03, 0.9, -0.18, 0.85], [-0.07, 0.02, -0.7, 0.2, 0.9], [0.02, -0.07, 2.2, 0.15, 0.75], [-0.03, 0.07, 1.6, -0.12, 0.8], [0.08, -0.04, -1.4, 0.22, 0.65], [-0.08, -0.05, 2.8, -0.2, 0.7]].forEach(([x, z, a, lean, s]) => {
      const g = k.group(sn, x, 0.32, z, a);
      g.rotation.z = lean;
      k.extrude(g, blade.map(([bx, by]) => [bx, by * s]), 0.012, 0, 0, 0, { color: GREEN });
      k.segments(g, [0.25, 0.4, 0.55].map((t) => [[-0.03, t * s, 0.0075], [0.03, t * s + 0.03, 0.0075]]), { color: GREEN, width: 0.8, opacity: 0.8 });
    });
  }

  /* ================= bar cart ================= */
  {
    const bc = k.group(null, 2.55, 0, 0.35, PI / 2 - 0.25);
    const L = 0.78, D = 0.44;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      k.tube(bc, [[sx * L / 2, 0.06, sz * D / 2], [sx * L / 2, 0.8, sz * D / 2]], 0.011, { straight: true, color: AMBER });
      k.torus(bc, 0.035, 0.012, sx * L / 2, 0.04, sz * D / 2 + sz * 0.02, { color: AMBER });
    });
    k.tube(bc, [[-L / 2, 0.8, -D / 2], [-L / 2 - 0.12, 0.86, -D / 2], [-L / 2 - 0.12, 0.86, D / 2], [-L / 2, 0.8, D / 2]], 0.011, { straight: true, color: AMBER });
    [0.2, 0.72].forEach((y) => {
      k.box(bc, L - 0.03, 0.025, D - 0.03, 0, y, 0, { color: AMBER });
      k.line(bc, [[-L / 2 + 0.02, y + 0.06, -D / 2], [L / 2 - 0.02, y + 0.06, -D / 2], [L / 2 - 0.02, y + 0.06, D / 2], [-L / 2 + 0.02, y + 0.06, D / 2]], { color: AMBER, width: 1, closed: true });
    });
    const t1 = 0.746;
    k.lathe(bc, [[0, 0], [0.036, 0], [0.036, 0.2], [0.012, 0.26], [0.012, 0.31], [0, 0.31]], -0.22, t1, -0.06, { color: GREEN });
    k.lathe(bc, [[0, 0], [0.05, 0], [0.05, 0.14], [0.02, 0.18], [0.02, 0.21], [0, 0.21]], -0.08, t1, 0.08, { color: 'accent' });
    k.lathe(bc, [[0, 0], [0.032, 0], [0.032, 0.22], [0.011, 0.25], [0.011, 0.29], [0, 0.29]], 0.05, t1, -0.1, { color: 'ink' });
    [[0.2, 0.06], [0.28, -0.06]].forEach(([x, z]) => k.lathe(bc, [[0, 0], [0.03, 0], [0.036, 0.1], [0.032, 0.1], [0.026, 0.008], [0, 0.008]], x, t1, z, { color: 'ink' }));
    const t2 = 0.226;
    k.lathe(bc, [[0, 0], [0.08, 0], [0.1, 0.16], [0.094, 0.16], [0.076, 0.01], [0, 0.01]], -0.15, t2, 0, { color: AMBER });
    k.box(bc, 0.3, 0.03, 0.3, 0.17, t2 + 0.002, 0, { r: 0.004, color: 'ink' });
    k.box(bc, 0.3, 0.03, 0.3, 0.17, t2 + 0.034, 0, { r: 0.004, color: 'accent', ry: 0.12 });
  }
}
