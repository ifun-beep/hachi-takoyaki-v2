// The 3D takoyaki boat. Everything is procedural: no models or textures to load.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { DIPS, DRINKS, MAYOS } from './data.js';
import { loopInView } from './ui.js';

const { PI } = Math;
const lerp = THREE.MathUtils.lerp;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = smooth(x - ix), fy = smooth(y - iy), fz = smooth(z - iz);
  const plane = (k) => lerp(
    lerp(hash(ix, iy, k), hash(ix + 1, iy, k), fx),
    lerp(hash(ix, iy + 1, k), hash(ix + 1, iy + 1, k), fx), fy);
  return lerp(plane(iz), plane(iz + 1), fz);
}

const ballR = (x, y, z, s) =>
  1 + 0.075 * (noise(x * 2 + s, y * 2, z * 2) - 0.5) + 0.028 * (noise(x * 7 + s, y * 7, z * 7) - 0.5);
const dirAt = (phi, theta) => [-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta)];

const PALE = new THREE.Color('#EBB968');
const GOLD = new THREE.Color('#CF8433');
const TOAST = new THREE.Color('#8A4313');

function ballGeometry(seed, phiLen = PI * 2) {
  let g = new THREE.SphereGeometry(1, phiLen > 4 ? 72 : 40, 48, 0, phiLen);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  const pos = g.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const r = ballR(x, y, z, seed);
    pos.setXYZ(i, x * r, y * r, z * r);
    const t = noise(x * 2.6 + seed * 3, y * 2.6, z * 2.6) * 0.65 + noise(x * 8, y * 8 + seed, z * 8) * 0.35;
    if (t < 0.45) c.lerpColors(PALE, GOLD, smooth(t / 0.45));
    else c.lerpColors(GOLD, TOAST, smooth((t - 0.45) / 0.35));
    c.toArray(colors, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

/** A sauce cap that hugs the ball and runs down it in drips. */
function capGeometry(seed, { base, drip, thick, phiLen = PI * 2 }) {
  const cols = phiLen > 4 ? 88 : 46;
  const rows = 18;
  const pos = [];
  const index = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    for (let j = 0; j <= cols; j++) {
      const phi = (j / cols) * phiLen;
      const run = noise(Math.cos(phi) * 2.4 + seed * 5, Math.sin(phi) * 2.4, seed);
      const [x, y, z] = dirAt(phi, t * (base + drip * run ** 2.2));
      const r = ballR(x, y, z, seed) + thick * Math.sqrt(Math.max(0, 1 - t ** 8)) - 0.012 * t ** 8;
      pos.push(x * r, y * r, z * r);
      if (i < rows && j < cols) {
        const a = i * (cols + 1) + j;
        const b = a + cols + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  return g;
}

function drizzleGeometry(seed, half = false) {
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const u = i / 120;
    const x = lerp(-0.7, 0.7, u);
    const reach = Math.sqrt(Math.max(0, 1 - (x / 0.82) ** 2));
    const wave = Math.sin(u * PI * 9 + seed) * reach;
    const z = half ? 0.05 + 0.3 * reach + 0.3 * wave : 0.66 * wave;
    const d = new THREE.Vector3(x, Math.sqrt(Math.max(0.05, 1 - x * x - z * z)), z).normalize();
    pts.push(d.multiplyScalar(ballR(d.x, d.y, d.z, seed) + 0.075));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.052, 7);
}

function flecksGeometry(seed) {
  const rand = rng(seed * 97 + 5);
  const pos = [];
  for (let i = 0; i < 90; i++) {
    const [x, y, z] = dirAt(rand() * PI * 2, Math.sqrt(rand()) * 0.95);
    const n = new THREE.Vector3(x, y, z);
    const at = n.clone().multiplyScalar(ballR(x, y, z, seed) + 0.055 + rand() * 0.06);
    const side = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).cross(n).normalize();
    const up = n.clone().cross(side).addScaledVector(n, 0.4);
    const s = 0.018 + rand() * 0.032;
    for (const [a, b] of [[-1, -0.7], [1, -0.5], [0.2, 1]]) {
      const p = at.clone().addScaledVector(side, a * s).addScaledVector(up, b * s);
      pos.push(p.x, p.y, p.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function trayGeometry(a, b) {
  const profile = [[-0.5, 0.05], [-0.1, 0.05], [0.06, 0.14], [0.3, 0.78], [0.36, 0.8], [0.36, 0.74], [0.12, 0.06], [0, 0]];
  const N = 96;
  const pos = [0, 0.05, 0];
  const uv = [0, 0];
  const index = [];
  const bend = (v) => Math.sign(v) * Math.abs(v) ** 0.55;
  profile.forEach(([off, y], i) => {
    for (let j = 0; j < N; j++) {
      const t = (j / N) * PI * 2;
      const x = bend(Math.cos(t)) * (a + off);
      const z = bend(Math.sin(t)) * (b + off);
      const lift = y > 0.5 ? 0.3 * Math.abs(x / (a + off)) ** 6 : 0;
      pos.push(x, y + lift, z);
      uv.push(x * 0.12, z * 0.22 + y * 0.3);
      const k = (j + 1) % N;
      if (i === 0) index.push(0, 1 + k, 1 + j);
      else {
        const p = 1 + (i - 1) * N;
        const q = p + N;
        index.push(p + j, p + k, q + j, p + k, q + k, q + j);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const woodTexture = () => {
  const t = canvasTexture(512, 512, (x, w, h) => {
    const rand = rng(4);
    x.fillStyle = '#DDB985';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 130; i++) {
      const y = rand() * h;
      x.strokeStyle = `rgba(${rand() > 0.5 ? '140,88,40' : '250,226,180'},${0.08 + rand() * 0.2})`;
      x.lineWidth = 0.6 + rand() * 2.4;
      x.beginPath();
      x.moveTo(0, y);
      x.bezierCurveTo(w * 0.3, y + rand() * 14 - 7, w * 0.6, y + rand() * 14 - 7, w, y);
      x.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

const crumbTexture = () => canvasTexture(512, 512, (x, w) => {
  const rand = rng(11);
  const c = w / 2;
  const g = x.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, '#F3D9A0');
  g.addColorStop(0.62, '#E8BF7A');
  g.addColorStop(0.82, '#CF8B3E');
  g.addColorStop(0.92, '#96501C');
  g.addColorStop(1, '#5E2B0E');
  x.fillStyle = g;
  x.fillRect(0, 0, w, w);
  for (let i = 0; i < 240; i++) {
    const a = rand() * PI * 2;
    const r = Math.sqrt(rand()) * c * 0.84;
    x.fillStyle = rand() > 0.45 ? 'rgba(255,240,204,.42)' : 'rgba(164,98,36,.3)';
    x.beginPath();
    x.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, 2 + rand() * 13, 2 + rand() * 7, rand() * 3, 0, 7);
    x.fill();
  }
});

const puffTexture = () => canvasTexture(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,.55)');
  g.addColorStop(0.5, 'rgba(255,255,255,.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
});

function crumbFace(seed) {
  const N = 72;
  const pos = [0, 0, 0];
  const uv = [0.5, 0.5];
  const index = [];
  for (let j = 0; j < N; j++) {
    const a = (j / N) * PI * 2;
    const x = Math.cos(a), y = Math.sin(a);
    const r = ballR(x, y, 0, seed) * 0.997;
    pos.push(x * r, y * r, 0);
    uv.push(0.5 + x * 0.5, 0.5 + y * 0.5);
    index.push(0, 1 + ((j + 1) % N), 1 + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** The browned lip where the shell was cut. */
function crustRim(seed) {
  const pts = Array.from({ length: 48 }, (_, j) => {
    const a = (j / 48) * PI * 2;
    const x = Math.cos(a), y = Math.sin(a);
    return new THREE.Vector3(x, y, 0).multiplyScalar(ballR(x, y, 0, seed) - 0.025);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, 0.05, 8, true);
}

/* ---------- fillings ---------- */
const mat = (color, roughness = 0.5, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const M = {
  octoSkin: mat('#74203B', 0.32), octoMeat: mat('#EFC4B8', 0.4), ginger: mat('#BE0D2E', 0.3),
  cheese: mat('#F79A0E', 0.18), crabSkin: mat('#D3301A', 0.4), crabMeat: mat('#FFEDE2', 0.55),
  mushroom: mat('#7D5231', 0.65), corn: mat('#FFBE12', 0.28),
};
const cap = new THREE.Shape();
cap.moveTo(-0.05, -0.17);
cap.lineTo(0.05, -0.17);
cap.lineTo(0.045, 0);
cap.quadraticCurveTo(0.19, -0.03, 0.18, 0.04);
cap.quadraticCurveTo(0.12, 0.19, 0, 0.19);
cap.quadraticCurveTo(-0.12, 0.19, -0.18, 0.04);
cap.quadraticCurveTo(-0.19, -0.03, -0.045, 0);
const G = {
  octo: new THREE.CylinderGeometry(0.25, 0.155, 0.24, 20).rotateX(PI / 2),
  ginger: new THREE.CapsuleGeometry(0.034, 0.25, 4, 8),
  cheese: new THREE.SphereGeometry(0.25, 24, 16).scale(1.25, 0.9, 0.42),
  crab: new THREE.CylinderGeometry(0.115, 0.115, 0.42, 14),
  mushroom: new THREE.ExtrudeGeometry(cap, { depth: 0.09, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }).translate(0, 0, -0.045),
  corn: new THREE.SphereGeometry(0.085, 14, 10).scale(1, 1.2, 0.8),
};
function bit(kind) {
  const m = {
    octo: [M.octoSkin, M.octoMeat, M.octoMeat], ginger: M.ginger, cheese: M.cheese,
    crab: [M.crabSkin, M.crabMeat, M.crabMeat], mushroom: M.mushroom, corn: M.corn,
  }[kind];
  const mesh = new THREE.Mesh(G[kind], m);
  mesh.castShadow = true;
  return mesh;
}
const BIG = [[-0.32, 0.12], [0.32, -0.14], [0.08, 0.42], [-0.16, -0.4], [0.5, 0.24], [-0.6, -0.2]];
const SMALL = [[0.02, 0.06], [-0.58, 0.3], [0.28, 0.2], [-0.34, -0.2], [0.14, -0.52], [0.62, -0.2], [-0.2, 0.62], [0.42, 0.52], [-0.02, -0.18], [0.46, -0.46]];
const MIX = {
  original: { big: ['octo', 'octo', 'octo', 'octo'], small: ['ginger', 'ginger', 'ginger', 'ginger', 'ginger', 'ginger', 'ginger'] },
  chizuyaki: { big: ['cheese', 'cheese', 'cheese', 'cheese'], small: ['ginger', 'ginger', 'ginger', 'ginger', 'ginger', 'ginger'] },
  kaniyaki: { big: ['crab', 'crab', 'crab', 'crab'], small: ['ginger', 'ginger', 'ginger', 'ginger', 'ginger', 'ginger'] },
  veggieyaki: { big: ['mushroom', 'mushroom', 'mushroom', 'mushroom'], small: ['corn', 'ginger', 'corn', 'corn', 'ginger', 'corn', 'ginger', 'corn', 'corn', 'ginger'] },
  loaded: { big: ['octo', 'crab', 'cheese', 'mushroom', 'octo', 'cheese'], small: ['ginger', 'corn', 'ginger', 'corn', 'ginger', 'corn', 'ginger', 'corn', 'corn', 'ginger'] },
};

export function createStage(canvas, { reduced = false, state, onInteract = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
  const key = new THREE.DirectionalLight('#FFD8A2', 2.7);
  key.position.set(-6, 12, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 34 });
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight('#FFE0A8', 2.0);
  rim.position.set(7, 5, -9);
  scene.add(key, rim);

  const turn = new THREE.Group();
  scene.add(turn);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.5 }));
  floor.rotation.x = -PI / 2;
  floor.position.y = -0.01;
  floor.receiveShadow = true;
  scene.add(floor);

  /* shared materials and geometry variants */
  const crust = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
  const glazeMat = new THREE.MeshPhysicalMaterial({ color: '#34130A', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  const cheeseMat = new THREE.MeshPhysicalMaterial({ color: '#F2A324', roughness: 0.28, clearcoat: 0.6, side: THREE.DoubleSide });
  const mayoMat = new THREE.MeshPhysicalMaterial({ color: '#FFF4D2', roughness: 0.32, clearcoat: 0.5 });
  const aonoriMat = mat('#3E6B26', 0.8, { side: THREE.DoubleSide });
  const seeds = [1.3, 4.7, 8.2, 12.9];
  const variants = seeds.map((s) => ({
    seed: s,
    ball: ballGeometry(s),
    glaze: capGeometry(s, { base: 0.82, drip: 1.15, thick: 0.035 }),
    cheese: capGeometry(s + 0.4, { base: 0.5, drip: 1.1, thick: 0.058 }),
    mayo: drizzleGeometry(s),
    aonori: flecksGeometry(s),
  }));

  const tray = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.8, side: THREE.DoubleSide }));
  tray.castShadow = tray.receiveShadow = true;
  turn.add(tray);

  /* bonito, waving from the root of each flake */
  const flake = new THREE.PlaneGeometry(0.5, 0.46, 7, 5).translate(0, 0.2, 0);
  {
    const p = flake.attributes.position;
    const rand = rng(21);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setXYZ(i, x * (0.65 + y * 0.8) + (rand() - 0.5) * 0.05, y + (rand() - 0.5) * 0.05, 0.09 * Math.sin(x * 9) + y * y * 0.7);
    }
    flake.computeVertexNormals();
  }
  const bonito = new THREE.InstancedMesh(flake, mat('#ffffff', 0.55, { side: THREE.DoubleSide, transparent: true, opacity: 0.9 }), 224);
  bonito.castShadow = true;
  bonito.frustumCulled = false;
  turn.add(bonito);
  let flakes = [];

  /* steam */
  const puff = puffTexture();
  const steam = Array.from({ length: 14 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData = { phase: i / 14, x: hash(i, 1, 2) - 0.5, z: hash(i, 5, 3) - 0.5 };
    scene.add(s);
    return s;
  });

  /* split piece for the cutaway */
  const cut = new THREE.Group();
  cut.visible = false;
  scene.add(cut);
  const crumb = new THREE.MeshStandardMaterial({ map: crumbTexture(), roughness: 0.9, envMapIntensity: 0.55, side: THREE.DoubleSide });
  const halfParts = {
    ball: ballGeometry(4.7, PI), glaze: capGeometry(4.7, { base: 0.82, drip: 1.15, thick: 0.035, phiLen: PI }),
    cheese: capGeometry(5.1, { base: 0.5, drip: 1.1, thick: 0.058, phiLen: PI }), mayo: drizzleGeometry(4.7, true), face: crumbFace(4.7), rim: crustRim(4.7),
  };
  const rimMat = mat('#7A3A12', 0.5);
  const halves = [-1, 1].map((side) => {
    const g = new THREE.Group();
    const fill = new THREE.Group();
    const cheese = new THREE.Mesh(halfParts.cheese, cheeseMat);
    g.add(new THREE.Mesh(halfParts.ball, crust), new THREE.Mesh(halfParts.glaze, glazeMat), cheese,
      new THREE.Mesh(halfParts.mayo, mayoMat), new THREE.Mesh(halfParts.face, crumb), new THREE.Mesh(halfParts.rim, rimMat), fill);
    g.children.forEach((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
    cut.add(g);
    return { g, fill, cheese, side };
  });

  function fillHalves(filling) {
    const mix = MIX[filling];
    halves.forEach(({ fill, side }) => {
      fill.clear();
      const rand = rng(side + 9);
      const place = (kind, [x, y], z) => {
        const m = bit(kind);
        m.position.set(x * side + (rand() - 0.5) * 0.08, y + (rand() - 0.5) * 0.08, z);
        m.rotation.z = rand() * PI * 2;
        if (kind === 'mushroom') m.rotation.z = (rand() - 0.5) * 1.6;
        fill.add(m);
      };
      mix.big.forEach((k, i) => place(k, BIG[i], -0.085));
      mix.small.forEach((k, i) => place(k, SMALL[i], -0.045));
    });
  }

  /* balls */
  let balls = [];
  let extent = { a: 3, b: 2 };
  const grids = { 4: [2, 2], 6: [3, 2], 8: [4, 2], 32: [8, 4] };

  function dressBits(ball, filling, i) {
    ball.bits.clear();
    const rand = rng(i * 13 + 3);
    const kinds = MIX[filling];
    [kinds.big[i % kinds.big.length], kinds.small[i % kinds.small.length], 'ginger'].forEach((kind, k) => {
      const [x, y, z] = dirAt(rand() * PI * 2, 1.15 + rand() * 0.4);
      const m = bit(kind);
      m.position.set(x, y, z).multiplyScalar(0.97);
      m.lookAt(x * 3, y * 3, z * 3);
      m.scale.setScalar(k === 0 ? 0.62 : 0.8);
      ball.bits.add(m);
    });
  }

  function layout(s) {
    const [cols, rows] = grids[s.size];
    balls.forEach((b) => turn.remove(b.g));
    balls = [];
    const gap = 1.98;
    const rand = rng(s.size);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = variants[(c + r * 3) % 4];
        const g = new THREE.Group();
        const parts = { crust: new THREE.Mesh(v.ball, crust), glaze: new THREE.Mesh(v.glaze, glazeMat), cheese: new THREE.Mesh(v.cheese, cheeseMat), mayo: new THREE.Mesh(v.mayo, mayoMat), aonori: new THREE.Mesh(v.aonori, aonoriMat) };
        Object.values(parts).forEach((m) => { m.castShadow = m !== parts.aonori; m.receiveShadow = true; });
        const bits = new THREE.Group();
        g.add(...Object.values(parts), bits);
        g.position.set((c - (cols - 1) / 2) * gap, 1.03, (r - (rows - 1) / 2) * gap);
        g.rotation.set((rand() - 0.5) * 0.16, (rand() - 0.5) * 0.7, (rand() - 0.5) * 0.16);
        turn.add(g);
        const ball = { g, parts, bits, y: 1.03, rx: g.rotation.x, drop: reduced ? 1 : -(c + r) * 0.09, flip: 1 };
        parts.crust.userData.ball = ball;
        balls.push(ball);
        dressBits(ball, s.filling, balls.length);
      }
    }
    extent = { a: (cols * gap) / 2 + 0.06, b: (rows * gap) / 2 + 0.06 };
    tray.geometry.dispose();
    tray.geometry = trayGeometry(extent.a, extent.b);

    const per = s.size === 32 ? 7 : 13;
    flakes = [];
    const tint = new THREE.Color();
    balls.forEach((ball) => {
      for (let k = 0; k < per; k++) {
        const [x, y, z] = dirAt(rand() * PI * 2, Math.sqrt(rand()) * 0.72);
        flakes.push({
          ball, at: new THREE.Vector3(x, y, z).multiplyScalar(1.06), size: 0.5 + rand() * 0.6, phase: rand() * 9,
          q: new THREE.Quaternion().setFromEuler(new THREE.Euler((rand() - 0.5) * 1.9, rand() * PI * 2, (rand() - 0.5) * 1.5)),
        });
        bonito.setColorAt(flakes.length - 1, tint.set('#EFC3A0').lerp(new THREE.Color('#C47B5C'), rand() * 0.8));
      }
    });
    bonito.count = flakes.length;
    bonito.instanceColor.needsUpdate = true;
  }

  /* sides: dipping cups and a drink */
  const sides = new THREE.Group();
  turn.add(sides);
  const cupWall = mat('#F3F5F6', 0.5, { side: THREE.DoubleSide });
  const cupGeo = new THREE.CylinderGeometry(0.52, 0.42, 0.5, 32, 1, true);
  const sauceGeo = new THREE.CylinderGeometry(0.49, 0.42, 0.4, 32);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false });

  function buildSides(s) {
    sides.clear();
    const cups = DIPS.flatMap((d) => Array(Math.min(2, s.dips[d.id] || 0)).fill(d.color)).slice(0, 8);
    cups.forEach((color, i) => {
      const cup = new THREE.Group();
      const wall = new THREE.Mesh(cupGeo, cupWall);
      const sauce = new THREE.Mesh(sauceGeo, new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.7 }));
      wall.castShadow = true;
      wall.position.y = 0.25;
      sauce.position.y = 0.2;
      cup.add(wall, sauce);
      cup.position.set((i - (cups.length - 1) / 2) * 1.2, 0, extent.b + 1.15);
      sides.add(cup);
    });
    const drink = DRINKS.find((d) => d.id === s.drink);
    if (drink) {
      const g = new THREE.Group();
      const radius = (y) => 0.68 + y * 0.085;
      const heights = [1.15, 1, 0.65];
      let y = 0.08;
      drink.layers.forEach((color, i) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(radius(y + heights[i]) - 0.05, radius(y) - 0.05, heights[i], 40), mat(color, 0.4));
        m.position.y = y + heights[i] / 2;
        m.castShadow = true;
        g.add(m);
        y += heights[i];
      });
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(radius(3.3), radius(0), 3.3, 40, 1, true), glass);
      shell.position.y = 1.65;
      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 12), mat('#1E1718', 0.4));
      straw.position.set(0.2, 3.5, 0);
      straw.rotation.z = -0.16;
      g.add(shell, straw);
      g.position.set(extent.a + 1.55, 0, -extent.b * 0.35);
      sides.add(g);
    }
    turn.position.x = drink ? -0.85 : 0;
  }

  /* view */
  let W = 1, H = 1;
  let yaw = -0.42, yawTo = -0.42, pitch = 0.66, pitchTo = 0.66, dist = 0;
  let cutT = 0, cutTo = 0, squirt = reduced ? 1 : 0;
  let current = null;

  function fit() {
    const tan = Math.tan((camera.fov * PI) / 360);
    const aspect = W / H;
    const hasDrink = current.drink !== 'none';
    const half = extent.a * 0.95 + extent.b * 0.35 + 0.45 + (hasDrink ? 1.1 : 0);
    const tall = extent.b * 0.75 + 1.35 + (hasDrink ? 0.8 : 0);
    return Math.max(half / (tan * aspect), tall / tan) + extent.b * 0.8;
  }
  function resetView() {
    yawTo = -0.42 + Math.round((yawTo + 0.42) / (PI * 2)) * PI * 2; // shortest way home
    pitchTo = 0.66;
  }

  new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 1.6 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    dist = 0;
  }).observe(canvas);

  /* drag to turn, tap to flip */
  const ray = new THREE.Raycaster();
  let drag = null;
  let lastTap = 0;
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') yawTo -= 0.35;
    else if (e.key === 'ArrowRight') yawTo += 0.35;
    else if (e.key === 'Home') resetView();
    else return;
    e.preventDefault();
    onInteract();
  });
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 12) onInteract();
    drag.x = e.clientX;
    drag.y = e.clientY;
    yawTo += dx * 0.008;
    pitchTo = Math.min(1.25, Math.max(0.28, pitchTo + dy * 0.005));
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerup', (e) => {
    const tapped = drag && drag.moved < 8;
    const doubled = tapped && e.timeStamp - lastTap < 320;
    if (tapped) { lastTap = doubled ? 0 : e.timeStamp; onInteract(); }
    if (doubled) resetView();
    else if (tapped && cutTo === 0) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
      const [hit] = ray.intersectObjects(balls.map((b) => b.parts.crust));
      if (hit && !reduced) hit.object.userData.ball.flip = 0;
    }
    drag = null;
  });

  const bounce = (t) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };
  const mA = new THREE.Matrix4(), mB = new THREE.Matrix4();
  const qA = new THREE.Quaternion(), wob = new THREE.Quaternion(), eul = new THREE.Euler(), vS = new THREE.Vector3();

  function frame(dt, time) {
    if (!current) return;
    if (reduced) { dt = 1; time = 2; }
    yaw = damp(yaw, yawTo + (reduced ? 0 : Math.sin(time * 0.35) * 0.07), 7, dt);
    pitch = damp(pitch, pitchTo, 7, dt);
    cutT = damp(cutT, cutTo, 4.2, dt);
    if (Math.abs(cutT - cutTo) < 0.002) cutT = cutTo;
    turn.rotation.y = yaw;

    for (const b of balls) {
      if (b.drop < 1) b.drop = Math.min(1, b.drop + dt * 1.5);
      if (b.flip < 1) b.flip = Math.min(1, b.flip + dt * 1.7);
      const f = clamp01(b.flip);
      b.g.position.y = b.y + (1 - bounce(clamp01(b.drop))) * 6 + Math.sin(f * PI) * 1.5;
      b.g.rotation.x = b.rx + smooth(f) * PI * 2;
      b.g.visible = b.drop > 0;
      b.g.updateMatrix();
    }

    if (squirt < 1.6) squirt += dt * 1.1;
    variants.forEach((v, i) => {
      const full = v.mayo.index.count;
      const n = Math.floor((full * smooth(squirt - i * 0.13)) / 3) * 3;
      v.mayo.setDrawRange(0, n);
    });

    if (bonito.visible) {
      flakes.forEach((f, i) => {
        const sway = Math.sin(time * 2.7 + f.phase) * 0.34 + Math.sin(time * 5.3 + f.phase * 2) * 0.14;
        wob.setFromEuler(eul.set(sway, sway * 0.5, sway * 0.6));
        qA.copy(f.q).multiply(wob);
        mB.compose(f.at, qA, vS.setScalar(f.ball.drop > 0 ? f.size : 0));
        bonito.setMatrixAt(i, mA.multiplyMatrices(f.ball.g.matrix, mB));
      });
      bonito.instanceMatrix.needsUpdate = true;
    }

    steam.forEach((s) => {
      const { phase, x, z } = s.userData;
      const t = (phase + time * 0.11) % 1;
      s.position.set(x * extent.a * 1.7 + Math.sin(time * 0.6 + phase * 9) * 0.35 + turn.position.x, 1.8 + t * 3.6, z * extent.b * 1.4);
      s.scale.setScalar(1.3 + t * 2.7);
      s.material.opacity = Math.sin(t * PI) * 0.2 * (1 - cutT * 0.6);
      s.material.rotation = phase * 6 + time * 0.1;
    });

    const tan = Math.tan((camera.fov * PI) / 360);
    const lift = smooth(cutT);
    const want = fit() * (1 + 0.1 * lift);
    dist = dist ? damp(dist, want, 5, dt) : want;
    // Looking higher slides the boat down the frame and clears room for the split piece.
    const ty = (current.drink !== 'none' ? 1.2 : 0.75) + lift * 0.34 * tan * dist;
    camera.position.set(0, ty + Math.sin(pitch) * dist, Math.cos(pitch) * dist);
    camera.lookAt(0, ty, 0);
    camera.updateMatrixWorld();

    // The split piece is placed in view space, so it frames the same at 4 pcs or 32.
    cut.visible = cutT > 0.01;
    if (cut.visible) {
      const open = smooth(cutT * 1.7 - 0.7);
      const depth = dist * 0.62;
      const view = depth * tan;
      cut.scale.setScalar(Math.min(0.28 * (W / H), 0.38) * view * smooth(cutT * 2.2));
      cut.position.set(0, (lerp(-0.1, 0.46, smooth(cutT * 1.4)) + Math.sin(time * 1.2) * 0.008) * view, -depth)
        .applyMatrix4(camera.matrixWorld);
      cut.quaternion.copy(camera.quaternion).multiply(wob.setFromEuler(eul.set(0.26, 0, 0)));
      halves.forEach(({ g, side }) => {
        g.position.x = side * open * 1.1;
        g.rotation.y = PI - side * lerp(PI / 2, 0.34, open);
      });
    }
    renderer.render(scene, camera);
  }

  function set(s) {
    const old = current;
    current = structuredClone(s);
    const resized = !old || old.size !== s.size;
    if (resized) layout(s);
    if (!old || old.filling !== s.filling) {
      fillHalves(s.filling);
      if (!resized) {
        balls.forEach((b, i) => {
          dressBits(b, s.filling, i + 1);
          if (!reduced) b.flip = -(i % 8) * 0.07;
        });
      }
    }
    if (!old || old.mayo !== s.mayo) {
      mayoMat.color.set(MAYOS.find((m) => m.id === s.mayo).color);
      if (!reduced) squirt = 0;
      else squirt = 2;
    }
    if (resized || old.drink !== s.drink || JSON.stringify(old.dips) !== JSON.stringify(s.dips)) buildSides(s);
    bonito.visible = s.toppings.includes('bonito');
    const cheesy = s.toppings.includes('cheese');
    balls.forEach((b) => {
      b.parts.aonori.visible = s.toppings.includes('aonori');
      b.parts.cheese.visible = cheesy;
    });
    halves.forEach((h) => { h.cheese.visible = cheesy; });
  }

  set(state);
  loopInView(canvas, frame);
  return { set, setCut(on) { cutTo = on ? 1 : 0; } };
}
