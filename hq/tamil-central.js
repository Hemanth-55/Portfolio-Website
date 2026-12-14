// Tamil voice assistant: the central AI of Cric Secrets HQ, standing in the middle of floor 60.
// Design (Nolan, Dec 14): one presence at the heart of the company, not a gadget on a table. A glass column rises
// from a floor dais; inside it a lattice of light, thousands of small nodes on nested shells, slowly turns like a
// mind at work. A bright nucleus at its centre leans toward whoever is looking. When Tamil speaks, a ring of light
// climbs the column and the lattice breathes with the voice; when it listens, the light turns teal.
// Inspired by the idea of a company's central intelligence in science fiction; an original design, not a copy of any film's.
// Hemi stays in charge: this is the company's voice and guide, it decides nothing on its own.
//
// API, same as tamil-voice.js: mount({ THREE, scene, camera, renderer, anchor, scale }) once, update(t, dt) every frame.
// anchor = a group at floor level where the column should stand (it is built upward from y = 0).
// Performance: 7 draw calls, additive basic materials, no shadows or transmission; fewer nodes on phones;
// nothing updates while the camera is away from the floor; reduced motion holds it still.

let T, cam, dom, root, lattice, base, nucleus, halo, glass, struts, pulse, dais, hit;
let mode = 'idle', level = 0, energy = 0.15, spin = 0, climb = 0;
const C = {};
const H = 4.1, R = 1.15, CY = 2.25; // column height, radius, lattice centre height (metres)

function glowTexture(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.22, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

// Nodes on nested Fibonacci shells: an even, calm lattice (no random clumps).
function latticePoints(n) {
  const shells = [[0.42, 0.18], [0.66, 0.32], [0.9, 0.5]], out = [], ga = Math.PI * (3 - Math.sqrt(5));
  shells.forEach(([r, share]) => {
    const m = Math.round(n * share);
    for (let i = 0; i < m; i++) {
      const y = 1 - (i + 0.5) / m * 2, s = Math.sqrt(1 - y * y), a = i * ga;
      out.push(r * s * Math.cos(a), r * y * 0.92, r * s * Math.sin(a), r);
    }
  });
  return out;
}

export function mount({ THREE, scene, camera, renderer, anchor, scale = 1 }) {
  T = THREE; cam = camera; dom = renderer.domElement;
  root = new THREE.Group(); root.name = 'tamil-central'; root.scale.setScalar(scale);
  (anchor || scene).add(root);

  C.rose = new THREE.Color('#FF3D7F'); C.gold = new THREE.Color('#FFC857'); C.teal = new THREE.Color('#2EC4B6');
  C.white = new THREE.Color('#FFE8DC'); C.glass = new THREE.Color('#F6D9E4');
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };
  const phone = Math.min(innerWidth, innerHeight) < 820 || (navigator.hardwareConcurrency || 8) <= 4;

  const tex = glowTexture(THREE);
  // 1 · The lattice: nodes on three shells, coloured from gold (inside) to rose (outside).
  const pts = latticePoints(phone ? 1100 : 2400), n = pts.length / 4;
  base = new Float32Array(n * 4); base.set(pts);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), tmp = new THREE.Color();
  for (let i = 0; i < n; i++) {
    pos.set([pts[i * 4], pts[i * 4 + 1] + CY, pts[i * 4 + 2]], i * 3);
    tmp.copy(C.gold).lerp(C.rose, (pts[i * 4 + 3] - 0.42) / 0.48); col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  lattice = new THREE.Points(lg, new THREE.PointsMaterial({ map: tex, size: phone ? 0.06 : 0.048, vertexColors: true, sizeAttenuation: true, ...add, opacity: 1 }));
  root.add(lattice);

  // 2 · The nucleus and its halo: the bright centre that turns toward the visitor.
  nucleus = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: C.white.clone(), ...add, opacity: 1 }));
  nucleus.scale.setScalar(0.42); nucleus.position.y = CY;
  halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: C.rose.clone(), ...add, opacity: 0.35 }));
  halo.scale.setScalar(2.9); halo.position.y = CY;
  root.add(halo, nucleus);

  // 3 · The glass column: a faint open cylinder.
  glass = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 48, 1, true), new THREE.MeshBasicMaterial({ color: C.glass.clone(), side: THREE.DoubleSide, ...add, opacity: 0.045 }));
  glass.position.y = H / 2; root.add(glass);

  // 4 · Struts and rims in one line set: 12 verticals, a rim top and bottom, and conduits from the rim to the lattice.
  const L = [], S = 12, RIM = 64;
  for (let i = 0; i < S; i++) { const a = i / S * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; L.push(x, 0, z, x, H, z); }
  [0.02, H].forEach(y => { for (let i = 0; i < RIM; i++) { const a = i / RIM * Math.PI * 2, b = (i + 1) / RIM * Math.PI * 2; L.push(Math.cos(a) * R, y, Math.sin(a) * R, Math.cos(b) * R, y, Math.sin(b) * R); } });
  for (let i = 0; i < S; i += 2) { const a = i / S * Math.PI * 2 + 0.26; L.push(Math.cos(a) * R, H, Math.sin(a) * R, Math.cos(a) * 0.3, CY + 0.95, Math.sin(a) * 0.3, Math.cos(a) * R, 0.02, Math.sin(a) * R, Math.cos(a) * 0.3, CY - 0.95, Math.sin(a) * 0.3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
  struts = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: C.gold.clone(), ...add, opacity: 0.32 }));
  root.add(struts);

  // 5 · The speaking pulse: a ring of light that climbs the column.
  const PG = new THREE.BufferGeometry(), pp = [];
  for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; pp.push(Math.cos(a) * R * 0.995, 0, Math.sin(a) * R * 0.995); }
  PG.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
  pulse = new THREE.Line(PG, new THREE.LineBasicMaterial({ color: C.white.clone(), ...add, opacity: 0 }));
  root.add(pulse);

  // 6 · The dais: where a visitor stands to talk, with radial ticks like a dial.
  const D = [];
  for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2, r0 = i % 10 === 0 ? 1.32 : 1.42; D.push(Math.cos(a) * r0, 0.012, Math.sin(a) * r0, Math.cos(a) * 1.55, 0.012, Math.sin(a) * 1.55); }
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, b = (i + 1) / 96 * Math.PI * 2; D.push(Math.cos(a) * 1.7, 0.012, Math.sin(a) * 1.7, Math.cos(b) * 1.7, 0.012, Math.sin(b) * 1.7); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(D, 3));
  dais = new THREE.LineSegments(dg, new THREE.LineBasicMaterial({ color: C.rose.clone(), ...add, opacity: 0.45 }));
  root.add(dais);

  // An invisible, generous target: a tap anywhere on the column opens the chat.
  hit = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.1, R * 1.1, H, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hit.position.y = H / 2; hit.name = 'tamil-central-hit'; hit.visible = false;
  root.add(hit);

  window.addEventListener('tamil:state', e => { mode = e.detail.state || 'idle'; if (typeof e.detail.level === 'number') level = e.detail.level; });

  const ray = new THREE.Raycaster(), v = new THREE.Vector2();
  let down = null;
  dom.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  dom.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || cam.position.y < -0.6) return;
    const b = dom.getBoundingClientRect();
    v.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(v, cam);
    if (ray.intersectObject(hit, false).length) window.TamilHost?.open();
  });

  return { group: root, hit };
}

