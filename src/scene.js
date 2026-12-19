import * as THREE from 'three';

// Palette: black, red accent, white.
const ACCENT = 0x3ce05a;
const INK = 0x0b0b0c;
const STEEL = 0x2a2a2d;
const WHITE = 0xffffff;

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.3, ...o });
const glow = (color, k = 2.2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: k, roughness: 0.3 });
const mesh = (geo, m, pos = [0, 0, 0], rot = [0, 0, 0]) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(...pos);
  o.rotation.set(...rot);
  return o;
};
const smooth = (t) => t * t * (3 - 2 * t);
// ---------- Detail helpers (screws, vents, ports, cables, props) ----------
const TAU = Math.PI * 2;
function ringMesh(r, tube, color, pos, rot = [0, 0, 0]) {
  return mesh(new THREE.TorusGeometry(r, tube, 12, 72), mat(color, { metalness: 0.85, roughness: 0.22 }), pos, rot);
}
function screws(radius, count, z, target, size = 0.02) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU;
    target.add(mesh(new THREE.CylinderGeometry(size, size, 0.03, 10), mat(0x9a9aa0, { metalness: 1, roughness: 0.3 }), [Math.cos(a) * radius, Math.sin(a) * radius, z], [Math.PI / 2, 0, 0]));
  }
}
function cable(points, target, color = 0x111114) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  target.add(mesh(new THREE.TubeGeometry(curve, 48, 0.02, 8, false), mat(color, { roughness: 0.8 })));
}


// ---------- Camera module (detailed) ----------
export function makeCameraModule() {
  const g = new THREE.Group();
  const shell = mat(0x17181b, { metalness: 0.75, roughness: 0.22 });
  const trim = mat(0xbfc3c9, { metalness: 1, roughness: 0.18 });
  const green = glow(ACCENT, 1.6);
  // main housing: lathe profile for a smooth bullet body
  const pts = [[0.0, -0.5], [0.36, -0.5], [0.42, -0.42], [0.44, -0.2], [0.44, 0.2], [0.42, 0.38], [0.36, 0.46]].map(([r, y]) => new THREE.Vector2(r, y));
  const housing = mesh(new THREE.LatheGeometry(pts, 64), shell, [0, 0, 0], [Math.PI / 2, 0, 0]);
  g.add(housing);
  // front bezel with brushed trim ring
  g.add(ringMesh(0.44, 0.025, 0xbfc3c9, [0, 0, 0.42]));
  g.add(ringMesh(0.36, 0.012, 0x2a2b30, [0, 0, 0.44]));
  // lens barrel: 3 stepped cylinders
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.12, 48), mat(0x0b0b0d, { metalness: 0.9, roughness: 0.3 }), [0, 0, 0.5], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.2, 48), trim, [0, 0, 0.6], [Math.PI / 2, 0, 0]));
  g.add(ringMesh(0.22, 0.01, 0x101012, [0, 0, 0.71]));
  // glass: physical material with clearcoat reflection
  const glass = mesh(new THREE.CircleGeometry(0.2, 64), new THREE.MeshPhysicalMaterial({ color: 0x06121a, metalness: 0.1, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02, emissive: 0x0a2a14, emissiveIntensity: 0.8 }), [0, 0, 0.72]);
  g.add(glass);
  // inner lens rings (depth illusion)
  for (let k = 0; k < 3; k++) g.add(ringMesh(0.06 + k * 0.045, 0.005, 0x1a3a26, [0, 0, 0.725 + k * 0.001]));
  g.add(mesh(new THREE.SphereGeometry(0.035, 16, 12), green, [0.08, 0.08, 0.74]));
  // IR ring: 16 LEDs on the front face
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), glow(0xffffff, 2.2), [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.5]));
  }
  // status LED on top, sunshield ridge
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.02, 0.06), green, [0, 0.42, 0.22]));
  g.add(mesh(new THREE.BoxGeometry(0.8, 0.03, 0.2), shell, [0, 0.44, 0.42]));
  // screws on back cap
  screws(0.3, 6, -0.46, g, 0.02);
  // rear cap + cable gland
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 32), mat(0x0e0e10), [0, 0, -0.54], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), trim, [0, -0.2, -0.56], [Math.PI / 2, 0, 0]));
  // mounting bracket: arm + base plate + bolts
  g.add(mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), mat(0x2a2b30, { metalness: 0.8, roughness: 0.3 }), [0, -0.8, -0.24]));
  g.add(mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.08, 48), shell, [0, -1.27, -0.24]));
  screws(0.32, 4, -1.23, g, 0.025);
  cable([[0, -0.56, -0.5], [0.1, -0.9, -0.5], [0.05, -1.2, -0.45], [0.02, -1.4, -0.3]], g);
  return g;
}

