/* The Studio — a line-drawn room you can explore.
 * Engine: camera rig, zones, fading, hover, pick-up view, UI, sound.
 * Each zone's contents are drawn by ./zones/<key>.js using the kit from ./lineart.js.
 */
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineArtRenderer, createKit, INK } from './lineart.js';
import { StudioSound } from './sound.js';
import { ROOM, ZONES } from './zones/index.js';

const V3 = THREE.Vector3;
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (dt, rate) => 1 - Math.exp(-dt * rate);
const easeOutBack = (t) => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

/* ------------------------------------------------------------------ */
/* Setup                                                               */
/* ------------------------------------------------------------------ */
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
renderer.autoClear = false;
const art = new LineArtRenderer(renderer);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 200);

let dark = false;
try { dark = localStorage.getItem('achme-studio-theme') === 'dark'; } catch (e) { /* storage unavailable */ }
const PAPER = { light: new THREE.Color('#ffffff'), dark: new THREE.Color('#141416') };
const ROOM_INK = { light: new THREE.Color('#26272b'), dark: new THREE.Color('#9d9ea4') };
const WHITE = new THREE.Color('#ffffff');
const bgColor = () => (dark ? PAPER.dark : PAPER.light);

const isNarrow = () => innerWidth / innerHeight < 0.95;

/* ------------------------------------------------------------------ */
/* Room shell                                                          */
/* ------------------------------------------------------------------ */
const roomMats = { solid: [], line: [] };
const walls = [];
function buildRoom() {
  const { halfW, halfD, height, wall } = ROOM;
  const solidMat = new THREE.MeshBasicMaterial({ color: ROOM_INK.light, side: THREE.DoubleSide });
  roomMats.solid.push(solidMat);
  const lineMat = (w) => {
    const m = new LineMaterial({ color: ROOM_INK.light, linewidth: w, transparent: true });
    art.registerLineMaterial(m); roomMats.line.push(m); return m;
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, halfD * 2), solidMat);
  floor.rotation.x = -Math.PI / 2;
  floor.userData.floor = true;
  scene.add(floor);

  const defs = [
    { name: 'back', size: [halfW * 2 + wall * 2, height, wall], pos: [0, height / 2, -halfD - wall / 2], n: [0, 0, -1] },
    { name: 'front', size: [halfW * 2 + wall * 2, height, wall], pos: [0, height / 2, halfD + wall / 2], n: [0, 0, 1] },
    { name: 'left', size: [wall, height, halfD * 2], pos: [-halfW - wall / 2, height / 2, 0], n: [-1, 0, 0] },
    { name: 'right', size: [wall, height, halfD * 2], pos: [halfW + wall / 2, height / 2, 0], n: [1, 0, 0] },
  ];
  const outlineMat = lineMat(2.2);
  for (const d of defs) {
    const geo = new THREE.BoxGeometry(...d.size);
    const mesh = new THREE.Mesh(geo, solidMat);
    mesh.position.set(...d.pos);
    scene.add(mesh);
    const eg = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(geo));
    const outline = new LineSegments2(eg, outlineMat);
    outline.position.copy(mesh.position);
    outline.layers.set(INK);
    scene.add(outline);
    // floor-level edge, used when the wall is cut away in a close-up
    const hx = d.size[0] / 2, hz = d.size[2] / 2, inner = -wall / 2;
    const fp = d.n[2] !== 0
      ? [[-hx, -height / 2 + 0.002, inner * d.n[2]], [hx, -height / 2 + 0.002, inner * d.n[2]]]
      : [[inner * d.n[0], -height / 2 + 0.002, -hz], [inner * d.n[0], -height / 2 + 0.002, hz]];
    const fg = new LineSegmentsGeometry(); fg.setPositions(fp.flat());
    const floorLine = new LineSegments2(fg, lineMat(1.6));
    floorLine.position.copy(mesh.position);
    floorLine.layers.set(INK);
    floorLine.visible = false;
    scene.add(floorLine);
    walls.push({ mesh, outline, floorLine, n: new V3(...d.n), p: new V3(...d.pos) });
  }
}
function updateWalls() {
  // cut away walls between the camera and the room (keep their outline, like a drawing)
  for (const w of walls) {
    const outside = camera.position.clone().sub(w.p).dot(w.n) > 0;
    w.mesh.visible = !outside;
    // in the overview a cut-away wall keeps its outline (the drawn room box);
    // close up it would slice through the furniture, so only its floor line stays
    w.outline.visible = !outside || currentZone === 'overview';
    w.floorLine.visible = outside && currentZone !== 'overview';
  }
}