const toCam = { x: 0, z: 0 };
export function update(t, dt = 0.016) {
  if (!root || cam.position.y < -0.6) return;
  const reduce = update.reduce ??= matchMedia('(prefers-reduced-motion: reduce)').matches;
  const speaking = mode === 'speaking' || mode === 'caption';
  const target = mode === 'listening' ? 0.55 : mode === 'thinking' ? 0.45 : speaking ? 0.35 + level * 0.5 : 0.15;
  energy += (target - energy) * Math.min(1, dt * 6);
  level *= 0.92;

  const k = Math.min(1, dt * 3);
  const tint = mode === 'listening' ? C.teal : mode === 'thinking' ? C.gold : C.rose;
  halo.material.color.lerp(tint, k); dais.material.color.lerp(tint, k);
  halo.material.opacity = 0.25 + energy * 0.5;
  if (reduce) { pulse.material.opacity = 0; return; }

  // The lattice turns slowly; faster while thinking. Each shell breathes with the voice.
  spin += dt * (mode === 'thinking' ? 0.9 : 0.18);
  lattice.rotation.y = spin;
  const p = lattice.geometry.attributes.position.array, n = p.length / 3;
  const amp = energy * 0.09;
  for (let i = 0; i < n; i++) {
    const r = base[i * 4 + 3], f = 1 + amp * Math.sin(t * (speaking ? 9 : 1.6) - r * 9 + i * 0.002);
    p[i * 3] = base[i * 4] * f; p[i * 3 + 1] = base[i * 4 + 1] * f + CY; p[i * 3 + 2] = base[i * 4 + 2] * f;
  }
  lattice.geometry.attributes.position.needsUpdate = true;

  // The nucleus leans a little toward the visitor, so the column seems to look at you.
  const wp = root.getWorldPosition(new T.Vector3());
  const dx = cam.position.x - wp.x, dz = cam.position.z - wp.z, d = Math.hypot(dx, dz) || 1;
  toCam.x += (dx / d * 0.16 - toCam.x) * k; toCam.z += (dz / d * 0.16 - toCam.z) * k;
  nucleus.position.set(toCam.x, CY + Math.sin(t * 1.3) * 0.03, toCam.z);
  nucleus.scale.setScalar(0.36 + energy * 0.3 + 0.02 * Math.sin(t * 2.1));

  // While Tamil speaks, a ring of light climbs the column, again and again.
  climb = speaking ? (climb + dt * (0.55 + level)) % 1 : 0;
  pulse.position.y = 0.05 + climb * (H - 0.1);
  pulse.material.opacity += ((speaking ? 0.85 * Math.sin(climb * Math.PI) : 0) - pulse.material.opacity) * Math.min(1, dt * 8);
  struts.material.opacity = 0.26 + energy * 0.3;
}