// ---------- 33-point skeleton (MediaPipe Pose layout) ----------
const JOINTS = [
  [0, 1.9], [-0.03, 1.95], [-0.05, 1.95], [-0.07, 1.95], [0.03, 1.95], [0.05, 1.95], [0.07, 1.95],
  [-0.1, 1.92], [0.1, 1.92], [-0.04, 1.8], [0.04, 1.8], [-0.3, 1.5], [0.3, 1.5], [-0.42, 1.15],
  [0.42, 1.15], [-0.46, 0.85], [0.46, 0.85], [-0.48, 0.8], [0.48, 0.8], [-0.47, 0.8], [0.47, 0.8],
  [-0.44, 0.82], [0.44, 0.82], [-0.15, 0.9], [0.15, 0.9], [-0.16, 0.5], [0.16, 0.5], [-0.16, 0.08],
  [0.16, 0.08], [-0.18, 0.02], [0.18, 0.02], [-0.14, 0.02], [0.14, 0.02],
];
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25],
  [25, 27], [24, 26], [26, 28], [27, 29], [28, 30], [29, 31], [30, 32], [15, 19], [16, 20], [15, 17], [16, 18], [0, 11], [0, 12]];

export function makeSkeleton() {
  const g = new THREE.Group();
  const pts = JOINTS.map(([x, y]) => {
    const s = mesh(new THREE.SphereGeometry(0.045, 14, 12), glow(ACCENT, 2.4), [x, y, 0]);
    g.add(s);
    return s;
  });
  const pos = [];
  BONES.forEach(([a, b]) => pos.push(...JOINTS[a], 0, ...JOINTS[b], 0));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: WHITE, transparent: true, opacity: 0.85 })));
  g.userData.joints = pts;
  return g;
}

// ---------- Person (articulated, simple but readable) ----------
function limb(parent, x, y, uLen, fLen, m) {
  const sh = new THREE.Group();
  sh.position.set(x, y, 0);
  parent.add(sh);
  sh.add(mesh(new THREE.CapsuleGeometry(0.07, uLen, 4, 12), m, [0, -uLen / 2, 0]));
  const el = new THREE.Group();
  el.position.y = -uLen;
  sh.add(el);
  el.add(mesh(new THREE.CapsuleGeometry(0.06, fLen, 4, 12), m, [0, -fLen / 2, 0]));
  return { sh, el };
}

