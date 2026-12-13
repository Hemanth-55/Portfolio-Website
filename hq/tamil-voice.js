// Tamil's core: the Jarvis-style hologram above the war-room table on floor 60.
// The office calls mount() once with its own THREE, scene, camera, renderer and the `holo` group as anchor,
// then update(t, dt) every frame. The core reacts to the voice assistant (hq/tamil-host.js) through the
// 'tamil:state' event, and a click on it opens the chat.
// Performance: basic additive materials only (no transmission, no shadows), 7 draw calls, and no work
// while the camera is away from floor 60.

let T, cam, dom, root, core, glow, shell, rings = [], wave, dust, hit, waveBase;
let mode = 'idle', level = 0, energy = 0.15, hue = 0, spin = 0;
const C = {};

function glowTexture(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

export function mount({ THREE, scene, camera, renderer, anchor, replace = true, scale = 1 }) {
  T = THREE; cam = camera; dom = renderer.domElement;
  const parent = anchor || scene;
  if (replace && anchor) anchor.children.forEach(ch => { ch.visible = false; });
  root = new THREE.Group(); root.name = 'tamil-core'; root.scale.setScalar(scale);
  parent.add(root);

  C.rose = new THREE.Color('#FF3D7F'); C.gold = new THREE.Color('#FFC857'); C.teal = new THREE.Color('#2EC4B6'); C.white = new THREE.Color('#FFE8DC');
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };

  core = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16), new THREE.MeshBasicMaterial({ color: C.rose.clone(), ...add, opacity: 0.95 }));
  glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(THREE), color: C.rose.clone(), ...add, opacity: 0.85 }));
  glow.scale.setScalar(1.25);
  shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), new THREE.MeshBasicMaterial({ color: C.gold.clone(), wireframe: true, ...add, opacity: 0.28 }));
  root.add(glow, core, shell);

  [[0.52, 0.006, [Math.PI / 2, 0, 0]], [0.6, 0.004, [Math.PI / 2.6, 0.5, 0]], [0.68, 0.003, [Math.PI / 1.7, -0.4, 0.3]]].forEach(([r, t, rot], i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 128), new THREE.MeshBasicMaterial({ color: (i === 1 ? C.gold : C.rose).clone(), ...add, opacity: 0.55 }));
    m.rotation.set(...rot); rings.push(m); root.add(m);
  });

  // Voice waveform: a horizontal ring whose radius follows the voice.
  const N = 128; waveBase = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; waveBase.set([Math.cos(a), 0, Math.sin(a)], i * 3); }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  wave = new THREE.LineLoop(wg, new THREE.LineBasicMaterial({ color: C.white.clone(), ...add, opacity: 0.7 }));
  root.add(wave);

  // Data dust orbiting the core.
  const P = 180, pos = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 0.55 + Math.random() * 0.4, s = Math.sqrt(1 - u * u);
    pos.set([r * s * Math.cos(a), r * u * 0.55, r * s * Math.sin(a)], i * 3);
  }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: C.gold.clone(), size: 0.018, sizeAttenuation: true, ...add, opacity: 0.7 }));
  root.add(dust);

  // An invisible, generous target for clicks.
  hit = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hit.name = 'tamil-core-hit'; hit.visible = false; // not drawn; the raycaster still finds it
  root.add(hit);

  window.addEventListener('tamil:state', e => { mode = e.detail.state || 'idle'; if (typeof e.detail.level === 'number') level = e.detail.level; });

  // Click (not drag) on the core opens the chat.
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

export function update(t, dt = 0.016) {
  if (!root || cam.position.y < -0.6) return;
  const reduce = update.reduce ??= matchMedia('(prefers-reduced-motion: reduce)').matches;
  const speaking = mode === 'speaking' || mode === 'caption';
  const target = mode === 'listening' ? 0.55 : mode === 'thinking' ? 0.45 : speaking ? 0.35 + level * 0.5 : 0.15;
  energy += (target - energy) * Math.min(1, dt * 6);
  level *= 0.92;

  const tint = mode === 'listening' ? C.teal : mode === 'thinking' ? C.gold : C.rose;
  core.material.color.lerp(tint, Math.min(1, dt * 4));
  glow.material.color.lerp(tint, Math.min(1, dt * 4));

  if (reduce) { wave.visible = false; return; }
  spin += dt * (mode === 'thinking' ? 2.2 : 0.6);
  const beat = 1 + energy * 0.25 * Math.sin(t * (speaking ? 14 : 2.2));
  core.scale.setScalar(beat);
  glow.scale.setScalar(1.15 + energy * 0.9 + 0.05 * Math.sin(t * 1.7));
  shell.rotation.set(spin * 0.3, spin * 0.5, 0);
  rings[0].rotation.z = spin; rings[1].rotation.z = -spin * 0.8; rings[2].rotation.y = spin * 0.6;
  dust.rotation.y = -spin * 0.25;

  const p = wave.geometry.attributes.position.array, N = p.length / 3;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2;
    const r = 0.44 + energy * 0.09 * (Math.sin(a * 6 + t * 9) * 0.6 + Math.sin(a * 11 - t * 13) * 0.4);
    p[i * 3] = waveBase[i * 3] * r; p[i * 3 + 1] = energy * 0.03 * Math.sin(a * 4 + t * 5); p[i * 3 + 2] = waveBase[i * 3 + 2] * r;
  }
  wave.geometry.attributes.position.needsUpdate = true;
  wave.material.opacity = 0.25 + energy * 0.9;
}