/* ------------------------------------------------------------------ */
/* Zones                                                               */
/* ------------------------------------------------------------------ */
const zones = new Map(); // key -> { def, group, registry, picks: [], fade }
const pickables = [];

async function buildZones() {
  let seed = 11;
  for (const def of ZONES) {
    const group = new THREE.Group();
    group.position.set(def.center[0], 0, def.center[1]);
    group.userData.zone = def.key;
    scene.add(group);
    const registry = { solid: [], ink: [] };
    const zone = { def, group, registry, picks: [], fade: 0.4 };
    zones.set(def.key, zone);
    const kit = createKit({
      root: group, color: def.color, accent: def.accent, art, seed: seed++, registry,
      onPick: (obj, info) => registerPick(zone, obj, info),
    });
    try {
      const mod = await import(`./zones/${def.key}.js`);
      mod.default(kit, { ...def, width: def.size[0], depth: def.size[1], height: ROOM.height });
    } catch (err) {
      console.error(`[studio] zone "${def.key}" failed to build`, err);
    }
  }
}

function registerPick(zone, obj, info) {
  obj.userData.pick = { ...info, zone: zone.def.key };
  const own = { solid: [], ink: [] };
  const swap = new Map();
  obj.traverse((c) => {
    if (!c.material) return;
    const m0 = c.material;
    if (!swap.has(m0)) {
      const m = m0.clone();
      m.userData = { ...m0.userData };
      if (m.isLineMaterial) art.registerLineMaterial(m);
      (m.isLineMaterial || c.layers.mask & (1 << INK) ? own.ink : own.solid).push(m);
      swap.set(m0, m);
    }
    c.material = swap.get(m0);
  });
  obj.userData.mats = own;
  zone.picks.push(obj);
  pickables.push(obj);
}

/* Fading: every material lerps from its base ink colour towards the paper colour. */
const hsl = {};
function inkFor(base) {
  if (!dark) return base;
  base.getHSL(hsl);
  // lift dark inks more than bright ones so neutral casework stays readable on dark paper
  return base.clone().lerp(WHITE, hsl.l < 0.3 ? 0.55 : 0.28);
}
const tmpC = new THREE.Color();
function applyFade(m, f) {
  const target = tmpC.copy(inkFor(m.userData.base)).lerp(bgColor(), f);
  m.color.copy(target);
}
function zoneFadeTarget(key) {
  if (inspect.obj) return zones.get(key).fade; // freeze while holding something
  if (currentZone === 'overview') {
    if (hoverZone) return key === hoverZone ? 0 : 0.6;
    return 0.42;
  }
  return key === currentZone ? 0 : dark ? 0.93 : 0.86;
}
function updateFades(dt) {
  const k = damp(dt, 7);
  for (const [key, z] of zones) {
    z.fade += (zoneFadeTarget(key) - z.fade) * k;
    for (const m of z.registry.solid) applyFade(m, z.fade);
    for (const m of z.registry.ink) applyFade(m, z.fade);
    for (const p of z.picks) {
      const focus = currentZone === key && hoverPick && hoverPick !== p ? 0.62 : 0;
      const t = Math.max(z.fade, focus);
      p.userData.f = (p.userData.f ?? t) + (t - (p.userData.f ?? t)) * damp(dt, focus || hoverPick ? 14 : 7);
      for (const m of p.userData.mats.solid) applyFade(m, p.userData.f);
      for (const m of p.userData.mats.ink) applyFade(m, p.userData.f);
    }
  }
  roomMats.solid.forEach((m) => m.color.copy(dark ? ROOM_INK.dark : ROOM_INK.light));
  roomMats.line.forEach((m) => m.color.copy(dark ? ROOM_INK.dark : ROOM_INK.light));
  art.uniforms.bg.value.copy(bgColor());
}