export function makePerson({ suit = 0x3ce05a } = {}) {
  const g = new THREE.Group();
  const cloth = mat(suit, { roughness: 0.75 });
  const skin = mat(0xf4f4f4, { roughness: 0.5 });
  g.add(mesh(new THREE.CapsuleGeometry(0.22, 0.55, 6, 16), cloth, [0, 1.2, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.17, 28, 20), skin, [0, 1.98, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.07, 0.34, 0.03), glow(ACCENT, 1.2), [0, 1.25, 0.22]));
  g.add(mesh(new THREE.SphereGeometry(0.182, 24, 16, 0, TAU, 0, Math.PI * 0.5), mat(0x0d0d0f, { roughness: 0.9 }), [0, 2.0, -0.01]));
  g.add(mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 32), mat(STEEL), [0, 1.8, 0], [Math.PI / 2, 0, 0]));
  const arms = { l: limb(g, -0.3, 1.5, 0.32, 0.3, cloth), r: limb(g, 0.3, 1.5, 0.32, 0.3, cloth) };
  const legs = { l: limb(g, -0.12, 0.85, 0.42, 0.42, mat(0xdcdce2, { roughness: 0.6 })), r: limb(g, 0.12, 0.85, 0.42, 0.42, mat(0xdcdce2, { roughness: 0.6 })) };
  for (const side of [-1, 1]) {
    g.add(mesh(new THREE.SphereGeometry(0.06, 12, 10), skin, [side * 0.3, 1.14, 0]));
    g.add(mesh(new THREE.BoxGeometry(0.14, 0.07, 0.26), mat(0x101012), [side * 0.12, 0.04, 0.05]));
  }
  return { group: g, arms, legs };
}

export const poseWalk = (p, t, phase = 0) => {
  const s = Math.sin(t * 5 + phase);
  p.legs.l.sh.rotation.x = s * 0.5;
  p.legs.r.sh.rotation.x = -s * 0.5;
  p.arms.l.sh.rotation.x = -s * 0.4;
  p.arms.r.sh.rotation.x = s * 0.4;
  p.arms.l.el.rotation.x = 0;
  p.arms.r.el.rotation.x = 0;
};
export const poseType = (p, t) => {
  p.legs.l.sh.rotation.x = -1.45;
  p.legs.r.sh.rotation.x = -1.45;
  p.legs.l.el.rotation.x = 1.45;
  p.legs.r.el.rotation.x = 1.45;
  p.arms.l.sh.rotation.x = -1.35 + Math.sin(t * 13) * 0.05;
  p.arms.r.sh.rotation.x = -1.35 + Math.sin(t * 13 + 1.6) * 0.05;
  p.arms.l.el.rotation.x = -0.4 + Math.sin(t * 13) * 0.08;
  p.arms.r.el.rotation.x = -0.4 + Math.sin(t * 13 + 1.6) * 0.08;
};
export const poseCard = (p, t) => {
  const k = (Math.sin(t * 2.1) + 1) / 2;
  p.arms.r.sh.rotation.x = -k * 1.9;
  p.arms.r.el.rotation.x = -k * 1.2;
  p.legs.l.sh.rotation.x = 0;
  p.legs.r.sh.rotation.x = 0;
};

// ---------- Screen texture for the monitor ----------
function makeScreen() {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 432;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (t) => {
    ctx.fillStyle = '#070708'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#3ce05a'; ctx.fillRect(0, 0, c.width, 54);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 24px JetBrains Mono, monospace';
    ctx.fillText('SENTRA · LIVE', 20, 36);
    ctx.font = '20px JetBrains Mono, monospace';
    ctx.fillText('● REC ' + Math.floor(t) % 60 + 's', c.width - 170, 36);
    // skeleton
    const ox = 210, oy = 430, s = 170;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath();
    const sway = Math.sin(t * 1.4) * 6;
    const P = (i) => [ox + JOINTS[i][0] * s + sway, oy - JOINTS[i][1] * s + 40];
    [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]].forEach(([a, b]) => {
      const [x1, y1] = P(a), [x2, y2] = P(b); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    });
    ctx.stroke();
    ctx.fillStyle = '#3ce05a';
    for (let i = 0; i < JOINTS.length; i++) { const [x, y] = P(i); ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
    // stats
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px Unbounded, sans-serif';
    ctx.fillText('47', 420, 150);
    ctx.font = '20px Inter, sans-serif'; ctx.fillStyle = '#d5d5d5';
    ctx.fillText('сейчас в зоне', 420, 180);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Unbounded, sans-serif';
    ctx.fillText('12 мин', 420, 260);
    ctx.font = '20px Inter, sans-serif'; ctx.fillStyle = '#d5d5d5';
    ctx.fillText('простой участка 3', 420, 290);
    ctx.fillStyle = '#3ce05a'; ctx.font = 'bold 22px JetBrains Mono, monospace';
    ctx.fillText('ALERT · каска не обнаружена', 420, 350);
    // scan line
    const y = (t * 120) % c.height;
    ctx.fillStyle = 'rgba(60,224,90,0.35)'; ctx.fillRect(0, y, c.width, 4);
    tex.needsUpdate = true;
  };
  return { tex, draw };
}

