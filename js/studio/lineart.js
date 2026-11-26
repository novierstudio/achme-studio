/* Line-art rendering for The Studio.
 *
 * Every solid mesh is drawn as a white "paper" fill with ink outlines, detected
 * in screen space from depth + normals (so silhouettes, creases, cylinders and
 * spheres all get outlined automatically, hidden lines are removed).
 * Each mesh's material colour is the colour of its ink.
 *
 * Things that should be drawn as pure ink (wires, text, floor tiles, wall art,
 * thick room lines) live on the INK layer and are rendered on top, depth-tested
 * against the solid scene.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

export const INK = 1;

/* ------------------------------------------------------------------ */
/* Renderer pipeline                                                   */
/* ------------------------------------------------------------------ */

const ndMaterial = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  vertexShader: /* glsl */`
    varying vec3 vN; varying float vZ;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vZ = -mv.z;
      vN = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    varying vec3 vN; varying float vZ;
    void main() {
      vec3 n = normalize(vN);
      if (!gl_FrontFacing) n = -n;
      gl_FragColor = vec4(n, vZ);
    }`,
});

const compositeMaterial = new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: null }, tND: { value: null }, tDepth: { value: null },
    texel: { value: new THREE.Vector2() }, bg: { value: new THREE.Color('#ffffff') },
    thickness: { value: 1.0 }, wobble: { value: 1.2 }, transparentBg: { value: 0 },
    proj: { value: new THREE.Vector2(1, 1) }, // tan(fov/2)*aspect, tan(fov/2): rebuilds per-pixel view rays
  },
  depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth, transparent: true,
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tColor, tND, tDepth;
    uniform vec2 texel, proj; uniform vec3 bg; uniform float thickness, wobble, transparentBg;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      // hand-drawn wobble: nudge the sample position with low-frequency noise
      vec2 px = vUv / texel;
      vec2 w = vec2(noise(px * 0.012), noise(px * 0.012 + 31.7)) - 0.5;
      vec2 uv = vUv + w * texel * wobble * 2.0;

      float d0 = texture2D(tDepth, uv).r;
      bool empty = d0 >= 0.99999;
      vec4 c = texture2D(tND, uv);
      float edge = 0.0;
      float minZ = empty ? 1e9 : c.w;
      vec2 minUv = uv;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.785398;
        vec2 o = vec2(cos(a), sin(a)) * thickness * texel;
        vec2 suv = uv + o;
        float sd = texture2D(tDepth, suv).r;
        bool sEmpty = sd >= 0.99999;
        vec4 s = texture2D(tND, suv);
        if (empty != sEmpty) edge = 1.0;
        else if (!empty) {
          float dz = abs(s.w - c.w) / max(c.w, 1e-3);
          edge = max(edge, smoothstep(0.012, 0.03, dz));
          float nd = 1.0 - dot(s.xyz, c.xyz);
          edge = max(edge, smoothstep(0.10, 0.22, nd));
        }
        if (!sEmpty && s.w < minZ) { minZ = s.w; minUv = suv; }
      }
      // planarity test: 1/z is linear across a flat surface in screen space, so a kink in it
      // means a small step (a frame or sign a few cm off a wall) even when normals agree.
      // Grazing floors and walls stay flat and don't trigger it.
      if (!empty) {
        vec3 ray = normalize(vec3((vUv * 2.0 - 1.0) * proj, -1.0));
        float facing = abs(dot(c.xyz, ray));
        float ic = 1.0 / max(c.w, 1e-3);
        for (int i = 0; i < 4; i++) {
          float a = float(i) * 0.785398;
          vec2 o = vec2(cos(a), sin(a)) * thickness * texel;
          float da = texture2D(tDepth, uv + o).r, db = texture2D(tDepth, uv - o).r;
          if (da >= 0.99999 || db >= 0.99999) continue;
          float ia = 1.0 / max(texture2D(tND, uv + o).w, 1e-3), ib = 1.0 / max(texture2D(tND, uv - o).w, 1e-3);
          float lap = abs(ia + ib - 2.0 * ic) / ic;
          // ignore surfaces seen nearly edge-on, where depth precision gets noisy
          edge = max(edge, smoothstep(0.0035, 0.008, lap) * smoothstep(0.3, 0.55, facing));
        }
      }
      vec3 ink = texture2D(tColor, minUv).rgb;
      vec3 col = mix(bg, ink, edge);
      float alpha = transparentBg > 0.5 ? max(empty ? 0.0 : 1.0, edge) : 1.0;
      gl_FragColor = vec4(col, alpha);
      #include <colorspace_fragment>
      gl_FragDepth = empty ? 1.0 : d0;
    }`,
});

export class LineArtRenderer {
  constructor(renderer) {
    this.r = renderer;
    const mk = (type) => new THREE.WebGLRenderTarget(1, 1, { type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.colorRT = mk(THREE.UnsignedByteType);
    this.colorRT.texture.colorSpace = THREE.SRGBColorSpace;
    this.colorRT.depthTexture = new THREE.DepthTexture(1, 1, THREE.FloatType);
    // full float depth where the GPU can render to it (planarity test needs the precision)
    const floatOK = renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float');
    this.ndRT = mk(floatOK ? THREE.FloatType : THREE.HalfFloatType);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compositeMaterial);
    this.quad.frustumCulled = false;
    this.quadScene = new THREE.Scene();
    this.quadScene.add(this.quad);
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.lineMaterials = new Set();
    this.scale = 1;
  }
  get uniforms() { return compositeMaterial.uniforms; }
  setSize(w, h, dpr) {
    this.r.setPixelRatio(dpr);
    this.r.setSize(w, h);
    // supersample a little on low-DPI screens so lines stay smooth
    this.scale = Math.max(dpr, 1.6);
    const W = Math.round(w * this.scale), H = Math.round(h * this.scale);
    this.colorRT.setSize(W, H);
    this.ndRT.setSize(W, H);
    compositeMaterial.uniforms.texel.value.set(1 / W, 1 / H);
    compositeMaterial.uniforms.thickness.value = 0.75 * this.scale;
    this.lineMaterials.forEach((m) => m.resolution.set(w, h));
    this.size = { w, h };
  }
  registerLineMaterial(m) {
    this.lineMaterials.add(m);
    if (this.size) m.resolution.set(this.size.w, this.size.h);
  }
  /** Renders a scene in line-art. `overlay` = composite with transparent background over whatever is on screen. */
  render(scene, camera, { overlay = false } = {}) {
    const r = this.r;
    const prevLayers = camera.layers.mask;
    camera.layers.set(0);
    const prevBg = scene.background;
    scene.background = null;

    r.setRenderTarget(this.colorRT);
    r.setClearColor(0xffffff, 0); r.clear(true, true, true);
    r.render(scene, camera);

    scene.overrideMaterial = ndMaterial;
    r.setRenderTarget(this.ndRT);
    r.setClearColor(0x000000, 0); r.clear(true, true, true);
    r.render(scene, camera);
    scene.overrideMaterial = null;

    r.setRenderTarget(null);
    const u = compositeMaterial.uniforms;
    u.tColor.value = this.colorRT.texture;
    u.tND.value = this.ndRT.texture;
    u.tDepth.value = this.colorRT.depthTexture;
    u.transparentBg.value = overlay ? 1 : 0;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    u.proj.value.set(t * camera.aspect, t);
    if (overlay) r.clearDepth();
    r.render(this.quadScene, this.quadCam);

    camera.layers.set(INK);
    r.render(scene, camera);
    camera.layers.mask = prevLayers;
    scene.background = prevBg;
  }
}

/* ------------------------------------------------------------------ */
/* Drawing kit handed to each zone builder                             */
/* ------------------------------------------------------------------ */

function mulberry(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const FONTS = {
  hand: '"Caveat", "Gochi Hand", cursive',
  sans: 'Inter, system-ui, sans-serif',
  mono: '"Geist Mono", ui-monospace, monospace',
};

/**
 * Creates the kit for one zone.
 * @param {object} o
 * @param {THREE.Group} o.root      zone group (origin = centre of the zone footprint on the floor, +z towards the viewer)
 * @param {string} o.color          the zone's main ink colour
 * @param {string} o.accent         secondary ink colour
 * @param {LineArtRenderer} o.art
 * @param {Function} o.onPick       registers a pickable
 * @param {number} o.seed
 */
export function createKit({ root, color, accent, art, onPick, seed = 1, registry }) {
  const mats = new Map();
  const resolveColor = (c) => (c === undefined || c === null ? color : c === 'accent' ? accent : c === 'ink' ? '#2a2b30' : c);
  const solidMat = (c) => {
    const hex = resolveColor(c);
    if (!mats.has(hex)) {
      const m = new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide });
      m.userData.base = new THREE.Color(hex);
      registry.solid.push(m);
      mats.set(hex, m);
    }
    return mats.get(hex);
  };
  const place = (obj, parent, x = 0, y = 0, z = 0, o = {}) => {
    obj.position.set(x, y, z);
    if (o.rx) obj.rotation.x = o.rx;
    if (o.ry) obj.rotation.y = o.ry;
    if (o.rz) obj.rotation.z = o.rz;
    if (o.scale) Array.isArray(o.scale) ? obj.scale.set(...o.scale) : obj.scale.setScalar(o.scale);
    (parent || root).add(obj);
    return obj;
  };
  const solid = (geo, parent, x, y, z, o = {}) => place(new THREE.Mesh(geo, solidMat(o.color)), parent, x, y, z, o);

  const lineMat = (c, width = 1.4, opacity = 1) => {
    const hex = resolveColor(c);
    const m = new LineMaterial({ color: hex, linewidth: width, transparent: true, opacity, depthTest: true });
    m.userData.base = new THREE.Color(hex);
    m.userData.baseOpacity = opacity;
    art.registerLineMaterial(m);
    registry.ink.push(m);
    return m;
  };
  const inkLayer = (obj) => { obj.layers.set(INK); obj.traverse((c) => c.layers.set(INK)); return obj; };

  const kit = {
    THREE,
    root,
    color,
    accent,
    rand: mulberry(seed),

    /** Empty group to compose objects in. */
    group(parent, x = 0, y = 0, z = 0, ry = 0) {
      const g = new THREE.Group();
      return place(g, parent, x, y, z, { ry });
    },

    /** Box. y is the BOTTOM of the box. o: {color, r (corner radius), rx, ry, rz} */
    box(parent, w, h, d, x = 0, y = 0, z = 0, o = {}) {
      const r = o.r ? Math.min(o.r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3) : 0;
      const geo = r > 0.002 ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
      geo.translate(0, h / 2, 0);
      return solid(geo, parent, x, y, z, o);
    },

    /** Cylinder / cone. y is the BOTTOM. o: {color, seg, open, rx, ry, rz} */
    cyl(parent, rTop, rBottom, h, x = 0, y = 0, z = 0, o = {}) {
      const geo = new THREE.CylinderGeometry(rTop, rBottom, h, o.seg || 28, 1, !!o.open);
      geo.translate(0, h / 2, 0);
      return solid(geo, parent, x, y, z, o);
    },

    /** Sphere centred at x,y,z. o: {color, scale:[sx,sy,sz]} */
    sphere(parent, r, x = 0, y = 0, z = 0, o = {}) {
      return solid(new THREE.SphereGeometry(r, 28, 18), parent, x, y, z, o);
    },

    /** Torus centred at x,y,z (lies in the XY plane; rotate with rx to lay flat). o: {arc} */
    torus(parent, R, tube, x = 0, y = 0, z = 0, o = {}) {
      return solid(new THREE.TorusGeometry(R, tube, 12, 40, o.arc || Math.PI * 2), parent, x, y, z, o);
    },

    /** Revolve a profile [[radius, y], ...] around the Y axis (vases, mugs, lamps, kettlebells). */
    lathe(parent, points, x = 0, y = 0, z = 0, o = {}) {
      const geo = new THREE.LatheGeometry(points.map(([r, py]) => new THREE.Vector2(r, py)), o.seg || 32);
      return solid(geo, parent, x, y, z, o);
    },

    /** Extrude a 2D outline [[x,y], ...] (drawn in the XY plane) by `depth` along +z, centred on z. */
    extrude(parent, outline, depth, x = 0, y = 0, z = 0, o = {}) {
      const s = new THREE.Shape(outline.map(([px, py]) => new THREE.Vector2(px, py)));
      const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 });
      geo.translate(0, 0, -depth / 2);
      return solid(geo, parent, x, y, z, o);
    },

    /** Solid tube along a smooth path [[x,y,z], ...] — bars, pipes, arms, handles. */
    tube(parent, points, radius = 0.02, o = {}) {
      const curve = o.straight
        ? new THREE.CurvePath()
        : new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), !!o.closed, 'catmullrom', 0.1);
      if (o.straight) for (let i = 0; i < points.length - 1; i++) curve.add(new THREE.LineCurve3(new THREE.Vector3(...points[i]), new THREE.Vector3(...points[i + 1])));
      const geo = new THREE.TubeGeometry(curve, o.segments || Math.max(12, points.length * 10), radius, 10, !!o.closed);
      return solid(geo, parent, 0, 0, 0, o);
    },

    /** Any THREE geometry as a solid outlined object. */
    mesh(parent, geometry, x = 0, y = 0, z = 0, o = {}) { return solid(geometry, parent, x, y, z, o); },

    /** Ink polyline (never filled). points: [[x,y,z], ...]. o: {color, width (px), closed, opacity} */
    line(parent, points, o = {}) {
      const pts = points.flat();
      if (o.closed) pts.push(...points[0]);
      const g = new LineGeometry(); g.setPositions(pts);
      const l = new Line2(g, lineMat(o.color, o.width ?? 1.3, o.opacity ?? 1));
      l.computeLineDistances();
      return inkLayer(place(l, parent, 0, 0, 0, {}));
    },

    /** Ink line segments: pairs of points [[a,b], [c,d], ...]. Good for grids, tiles, hatching. */
    segments(parent, pairs, o = {}) {
      const g = new LineSegmentsGeometry(); g.setPositions(pairs.flat(2));
      const l = new LineSegments2(g, lineMat(o.color, o.width ?? 1.0, o.opacity ?? 1));
      return inkLayer(place(l, parent, 0, 0, 0, {}));
    },

    /** Floor grid / tiles in ink: a w×d rectangle split into cells, lying on y. */
    grid(parent, w, d, cell, x = 0, y = 0.003, z = 0, o = {}) {
      const pairs = [];
      for (let gx = -w / 2; gx <= w / 2 + 1e-6; gx += cell) pairs.push([[x + gx, y, z - d / 2], [x + gx, y, z + d / 2]]);
      for (let gz = -d / 2; gz <= d / 2 + 1e-6; gz += cell) pairs.push([[x - w / 2, y, z + gz], [x + w / 2, y, z + gz]]);
      return kit.segments(parent, pairs, { width: 0.8, opacity: 0.55, ...o });
    },

    /** Ink text on a flat plane facing +z (rotate with rx/ry). o: {size (m, cap height-ish), color, font:'hand'|'sans'|'mono', weight, align} */
    text(parent, str, x = 0, y = 0, z = 0, o = {}) {
      const size = o.size || 0.15;
      const font = `${o.weight || (o.font === 'hand' || !o.font ? 600 : 500)} 96px ${FONTS[o.font || 'hand']}`;
      const c = document.createElement('canvas');
      const g = c.getContext('2d');
      g.font = font;
      const w = Math.ceil(g.measureText(str).width) + 24;
      c.width = w; c.height = 128;
      g.font = font; g.fillStyle = '#ffffff'; g.textBaseline = 'middle';
      g.fillText(str, 12, 66);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const hex = resolveColor(o.color);
      const m = new THREE.MeshBasicMaterial({ map: tex, color: hex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      m.userData.base = new THREE.Color(hex);
      m.userData.baseOpacity = 1;
      registry.ink.push(m);
      const h = size * 1.33, pw = h * (w / 128);
      const geo = new THREE.PlaneGeometry(pw, h);
      if (o.align === 'left') geo.translate(pw / 2, 0, 0);
      if (o.align === 'right') geo.translate(-pw / 2, 0, 0);
      const mesh = new THREE.Mesh(geo, m);
      return inkLayer(place(mesh, parent, x, y, z, o));
    },

    /** Mark an object (usually a group) as something visitors can pick up. */
    pick(obj, info) { onPick(obj, info); return obj; },
  };
  return kit;
}