/* ------------------------------------------------------------------ */
/* Camera rig (orbit around a target)                                  */
/* ------------------------------------------------------------------ */
const rig = { target: new V3(0, 0, 0.6), theta: -0.35, phi: 0.92, radius: 26 };
const goal = { target: new V3(0, 0, 0.6), theta: -0.35, phi: 0.92, radius: 26, baseTheta: -0.35 };
let currentZone = 'overview';

function poseFor(key) {
  if (key === 'overview') {
    // on portrait screens look down the room's long axis so all of it fits
    return isNarrow()
      ? { target: new V3(0, 0, 0), theta: -1.2, phi: 0.82, radius: 44 }
      : { target: new V3(0, 0, 0.2), theta: -0.35, phi: 0.9, radius: 23.5 };
  }
  const d = zones.get(key).def;
  const backRow = d.center[1] < 0;
  return { target: new V3(d.center[0], backRow ? 0.95 : 0.7, d.center[1]), theta: d.thetaOffset || 0, phi: 0.95, radius: isNarrow() ? 18.5 : 9.5 };
}
function goZone(key, instant = false) {
  if (key !== 'overview' && !zones.has(key)) return;
  currentZone = key;
  const p = poseFor(key);
  goal.target.copy(p.target); goal.theta = p.theta; goal.baseTheta = p.theta; goal.phi = p.phi; goal.radius = p.radius;
  if (instant) { rig.target.copy(p.target); rig.theta = p.theta; rig.phi = p.phi; rig.radius = p.radius; }
  document.querySelectorAll('.zone').forEach((b) => b.toggleAttribute('data-active', b.dataset.zone === key));
  movePill();
  hoverZone = null;
  renderObjList();
  showHint(key === 'overview' ? 'drag to look around · click an area to step in' : 'click anything to pick it up · esc to step back');
}
function updateCamera(dt) {
  const k = damp(dt, 4.5);
  rig.target.lerp(goal.target, k);
  rig.theta += (goal.theta - rig.theta) * k;
  rig.phi += (goal.phi - rig.phi) * k;
  rig.radius += (goal.radius - rig.radius) * k;
  camera.position.setFromSphericalCoords(rig.radius, rig.phi, rig.theta).add(rig.target);
  camera.lookAt(rig.target);
}

/* ------------------------------------------------------------------ */
/* Pick-up ("inspect") view                                            */
/* ------------------------------------------------------------------ */
const inspectScene = new THREE.Scene();
const inspectCam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.01, 50);
inspectCam.position.set(0, 0, 4);
const veilMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, depthWrite: false });
const veilScene = new THREE.Scene();
const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veilMat);
veil.frustumCulled = false;
veilScene.add(veil);
const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const inspect = { obj: null, pivot: null, t: 0, closing: false, vx: 0, vy: 0.4, mats: [], holder: null, radius: 1 };