// ---------- Desk: monitor + keyboard + operator ----------
export function makeDesk() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(3.0, 0.08, 1.4), mat(0x101012, { metalness: 0.5, roughness: 0.35 }), [0, 0.82, 0.2]));
  g.add(mesh(new THREE.BoxGeometry(0.2, 0.82, 0.2), mat(STEEL), [-1.3, 0.41, 0.2]));
  g.add(mesh(new THREE.BoxGeometry(0.2, 0.82, 0.2), mat(STEEL), [1.3, 0.41, 0.2]));
  // monitor
  const mon = new THREE.Group();
  mon.position.set(0, 1.34, -0.2);
  mon.add(mesh(new THREE.BoxGeometry(1.9, 1.1, 0.06), mat(0x050506, { metalness: 0.7 })));
  mon.add(mesh(new THREE.BoxGeometry(1.92, 1.12, 0.02), glow(ACCENT, 0.5), [0, 0, 0.036]));
  for (let k = 0; k < 6; k++) mon.add(mesh(new THREE.BoxGeometry(0.9, 0.012, 0.01), mat(INK), [0, -0.35 + k * 0.06, -0.035]));
  mon.add(mesh(new THREE.SphereGeometry(0.02, 8, 8), glow(0x00ff88, 3), [0.85, -0.5, 0.035]));
  const scr = makeScreen();
  mon.add(mesh(new THREE.PlaneGeometry(1.76, 0.99), new THREE.MeshBasicMaterial({ map: scr.tex }), [0, 0, 0.032]));
  mon.add(mesh(new THREE.BoxGeometry(0.12, 0.5, 0.06), mat(STEEL), [0, -0.8, -0.04]));
  mon.add(mesh(new THREE.BoxGeometry(0.7, 0.04, 0.4), mat(STEEL), [0, -1.05, -0.1]));
  g.add(mon);
  // keyboard + mouse
  g.add(mesh(new THREE.BoxGeometry(1.0, 0.03, 0.32), mat(0x0d0d0f), [0, 0.88, 0.5]));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
    g.add(mesh(new THREE.BoxGeometry(0.075, 0.02, 0.06), mat(0x1f1f23), [-0.44 + c * 0.098, 0.905, 0.42 + r * 0.06]));
  }
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.012, 0.36), mat(0x0a0a0c), [0.7, 0.85, 0.55]));
  g.add(mesh(new THREE.SphereGeometry(0.07, 20, 14), mat(0x111114), [0.7, 0.9, 0.5], [0, 0, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.2, 24), mat(0xf4f4f4, { roughness: 0.3 }), [-1.05, 0.96, 0.6]));
  g.add(mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 24), mat(0x2a1208), [-1.05, 1.07, 0.6]));
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.2, 16), mat(0x2c3a2c), [1.15, 0.96, -0.2]));
  for (let k = 0; k < 6; k++) { const a = k * 1.1; g.add(mesh(new THREE.SphereGeometry(0.1, 12, 10), mat(0x2f6b3a, { roughness: 0.7 }), [1.15 + Math.cos(a) * 0.1, 1.2 + (k % 2) * 0.1, -0.2 + Math.sin(a) * 0.1])); }
  cable([[-0.5, 0.9, 0.9], [-0.8, 0.8, 1.2], [-1.2, 0.2, 1.4], [-1.6, 0.02, 1.2]], g);
  // operator, seated on a chair behind the keyboard
  const person = makePerson();
  person.group.position.set(0, -0.35, 1.5);
  person.group.rotation.y = Math.PI;
  g.add(person.group);
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), mat(0x17171a), [0, 0.12, 1.5]));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 12), mat(STEEL), [0, -0.1, 1.5]));
  // small camera on the wall behind the monitor
  const cam = makeCameraModule();
  cam.scale.setScalar(0.4);
  cam.position.set(1.9, 2.3, -1.2);
  g.add(cam);
  return { group: g, person, draw: scr.draw };
}

// ---------- Doorway with zone line + walkers ----------
export function makeDoor(onCount) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), mat(STEEL), [-1.2, 1.3, 0.6]));
  g.add(mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), mat(STEEL), [1.2, 1.3, 0.6]));
  g.add(mesh(new THREE.BoxGeometry(2.62, 0.22, 0.22), mat(STEEL), [0, 2.6, 0.6]));
  // glowing zone line on the floor
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.02, 3.0), glow(ACCENT, 2.5), [0, 0.01, 0.6]));
  g.add(mesh(new THREE.PlaneGeometry(9, 5), mat(0x0a0a0b), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const walkers = [0, 1.7, 3.4].map((off, i) => {
    const p = makePerson({ suit: i % 2 ? 0x3ce05a : 0x2bb34a });
    p.group.rotation.y = Math.PI / 2;
    p.off = off;
    p.last = -10;
    g.add(p.group);
    return p;
  });
  const update = (t) => {
    walkers.forEach((p, i) => {
      const cycle = 6;
      const u = ((t + p.off) % cycle) / cycle; // 0..1
      const x = -3.6 + u * 7.2;
      p.group.position.set(x, 0, 0.6 + (i - 1) * 0.12);
      poseWalk(p, t * 1.6, i);
      if (x > 0 && p.last <= 0) onCount && onCount();
      p.last = x;
    });
  };
  return { group: g, update };
}

// ---------- Turnstile with card reader + camera ----------
export function makeTurnstile() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.9, 40), mat(INK, { metalness: 0.7 }), [0, 0.45, 0]));
  const rotor = new THREE.Group();
  rotor.position.set(0, 1.0, 0);
  for (let i = 0; i < 3; i++) {
    const arm = mesh(new THREE.BoxGeometry(0.9, 0.07, 0.07), glow(ACCENT, 1.1), [0.45, 0, 0]);
    const piv = new THREE.Group();
    piv.rotation.y = (i / 3) * Math.PI * 2;
    piv.add(arm);
    rotor.add(piv);
  }
  g.add(rotor);
  g.add(mesh(new THREE.BoxGeometry(0.3, 0.42, 0.08), mat(INK, { metalness: 0.6 }), [0.7, 1.15, 0.3]));
  g.add(mesh(new THREE.SphereGeometry(0.035, 12, 10), glow(0x00ff88, 3), [0.7, 1.35, 0.35]));
  const cam = makeCameraModule();
  cam.scale.setScalar(0.35);
  cam.position.set(0, 2.2, 0.2);
  g.add(cam);
  const person = makePerson();
  person.group.position.set(-1.5, 0, 0.3);
  person.group.rotation.y = Math.PI / 2;
  g.add(person.group);
  const update = (t) => {
    rotor.rotation.y = t * 0.4;
    poseCard(person, t);
  };
  return { group: g, update };
}