function layoutInspect() {
  if (!inspect.pivot) return;
  const wide = innerWidth > 720;
  inspect.pivot.position.set(wide ? 0.42 : 0, wide ? 0 : 0.35, 0);
  // fit the object to the narrower side of the screen
  inspect.holder.scale.setScalar((0.85 * Math.min(1, inspectCam.aspect * 0.9)) / inspect.radius);
}
function openInspect(obj) {
  setHover(null, null);
  const clone = obj.clone(true);
  const mats = [];
  clone.traverse((c) => {
    if (!c.material) return;
    const m = c.material.clone();
    m.userData = { ...c.material.userData, base: c.material.userData.base || c.material.color.clone() };
    if (m.isLineMaterial) art.registerLineMaterial(m);
    m.color.copy(inkFor(m.userData.base));
    c.material = m;
    mats.push(m);
  });
  clone.position.set(0, 0, 0); clone.rotation.set(0, 0, 0); clone.scale.set(1, 1, 1);
  clone.updateMatrixWorld(true);
  const box = new THREE.Box3();
  clone.traverse((c) => { if (c.isMesh && !(c.layers.mask & (1 << INK))) box.expandByObject(c); });
  if (box.isEmpty()) box.setFromObject(clone);
  const center = box.getCenter(new V3());
  const radius = box.getSize(new V3()).length() / 2 || 0.3;
  const holder = new THREE.Group();
  clone.position.copy(center).negate();
  holder.add(clone);
  const pivot = new THREE.Group();
  pivot.add(holder);
  pivot.rotation.set(0.35, -0.6, 0);
  inspectScene.add(pivot);
  Object.assign(inspect, { obj, pivot, holder, radius, mats, t: 0, closing: false, vx: 0, vy: 0.4 });
  layoutInspect();
  obj.visible = false;
  const info = obj.userData.pick;
  $('cardK').textContent = zones.get(info.zone).def.label;
  $('cardK').style.color = zones.get(info.zone).def.color;
  $('cardT').textContent = info.name;
  $('cardD').textContent = info.desc || '';
  $('card').hidden = false;
  sound.sfx('pop');
  if (info.sound) setTimeout(() => sound.sfx(info.sound), 120);
  showHint('');
}
function closeInspect() {
  if (!inspect.obj || inspect.closing) return;
  inspect.closing = true; inspect.t = 1;
  $('card').hidden = true;
  sound.sfx('drop');
}
function finishClose() {
  inspect.obj.visible = true;
  inspectScene.remove(inspect.pivot);
  inspect.mats.forEach((m) => { art.lineMaterials.delete(m); m.dispose(); });
  const back = inspect.returnFocus;
  Object.assign(inspect, { obj: null, pivot: null, holder: null, mats: [], closing: false, returnFocus: null });
  back?.focus?.();
}