// ---------- Stage ----------
// Stops follow the page sections: hero, retail, school, desk, integrations, apply.
// One stop per page section: hero, retail, school, how-it-works, desk, integrations.
const STOPS = [
  { cam: [0.0, 1.3, 6.2], look: [0, 1.0, 0], show: ['cam', 'skel'] },
  { cam: [2.2, 1.8, 6.8], look: [-1.5, 1.1, 0.4], show: ['door'] },
  { cam: [-2.4, 1.8, 6.6], look: [1.3, 1.1, 0.3], show: ['turn'] },
  { cam: [0.0, 1.5, 8.5], look: [0, 1.0, 0], show: ['skel'] },
  { cam: [0.6, 2.4, 4.6], look: [2.2, 1.0, 0.1], show: ['desk'] },
  { cam: [0.0, 1.6, 7.5], look: [0, 1.0, 0], show: ['cam', 'door'] },
];

export function createStage(canvas, { onCount } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x101010, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.PointLight(ACCENT, 9, 12, 1.6);
  rim.position.set(-3, 2.5, 3);
  scene.add(rim);

  const plate = mesh(new THREE.CircleGeometry(9, 64), mat(0x060607, { roughness: 0.9 }), [0, -0.03, 0], [-Math.PI / 2, 0, 0]);
  scene.add(plate);
  const grid = new THREE.GridHelper(14, 28, 0x0f3320, 0x1c1c20);
  grid.position.y = -0.02;
  scene.add(grid);

  const groups = {
    cam: Object.assign(new THREE.Group(), { content: makeCameraModule() }),
    skel: Object.assign(new THREE.Group(), { content: makeSkeleton() }),
  };
  groups.cam.add(groups.cam.content);
  groups.cam.position.set(-2.5, 1.1, 0);
  groups.skel.add(groups.skel.content);
  groups.skel.position.set(2.6, 0, 0);

  const desk = makeDesk();
  groups.desk = desk.group;
  const door = makeDoor(onCount);
  groups.door = door.group;
  const turn = makeTurnstile();
  groups.turn = turn.group;
  Object.keys(groups).forEach((k) => {
    scene.add(groups[k]);
    groups[k].scale.setScalar(0.0001);
  });

  let w = 1, h = 1;
  const resize = () => {
    w = window.innerWidth; h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let progress = 0;
  const cur = { cam: new THREE.Vector3(...STOPS[0].cam), look: new THREE.Vector3(...STOPS[0].look) };
  const target = { cam: new THREE.Vector3(), look: new THREE.Vector3() };
  let raf = 0;
  const clock = new THREE.Clock();
  const frame = () => {
    const t = clock.getElapsedTime();
    // camera path: interpolate between stops by scroll progress
    const f = Math.min(Math.max(progress, 0), 1) * (STOPS.length - 1);
    const i = Math.min(Math.floor(f), STOPS.length - 2);
    const k = smooth(f - i);
    const A = STOPS[i], B = STOPS[i + 1];
    target.cam.set(...A.cam).lerp(new THREE.Vector3(...B.cam), k);
    target.look.set(...A.look).lerp(new THREE.Vector3(...B.look), k);
    cur.cam.lerp(target.cam, 0.08);
    cur.look.lerp(target.look, 0.08);
    camera.position.copy(cur.cam);
    camera.lookAt(cur.look);

    // which objects are on stage (nearest stop)
    const stop = STOPS[Math.round(f)];
    Object.keys(groups).forEach((name) => {
      const on = stop.show.includes(name);
      const s = groups[name].scale.x;
      const goal = on ? 1 : 0.0001;
      groups[name].scale.setScalar(s + (goal - s) * 0.08);
    });

    // animations
    groups.cam.content.rotation.y = Math.sin(t * 0.5) * 0.6;
    groups.cam.content.rotation.x = Math.sin(t * 0.37) * 0.12;
    groups.cam.position.y = 1.1 + Math.sin(t * 0.9) * 0.06;
    groups.skel.content.rotation.y = Math.sin(t * 0.6) * 0.5;
    desk.draw(t);
    poseType(desk.person, t);
    door.update(t);
    turn.update(t);

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  frame();

  return {
    setProgress(p) { progress = p; },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