/* ------------------------------------------------------------------ */
/* UI                                                                  */
/* ------------------------------------------------------------------ */
const sound = new StudioSound();
const zonesEl = $('zones');
const zPill = zonesEl.querySelector('.pill');
function buildZoneBar() {
  ZONES.forEach((z, i) => {
    const b = document.createElement('button');
    b.className = 'zone'; b.dataset.zone = z.key; b.textContent = z.label;
    b.title = `${z.label} (${i + 1})`;
    b.addEventListener('click', () => {
      if (inspect.obj) closeInspect();
      goZone(currentZone === z.key ? 'overview' : z.key);
    });
    zonesEl.appendChild(b);
  });
}
function movePill() {
  const a = zonesEl.querySelector('.zone[data-active]');
  zPill.style.opacity = a ? 1 : 0;
  if (!a) return;
  zPill.style.width = `${a.offsetWidth}px`;
  zPill.style.transform = `translateX(${a.offsetLeft}px)`;
  a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
// Keyboard / screen-reader access to the objects of the current area
function renderObjList() {
  const ul = $('objList');
  ul.replaceChildren();
  const list = currentZone === 'overview' ? [] : zones.get(currentZone).picks;
  for (const p of list) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.textContent = `Pick up ${p.userData.pick.name}`;
    b.addEventListener('click', () => { if (inspect.obj) return; openInspect(p); inspect.returnFocus = b; });
    li.appendChild(b); ul.appendChild(li);
  }
}
let hintTimer;
function showHint(text) {
  const h = $('hint');
  clearTimeout(hintTimer);
  if (!text) { delete h.dataset.show; return; }
  h.textContent = text; h.dataset.show = '';
  hintTimer = setTimeout(() => delete h.dataset.show, 4500);
}
function setTheme(isDark) {
  dark = isDark;
  document.documentElement.toggleAttribute('data-dark', dark);
  veilMat.color.copy(bgColor());
  inspect.mats.forEach((m) => m.color.copy(inkFor(m.userData.base)));
  try { localStorage.setItem('achme-studio-theme', dark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
}
function togglePop(id, btn) {
  ['help', 'about'].forEach((p) => { if (p !== id) $(p).hidden = true; });
  const el = $(id); el.hidden = !el.hidden;
  btn.setAttribute('aria-expanded', !el.hidden);
}
$('soundBtn').addEventListener('click', async (e) => { e.currentTarget.setAttribute('aria-pressed', await sound.toggle()); });
$('themeBtn').addEventListener('click', () => setTheme(!dark));
$('helpBtn').addEventListener('click', (e) => togglePop('help', e.currentTarget));
$('aboutBtn').addEventListener('click', (e) => togglePop('about', e.currentTarget));

/* ------------------------------------------------------------------ */
/* Input                                                               */
/* ------------------------------------------------------------------ */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const pointers = new Map();
let down = null, dragged = false, pinch0 = 0, radius0 = 0;
let hoverZone = null, hoverPick = null;
const tip = $('tip');

const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function hitTest(x, y) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  for (const h of raycaster.intersectObjects(scene.children, true)) {
    if (!visibleChain(h.object)) continue;
    let pick = null, zone = null;
    for (let o = h.object; o; o = o.parent) {
      if (!pick && o.userData.pick) pick = o;
      if (o.userData.zone) { zone = o.userData.zone; break; }
    }
    return { pick, zone };
  }
  return { pick: null, zone: null };
}
function setHover(zone, pick, x, y) {
  hoverZone = zone; hoverPick = pick;
  let label = '';
  if (pick) label = pick.userData.pick.name;
  else if (zone) label = `click to view ${zones.get(zone).def.label.toLowerCase()}`;
  canvas.classList.toggle('hover', !!label);
  if (label) { tip.hidden = false; tip.textContent = label; tip.style.left = `${x}px`; tip.style.top = `${y}px`; }
  else tip.hidden = true;
}
function updateHover(x, y) {
  if (inspect.obj) return setHover(null, null);
  const { pick, zone } = hitTest(x, y);
  if (zone && zone !== currentZone) return setHover(zone, null, x, y);
  if (zone && pick && zone === currentZone) return setHover(null, pick, x, y);
  setHover(null, null);
}
function handleClick(x, y) {
  if (inspect.obj) return closeInspect();
  const { pick, zone } = hitTest(x, y);
  if (zone && zone !== currentZone) return goZone(zone);
  if (pick && zone === currentZone) return openInspect(pick);
}
const pDist = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) { down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY }; dragged = false; }
  else if (pointers.size === 2) { pinch0 = pDist(); radius0 = goal.radius; dragged = true; }
});
canvas.addEventListener('pointermove', (e) => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { if (!inspect.obj) goal.radius = clamp(radius0 * (pinch0 / pDist()), 4, 64); return; }
  if (!down) { if (e.pointerType === 'mouse') updateHover(e.clientX, e.clientY); return; }
  const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
  if (!dragged && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { dragged = true; canvas.classList.add('dragging'); setHover(null, null); }
  if (!dragged) return;
  if (inspect.obj) {
    inspect.vy = dx * 0.5; inspect.vx = dy * 0.5;
    inspect.pivot.rotation.y += dx * 0.01; inspect.pivot.rotation.x += dy * 0.01;
  } else {
    goal.theta = clamp(goal.theta - dx * 0.005, goal.baseTheta - 1.1, goal.baseTheta + 1.1);
    goal.phi = clamp(goal.phi - dy * 0.004, 0.3, 1.32);
  }
  down.lx = e.clientX; down.ly = e.clientY;
});
const endPointer = (e) => {
  pointers.delete(e.pointerId);
  if (pointers.size === 1 && down) { const [r] = pointers.values(); down.lx = r.x; down.ly = r.y; dragged = true; }
  if (down && !dragged && pointers.size === 0 && e.type === 'pointerup') handleClick(e.clientX, e.clientY);
  if (pointers.size === 0) { down = null; canvas.classList.remove('dragging'); }
};
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', () => { if (!down) setHover(null, null); });
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  goal.radius = clamp(goal.radius * (1 + e.deltaY * 0.0012), 4, 64);
}, { passive: false });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (inspect.obj) closeInspect();
    else if (!$('help').hidden || !$('about').hidden) { $('help').hidden = true; $('about').hidden = true; }
    else if (currentZone !== 'overview') goZone('overview');
    return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= ZONES.length && !inspect.obj) goZone(ZONES[n - 1].key);
  if (e.key === '0' && !inspect.obj) goZone('overview');
});
function resize() {
  art.setSize(innerWidth, innerHeight, Math.min(devicePixelRatio, 2));
  camera.aspect = inspectCam.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix(); inspectCam.updateProjectionMatrix();
  layoutInspect(); movePill();
  const narrow = isNarrow();
  if (narrow !== lastNarrow) { lastNarrow = narrow; const p = poseFor(currentZone); goal.target.copy(p.target); goal.radius = p.radius; }
}
let lastNarrow = isNarrow();
addEventListener('resize', resize);

/* ------------------------------------------------------------------ */
/* Loop                                                                */
/* ------------------------------------------------------------------ */
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.1);
  updateCamera(dt);
  updateWalls();
  updateFades(dt);

  let veilA = 0;
  if (inspect.pivot) {
    if (inspect.closing) { inspect.t -= dt / 0.22; if (inspect.t <= 0) finishClose(); }
    else inspect.t = Math.min(1, inspect.t + dt / 0.5);
    if (inspect.pivot) {
      const s = inspect.closing ? Math.max(inspect.t, 0) ** 2 : easeOutBack(inspect.t);
      inspect.pivot.scale.setScalar(Math.max(s, 1e-4));
      if (!down || !dragged) {
        inspect.pivot.rotation.y += inspect.vy * dt;
        inspect.pivot.rotation.x += inspect.vx * dt;
        inspect.vy += (0.4 - inspect.vy) * damp(dt, 2);
        inspect.vx *= Math.exp(-dt * 3);
      }
      veilA = inspect.closing ? Math.max(inspect.t, 0) : Math.min(1, inspect.t * 2.5);
    }
  }

  renderer.setClearColor(bgColor(), 1);
  renderer.clear();
  art.render(scene, camera);
  if (inspect.pivot) {
    veilMat.opacity = veilA * 0.88;
    renderer.render(veilScene, orthoCam);
    art.render(inspectScene, inspectCam, { overlay: true });
  }
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */
(async function boot() {
  try {
    await Promise.race([
      Promise.all([document.fonts.load('600 96px Caveat'), document.fonts.load('500 96px Inter'), document.fonts.load('500 96px "Geist Mono"')]),
      new Promise((r) => setTimeout(r, 3000)),
    ]);
  } catch (e) { /* fonts are optional */ }
  setTheme(dark);
  resize();
  buildRoom();
  await buildZones();
  buildZoneBar();
  goZone('overview', true);
  resize();
  window.__studio = { zones, pickables, camera, goZone, get currentZone() { return currentZone; }, get inspecting() { return !!inspect.obj; }, rig, goal };
  requestAnimationFrame(frame);
  setTimeout(() => { $('loader').dataset.done = ''; }, 200);
})();
