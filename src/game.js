import * as T from "three";
import { GLTFLoader } from "gltf-loader";
import * as SkeletonUtils from "skeleton-utils";

// ============================================================ King's Hold
// The playable-ad loop as a real game: run the king, stack coins on your
// back, pour them into build pads, recruit archers, raise towers, hold
// the palisade against red waves and giants. Original art, all procedural.

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const dist2 = (ax, az, bx, bz) => (ax - bx) * (ax - bx) + (az - bz) * (az - bz);
const fmt = (n) => Math.floor(n).toLocaleString("en-IN");

// ---------------- meta progression (saved) ----------------
const META_KEY = "kings-hold-meta-v1";
const META_DEFS = [
  { id: "purse", name: "Royal Purse", desc: "+25 starting coins per level", max: 5, cost: (l) => 2 + l * 2 },
  { id: "squad", name: "Starting Squad", desc: "+1 archer at run start per level", max: 4, cost: (l) => 3 + l * 3 },
  { id: "walls", name: "Oak Walls", desc: "+20% Keep & gate HP per level", max: 5, cost: (l) => 2 + l * 2 },
  { id: "greed", name: "Greedy Crown", desc: "+12% coins from kills per level", max: 5, cost: (l) => 3 + l * 2 },
  { id: "swift", name: "Swift Start", desc: "+5% king speed per level", max: 4, cost: (l) => 2 + l * 2 },
  { id: "luck", name: "Chest Luck", desc: "Better chest rarity per level", max: 4, cost: (l) => 3 + l * 3 },
  { id: "wind", name: "Second Wind", desc: "Keep survives a fatal blow (1 level)", max: 1, cost: () => 8 },
  { id: "ff", name: "Fast Forward", desc: "Unlock x2 speed from wave 1", max: 1, cost: () => 5 },
];
let meta = { crowns: 0, bestWave: 0, runs: 0, levels: {}, sound: true };
try { Object.assign(meta, JSON.parse(localStorage.getItem(META_KEY) || "{}")); } catch (e) {}
const saveMeta = () => { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {} };
const metaLv = (id) => meta.levels[id] || 0;

// ---------------- audio (procedural) ----------------
let AC = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (AC && AC.state === "suspended") AC.resume();
  return AC;
}
function tone(f, d = 0.12, type = "sine", vol = 0.16, slide = 0) {
  if (!meta.sound) return;
  const ac = audio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = f;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), ac.currentTime + d);
  g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
}
function noiseBurst(d = 0.15, vol = 0.12, freq = 900) {
  if (!meta.sound) return;
  const ac = audio(); if (!ac) return;
  const len = Math.floor(ac.sampleRate * d);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(ac.destination); src.start();
}
const sfx = {
  coin: () => tone(rand(1150, 1450), 0.07, "triangle", 0.07, 500),
  spend: () => tone(rand(800, 1000), 0.05, "triangle", 0.05, -300),
  shoot: () => noiseBurst(0.05, 0.025, 2600),
  hit: () => noiseBurst(0.06, 0.05, 700),
  die: () => tone(rand(300, 380), 0.14, "square", 0.05, -180),
  build: () => { tone(523, 0.14, "triangle", 0.16); setTimeout(() => tone(659, 0.14, "triangle", 0.16), 90); setTimeout(() => tone(784, 0.22, "triangle", 0.18), 180); },
  hurt: () => tone(140, 0.2, "sawtooth", 0.12, -60),
  gate: () => noiseBurst(0.18, 0.16, 420),
  horn: () => { tone(392, 0.28, "sawtooth", 0.1); setTimeout(() => tone(523, 0.4, "sawtooth", 0.1), 160); },
  level: () => { [660, 880, 1108].forEach((f, i) => setTimeout(() => tone(f, 0.18, "triangle", 0.15), i * 100)); },
  rain: () => noiseBurst(0.7, 0.14, 3200),
  rally: () => { tone(587, 0.16, "triangle", 0.16); setTimeout(() => tone(880, 0.3, "triangle", 0.16), 120); },
};
const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

// ---------------- renderer / scene ----------------
const canvas = $("game");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
const scene = new T.Scene();
scene.background = new T.Color(0x9fd97a);
scene.fog = new T.Fog(0x9fd97a, 70, 130);
const camera = new T.PerspectiveCamera(36, 1, 0.1, 220);
const sun = new T.DirectionalLight(0xfff2d8, 2.6);
sun.position.set(24, 38, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -34; sun.shadow.camera.right = 34;
sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -34;
sun.shadow.camera.far = 110; sun.shadow.bias = -0.0006;
scene.add(sun, sun.target);
scene.add(new T.HemisphereLight(0xcfeaff, 0x5d8a3a, 1.05));

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

// ---------------- materials & geometry cache ----------------
const MATS = {};
function mat(color, rough = 0.85) {
  const k = color + "/" + rough;
  if (!MATS[k]) MATS[k] = new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02, flatShading: true });
  return MATS[k];
}
const GEO = {
  box: new T.BoxGeometry(1, 1, 1),
  cyl: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  cone: new T.ConeGeometry(0.5, 1, 9),
  sph: new T.SphereGeometry(0.5, 12, 10),
  coin: new T.CylinderGeometry(0.34, 0.34, 0.09, 16),
  rock: new T.DodecahedronGeometry(0.5, 0),
};
function mesh(geo, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
const box = (c, x, y, z, sx, sy, sz, ry = 0) => { const m = mesh(GEO.box, mat(c), x, y, z, sx, sy, sz); m.rotation.y = ry; return m; };
const cyl = (c, x, y, z, r, h, seg) => mesh(seg ? new T.CylinderGeometry(0.5, 0.5, 1, seg) : GEO.cyl, mat(c), x, y, z, r * 2, h, r * 2);
const cone = (c, x, y, z, r, h) => mesh(GEO.cone, mat(c), x, y, z, r * 2, h, r * 2);
const sph = (c, x, y, z, r, sy) => mesh(GEO.sph, mat(c), x, y, z, r * 2, (sy || r) * 2, r * 2);

// Palette — bright playable-ad look
const C = {
  grass: 0x8fd45a, grassDark: 0x77bd47, dirt: 0xd9a86c, yard: 0xe3b978,
  cliff: 0x4a4a52, cliffTop: 0x6fae4a, wood: 0x8a5a33, woodDark: 0x6b4226,
  roof: 0x9c5a3c, roofDark: 0x7c452c, skin: 0xf2c49b, hair: 0x2b2b33,
  blue: 0x2e6fd8, blueDark: 0x1e4f9e, red: 0xd81f26, redDark: 0xa8121a,
  gold: 0xffc61a, goldDark: 0xe08a00, stone: 0x9aa0a8, leaf: 0x4da33a,
  leafDark: 0x3c8530, pink: 0xf2a7a0, white: 0xffffff,
};


// ---------------- Astra 3D models (GLB, procedural fallback) ----------------
const MODEL_FILES = ["king","archer","villager","grunt","runner","shieldbearer","brute","spitter",
  "shaman","golden-goblin","pusher","giant","tower-arrow","tower-frost","tower-cannon","tower-ballista",
  "keep","gate","palisade","hut","forge","market","stable","shrine","gold-mine","build-pad","chest",
  "coin","gem","tree-pine","tree-leafy","rocks","ruins","props-village","banner-pole","torch","boulder","projectiles"];
const MODELS = {}; // name -> {scene, animations, materials:Map}
const spinners = []; // {obj, speed, baseY, bob}
async function loadModels() {
  const loader = new GLTFLoader();
  const parse = (name, buf) => new Promise((resolve) => {
    loader.parse(buf, "", async (gltf) => {
      const materials = new Map();
      gltf.scene.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true; o.receiveShadow = true;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) if (m && m.name && !materials.has(m.name)) materials.set(m.name, m);
        }
      });
      // GLTFLoader normally resolves only the materials on the default scene.
      if (gltf.parser.json.extensions?.KHR_materials_variants) {
        try {
          const all = await gltf.parser.getDependencies("material");
          for (const material of all) if (material.name && !materials.has(material.name))
            materials.set(material.name, material);
          gltf.scene.traverse(o => {
            const ref = gltf.parser.associations.get(o);
            if (!o.isMesh || ref?.meshes == null) return;
            const prim = gltf.parser.json.meshes[ref.meshes].primitives[ref.primitives ?? 0];
            const mappings = prim.extensions?.KHR_materials_variants?.mappings;
            if (!mappings) return;
            const choices = {};
            for (const mapping of mappings) for (const index of mapping.variants)
              choices[index] = all[mapping.material].name;
            o.userData.khVariants = choices;
          });
        } catch (e) { console.warn("Using default materials", name, e); }
      }
      MODELS[name] = { scene: gltf.scene, animations: gltf.animations || [], materials };
      resolve(true);
    }, () => resolve(false));
  });
  try {
    const embedded = document.getElementById("models-data");
    if (embedded && embedded.textContent.trim().length > 100) {
      // standalone: base64(gzip(bundle)) where bundle = [count][nameLen,name,len,bytes]*
      const b64 = embedded.textContent.trim();
      const bin = atob(b64);
      const gz = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) gz[i] = bin.charCodeAt(i);
      const stream = new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"));
      const buf = await new Response(stream).arrayBuffer();
      const view = new DataView(buf);
      let off = 0;
      const count = view.getUint32(off); off += 4;
      const jobs = [];
      for (let i = 0; i < count; i++) {
        const nameLen = view.getUint8(off); off += 1;
        const name = new TextDecoder().decode(new Uint8Array(buf, off, nameLen)); off += nameLen;
        const len = view.getUint32(off); off += 4;
        jobs.push(parse(name, buf.slice(off, off + len)));
        off += len;
      }
      await Promise.all(jobs);
    } else {
      await Promise.all(MODEL_FILES.map(async (name) => {
        try {
          const res = await fetch(`assets/models/${name}.glb`);
          if (res.ok) await parse(name, await res.arrayBuffer());
        } catch (e) { /* procedural fallback */ }
      }));
    }
  } catch (e) {
    console.warn("Model load failed, using procedural art", e);
  }
  console.log(`Models loaded: ${Object.keys(MODELS).length}/${MODEL_FILES.length}`);
  return Object.keys(MODELS).length;
}
function findNode(root, name) {
  // GLTFLoader sanitizes node names (Door.L -> DoorL), match either form
  const clean = (n) => (n || "").replace(/[\s.]/g, "");
  let found = null;
  root.traverse((o) => { if (!found && clean(o.name) === clean(name)) found = o; });
  return found;
}
function selectVariant(root, model, index) {
  if (!root) return;
  root.traverse(o => {
    const key = o.userData.khVariants?.[index];
    const material = key && MODELS[model]?.materials.get(key);
    if (material && o.isMesh) o.material = material;
  });
}
function cloneModel(name) {
  const m = MODELS[name];
  if (!m) return null;
  const clone = SkeletonUtils.clone(m.scene);
  clone.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return clone;
}
function cloneNode(modelName, nodeName) {
  const m = MODELS[modelName];
  if (!m) return null;
  const node = findNode(m.scene, nodeName);
  if (!node) return null;
  const clone = SkeletonUtils.clone(node);
  clone.position.set(0, 0, 0); clone.rotation.set(0, 0, 0); clone.scale.setScalar(1);
  clone.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return clone;
}
// submeshes of a template node with matrices relative to that node (for instancing)
function submeshList(modelName, nodeName = null) {
  const m = MODELS[modelName];
  if (!m) return [];
  const root = nodeName ? findNode(m.scene, nodeName) : m.scene;
  if (!root) return [];
  m.scene.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(root.matrixWorld).invert();
  const list = [];
  root.traverse((o) => {
    if (o.isMesh) {
      const local = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      list.push({ geometry: o.geometry, material: o.material, local });
    }
  });
  return list;
}
function playClip(wrapper, clipName, loop = false) {
  const u = wrapper.userData;
  if (!u.actions || !u.actions[clipName]) return false;
  const action = u.actions[clipName];
  if (u.current === clipName && loop) return true;
  const prev = u.current ? u.actions[u.current] : null;
  action.reset();
  action.setLoop(loop ? T.LoopRepeat : T.LoopOnce, loop ? Infinity : 1);
  action.clampWhenFinished = !loop;
  action.enabled = true;
  action.fadeIn(0.14);
  action.play();
  if (prev && prev !== action) prev.fadeOut(0.14);
  u.current = clipName;
  if (!loop) u.oneShotUntil = G.time + action.getClip().duration;
  return true;
}
// Rigged character from a GLB, normalised to target height, with animation state.
function makeCharacter(modelName, targetHeight, opts = {}) {
  const m = MODELS[modelName];
  if (!m) return null;
  const inner = SkeletonUtils.clone(m.scene);
  inner.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; } });
  const bbox = new T.Box3().setFromObject(inner);
  const h = Math.max(0.01, bbox.max.y - bbox.min.y);
  const scale = targetHeight / h;
  const wrapper = new T.Group();
  inner.position.y = -bbox.min.y * scale;
  inner.scale.setScalar(scale);
  wrapper.add(inner);
  const mixer = new T.AnimationMixer(inner);
  const actions = {};
  for (const clip of m.animations) actions[clip.name] = mixer.clipAction(clip);
  wrapper.userData = {
    parts: {}, mixer, actions, current: null, oneShotUntil: 0,
    runClip: opts.runClip || "Run", baseScale: 1, attackPlayed: false,
    orb: findNode(inner, "Orb"), cape: findNode(inner, "Cape"),
  };
  wrapper.userData.parts.orb = wrapper.userData.orb;
  wrapper.userData.parts.cape = wrapper.userData.cape;
  playClip(wrapper, "Idle", true);
  return wrapper;
}

// ---------------- world layout (big map, plan §4) ----------------
const WORLD = { x0: -58, x1: 74, z0: -47, z1: 47 };
const BASE = { x0: -34, x1: -2, z0: -20, z1: 20 };
const GATES = [
  { id: "E", x: -2, z: 0, axis: "x", hp: 420, maxHp: 420, alive: true, mesh: null, bar: null },
  { id: "N", x: -18, z: -20, axis: "z", hp: 340, maxHp: 340, alive: true, mesh: null, bar: null },
  { id: "S", x: -18, z: 20, axis: "z", hp: 340, maxHp: 340, alive: true, mesh: null, bar: null },
];
const KEEP = { x: -28, z: 0, hp: 900, maxHp: 900 };
const world = new T.Group(); scene.add(world);
const colliders = []; // {x0,x1,z0,z1} hero/squad push-out
const swayers = [];   // {obj, phase, amp} trees/flags
const torches = [];
let keepMesh = null, forgeHammer = null, mineCart = null, birds = [], clouds = [], villagers = [];

function groundPatch(color, x, z, w, d, ry = 0, y = 0.02) {
  const m = mesh(new T.PlaneGeometry(w, d), mat(color), x, y, z);
  m.rotation.x = -Math.PI / 2; m.rotation.z = ry;
  m.castShadow = false; m.receiveShadow = true; world.add(m); return m;
}
const treeQueue = [], rockQueue = [];
function tree(x, z, s = 1, pine = false) {
  treeQueue.push({ x, z, s, pine, rot: rand(0, 6) });
  colliders.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 });
}
function rock(x, z, s = 1, color = 0x8b9099) {
  rockQueue.push({ x, z, s, color, rot: rand(0, 6) });
  colliders.push({ x0: x - 0.6 * s, x1: x + 0.6 * s, z0: z - 0.6 * s, z1: z + 0.6 * s });
}
function buildNatureInstances() {
  const dummy = new T.Object3D();
  const place = (subs, items, getScale) => {
    for (const sub of subs) {
      const im = new T.InstancedMesh(sub.geometry, sub.material, Math.max(1, items.length));
      items.forEach((t, i) => {
        const sc = getScale(t);
        dummy.position.set(t.x, 0, t.z);
        dummy.scale.setScalar(sc);
        dummy.rotation.set(0, t.rot, 0);
        dummy.updateMatrix();
        const m = new T.Matrix4().multiplyMatrices(dummy.matrix, sub.local);
        im.setMatrixAt(i, m);
      });
      im.count = items.length; im.castShadow = true; im.receiveShadow = true;
      world.add(im);
    }
  };
  if (MODELS["tree-pine"] && MODELS["tree-leafy"]) {
    place(submeshList("tree-pine"), treeQueue.filter((t) => t.pine), (t) => t.s * 1.05);
    place(submeshList("tree-leafy"), treeQueue.filter((t) => !t.pine), (t) => t.s * 1.1);
  } else {
    const trunkIM = new T.InstancedMesh(GEO.cyl, mat(C.woodDark), treeQueue.length);
    treeQueue.forEach((t, i) => {
      dummy.position.set(t.x, 0.7 * t.s, t.z);
      dummy.scale.set(0.44 * t.s, 1.4 * t.s, 0.44 * t.s);
      dummy.rotation.set(0, t.rot, 0); dummy.updateMatrix();
      trunkIM.setMatrixAt(i, dummy.matrix);
    });
    trunkIM.castShadow = true; world.add(trunkIM);
    const pines = treeQueue.filter((t) => t.pine), leafy = treeQueue.filter((t) => !t.pine);
    for (const [r, y, h, col] of [[1.15,2.2,2.6,C.leafDark],[0.85,3.4,2.1,C.leaf],[0.55,4.4,1.6,C.leafDark]]) {
      const im = new T.InstancedMesh(GEO.cone, mat(col), Math.max(1, pines.length));
      pines.forEach((t, i) => {
        dummy.position.set(t.x, y * t.s, t.z);
        dummy.scale.set(r * 2 * t.s, h * t.s, r * 2 * t.s);
        dummy.rotation.set(0, t.rot, 0); dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.count = pines.length; im.castShadow = true; world.add(im);
    }
    for (const [ox, y, oz, r, col] of [[0,2.3,0,1.25,C.leaf],[0.65,1.85,0.3,0.82,C.leafDark],[-0.65,1.95,-0.2,0.78,0x63bd45]]) {
      const im = new T.InstancedMesh(GEO.sph, mat(col), Math.max(1, leafy.length));
      leafy.forEach((t, i) => {
        dummy.position.set(t.x + ox * t.s, y * t.s, t.z + oz * t.s);
        dummy.scale.set(r * 2 * t.s, r * 2 * t.s, r * 2 * t.s);
        dummy.rotation.set(0, t.rot, 0); dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.count = leafy.length; im.castShadow = true; world.add(im);
    }
  }
  if (MODELS["rocks"]) {
    const nodes = ["RockA", "RockB", "RockC"];
    nodes.forEach((node, ni) => {
      const items = rockQueue.filter((_, i) => i % 3 === ni);
      place(submeshList("rocks", node), items, (r) => r.s * 1.15);
    });
  } else {
    const rockIM = new T.InstancedMesh(GEO.rock, mat(0x8b9099), Math.max(1, rockQueue.length));
    rockQueue.forEach((r, i) => {
      dummy.position.set(r.x, 0.35 * r.s, r.z);
      dummy.scale.set(r.s * 1.6, r.s, r.s * 1.3);
      dummy.rotation.set(r.rot, r.rot * 2, 0); dummy.updateMatrix();
      rockIM.setMatrixAt(i, dummy.matrix);
      rockIM.setColorAt(i, new T.Color(r.color));
    });
    rockIM.count = rockQueue.length; rockIM.castShadow = true; rockIM.receiveShadow = true;
    world.add(rockIM);
  }
}
function hut(x, z, ry = 0, roof = C.roof) {
  const model = cloneModel("hut");
  if (model && roof !== C.roof) selectVariant(model, "hut", 1);
  if (model) {
    model.position.set(x, 0, z); model.rotation.y = ry;
    world.add(model);
    colliders.push({ x0: x - 1.9, x1: x + 1.9, z0: z - 1.7, z1: z + 1.7 });
    return model;
  }
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  g.add(box(0xf3e2c2, 0, 1.1, 0, 3.6, 2.2, 3.2));
  const r = cone(roof, 0, 3.1, 0, 2.9, 1.9); r.rotation.y = Math.PI / 4; r.scale.z = 2.6; g.add(r);
  g.add(box(C.woodDark, 0, 0.85, 1.62, 0.95, 1.7, 0.12));
  g.add(box(0xffe9a8, -1.1, 1.35, 1.62, 0.7, 0.7, 0.1));
  g.add(box(0xffe9a8, 1.1, 1.35, 1.62, 0.7, 0.7, 0.1));
  world.add(g);
  colliders.push({ x0: x - 1.9, x1: x + 1.9, z0: z - 1.7, z1: z + 1.7 });
  return g;
}
function torch(x, z) {
  const model = cloneModel("torch");
  if (model) {
    model.position.set(x, 0, z);
    world.add(model);
    const flame = findNode(model, "Flame");
    if (flame) torches.push(flame);
    return;
  }
  const g = new T.Group(); g.position.set(x, 0, z);
  g.add(cyl(C.woodDark, 0, 1, 0, 0.09, 2));
  const flame = cone(0xff9a2e, 0, 2.35, 0, 0.3, 0.8);
  flame.material = new T.MeshBasicMaterial({ color: 0xffb03a });
  g.add(flame); world.add(g); torches.push(flame);
}
function bannerPole(x, z, color = C.blue) {
  const model = cloneModel("banner-pole");
  if (model) {
    model.position.set(x, 0, z);
    world.add(model);
    const banner = findNode(model, "Banner");
    if (banner) {
      banner.traverse((o) => {
        if (o.isMesh && o.material && o.material.name === "BannerMat") {
          o.material = o.material.clone(); o.material.color = new T.Color(color);
        }
      });
      swayers.push({ obj: banner, phase: rand(0, 6), amp: 0.16, flag: true });
    }
    return;
  }
  const g = new T.Group(); g.position.set(x, 0, z);
  g.add(cyl(C.woodDark, 0, 2.2, 0, 0.09, 4.4));
  const flag = box(color, 0.75, 3.9, 0, 1.5, 0.85, 0.06); g.add(flag);
  g.add(sph(C.gold, 0, 4.5, 0, 0.16));
  world.add(g); swayers.push({ obj: flag, phase: rand(0, 6), amp: 0.16, flag: true });
}
const cottages = [
  [-25,-15,.12], [-26.5,14,2.98,0x739944], [-7,-10,-.32,0x739944],
  [-12.9,16,Math.PI], [-30.5,-8,1.3], [-30.5,8,1.7,0x739944]
];
function villageDetails() {
  // Batch the paving, garden walls, flower beds and royal gate trim into two draws.
  const blocks=[], blooms=[];
  // Window boxes and doorstep share the same local coordinates as each cottage.
  for (const [x,z,yaw,roof] of cottages) {
    const local=(u,y,v,w,h,d,color)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),y,
      z-u*Math.sin(yaw)+v*Math.cos(yaw),w,h,d,color,yaw];
    blocks.push(local(0,.12,1.84,1.45,.19,.66,0xe7c088));
    for(const side of [-1,1]){
      blocks.push(local(side*1.13,.57,1.71,.94,.29,.35,0x9e4829),
                  local(side*1.13,.72,1.71,1,.08,.42,0xf0a44b));
      for(let j=-1;j<=1;j++){
        blooms.push(local(side*1.13+j*.29,.81,1.74,.37,.28,.36,0x489546),
          local(side*1.13+j*.29,.92,1.82,.22,.22,.22,roof?0xffda48:0xf43a61));
      }
    }
  }
  for (const [x,z] of [[-28,0],[-18,0],[-12.5,-17],[-8,16.8],[-21,12],[-23,-6.8]]) {
    const radius=x===-28?4.35:x===-18?3.95:2.9;
    world.add(cyl(0xb17c4f,x,.024,z,radius,.05,24),cyl(0xf0cf91,x,.028,z,radius-.23,.054,24));
  }
  for (const side of [-1,1]) {
    for(let i=-19;i<=19;i++) if(Math.abs(i)>3)
      blocks.push([-18+side*2.86,.054,i,.29,.06,.94,0xffdf9d]);
    for(let i=-23;i<=-3;i++) if(Math.abs(i+18)>3)
      blocks.push([i,.054,side*2.86,.94,.06,.29,0xffdf9d]);
  }
  for(const [x,z] of [[-7,-7.2],[-25,-12.3],[-30,11.2],[-13,13.5],[-27,11],[-30,-11.2]]) {
    blocks.push([x,.19,z,3.1,.38,.78,0x995433],[x,.42,z,3.2,.11,.85,0xe7aa5c]);
    for(let j=-3;j<=3;j++) {
      blooms.push([x+j*.41,.58,z,.59,.56,.64,0x348344],
        [x+j*.41,.85,z+.12*Math.sin(j),.24,.23,.24,[0xff5273,0xffdc44,0xfff0ba][(j+3)%3]]);
    }
  }
  for (const gate of GATES) for(const side of [-1,1]) {
    const east=gate.axis==="x", x=gate.x+(east?0:side*3.26), z=gate.z+(east?side*3.26:0);
    blocks.push([x,.36,z,.91,.72,.91,0x69758c],[x,4.42,z,.91,.17,.91,C.gold],
      [x,4.69,z,.72,.4,.72,0x2254ba]);
    blooms.push([x,5.03,z,.41,.41,.41,C.gold]);
  }
  for(const [data,geo] of [[blocks,GEO.box],[blooms,GEO.sph]]) {
    const batch=new T.InstancedMesh(geo,mat(0xffffff),data.length);
    data.forEach(([x,y,z,w,h,d,c,yaw=0],i)=>{
      batch.setMatrixAt(i,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w,h,d)).setPosition(x,y,z));
      batch.setColorAt(i,new T.Color(c));
    });
    batch.receiveShadow=true; world.add(batch);
  }
}
function fallbackGate() {
  const frame = new T.Group();
  frame.add(box(C.wood, 0, 3.8, 0, 7, .68, .66));
  for (const side of [-1,1]) {
    frame.add(box(C.woodDark, 3.25*side, 2, 0, .5, 4, .7));
    const hinge = new T.Group();
    hinge.name = side > 0 ? "Door.L" : "Door.R";
    hinge.position.x = 3*side;
    hinge.add(box(C.wood, -1.5*side, 1.7, 0, 3, 3.4, .35));
    for (const y of [.5,2.9]) hinge.add(box(C.woodDark,-1.5*side,y,.19,3,.24,.12));
    frame.add(hinge);
  }
  return frame;
}
function updateGateDoors(dt) {
  for (const g of GATES) {
    const dx = Math.abs(hero.x-g.x), dz = Math.abs(hero.z-g.z);
    const nearby = g.axis === "x" ? dx < 4.6 && dz < 3.6 : dz < 4.6 && dx < 3.6;
    const target = !g.alive ? 1.72 : nearby && !hero.downT ? 1.55 : 0;
    const angle = lerp(g.doorL.rotation.y, target, 1-Math.exp(-13*dt));
    g.doorL.rotation.y = angle;
    g.doorR.rotation.y = -angle;
  }
}
function buildWorld() {
  // ground + zones
  groundPatch(C.grass, 8, 0, 150, 108, 0, 0);
  for (let i = 0; i < 90; i++)
    groundPatch(Math.random() < 0.5 ? C.grassDark : 0x9adb63, rand(WORLD.x0, WORLD.x1), rand(WORLD.z0, WORLD.z1), rand(4, 11), rand(3, 8), rand(0, 3), 0.015);
  // A continuous green verge, sandstone courts and a paved crossroads.
  groundPatch(0x88c85b, -18, 0, 32, 40, 0, .023);
  groundPatch(0xc69558,-18,0,32,6.1,0,.038);
  groundPatch(0xc69558,-18,0,6.1,40,0,.039);
  groundPatch(0xeec280,-18,0,32,5.5,0,.041);
  groundPatch(0xeec280,-18,0,5.5,40,0,.042);
  for (const [x,z,w,d] of [[-26,-11,10,14],[-26,11,10,14],[-10,-12,10,13],[-10,11,10,14]])
    groundPatch(0xd7ad6c,x,z,w,d,0,.032);
  villageDetails();
  groundPatch(C.dirt, 32, 0, 72, 9, 0, 0.035);                     // east lane
  groundPatch(C.dirt, -18, -33, 9, 30, 0, 0.035);                  // north lane
  groundPatch(C.dirt, -3, 32, Math.hypot(30,24), 7, -Math.atan2(24,30), 0.035);                 // south lane
  groundPatch(0xb9b0a4, 52, -26, 22, 18, 0.2, 0.03);              // ruins
  groundPatch(0xcbb59a, 6, 33, 30, 20, 0, 0.025);                  // quarry
  groundPatch(0x74b84c, -34, -34, 42, 24, 0, 0.025);               // pine forest floor

  // cliffs west + north-west (like the videos)
  for (let i = 0; i < 16; i++) {
    const x = -52 + rand(-2, 2), z = -44 + i * 5.8;
    const h = rand(7, 13);
    const c = box(C.cliff, x, h / 2 - 0.5, z, rand(7, 11), h, 6.4, rand(-0.15, 0.15));
    world.add(c); world.add(box(C.cliffTop, x, h - 0.4, z, 8.4, 0.9, 6.8, c.rotation.y));
  }
  for (let i = 0; i < 10; i++) {
    const x = -46 + i * 6.4, z = -46 + rand(-1.5, 1.5), h = rand(6, 10);
    world.add(box(C.cliff, x, h / 2 - 0.5, z, 7, h, 6, rand(-0.12, 0.12)));
    world.add(box(C.cliffTop, x, h - 0.4, z, 7.4, 0.9, 6.4));
  }

  // palisade ring (instanced stakes) with gate gaps
  const stakeGeo = new T.CylinderGeometry(0.16, 0.2, 2.6, 7);
  const positions = [];
  const addRun = (x0, z0, x1, z1, gaps) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(len / 0.62);
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t);
      if (gaps.some((g) => dist2(x, z, g.x, g.z) < 3.4 * 3.4)) continue;
      positions.push([x + rand(-0.05, 0.05), z + rand(-0.05, 0.05), rand(0.92, 1.1)]);
    }
  };
  addRun(BASE.x0, BASE.z0, BASE.x1, BASE.z0, [GATES[1]]);
  addRun(BASE.x1, BASE.z0, BASE.x1, BASE.z1, [GATES[0]]);
  addRun(BASE.x1, BASE.z1, BASE.x0, BASE.z1, [GATES[2]]);
  addRun(BASE.x0, BASE.z1, BASE.x0, BASE.z0, []);
  if (MODELS["palisade"]) {
    const runs = [
      // [x0,z0,x1,z1] straight runs between corners and gate gaps
      [BASE.x0, BASE.z0, -21.5, BASE.z0], [-14.5, BASE.z0, BASE.x1, BASE.z0],
      [BASE.x1, BASE.z0, BASE.x1, -3.5], [BASE.x1, 3.5, BASE.x1, BASE.z1],
      [BASE.x1, BASE.z1, -14.5, BASE.z1], [-21.5, BASE.z1, BASE.x0, BASE.z1],
      [BASE.x0, BASE.z1, BASE.x0, BASE.z0],
    ];
    for (const [x0, z0, x1, z1] of runs) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const pieces = Math.max(1, Math.round(len / 10));
      const angle = Math.atan2(z0 - z1, x1 - x0) + Math.PI;
      for (let i = 0; i < pieces; i++) {
        const seg = cloneNode("palisade", "WallStraight");
        if (!seg) break;
        const t = (i + 0.5) / pieces;
        seg.position.set(lerp(x0, x1, t), 0, lerp(z0, z1, t));
        seg.rotation.y = angle;
        seg.scale.x = (len / pieces) / 10;
        world.add(seg);
      }
    }
    // Straight sections already reach each corner. Cap their joins with guard posts.
    for (const x of [BASE.x0, BASE.x1]) for (const z of [BASE.z0, BASE.z1]) {
      world.add(box(C.woodDark,x,1.45,z,.95,2.9,.95),box(C.stone,x,.32,z,1.16,.64,1.16),
        box(C.wood,x,2.95,z,1.3,.22,1.3),cone(C.blue,x,3.48,z,1,.98));
    }
  } else {
    const stakes = new T.InstancedMesh(stakeGeo, mat(C.wood), positions.length);
    const dummy = new T.Object3D();
    positions.forEach((p, i) => {
      dummy.position.set(p[0], 1.3 * p[2], p[1]);
      dummy.scale.set(1, p[2], 1); dummy.rotation.set(rand(-0.03, 0.03), 0, rand(-0.03, 0.03));
      dummy.updateMatrix(); stakes.setMatrixAt(i, dummy.matrix);
    });
    stakes.castShadow = true; stakes.receiveShadow = true; world.add(stakes);
  }
  // wall colliders (segments split at gates)
  colliders.push(
    { x0: BASE.x1 - 0.45, x1: BASE.x1 + 0.45, z0: BASE.z0, z1: -3 },
    { x0: BASE.x1 - 0.45, x1: BASE.x1 + 0.45, z0: 3, z1: BASE.z1 },
    { x0: BASE.x0, x1: -21, z0: BASE.z0 - 0.45, z1: BASE.z0 + 0.45 },
    { x0: -15, x1: BASE.x1, z0: BASE.z0 - 0.45, z1: BASE.z0 + 0.45 },
    { x0: BASE.x0, x1: -21, z0: BASE.z1 - 0.45, z1: BASE.z1 + 0.45 },
    { x0: -15, x1: BASE.x1, z0: BASE.z1 - 0.45, z1: BASE.z1 + 0.45 },
    { x0: BASE.x0 - 0.45, x1: BASE.x0 + 0.45, z0: BASE.z0, z1: BASE.z1 },
  );
  // All gate prefabs span local X, with positive Z facing the attacking lane.
  for (const g of GATES) {
    const frame = cloneModel("gate") || fallbackGate();
    frame.position.set(g.x, 0, g.z);
    frame.rotation.y = g.id === "E" ? Math.PI / 2 : g.id === "N" ? Math.PI : 0;
    world.add(frame);
    g.mesh = frame;
    g.doorL = findNode(frame, "Door.L");
    g.doorR = findNode(frame, "Door.R");
    for (const side of [-1, 1]) {
      const pt = frame.localToWorld(new T.Vector3(side * 3.88, 0, 0.94));
      torch(pt.x, pt.z);
    }
  }

  // Keep (the thing you defend)
  keepMesh = cloneModel("keep");
  if (keepMesh) {
    keepMesh.position.set(KEEP.x, 0, KEEP.z);
    keepMesh.rotation.y = Math.PI / 2; // door faces east (+X toward gate)
    world.add(keepMesh);
    const flag = findNode(keepMesh, "Flag");
    if (flag) swayers.push({ obj: flag, phase: 1, amp: 0.18, flag: true });
  } else {
    keepMesh = new T.Group(); keepMesh.position.set(KEEP.x, 0, KEEP.z);
    keepMesh.add(cyl(0xd8c9a8, 0, 2.6, 0, 3.1, 5.2, 12));
    keepMesh.add(cyl(C.wood, 0, 5.5, 0, 3.6, 0.7, 12));
    keepMesh.add(cone(C.roofDark, 0, 7.6, 0, 3.7, 3.6));
    keepMesh.add(box(C.woodDark, 2.6, 1.3, 0, 1.4, 2.6, 0.3));
    keepMesh.add(box(0xffe9a8, 1.8, 3.6, 2.2, 0.8, 0.9, 0.2));
    keepMesh.add(box(0xffe9a8, 1.8, 3.6, -2.2, 0.8, 0.9, 0.2));
    keepMesh.add(cyl(C.woodDark, 0, 10, 0, 0.08, 2.6));
    const keepFlag = box(C.red, 0.85, 10.8, 0, 1.7, 0.95, 0.06); keepMesh.add(keepFlag);
    swayers.push({ obj: keepFlag, phase: 1, amp: 0.18, flag: true });
    world.add(keepMesh);
  }
  colliders.push({ x0: KEEP.x - 3.2, x1: KEEP.x + 3.2, z0: KEEP.z - 3.2, z1: KEEP.z + 3.2 });

  // base buildings
  for (const args of cottages) hut(...args);
  // forge with animated hammer + market/stable/shrine buildings by their pads
  const forgeModel = cloneModel("forge");
  if (forgeModel) {
    forgeModel.position.set(-21, 0, 12); forgeModel.rotation.y = 2.36;
    world.add(forgeModel);
    forgeHammer = findNode(forgeModel, "Hammer");
  } else {
    const forge = new T.Group(); forge.position.set(-21, 0, 12);
    forge.add(box(0x6b6f78, 0, 1, 0, 3.4, 2, 2.6));
    forge.add(cone(0x4a4a52, 0, 3, 0, 2.6, 2));
    const fire = sph(0xff7a2e, 0, 1.1, 1.35, 0.55, 0.4);
    fire.material = new T.MeshBasicMaterial({ color: 0xff8a3a }); forge.add(fire);
    torches.push(fire);
    forgeHammer = box(C.woodDark, 1.6, 1.7, 1.2, 0.18, 1.3, 0.18);
    forge.add(forgeHammer);
    forge.add(box(0x3c3f46, 1.6, 0.55, 1.2, 0.9, 0.7, 0.55));
    world.add(forge);
  }
  colliders.push({ x0: -23, x1: -19, z0: 10.4, z1: 13.6 });
  const placeBuilding = (name, x, z, ry) => {
    const m = cloneModel(name);
    if (!m) return null;
    m.position.set(x, 0, z); m.rotation.y = ry;
    world.add(m);
    colliders.push({ x0: x - 1.8, x1: x + 1.8, z0: z - 1.5, z1: z + 1.5 });
    return m;
  };
  placeBuilding("market", -12.5, -17, 0);
  const stable = placeBuilding("stable", -8, 16.8, Math.PI);
  if (stable) {
    const horse = findNode(stable, "HorseHead");
    if (horse) spinners.push({ obj: horse, speed: 0, baseY: horse.position.y, bob: 0.09, nod: true });
  }
  const shrine = placeBuilding("shrine", -23, -6.8, 0.4);
  if (shrine) {
    const crystal = findNode(shrine, "Crystal");
    if (crystal) spinners.push({ obj: crystal, speed: 1.4, baseY: crystal.position.y, bob: 0.16 });
  }

  const clearRoute = (x,z) =>
    (x > -37 && x < 1 && Math.abs(z)<23) ||
    (x > -4 && Math.abs(z)<6) || (z < -18 && Math.abs(x+18)<6) ||
    (z > 17 && Math.abs(x+18-1.25*(z-20))<7) ||
    PAD_DEFS.some(p=>Math.hypot(p.x-x,p.z-z)<4.2) ||
    Math.hypot(x+29.4,z+33.2)<4 || (x>39 && x<65 && z < -15 && z > -37);
  // nature + props across the big map
  const treeSpots = [];
  for (let i = 0; i < 46; i++) treeSpots.push([rand(-52, -8), rand(-44, -26), true]);   // north pines
  for (let i = 0; i < 26; i++) treeSpots.push([rand(2, 68), rand(-42, -12), Math.random() < 0.4]);
  for (let i = 0; i < 22; i++) treeSpots.push([rand(16, 68), rand(12, 42), Math.random() < 0.3]);
  for (let i = 0; i < 12; i++) treeSpots.push([rand(-50, -38), rand(-18, 18), false]);
  for (const [x, z, pine] of treeSpots) {
    if (Math.abs(z) < 7 && x > -4) continue;                 // keep east lane clear
    if (Math.abs(x + 18) < 6 && z < -18) continue;           // north lane
    if (clearRoute(x,z)) continue;
    tree(x, z, rand(0.85, 1.5), pine);
  }
  for (let i=0;i<55;i++) {
    const x=i<35?rand(-52,70):rand(-2,18), z=i<35?rand(-43,43):rand(26,42);
    if (!clearRoute(x,z)) rock(x,z,rand(.55,1.65));
  }
  buildNatureInstances();
  if (!MODELS.ruins) for (let i = 0; i < 8; i++) {
    const x = 44 + (i % 4) * 6, z = -32 + Math.floor(i / 4) * 11, h = rand(2, 5.5);
    world.add(cyl(0xcac2b2, x, h / 2, z, 0.85, h, 10));
    world.add(box(0xb9b0a4, x, h + 0.3, z, 2.1, 0.6, 2.1));
    colliders.push({ x0: x - 0.9, x1: x + 0.9, z0: z - 0.9, z1: z + 0.9 });
  }
  if (MODELS["ruins"]) {
    const ruinSpots = [["Column", 44, -32], ["Column", 56, -32], ["Column", 44, -20], ["Arch", 50, -33],
                       ["Altar", 52, -26], ["Drum", 47, -23], ["Drum", 58, -24]];
    for (const [node, x, z] of ruinSpots) {
      const piece = cloneNode("ruins", node);
      if (piece) { piece.position.set(x, 0, z); piece.rotation.y = rand(0, 3); world.add(piece); }
    }
  }
  if (MODELS["props-village"]) {
    const propSpots = [["Well", -26, 7, 0], ["WoodenCart", -9, -14, 0.7], ["Barrel", -24, -10, 0],
                       ["Barrel", -23.2, -10.6, 0], ["Crate", -10, -17, 0.1], ["Crate", -10, -16, 0.2],
                       ["HayBale", -4.7, 16, 0.3], ["HayBale", 10, 18, 1.2], ["FenceSegment", -6, -16, 0],
                       ["FenceSegment", -3.6, -16, 0], ["WoodenCart", 20, 12, -0.5], ["Barrel", 6, -18, 0]];
    for (const [node, x, z, ry] of propSpots) {
      const piece = cloneNode("props-village", node);
      if (piece) { piece.position.set(x, 0, z); piece.rotation.y = ry; world.add(piece); }
    }
  }
  // hay, carts, fences, flowers, grass tufts (instanced)
  for (let i = 0; i < 10; i++) {
    const x = rand(-30, 40), z = rand(-38, 38);
    if (clearRoute(x,z)) continue;
    const hay = cyl(0xe8c95a, x, 0.7, z, 0.85, 1.3); hay.rotation.z = Math.PI / 2; world.add(hay);
  }
  bannerPole(-6, -6); bannerPole(-4, 8); bannerPole(-27, -4, C.red); bannerPole(14, -7); bannerPole(14, 7, C.red);
  const dummy = new T.Object3D();
  const tuft = new T.InstancedMesh(GEO.cone, mat(0x5da83e), 420);
  for (let i = 0; i < 420; i++) {
    dummy.position.set(rand(WORLD.x0, WORLD.x1), 0.22, rand(WORLD.z0, WORLD.z1));
    if (clearRoute(dummy.position.x,dummy.position.z)) dummy.position.y=-2;
    dummy.scale.set(rand(0.35, 0.7), rand(0.35, 0.75), rand(0.35, 0.7));
    dummy.rotation.set(0, rand(0, 3), 0); dummy.updateMatrix(); tuft.setMatrixAt(i, dummy.matrix);
  }
  tuft.castShadow = false; world.add(tuft);
  const flowers = new T.InstancedMesh(GEO.sph, new T.MeshBasicMaterial({ color: 0xffffff }), 160);
  const fcols = [0xff6b9a, 0xffd83d, 0xffffff, 0xb98aff].map((c) => new T.Color(c));
  for (let i = 0; i < 160; i++) {
    dummy.position.set(rand(WORLD.x0, WORLD.x1), 0.28, rand(WORLD.z0, WORLD.z1));
    if (clearRoute(dummy.position.x,dummy.position.z)) dummy.position.y=-2;
    dummy.scale.set(0.22, 0.22, 0.22); dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix(); flowers.setMatrixAt(i, dummy.matrix);
    flowers.setColorAt(i, fcols[i % 4]);
  }
  world.add(flowers);
  // clouds + birds
  for (let i = 0; i < 9; i++) {
    const g = new T.Group();
    const cm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (let j = 0; j < 4; j++) {
      const s = new T.Mesh(GEO.sph, cm);
      s.position.set(j * 1.7 - 2.4, rand(-0.3, 0.3), rand(-0.8, 0.8));
      s.scale.set(rand(2.6, 4.4), 1.1, rand(1.8, 2.8)); g.add(s);
    }
    g.position.set(rand(-60, 80), rand(24, 34), rand(-50, 50));
    scene.add(g); clouds.push(g);
  }
  for (let i = 0; i < 7; i++) {
    const b = new T.Group();
    const wm = new T.MeshBasicMaterial({ color: 0x33404d, side: T.DoubleSide });
    const w1 = new T.Mesh(new T.PlaneGeometry(0.9, 0.32), wm); w1.position.x = -0.45;
    const w2 = new T.Mesh(new T.PlaneGeometry(0.9, 0.32), wm); w2.position.x = 0.45;
    b.add(w1, w2); b.userData = { w1, w2, r: rand(18, 42), h: rand(15, 22), sp: rand(0.05, 0.11), ph: rand(0, 6) };
    scene.add(b); birds.push(b);
  }
}


// ---------------- characters (procedural, plan §6/§9) ----------------
function makePerson(o = {}) {
  const s = o.scale || 1;
  const g = new T.Group();
  const tunic = o.tunic ?? C.blue, skin = o.skin ?? C.skin;
  const parts = {};
  // legs (pivot at hip)
  for (const side of [-1, 1]) {
    const hip = new T.Group(); hip.position.set(0.17 * side, 0.72, 0);
    hip.add(box(o.pants ?? 0x5b4632, 0, -0.3, 0, 0.26, 0.62, 0.3));
    g.add(hip); parts[side < 0 ? "legL" : "legR"] = hip;
  }
  const body = new T.Group(); body.position.y = 0.72; g.add(body); parts.body = body;
  body.add(box(tunic, 0, 0.42, 0, 0.78, 0.88, 0.52));                    // torso
  body.add(box(o.belt ?? 0x6b4226, 0, 0.08, 0, 0.82, 0.2, 0.56));        // belt
  if (o.armour) body.add(box(0xb9c2cc, 0, 0.55, 0.02, 0.86, 0.62, 0.6));
  if (o.king) {
    body.add(box(C.gold, 0, 0.78, 0.28, 0.6, 0.18, 0.06));              // gold trim
    const cape = box(C.red, 0, 0.35, -0.36, 0.85, 1.25, 0.09);
    cape.geometry = GEO.box; body.add(cape); parts.cape = cape;
  }
  // arms (pivot at shoulder)
  for (const side of [-1, 1]) {
    const sh = new T.Group(); sh.position.set(0.5 * side, 0.78, 0);
    sh.add(box(tunic, 0, -0.26, 0, 0.26, 0.58, 0.3));
    sh.add(box(skin, 0, -0.6, 0, 0.24, 0.22, 0.26));
    body.add(sh); parts[side < 0 ? "armL" : "armR"] = sh;
  }
  // head
  const head = new T.Group(); head.position.y = 1.18; body.add(head); parts.head = head;
  head.add(sph(skin, 0, 0.22, 0, 0.42, 0.44));
  head.add(box(0x22222a, 0, 0.28, 0.4, 0.34, 0.09, 0.06));               // eyes
  if (o.beard) head.add(box(o.beard, 0, -0.08, 0.3, 0.5, 0.42, 0.22));
  if (o.king) {
    const crown = new T.Group(); crown.position.y = 0.62;
    crown.add(cyl(C.gold, 0, 0, 0, 0.34, 0.24, 10));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      crown.add(cone(C.gold, Math.sin(a) * 0.3, 0.28, Math.cos(a) * 0.3, 0.11, 0.34));
    }
    crown.add(sph(C.red, 0, 0.02, 0.35, 0.09));
    head.add(crown); parts.crown = crown;
  } else if (o.helmet) {
    const helm = sph(0x9aa0a8, 0, 0.34, 0, 0.46, 0.4); head.add(helm);
    head.add(box(0x7c828c, 0, 0.62, 0, 0.14, 0.3, 0.7));
    if (o.horns) {
      for (const side of [-1, 1]) {
        const horn = cone(0xf3e2c2, 0.48 * side, 0.42, 0, 0.13, 0.55);
        horn.rotation.z = -0.9 * side; head.add(horn);
      }
    }
  } else if (o.hood) {
    head.add(sph(o.hood, 0, 0.4, -0.1, 0.48, 0.44));
    head.add(cone(o.hood, 0, 0.72, -0.16, 0.34, 0.62));
  } else {
    head.add(sph(o.hair ?? C.hair, 0, 0.42, -0.06, 0.43, 0.34));
  }
  // weapons / props
  if (o.bow) {
    const bow = new T.Group();
    const arc = new T.Mesh(new T.TorusGeometry(0.46, 0.045, 6, 14, Math.PI * 1.15), mat(o.bowColor ?? C.woodDark));
    arc.rotation.z = -Math.PI * 0.57; bow.add(arc);
    const string = box(0xf5f5f5, -0.32, 0, 0, 0.03, 0.86, 0.03); bow.add(string);
    bow.position.set(0, -0.62, 0.18); bow.rotation.y = 0.2;
    parts.armL.add(bow); parts.bow = bow;
    const quiver = cyl(C.woodDark, 0.22, 0.55, -0.36, 0.15, 0.7); body.add(quiver);
  }
  if (o.sword) {
    const sw = new T.Group();
    sw.add(box(0xd7dde6, 0, 0.55, 0, 0.11, 1.05, 0.04));
    sw.add(box(C.goldDark, 0, 0.02, 0, 0.34, 0.09, 0.09));
    sw.position.set(0, -0.62, 0.1); parts.armR.add(sw); parts.sword = sw;
  }
  if (o.shield) {
    const sh2 = box(0x8a5a33, -0.18, -0.45, 0.22, 0.14, 1.05, 0.85);
    parts.armL.add(sh2);
    parts.armL.add(box(C.redDark, -0.27, -0.45, 0.22, 0.06, 0.6, 0.5));
  }
  if (o.staff) {
    const st = new T.Group();
    st.add(cyl(C.woodDark, 0, 0.4, 0, 0.06, 1.9));
    const orb = sph(0xb98aff, 0, 1.45, 0, 0.2);
    orb.material = new T.MeshBasicMaterial({ color: 0xc9a2ff }); st.add(orb);
    st.position.set(0, -0.62, 0.1); parts.armR.add(st); parts.orb = orb;
  }
  if (o.sack) {
    const sack = sph(0xd9b96a, 0, 0.55, -0.5, 0.48, 0.55); body.add(sack);
    body.add(sph(C.gold, 0.15, 1.05, -0.5, 0.18));
    body.add(sph(C.gold, -0.18, 1.0, -0.45, 0.15));
  }
  g.scale.setScalar(s);
  g.userData.parts = parts;
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } });
  return g;
}
// walk/run/idle/attack procedural animation. phase advances with speed.
function animatePerson(g, dt, speed, t, attackT = -1) {
  const u = g.userData;
  if (u.mixer) {
    u.mixer.update(dt);
    if (attackT >= 0 && !u.attackPlayed) {
      u.attackPlayed = true;
      playClip(g, "Attack", false);
    }
    if (attackT < 0) u.attackPlayed = false;
    if (G.time >= (u.oneShotUntil || 0)) {
      playClip(g, speed > 0.4 ? u.runClip : "Idle", true);
      const act = u.actions[u.current];
      if (act && u.current === u.runClip)
        act.timeScale = clamp(speed / 5.2, 0.75, 1.7);
    }
    return;
  }
  const p = g.userData.parts; if (!p || !p.body) return;
  const moving = speed > 0.4;
  g.userData.phase = (g.userData.phase || 0) + dt * (moving ? speed * 1.9 : 2.2);
  const ph = g.userData.phase;
  if (moving) {
    const sw = Math.sin(ph) * clamp(speed / 7, 0.4, 1.05);
    p.legL.rotation.x = sw * 0.95; p.legR.rotation.x = -sw * 0.95;
    p.body.position.y = 0.72 + Math.abs(Math.cos(ph)) * 0.09;
    p.body.rotation.z = Math.sin(ph) * 0.05;
    p.body.rotation.x = clamp(speed * 0.016, 0, 0.16);
    if (attackT < 0) { p.armL.rotation.x = -sw * 0.8; p.armR.rotation.x = sw * 0.8; }
  } else {
    p.legL.rotation.x = lerp(p.legL.rotation.x, 0, dt * 10);
    p.legR.rotation.x = lerp(p.legR.rotation.x, 0, dt * 10);
    p.body.position.y = 0.72 + Math.sin(t * 2.1 + ph) * 0.025;   // breathing
    p.body.rotation.x = lerp(p.body.rotation.x, 0, dt * 8);
    if (attackT < 0) {
      p.armL.rotation.x = Math.sin(t * 2.1 + ph) * 0.07;
      p.armR.rotation.x = -Math.sin(t * 2.1 + ph) * 0.07;
    }
  }
  if (p.cape) p.cape.rotation.x = clamp(speed * 0.05, 0, 0.55) + Math.sin(t * 6 + ph) * 0.06;
  if (attackT >= 0) {
    // bow draw (anticipation) -> loose snap -> recover; or sword chop
    if (p.bow) {
      const draw = attackT < 0.55 ? attackT / 0.55 : 1 - (attackT - 0.55) / 0.45;
      p.armL.rotation.x = -1.35; p.armL.rotation.z = 0.25;
      p.armR.rotation.x = -1.15 + draw * 0.75;
      p.body.rotation.y = -0.35 * draw;
    } else if (p.sword || p.staff) {
      const wind = attackT < 0.45 ? -attackT / 0.45 : 1 - (attackT - 0.45) / 0.55;
      p.armR.rotation.x = -0.4 - wind * 1.9;
      p.body.rotation.x = wind * 0.22;
    }
  } else {
    p.body.rotation.y = lerp(p.body.rotation.y, 0, dt * 10);
    p.armL.rotation.z = lerp(p.armL.rotation.z, 0, dt * 10);
  }
}

// ---------------- stats, blessings, upgrade trees (plan §5.6/§13) ----------------
const STAT_DEFAULTS = {
  archerDmg: 11, archerRate: 0.85, archerRange: 12, crit: 0.05, critMult: 2.2,
  multishot: 0, pierce: 0, fire: 0, frost: 0, poison: 0, squadCap: 8,
  squadSpeed: 8.6, squadArmour: 0, respawnTime: 6, bossDmg: 1,
  towerDmg: 1, towerRate: 1, towerRange: 15, towerArchers: 4, splash: 1,
  frostSlow: 0.45, towerCrit: 0, towerHp: 1, towerBounty: 1, towerTargetHeal: 0,
  gateHpMult: 1, keepHpMult: 1, thorns: 0, wallSlow: 0, wallArchers: 0,
  autoRepair: 0, keepShield: 0, lastStand: 0,
  heroSpeed: 9.2, heroHp: 120, magnet: 3.6, auraDmg: 1, auraRate: 1,
  heroArmour: 0, heroRegen: 0, xpMult: 1, chestLuck: 0, abilityHaste: 1,
  rallyPower: 1, rainDmg: 1, interest: 0, revive: 0,
  coinMult: 1, mineRate: 1, mineCap: 60, gemChance: 0, earlyBonus: 1,
  comboBonus: 1, goblinMult: 1, questMult: 1, padDiscount: 1, tax: 0,
  rainCount: 55, rainRadius: 5.5, rallyHaste: 1, frostNova: 0, meteor: 0,
  lightning: 0, healRain: 0, summon: 0, quake: 0,
};
let S = { ...STAT_DEFAULTS };
const ownedUpgrades = new Set();
const blessingCounts = {};
// [name, icon, desc, stat, add, mult]
const UPGRADE_TREES = {
  Men: [
    ["Sharp Tips", "🏹", "+20% archer damage", "archerDmg", 0, 1.2],
    ["Quick Draw", "⚡", "Archers shoot 15% faster", "archerRate", 0, 0.87],
    ["Longbows", "🎯", "+25% archer range", "archerRange", 0, 1.25],
    ["Eagle Eye", "👁️", "+12% crit chance", "crit", 0.12, 1],
    ["Split Shot", "✌️", "20% chance of +1 arrow", "multishot", 0.2, 1],
    ["Piercing Tips", "🪡", "Arrows pierce +1 enemy", "pierce", 1, 1],
    ["Leather Armour", "🛡️", "Archers take 30% less damage", "squadArmour", 0.3, 1],
    ["Field Medic", "⛑️", "Downed archers return 40% faster", "respawnTime", 0, 0.6],
    ["Swift Boots", "👢", "+15% squad speed", "squadSpeed", 0, 1.15],
    ["Bigger Squad", "👥", "+4 max archers", "squadCap", 4, 1],
    ["Fire Tips", "🔥", "Arrows ignite (burn over time)", "fire", 1, 1],
    ["Frost Tips", "❄️", "Arrows slow enemies", "frost", 1, 1],
    ["Poison Tips", "☠️", "Arrows poison (stacking DoT)", "poison", 1, 1],
    ["War Drums", "🥁", "Rally lasts 60% longer", "rallyPower", 0, 1.6],
    ["Second Quiver", "🎒", "+25% damage, 10% faster", "archerDmg", 0, 1.25],
    ["Giant Slayer", "🗡️", "+70% damage to giants & brutes", "bossDmg", 0.7, 1],
  ],
  Towers: [
    ["Reinforced Frames", "🪵", "+25% tower damage", "towerDmg", 0, 1.25],
    ["Rapid Loosing", "🌧️", "Towers shoot 18% faster", "towerRate", 0, 1.18],
    ["High Perches", "🔭", "+25% tower range", "towerRange", 0, 1.25],
    ["Extra Archer", "🧍", "+1 archer on every tower", "towerArchers", 1, 1],
    ["Wide Splash", "💥", "+60% cannon splash", "splash", 0, 1.6],
    ["Deep Frost", "🧊", "Frost towers slow 65%", "frostSlow", 0.2, 1],
    ["Tower Crit", "💎", "Towers gain 15% crit", "towerCrit", 0.15, 1],
    ["Repair Crew", "🔧", "Towers slowly self-repair", "autoRepair", 0.6, 1],
    ["Stone Skin", "🧱", "+80% tower HP", "towerHp", 0, 1.8],
    ["Hunter Targeting", "🎯", "Towers snipe shamans first", "towerTargetHeal", 1, 1],
    ["Twin Volley", "🏹", "+30% tower damage", "towerDmg", 0, 1.3],
    ["Fire Braziers", "🔥", "Tower arrows ignite", "fire", 1, 1],
    ["Ice Shards", "❄️", "Tower arrows slow", "frost", 1, 1],
    ["Heavy Shells", "⚫", "+50% cannon damage & splash", "splash", 0, 1.5],
    ["Ballista Bolts", "➶", "All arrows pierce +1", "pierce", 1, 1],
    ["Bounty Banners", "🚩", "+40% coins from tower kills", "towerBounty", 0, 1.4],
  ],
  Walls: [
    ["Oak Gates", "🚪", "+40% gate HP", "gateHpMult", 0, 1.4],
    ["Stone Keep", "🏰", "+40% Keep HP", "keepHpMult", 0, 1.4],
    ["Wall Thorns", "🌵", "Attackers take thorn damage", "thorns", 6, 1],
    ["Repair Crews", "🔨", "Gates & Keep slowly repair", "autoRepair", 1.2, 1],
    ["Gate Spikes", "⚔️", "Double thorn damage", "thorns", 8, 1],
    ["Moat", "🌊", "Enemies near walls slowed 30%", "wallSlow", 0.3, 1],
    ["Wall Archers", "🧱", "2 archers man the east wall", "wallArchers", 2, 1],
    ["Fire Braziers", "🔥", "Wall attackers burn", "fire", 1, 1],
    ["Iron Bands", "⛓️", "+60% gate HP", "gateHpMult", 0, 1.6],
    ["Auto-Repair", "🛠️", "Much faster repairs", "autoRepair", 2.5, 1],
    ["Keep Shield", "🫧", "Keep takes 35% less damage", "keepShield", 0.35, 1],
    ["Knockback Rams", "🐏", "Gate attackers get knocked back", "thorns", 10, 1],
    ["Tall Palisade", "🪜", "+50% gate & Keep HP", "gateHpMult", 0, 1.5],
    ["Boiling Oil", "🛢️", "Huge thorn damage at gates", "thorns", 18, 1],
    ["Last Stand", "❤️", "Keep survives a fatal blow once", "lastStand", 1, 1],
    ["Fortress Heart", "💖", "+100% Keep HP, regen aura", "keepHpMult", 0, 2],
  ],
  King: [
    ["Royal Stride", "👑", "+12% king speed", "heroSpeed", 0, 1.12],
    ["Kingly Health", "❤️", "+60 king HP", "heroHp", 60, 1],
    ["Magnet Crown", "🧲", "+70% coin magnet", "magnet", 0, 1.7],
    ["Command Aura", "📣", "+15% squad damage near king", "auraDmg", 0, 1.15],
    ["War Banner", "🚩", "Squad shoots 12% faster", "auraRate", 0, 1.12],
    ["Thick Cloak", "🧥", "King takes 30% less damage", "heroArmour", 0.3, 1],
    ["Royal Regen", "🌿", "King regenerates HP", "heroRegen", 1.6, 1],
    ["Wise King", "📚", "+40% XP gain", "xpMult", 0, 1.4],
    ["Lucky Crown", "🍀", "Better chest rarity", "chestLuck", 0.08, 1],
    ["Ability Haste", "⏩", "Abilities recharge 25% faster", "abilityHaste", 0, 1.33],
    ["Mighty Rally", "🦁", "Rally is 50% stronger", "rallyPower", 0, 1.5],
    ["Arrow Storm", "🌪️", "+60% Arrow Rain damage", "rainDmg", 0, 1.6],
    ["Coin Interest", "🏦", "Carried coins earn interest", "interest", 0.012, 1],
    ["Phoenix Crown", "🔥", "Revive once with full stack", "revive", 1, 1],
    ["Golden Aura", "✨", "+25% coins from all kills", "coinMult", 0, 1.25],
    ["True King", "👑", "+25% everything that matters", "archerDmg", 0, 1.25],
  ],
  Economy: [
    ["Better Bounty", "🪙", "+20% coins from kills", "coinMult", 0, 1.2],
    ["Fast Mine", "⛏️", "Mine produces 60% faster", "mineRate", 0, 1.6],
    ["Deep Mine", "🕳️", "Mine holds 2.5x coins", "mineCap", 0, 2.5],
    ["Chest Luck", "🍀", "Better chest rarity", "chestLuck", 0.08, 1],
    ["Gem Finder", "💎", "Kills sometimes drop gems", "gemChance", 0.012, 1],
    ["Royal Interest", "🏦", "Carried coins earn interest", "interest", 0.012, 1],
    ["Early-Call Bonus", "⏰", "Double early wave bonus", "earlyBonus", 0, 2],
    ["Combo Bonus", "🔥", "Combo milestones pay double", "comboBonus", 0, 2],
    ["Goblin Greed", "👺", "Golden goblin pays 2.5x", "goblinMult", 0, 2.5],
    ["Quest Rewards", "📜", "Quests pay double", "questMult", 0, 2],
    ["Builder Discount", "🏗️", "Pads cost 20% less", "padDiscount", 0, 0.8],
    ["Salvage", "♻️", "Downed archers refund coins", "tax", 2, 1],
    ["Tax Collector", "🧾", "Periodic coin tribute", "tax", 6, 1],
    ["Rich Veins", "💰", "+35% coins from kills", "coinMult", 0, 1.35],
    ["Market Day", "🛒", "Pads 15% cheaper, +15% coins", "padDiscount", 0, 0.85],
    ["Midas Touch", "🖐️", "Every kill pays +50% coins", "coinMult", 0, 1.5],
  ],
  Abilities: [
    ["Rain Damage", "🌧️", "+50% Arrow Rain damage", "rainDmg", 0, 1.5],
    ["More Arrows", "🏹", "+40 arrows in Arrow Rain", "rainCount", 40, 1],
    ["Wide Rain", "🎯", "+45% Arrow Rain radius", "rainRadius", 0, 1.45],
    ["Rain Haste", "⏩", "Arrow Rain recharges faster", "abilityHaste", 0, 1.3],
    ["Rally Power", "📣", "Rally fire-rate boost +50%", "rallyPower", 0, 1.5],
    ["Rally Haste", "⚡", "Rally recharges faster", "rallyHaste", 0, 1.4],
    ["Frost Nova", "❄️", "Rally freezes nearby enemies", "frostNova", 1, 1],
    ["Meteor Call", "☄️", "A meteor falls every 18s", "meteor", 1, 1],
    ["Lightning Rod", "🌩️", "Lightning strikes every 7s", "lightning", 1, 1],
    ["Healing Rain", "💚", "Arrow Rain also heals squad", "healRain", 1, 1],
    ["Summon Guard", "🛡️", "Rally summons 3 temp archers", "summon", 3, 1],
    ["Earthquake", "🌋", "Arrow Rain stuns giants", "quake", 1, 1],
    ["Chest Magnet", "🧲", "Chests fly to you when close", "magnet", 0, 1.4],
    ["Time Dilation", "🕰️", "Longer prep, bigger early bonus", "earlyBonus", 0, 1.5],
    ["Storm Crown", "👑", "Double lightning & meteors", "lightning", 1, 1],
    ["Crown Nova", "💥", "Wave clear blasts leftover reds", "quake", 1, 1],
  ],
};
const BLESSINGS = [
  ["Multishot", "🏹", "+1 arrow per volley (stacks)", "multishot", 1, 1],
  ["Fire Arrows", "🔥", "Arrows ignite enemies", "fire", 1, 1],
  ["Frost Tips", "❄️", "Arrows slow enemies 30%", "frost", 1, 1],
  ["Piercing", "🪡", "Arrows pierce +1 enemy", "pierce", 1, 1],
  ["Deadeye", "🎯", "+15% crit, crits hit harder", "crit", 0.15, 1],
  ["Rapid Draw", "⚡", "Shoot 22% faster", "archerRate", 0, 0.82],
  ["Longbows", "🔭", "+30% range", "archerRange", 0, 1.3],
  ["Magnet Heart", "🧲", "Coins fly to you from far", "magnet", 0, 1.8],
  ["Greed", "🪙", "+30% coins", "coinMult", 0, 1.3],
  ["Swift Boots", "👢", "+15% move speed", "heroSpeed", 0, 1.15],
  ["Tower Might", "🗼", "+35% tower damage", "towerDmg", 0, 1.35],
  ["Squad Armour", "🛡️", "Archers take 40% less damage", "squadArmour", 0.4, 1],
  ["Second Wind", "❤️", "Keep survives a fatal blow", "lastStand", 1, 1],
  ["Arrow Storm", "🌧️", "Arrow Rain +70% damage", "rainDmg", 0, 1.7],
  ["War Drums", "🥁", "Rally stronger & faster", "rallyPower", 0, 1.5],
  ["XP Tome", "📚", "+50% XP", "xpMult", 0, 1.5],
  ["Coin Interest", "🏦", "Carried coins earn interest", "interest", 0.015, 1],
  ["Giant Slayer", "🗡️", "+80% boss damage", "bossDmg", 0.8, 1],
  ["Heavy Tips", "⚖️", "+30% archer damage", "archerDmg", 0, 1.3],
  ["Bigger Squad", "👥", "+3 max archers", "squadCap", 3, 1],
];
function applyEffect(stat, add, mult) {
  if (add) S[stat] = (S[stat] || 0) + add;
  if (mult && mult !== 1) S[stat] = (S[stat] || 0) * mult;
}
function computeStats() {
  S = { ...STAT_DEFAULTS };
  S.coinMult *= 1 + metaLv("greed") * 0.12;
  S.gateHpMult *= 1 + metaLv("walls") * 0.2;
  S.keepHpMult *= 1 + metaLv("walls") * 0.2;
  S.chestLuck += metaLv("luck") * 0.05;
  S.heroSpeed *= 1 + metaLv("swift") * 0.05;
  for (const id of ownedUpgrades) {
    const [cat, idx] = id.split(":");
    const u = UPGRADE_TREES[cat][+idx];
    if (u) applyEffect(u[3], u[4], u[5]);
  }
  for (const [name, n] of Object.entries(blessingCounts)) {
    const b = BLESSINGS.find((x) => x[0] === name);
    for (let i = 0; i < n; i++) applyEffect(b[3], b[4], b[5]);
  }
  // forge pad tiers + market/stable/shrine pads feed stats too
  const padLv = (id) => (pads.find((p) => p.id === id)?.level || 0);
  S.kingPower = Math.pow(1.12, padLv("forge"));
  S.archerDmg *= Math.pow(1.18, padLv("forge"));
  S.towerDmg *= Math.pow(1.12, padLv("forge"));
  S.coinMult *= Math.pow(1.15, padLv("market"));
  S.heroSpeed *= Math.pow(1.08, padLv("stable"));
  S.squadSpeed *= Math.pow(1.08, padLv("stable"));
  S.abilityHaste *= Math.pow(1.18, padLv("shrine"));
  S.rainDmg *= Math.pow(1.2, padLv("shrine"));
  S.crit = clamp(S.crit, 0, 0.85);
  S.squadArmour = clamp(S.squadArmour, 0, 0.8);
  S.heroArmour = clamp(S.heroArmour, 0, 0.8);
  S.keepShield = clamp(S.keepShield, 0, 0.75);
}

// ---------------- game state ----------------
const G = {
  mode: "menu", // menu | playing | choice | chest | upgrades | paused | over
  time: 0, wave: 0, phase: "prep", phaseT: 0, spawnQueue: [], spawnT: 0,
  coins: 0, coinsShown: 0, gems: 0, kills: 0, kingKills: 0, chestsOpened: 0, pity: 0,
  combo: 0, comboT: 0, bestCombo: 0, xp: 0, level: 1, xpNext: 30,
  shake: 0, hitStop: 0, slowMo: 0, speedMult: 1, ffUnlocked: false,
  rainCd: 0, rallyCd: 0, rallyT: 0, interestT: 0, taxT: 0, meteorT: 12, lightningT: 6,
  goldenT: 35, comebackUsed: false, lastStandUsed: false, reviveUsed: false,
  questIdx: 0, runCrowns: 0, waveKills: 0, totalEarned: 0, startedAt: 0,
};
const hero = { x: -16, z: 0, vx: 0, vz: 0, angle: Math.PI / 2, hp: 120, maxHp: 120, mesh: null, stack: null, stackLean: 0, downT: 0, hurtT: 0, shieldT: 0, life: 0 };
let squad = [], enemies = [], towers = [], pads = [], chests = [], pickups = [], projectiles = [];
let bossRef = null, boulderRef = null, campRef = null;
const input = { x: 0, z: 0, keys: {}, joyId: null, joyOx: 0, joyOy: 0 };

// coin pitch ladder + rate-limited sfx (plan §8)
let coinStreak = 0, coinStreakT = 0, lastShootSfx = 0, lastHitSfx = 0;
function coinSfx() {
  coinStreak = Math.min(coinStreak + 1, 24); coinStreakT = 0.6;
  const semis = Math.min(coinStreak, 12);
  tone(1180 * Math.pow(2, semis / 12), 0.09, "triangle", 0.055, 420);
}
function spendSfx(progress) { tone(980 - progress * 380, 0.05, "triangle", 0.04, -160); }
function shootSfx() {
  const now = performance.now();
  if (now - lastShootSfx < 55) return; lastShootSfx = now;
  noiseBurst(0.05, 0.018, 2800);
}
function hitSfx(big) {
  const now = performance.now();
  if (now - lastHitSfx < 60 && !big) return; lastHitSfx = now;
  noiseBurst(big ? 0.14 : 0.06, big ? 0.11 : 0.04, big ? 500 : 800);
}
// adaptive procedural music: pluck melody + drums by intensity
const MUSIC = { beat: 0, t: 0, step: 0 };
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, -1];
function updateMusic(dt) {
  if (!meta.sound || G.mode !== "playing") return;
  const intensity = bossRef ? 3 : G.phase === "wave" ? 2 : 1;
  const bpm = intensity === 3 ? 132 : intensity === 2 ? 116 : 92;
  MUSIC.t -= dt;
  if (MUSIC.t > 0) return;
  MUSIC.t = 60 / bpm / 2;
  const step = MUSIC.step++ % 16;
  const note = MELODY[step];
  if (note >= 0 && (intensity > 1 || step % 2 === 0))
    tone(SCALE[note] * (intensity === 3 ? 0.5 : 1), 0.22, "triangle", 0.045);
  if (intensity >= 2 && step % 4 === 0) tone(98, 0.16, "sine", 0.13, -40);       // kick
  if (intensity >= 2 && step % 8 === 4) noiseBurst(0.07, 0.045, 1800);           // snare-ish
  if (intensity === 3 && step % 2 === 0) tone(65, 0.2, "sawtooth", 0.05);        // bass
  if (KEEP.hp < KEEP.maxHp * 0.25 && step % 8 === 0) { tone(58, 0.14, "sine", 0.2); setTimeout(() => tone(52, 0.12, "sine", 0.16), 160); }
}

// ---------------- fx pools: particles, projectiles, pickups, floaters ----------------
const PMAX = 380;
const pMesh = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.16, 0.16), new T.MeshBasicMaterial({ color: 0xffffff }), PMAX);
pMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); pMesh.frustumCulled = false; scene.add(pMesh);
const particles = Array.from({ length: PMAX }, () => ({ life: 0, x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, s: 1, grav: 9 }));
let pCursor = 0;
const _dummy = new T.Object3D(), _col = new T.Color();
function burst(x, y, z, color, n = 10, speed = 3.4, up = 3.2, size = 1, grav = 9) {
  for (let i = 0; i < n; i++) {
    const p = particles[pCursor]; pCursor = (pCursor + 1) % PMAX;
    const a = rand(0, Math.PI * 2), r = rand(0.2, 1) * speed;
    p.life = rand(0.35, 0.8); p.x = x; p.y = y; p.z = z;
    p.vx = Math.cos(a) * r; p.vz = Math.sin(a) * r; p.vy = rand(0.4, 1) * up;
    p.s = size * rand(0.7, 1.5); p.grav = grav;
    pMesh.setColorAt(particles.indexOf(p), _col.set(color));
  }
  if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;
}
function updateParticles(dt) {
  for (let i = 0; i < PMAX; i++) {
    const p = particles[i];
    if (p.life > 0) {
      p.life -= dt; p.vy -= p.grav * dt;
      p.x += p.vx * dt; p.y = Math.max(0.08, p.y + p.vy * dt); p.z += p.vz * dt;
    }
    _dummy.position.set(p.x, p.life > 0 ? p.y : -20, p.z);
    const sc = p.life > 0 ? p.s * clamp(p.life * 2.4, 0, 1) : 0.001;
    _dummy.scale.setScalar(sc); _dummy.rotation.set(p.x * 3, p.z * 3, 0);
    _dummy.updateMatrix(); pMesh.setMatrixAt(i, _dummy.matrix);
  }
  pMesh.instanceMatrix.needsUpdate = true;
}
const floaterPool = [];
for (let i = 0; i < 42; i++) {
  const el = document.createElement("div"); el.className = "dmg"; el.style.display = "none";
  $("dmgLayer").appendChild(el);
  floaterPool.push({ el, life: 0, x: 0, y: 0, z: 0 });
}
let floaterCursor = 0;
const _v = new T.Vector3();
function floater(x, y, z, text, cls = "", size = 19) {
  const f = floaterPool[floaterCursor]; floaterCursor = (floaterCursor + 1) % floaterPool.length;
  f.life = 0.85; f.x = x + rand(-0.3, 0.3); f.y = y; f.z = z;
  f.el.textContent = text; f.el.className = "dmg " + cls;
  f.el.style.fontSize = size + "px"; f.el.style.display = "block";
}
function updateFloaters(dt) {
  for (const f of floaterPool) {
    if (f.life <= 0) continue;
    f.life -= dt; f.y += dt * 1.7;
    if (f.life <= 0) { f.el.style.display = "none"; continue; }
    _v.set(f.x, f.y, f.z).project(camera);
    f.el.style.left = ((_v.x * 0.5 + 0.5) * innerWidth) + "px";
    f.el.style.top = ((-_v.y * 0.5 + 0.5) * innerHeight) + "px";
    f.el.style.opacity = clamp(f.life * 2.2, 0, 1);
    const pop = 1 + Math.max(0, f.life - 0.68) * 1.6;
    f.el.style.transform = `translate(-50%,-50%) scale(${pop})`;
  }
}
function addShake(amount) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  G.shake = clamp(G.shake + amount * (reduced ? 0.35 : 1), 0, 1);
}

// projectiles (arrows / shells / spit)
const projPool = [];
for (let i = 0; i < 160; i++) {
  const m = new T.Group();
  const shaft = box(0xd9c9a8, 0, 0, 0, 0.07, 0.07, 0.85); shaft.castShadow = false;
  const tip = cone(0xe8edf2, 0, 0, 0.55, 0.11, 0.3); tip.rotation.x = Math.PI / 2; tip.castShadow = false;
  m.add(shaft, tip); m.visible = false; scene.add(m);
  projPool.push({ mesh: m, active: false });
}
function fireProjectile(o) {
  // Recycle only one list entry even at the projectile limit.
  const p = projPool.find(x => !x.active) || projectiles.shift();
  Object.assign(p, {
    active: true, x: o.x, y: o.y ?? 1.6, z: o.z, target: o.target || null,
    tx: o.tx, tz: o.tz, ty: o.ty ?? 1.0, speed: o.speed || 26, dmg: o.dmg,
    kind: o.kind || "arrow", splash: o.splash || 0, pierce: o.pierce || 0,
    royal: !!o.royal, fromTower: !!o.fromTower, arc: o.arc || 0, t: 0, sx: o.x, sy: o.y ?? 1.6, sz: o.z,
    // A pooled spit can become an arrow, bolt or shell on the very next frame.
    hostile: o.kind === "spit", targetObj: o.targetObj ?? null,
    life: hero.life, rain: false, crit: o.crit, dur: 0, hitSet: new Set(),
  });
  const d = Math.hypot(p.tx - p.x, p.tz - p.z);
  p.dur = Math.max(0.12, d / p.speed);
  p.mesh.visible = true;
  if (p.mesh.userData.inner && PROJ_GEO[p.kind]) {
    p.mesh.userData.inner.geometry = PROJ_GEO[p.kind].geometry;
    p.mesh.userData.inner.material = PROJ_GEO[p.kind].material;
    p.mesh.scale.setScalar(p.kind === "shell" ? 1.15 : 1);
  } else {
    p.mesh.scale.setScalar(p.kind === "shell" ? 2.6 : p.kind === "bolt" ? 1.8 : 1);
    if (p.kind === "spit") p.mesh.scale.setScalar(1.6);
  }
  projectiles.push(p);
  return p;
}
// coin/gem pickups + flying spend coins
const pickupPool = [];
for (let i = 0; i < 170; i++) {
  const m = new T.Mesh(GEO.coin, new T.MeshStandardMaterial({ color: C.gold, roughness: 0.35, metalness: 0.55, emissive: 0x7a5200 }));
  m.castShadow = false; m.visible = false; scene.add(m);
  pickupPool.push({ mesh: m, active: false });
}
function spawnPickup(o) {
  const p = pickupPool.find((x) => !x.active) || pickupPool[0];
  Object.assign(p, {
    active: true, mode: o.mode || "drop", value: o.value || 1, kind: o.kind || "coin",
    x: o.x, y: o.y ?? 1.1, z: o.z, vx: rand(-2.4, 2.4), vy: rand(3.4, 5.6), vz: rand(-2.4, 2.4),
    t: 0, tx: o.tx, tz: o.tz, onArrive: o.onArrive || null, sx: o.x, sy: o.y ?? 1.1, sz: o.z,
  });
  p.mesh.visible = true;
  if (p.kind === "gem" && pickupPool.gemGeo) {
    p.mesh.geometry = pickupPool.gemGeo.geometry; p.mesh.material = pickupPool.gemGeo.material;
  } else if (pickupPool.coinGeo) {
    p.mesh.geometry = pickupPool.coinGeo.geometry; p.mesh.material = pickupPool.coinGeo.material;
  } else {
    p.mesh.material = p.kind === "gem"
      ? new T.MeshBasicMaterial({ color: 0x54d8ff })
      : pickupPool[0].mesh.material;
  }
  p.mesh.scale.setScalar(p.kind === "gem" ? 1.15 : clamp(0.8 + p.value * 0.09, 0.85, 1.7));
  pickups.push(p);
  return p;
}
function dropCoins(x, z, total, kind = "coin") {
  let left = Math.round(total);
  while (left > 0) {
    const v = left >= 25 ? 25 : left >= 10 ? 10 : left >= 5 ? 5 : 1;
    left -= v;
    spawnPickup({ x: x + rand(-0.5, 0.5), z: z + rand(-0.5, 0.5), value: v, kind });
    if (pickups.length > 150) break;
  }
}

// health bars (sprites)
function makeBar(w = 1.5, color = 0x58e02e, y = 2.35) {
  const grp = new T.Group();
  const bg = new T.Sprite(new T.SpriteMaterial({ color: 0x1c2416, depthTest: false }));
  bg.scale.set(w + 0.12, 0.24, 1); bg.renderOrder = 20;
  const fg = new T.Sprite(new T.SpriteMaterial({ color, depthTest: false }));
  fg.scale.set(w, 0.16, 1); fg.renderOrder = 21;
  grp.add(bg, fg); grp.position.y = y; grp.visible = false;
  grp.userData = { fg, w };
  return grp;
}
const CAM_RIGHT = { x: 0.707, z: -0.707 };
function setBar(bar, frac) {
  if (!bar) return;
  frac = clamp(frac, 0, 1);
  bar.visible = frac < 0.999 && frac > 0;
  const { fg, w } = bar.userData;
  fg.scale.x = Math.max(0.001, w * frac);
  fg.position.set(CAM_RIGHT.x * -(1 - frac) * w / 2, 0, CAM_RIGHT.z * -(1 - frac) * w / 2);
  fg.material.color.set(frac > 0.5 ? 0x58e02e : frac > 0.25 ? 0xffc61a : 0xff4438);
}

// ---------------- build pads (plan §5.3) ----------------
const PAD_DEFS = [
  { id: "recruit", name: "+1 Archer", icon: "🏹", x: -19, z: -7, cost: 25, growth: 1.5, max: 24, kind: "recruit" },
  { id: "forge", name: "Forge +DMG", icon: "🔨", x: -17, z: 9, cost: 50, growth: 1.75, max: 8, kind: "stat" },
  { id: "walls", name: "Walls +Repair", icon: "🧱", x: -7, z: 6, cost: 45, growth: 1.65, max: 8, kind: "walls" },
  { id: "market", name: "Market +Coins", icon: "🛒", x: -13, z: -13, cost: 55, growth: 1.7, max: 6, kind: "stat" },
  { id: "stable", name: "Stable +Speed", icon: "🐴", x: -8, z: 13, cost: 40, growth: 1.65, max: 6, kind: "stat" },
  { id: "shrine", name: "Shrine +Abilities", icon: "✨", x: -23, z: -3, cost: 55, growth: 1.7, max: 6, kind: "stat" },
  { id: "towerNE", name: "Arrow Tower", icon: "🗼", x: 6, z: -14, cost: 40, growth: 2.1, max: 5, kind: "tower", towerType: "arrow" },
  { id: "towerSE", name: "Arrow Tower", icon: "🗼", x: 6, z: 14, cost: 40, growth: 2.1, max: 5, kind: "tower", towerType: "arrow" },
  { id: "frost", name: "Frost Tower", icon: "❄️", x: 16, z: -1, cost: 70, growth: 2.0, max: 5, kind: "tower", towerType: "frost", unlockWave: 2 },
  { id: "cannon", name: "Cannon Tower", icon: "💣", x: 27, z: -11, cost: 90, growth: 2.0, max: 5, kind: "tower", towerType: "cannon", unlockWave: 3 },
  { id: "towerN", name: "North Tower", icon: "🗼", x: -11, z: -30, cost: 60, growth: 2.1, max: 5, kind: "tower", towerType: "arrow", unlockWave: 3 },
  { id: "mine", name: "Gold Mine", icon: "⛏️", x: -33, z: -32, cost: 60, growth: 2.0, max: 5, kind: "mine", unlockWave: 3 },
  { id: "ballista", name: "Ballista", icon: "➶", x: 8, z: 31, cost: 120, growth: 2.0, max: 5, kind: "tower", towerType: "ballista", unlockWave: 4 },
  { id: "towerS", name: "South Tower", icon: "🗼", x: -6, z: 30, cost: 60, growth: 2.1, max: 5, kind: "tower", towerType: "arrow", unlockWave: 4 },
  { id: "cannon2", name: "East Cannon", icon: "💣", x: 38, z: 10, cost: 130, growth: 2.0, max: 5, kind: "tower", towerType: "cannon", unlockWave: 6 },
  { id: "frost2", name: "Ruins Frost", icon: "❄️", x: 42, z: -18, cost: 110, growth: 2.0, max: 5, kind: "tower", towerType: "frost", unlockWave: 7 },
];
function padCost(pad) {
  return Math.round(pad.def.cost * Math.pow(pad.def.growth, pad.level) * S.padDiscount);
}
function makeLabelSprite() {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(3.7, 1.85, 1); sp.renderOrder = 15;
  sp.userData = { cv, tex };
  return sp;
}
function drawPadLabel(pad) {
  const { cv, tex } = pad.label.userData;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, 256, 128);
  const locked = G.wave < (pad.def.unlockWave || 0);
  const maxed = pad.level >= pad.def.max;
  ctx.fillStyle = locked ? "rgba(60,60,66,0.92)" : maxed ? "rgba(46,110,32,0.94)" : "rgba(28,38,22,0.92)";
  ctx.strokeStyle = locked ? "#9aa0a8" : "#ffd83d"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(14, 18, 228, 92, 24); ctx.fill(); ctx.stroke();
  ctx.textAlign = "center";
  ctx.font = "44px Nunito, sans-serif";
  ctx.fillText(locked ? "🔒" : pad.def.icon, 52, 82);
  ctx.fillStyle = "#fff"; ctx.font = "900 27px Nunito, sans-serif";
  ctx.fillText(pad.def.name, 148, 56);
  ctx.fillStyle = "#ffd83d"; ctx.font = "900 32px Nunito, sans-serif";
  const price = locked ? `Wave ${pad.def.unlockWave}` : maxed ? "MAX" :
    pad.paid > 0 ? `${Math.ceil(padCost(pad) - pad.paid)} left` : `● ${padCost(pad)}`;
  ctx.fillText(price, 148, 96);
  if (pad.level > 0 && pad.def.kind === "tower") {
    ctx.fillStyle = "#7ee7ff"; ctx.font = "900 24px Nunito, sans-serif";
    ctx.fillText("Lv" + pad.level, 222, 40);
  }
  tex.needsUpdate = true;
}
function buildTowerMesh(type, level) {
  const modelName = { arrow: "tower-arrow", frost: "tower-frost", cannon: "tower-cannon", ballista: "tower-ballista" }[type];
  const model = cloneModel(modelName);
  if (model) {
    const g = new T.Group();
    const sc = 0.94 + level * 0.055;
    model.scale.setScalar(sc);
    g.add(model);
    const archers = [];
    const n = Math.min(6, S.towerArchers + level - 1);
    const topY = 4.25 * sc;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.4;
      const p = makeCharacter("archer", 1.7) || makePerson({ tunic: C.blue, bow: true, hood: C.blueDark, scale: 0.92 });
      p.position.set(Math.sin(a) * 1.05, topY, Math.cos(a) * 1.05);
      p.rotation.y = a; g.add(p); archers.push(p);
    }
    let special = null, aimNode = null, barrel = null;
    if (type === "cannon") { aimNode = findNode(model, "CannonMount"); barrel = findNode(model, "Barrel"); special = aimNode; }
    else if (type === "ballista") { aimNode = findNode(model, "BallistaMount"); special = aimNode; }
    else if (type === "frost") {
      special = findNode(model, "Crystal");
      if (special) spinners.push({ obj: special, speed: 1.8, baseY: special.position.y, bob: 0.14 });
    }
    g.userData = { archers, special, aimNode, barrel, topY: topY + 1.3 };
    return g;
  }
  const g = new T.Group();
  const h = 3.4 + level * 0.55;
  for (const [lx, lz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) {
    const leg = cyl(C.woodDark, lx * 0.82, h / 2, lz * 0.82, 0.24, h);
    leg.rotation.z = lx * 0.1; leg.rotation.x = -lz * 0.1; g.add(leg);
  }
  g.add(box(C.wood, 0, h + 0.18, 0, 3.5, 0.36, 3.5));
  for (const [x, z, w, d] of [[0, -1.68, 3.5, 0.14], [0, 1.68, 3.5, 0.14], [-1.68, 0, 0.14, 3.5], [1.68, 0, 0.14, 3.5]])
    g.add(box(C.woodDark, x, h + 0.75, z, w, 0.55, d));
  const roofColor = type === "frost" ? 0x54b8e8 : type === "cannon" ? 0x4a4a52 : type === "ballista" ? 0x7c452c : C.blue;
  const roof = cone(roofColor, 0, h + 2.85, 0, 2.05, 1.7); roof.rotation.y = Math.PI / 4; g.add(roof);
  const archers = [];
  const n = Math.min(6, S.towerArchers + level - 1);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = makeCharacter("archer", 1.7) || makePerson({ tunic: C.blue, bow: true, hood: C.blueDark, scale: 0.92 });
    p.position.set(Math.sin(a) * 1.05, h + 0.36, Math.cos(a) * 1.05);
    p.rotation.y = a; g.add(p); archers.push(p);
  }
  let special = null;
  if (type === "cannon") {
    special = new T.Group(); special.position.set(0, h + 0.75, 0);
    const barrel = cyl(0x2e3138, 0, 0.25, 0.75, 0.42, 1.9);
    barrel.rotation.x = Math.PI / 2 - 0.28; special.add(barrel);
    g.add(special);
  } else if (type === "frost") {
    special = cone(0x9fe4ff, 0, h + 1.5, 0, 0.62, 2.1);
    special.material = new T.MeshBasicMaterial({ color: 0xaee9ff });
    g.add(special);
  } else if (type === "ballista") {
    special = new T.Group(); special.position.set(0, h + 0.8, 0);
    special.add(box(C.woodDark, 0, 0.2, 0, 0.5, 0.5, 2.6));
    special.add(box(C.wood, 0, 0.35, 0.9, 2.7, 0.22, 0.3));
    g.add(special);
  }
  g.userData = { archers, special, aimNode: special, barrel: null, topY: h + 1.5 };
  return g;
}
function createPads() {
  for (const pad of pads) { scene.remove(pad.group); if (pad.structure) scene.remove(pad.structure); }
  pads = []; towers = [];
  for (const def of PAD_DEFS) {
    const group = new T.Group(); group.position.set(def.x, 0, def.z);
    const padModel = cloneModel("build-pad");
    let padTopMat = null;
    if (padModel) {
      group.add(padModel);
      const top = findNode(padModel, "PadTop");
      if (top) top.traverse((o) => {
        if (o.isMesh && o.material && o.material.name === "PadTopMat") {
          o.material = o.material.clone(); padTopMat = o.material;
        }
      });
    }
    const disc = mesh(new T.PlaneGeometry(3.5, 3.5), mat(0x3f9e2e), 0, 0.06, 0);
    disc.visible = !padModel;
    disc.rotation.x = -Math.PI / 2; disc.castShadow = false; group.add(disc);
    const ring = mesh(new T.PlaneGeometry(3.85, 3.85), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), 0, 0.045, 0);
    ring.rotation.x = -Math.PI / 2; ring.castShadow = false; group.add(ring);
    const fill = mesh(new T.PlaneGeometry(3.35, 3.35), new T.MeshBasicMaterial({ color: 0xb6ff5e, transparent: true, opacity: 0.8 }), 0, 0.13, 0);
    fill.rotation.x = -Math.PI / 2; fill.castShadow = false; fill.scale.setScalar(0.001); group.add(fill);
    const label = makeLabelSprite(); label.position.y = 2.75; group.add(label);
    const arrow = cone(C.gold, 0, 4.4, 0, 0.5, 1.0);
    arrow.rotation.x = Math.PI; arrow.material = new T.MeshBasicMaterial({ color: 0xffd83d });
    arrow.visible = false; group.add(arrow);
    scene.add(group);
    const pad = { def, id: def.id, x: def.x, z: def.z, level: 0, paid: 0, group, fill, label, arrow, padTopMat, structure: null, minePile: 0, mineMesh: null, spendT: 0 };
    pads.push(pad);
  }
  for (const pad of pads) drawPadLabel(pad);
}
function refreshTower(pad) {
  const old = towers.find((t) => t.pad === pad);
  if (pad.structure) scene.remove(pad.structure);
  pad.structure = buildTowerMesh(pad.def.towerType, pad.level);
  pad.structure.position.set(pad.x, 0, pad.z);
  scene.add(pad.structure);
  const hp = (260 + pad.level * 170) * S.towerHp;
  if (old) { old.level = pad.level; old.maxHp = hp; old.hp = hp; old.mesh = pad.structure; }
  else towers.push({ pad, x: pad.x, z: pad.z, type: pad.def.towerType, level: pad.level, hp, maxHp: hp, cd: rand(0, 0.4), mesh: pad.structure, bar: null, attackT: -1 });
  const tw = towers.find((t) => t.pad === pad);
  if (!tw.bar) { tw.bar = makeBar(2.4, 0x58e02e, 7.6); pad.structure.add(tw.bar); }
  else pad.structure.add(tw.bar);
}
function completePad(pad) {
  pad.level++; pad.paid = 0;
  burst(pad.x, 1.2, pad.z, 0xffd83d, 26, 4.4, 5.2, 1.15);
  burst(pad.x, 1.2, pad.z, 0x58e02e, 18, 3.6, 4.4, 1);
  sfx.build(); buzz(35); addShake(0.12);
  const kind = pad.def.kind;
  if (kind === "recruit") {
    addArcher(pad.x, pad.z, true);
    toast(`Archer recruited! Squad: ${squad.length}`);
  } else if (kind === "tower") {
    refreshTower(pad);
    pad.structure.scale.setScalar(0.2);
    pad.popT = 0.45;
    toast(`${pad.def.name} Lv${pad.level} built!`);
  } else if (kind === "walls") {
    for (const g of GATES) { g.maxHp *= 1.22; g.hp = g.maxHp; g.alive = true; g.doorL.visible = g.doorR.visible = true; g.doorL.rotation.set(0,0,0); g.doorR.rotation.set(0,0,0); }
    KEEP.maxHp *= 1.18; KEEP.hp = KEEP.maxHp;
    toast("Walls reinforced & fully repaired!");
  } else if (kind === "mine") {
    if (!pad.mineMesh) {
      const mineModel = cloneModel("gold-mine");
      if (mineModel) {
        mineModel.position.set(pad.x + 3.6, 0, pad.z - 1.2);
        mineModel.rotation.y = -0.7;
        scene.add(mineModel);
        pad.mineMesh = mineModel;
        mineCart = findNode(mineModel, "Cart");
        if (mineCart) mineCart.userData.baseX = mineCart.position.x;
      } else {
        pad.mineMesh = new T.Group(); pad.mineMesh.position.set(pad.x + 3.4, 0, pad.z - 1);
        pad.mineMesh.add(box(0x6b6f78, 0, 1.5, 0, 4.4, 3, 3.4));
        pad.mineMesh.add(box(0x2b2b33, 0, 1.1, 1.75, 2.2, 2.2, 0.2));
        pad.mineMesh.add(box(C.woodDark, 0, 2.5, 1.8, 3, 0.5, 0.25));
        mineCart = new T.Group(); mineCart.position.set(2.8, 0, 2.6);
        mineCart.add(box(0x7c4f2a, 0, 0.55, 0, 1.5, 0.8, 1.1));
        mineCart.add(sph(C.gold, 0, 1.05, 0, 0.5, 0.35));
        mineCart.userData.baseX = 2.8;
        pad.mineMesh.add(mineCart);
        scene.add(pad.mineMesh);
      }
    }
    toast(`Gold mine Lv${pad.level}! Coins pile up here.`);
  } else {
    toast(`${pad.def.name} Lv${pad.level}!`);
  }
  computeStats();
  drawPadLabel(pad);
  checkQuest();
}

// ---------------- hero & squad ----------------
// The two rigs share hand joints. Keep the weapon geometry on those joints
// so movement, hit reactions and the bow's animated strings stay in sync.
function equipKing() {
  const root=hero.mesh, u=root.userData;
  const right=findNode(root,"Hand.R") || u.parts.armR;
  const left=findNode(root,"Hand.L") || u.parts.armL;
  const sword=new T.Group();
  sword.name="Dawnblade";
  // Diamond cross-section, a silver edge and a blue central fuller.
  const blade=new T.OctahedronGeometry(1);
  blade.translate(0,1,0);
  const steel=mesh(blade,mat(0xe6f9ff,.24),0,.09,0,.128,.74,.062);
  const crest=mesh(blade,mat(0x359bea,.32),0,.14,0,.052,.61,.069);
  sword.add(steel,crest,box(0x26356b,0,0,0,.097,.46,.097),
    box(C.gold,0,.18,0,.61,.095,.12),sph(C.gold,0,-.24,0,.095),
    sph(0x24eaff,0,.18,.062,.081));
  for(const side of [-1,1]){
    const tip=box(0xffda57,side*.265,.235,0,.086,.23,.108);
    tip.rotation.z=-side*.48;sword.add(tip);
  }
  right.add(sword);
  const bow=cloneNode("archer","Bow") || new T.Group();
  if (!bow.children.length) bow.add(mesh(new T.TorusGeometry(.54,.039,6,18,Math.PI),
    mat(C.wood),0,0,0));
  for(const side of [-1,1]) bow.add(sph(C.gold,0,side*.51,-.145,.067));
  bow.add(sph(0x41e6ff,0,0,.052,.078));
  left.add(bow);
  if (!u.mixer) {
    sword.position.y=bow.position.y=-.61;
    u.parts.sword=sword;
  }
  const draw=MODELS.archer?.animations.find(c=>c.name==="Attack");
  if (draw && u.mixer) {
    const clip=draw.clone();
    clip.name="RoyalDraw";
    clip.tracks=clip.tracks.filter(t=>findNode(root,t.name.split(".")[0]));
    u.actions.RoyalDraw=u.mixer.clipAction(clip);
  }
  const slash=new T.Mesh(new T.RingGeometry(2.58,2.84,38,1,.38,Math.PI-.76),
    new T.MeshBasicMaterial({color:0xffdc54,transparent:true,side:T.DoubleSide,depthWrite:false}));
  slash.rotation.x=Math.PI/2;
  scene.add(slash);
  hero.gear={sword,bow,slash};
  resetKingAttack();
}
function resetKingAttack(){
  hero.swing=null;hero.attackCd=0;
  const {sword,bow,slash}=hero.gear;
  sword.visible=true;bow.visible=slash.visible=false;
  sword.rotation.set(1.18,0,.35);
}
const muzzle=new T.Vector3();
function updateKingAttack(dt,speed){
  const {sword,bow,slash}=hero.gear;
  const u=hero.mesh.userData;
  hero.attackCd=Math.max(0,hero.attackCd-dt);
  if (hero.downT>0 || G.mode!=="playing") return;
  if (!hero.swing && !hero.attackCd && !guideStep){
    const target=nearestEnemy(hero.x,hero.z,13);
    if (target){
      const melee=dist2(hero.x,hero.z,target.x,target.z)<=3.5**2;
      const clip=melee?"Attack":"RoyalDraw";
      const duration=(melee ? .77:1.24)/(G.rallyT>0?1.3:1);
      hero.swing={target,melee,duration,elapsed:0,hit:false};
      hero.attackCd=duration+.09;
      sword.visible=melee;bow.visible=!melee;
      if(playClip(hero.mesh,clip)){
        u.actions[clip].timeScale=u.actions[clip].getClip().duration/duration;
        u.oneShotUntil=G.time+duration;
      }
    }
  }
  const a=hero.swing;
  slash.visible=false;
  if(a){
    a.elapsed+=dt;
    const t=Math.min(1,a.elapsed/a.duration);
    if(a.target.dying || a.target.hp<=0)
      a.target=nearestEnemy(hero.x,hero.z,a.melee?3.6:13) || a.target;
    const dx=a.target.x-hero.x,dz=a.target.z-hero.z;
    if(!a.hit) a.yaw=Math.atan2(dx,dz);
    hero.mesh.rotation.y=a.yaw;
    if(a.melee){
      const chop=Math.sin(Math.PI*clamp((t-.23)/.65,0,1));
      sword.rotation.x=1.18+1.9*chop;
      sword.rotation.z=.35-.64*chop;
      slash.visible=t>.4 && t<.78;
      slash.position.set(hero.x,.95,hero.z);
      slash.rotation.set(Math.PI/2,a.yaw,0,"YXZ");
      slash.material.opacity=clamp((.78-t)*3,0,1);
    }
    if(!a.hit && t>=(a.melee ? .53:.57)){
      a.hit=true;
      const power=(1+.09*(G.level-1)) * S.kingPower * S.auraDmg * (G.rallyT>0?1.15:1);
      if(a.melee){
        noiseBurst(.12,.065,1900);
        for(const e of enemies){
          const x=e.x-hero.x,z=e.z-hero.z,d=Math.hypot(x,z);
          if(e.dying || d>3.6 || (d>1 && x*Math.sin(a.yaw)+z*Math.cos(a.yaw)<d*.35)) continue;
          damageEnemy(e,28*power,{royal:true,knock:e.def.boss?null:{x:x*1.2,z:z*1.2}});
        }
      }else if(!a.target.dying && a.target.hp>0 && Math.hypot(dx,dz)<15){
        bow.getWorldPosition(muzzle);
        shootArrow(muzzle.x,muzzle.y,muzzle.z,a.target,18*power,{speed:32,noMulti:true,royal:true});
      }
    }
    if(t>=1){hero.swing=null;sword.rotation.set(1.18,0,.35);}
  }else{
    hero.mesh.rotation.y=hero.angle;
    if(!hero.attackCd){sword.visible=true;bow.visible=false;}
  }
  animatePerson(hero.mesh,dt,speed,G.time,!u.mixer && a?a.elapsed/a.duration:-1);
}
function createHero() {
  if (hero.mesh) scene.remove(hero.mesh);
  hero.mesh = makeCharacter("king", 2.3) || makePerson({ tunic: 0x2e6fd8, king: true, beard: 0x4a3220, scale: 1.12 });
  hero.mesh.position.set(hero.x, 0, hero.z);
  scene.add(hero.mesh);
  equipKing();
  // coin stack on the back (instanced tower, plan §5.2)
  const coinSub = submeshList("coin", "Coin")[0];
  hero.stack = new T.InstancedMesh(coinSub ? coinSub.geometry : GEO.coin, new T.MeshStandardMaterial({ color: C.gold, roughness: 0.32, metalness: 0.55, emissive: 0x6b4a00 }), 64);
  if (coinSub) hero.stack.material = coinSub.material;
  hero.stack.instanceMatrix.setUsage(T.DynamicDrawUsage);
  hero.stack.castShadow = true;
  hero.mesh.add(hero.stack);
  hero.bar = makeBar(1.7, 0x58e02e, 3.1); hero.mesh.add(hero.bar);
}
function updateCoinStack(dt) {
  if (!hero.stack) return;
  const shown = Math.min(64, Math.round(Math.sqrt(Math.max(0, G.coins)) * 2.35));
  const lean = hero.stackLean;
  for (let i = 0; i < 64; i++) {
    if (i < shown) {
      const layer = Math.floor(i / 2), side = i % 2;
      const wob = Math.sin(G.time * 7 - layer * 0.55) * 0.02 * layer * (0.4 + Math.abs(lean));
      _dummy.position.set((side - 0.5) * 0.34 + lean * layer * 0.045 + wob, 1.5 + layer * 0.105, -0.58);
      _dummy.rotation.set(0, i * 0.7, lean * 0.5);
      _dummy.scale.setScalar(1.05);
    } else {
      _dummy.position.set(0, -10, 0); _dummy.scale.setScalar(0.001); _dummy.rotation.set(0, 0, 0);
    }
    _dummy.updateMatrix(); hero.stack.setMatrixAt(i, _dummy.matrix);
  }
  hero.stack.instanceMatrix.needsUpdate = true;
}
function addArcher(x, z, pop = false) {
  const mesh = makeCharacter("archer", 1.85) || makePerson({ tunic: C.blue, bow: true, hood: C.blueDark, scale: 1 });
  mesh.position.set(x, 0, z); scene.add(mesh);
  const a = { mesh, x, z, hp: 70, maxHp: 70, cd: rand(0, 0.5), downT: 0, attackT: -1, angle: 0, popT: pop ? 0.4 : 0, temp: 0 };
  a.bar = makeBar(1.25, 0x58e02e, 2.5); mesh.add(a.bar);
  squad.push(a);
  if (pop) burst(x, 1.4, z, 0x7ee7ff, 14, 3, 4, 1);
  return a;
}
function formationSlot(i) {
  const row = Math.floor(i / 4), col = i % 4;
  const back = 2.3 + row * 1.85, side = (col - 1.5) * 1.7 + (row % 2) * 0.6;
  const fx = Math.sin(hero.angle), fz = Math.cos(hero.angle);
  const rx = fz, rz = -fx;
  return { x: hero.x - fx * back + rx * side, z: hero.z - fz * back + rz * side };
}
function collideWalls(e, r = 0.55) {
  for (const c of colliders) {
    if (e.x > c.x0 - r && e.x < c.x1 + r && e.z > c.z0 - r && e.z < c.z1 + r) {
      const dl = Math.abs(e.x - (c.x0 - r)), dr = Math.abs(e.x - (c.x1 + r));
      const dt2 = Math.abs(e.z - (c.z0 - r)), db = Math.abs(e.z - (c.z1 + r));
      const m = Math.min(dl, dr, dt2, db);
      if (m === dl) e.x = c.x0 - r; else if (m === dr) e.x = c.x1 + r;
      else if (m === dt2) e.z = c.z0 - r; else e.z = c.z1 + r;
    }
  }
  e.x = clamp(e.x, WORLD.x0 + 1, WORLD.x1 - 1);
  e.z = clamp(e.z, WORLD.z0 + 1, WORLD.z1 - 1);
}

// ---------------- enemies (plan §5.4) ----------------
const ENEMY_TYPES = {
  grunt:   { hp: 36, speed: 2.55, dmg: 7, bounty: 4, xp: 3, scale: 1, armour: 0 },
  runner:  { hp: 24, speed: 4.5, dmg: 5, bounty: 5, xp: 3, scale: 0.92, armour: 0 },
  shield:  { hp: 85, speed: 2.0, dmg: 9, bounty: 8, xp: 6, scale: 1.05, armour: 5 },
  brute:   { hp: 330, speed: 1.65, dmg: 22, bounty: 22, xp: 16, scale: 1.5, armour: 3 },
  spitter: { hp: 55, speed: 2.3, dmg: 10, bounty: 9, xp: 7, scale: 1, armour: 0, ranged: 9.5 },
  shaman:  { hp: 70, speed: 2.1, dmg: 4, bounty: 16, xp: 12, scale: 1.02, armour: 0, healer: true },
  golden:  { hp: 130, speed: 4.1, dmg: 0, bounty: 0, xp: 10, scale: 1, armour: 0, flee: true },
  pusher:  { hp: 60, speed: 1.9, dmg: 8, bounty: 7, xp: 5, scale: 1, armour: 1 },
  giant:   { hp: 2100, speed: 1.35, dmg: 55, bounty: 220, xp: 120, scale: 2.85, armour: 4, boss: true },
};
const ENEMY_MODEL = {
  grunt: ["grunt", 1.85], runner: ["runner", 1.75], shield: ["shieldbearer", 1.9],
  brute: ["brute", 2.6], spitter: ["spitter", 1.8], shaman: ["shaman", 1.85],
  golden: ["golden-goblin", 1.5], pusher: ["pusher", 1.85], giant: ["giant", 5.4],
};
function enemyMesh(type) {
  const [model, height] = ENEMY_MODEL[type] || ENEMY_MODEL.grunt;
  const made = makeCharacter(model, height, { runClip: type === "pusher" ? "Push" : "Run" });
  if (made) return made;
  switch (type) {
    case "runner": return makePerson({ tunic: 0xe84a2e, scale: 0.92, hair: 0x1c1c22 });
    case "shield": return makePerson({ tunic: C.redDark, shield: true, helmet: true, sword: true, scale: 1.05 });
    case "brute": return makePerson({ tunic: C.red, armour: true, helmet: true, horns: true, sword: true, scale: 1.5, skin: 0xe8a87c });
    case "spitter": return makePerson({ tunic: 0x7a9a2e, hood: 0x5d7a22, scale: 1, skin: 0xc9d97a });
    case "shaman": return makePerson({ tunic: 0x6a3aa8, hood: 0x4a2680, staff: true, scale: 1.02 });
    case "golden": return makePerson({ tunic: 0xf7b731, sack: true, scale: 1 });
    case "giant": return makePerson({ tunic: C.red, helmet: true, horns: true, sword: true, scale: 2.85, skin: C.pink, beard: 0x3a2a1c });
    case "pusher": return makePerson({ tunic: 0xc0392b, helmet: true, scale: 1 });
    default: return makePerson({ tunic: C.red, sword: true, scale: 1 });
  }
}
const LANES = {
  E: { x: 68, z: 0, gate: 0 }, N: { x: -18, z: -44, gate: 1 }, S: { x: 12, z: 44, gate: 2 },
};
function spawnEnemy(type, laneKey = "E", opts = {}) {
  const def = ENEMY_TYPES[type];
  const hpScale = Math.pow(1.14, Math.max(0, G.wave - 1)) * (opts.hpMult || 1);
  const lane = LANES[laneKey];
  const x = opts.x ?? lane.x + rand(-2, 2), z = opts.z ?? lane.z + rand(-4.5, 4.5);
  const mesh = enemyMesh(type);
  mesh.position.set(x, 0, z); scene.add(mesh);
  const e = {
    type, def, mesh, x, z, hp: def.hp * hpScale, maxHp: def.hp * hpScale,
    speed: def.speed * rand(0.92, 1.08), angle: 0, cd: rand(0, 0.5), attackT: -1,
    slowT: 0, slowAmt: 0, burnT: 0, poisonT: 0, poisonStacks: 0, stunT: 0,
    kx: 0, kz: 0, flashT: 0, dying: 0, gate: GATES[lane.gate], lane: laneKey,
    camp: !!opts.camp, healCd: rand(1, 2), stepT: 0, warnT: 0,
  };
  e.baseScale = 1;
  e.bar = makeBar(def.boss ? 3.4 : 1.35, 0xff4438, def.boss ? 6.2 : 2.35 * def.scale);
  mesh.add(e.bar);
  enemies.push(e);
  if (def.boss) {
    bossRef = e;
    $("bossBar").hidden = false;
    $("bossName").textContent = G.wave >= 15 ? "WARLORD GIANT" : "GIANT";
    banner("⚠ GIANT ⚠");
    tone(82, 0.9, "sawtooth", 0.2, -30); noiseBurst(0.6, 0.16, 300);
    addShake(0.55); buzz(120);
    G.slowMo = Math.max(G.slowMo, 0.45);
    playClip(mesh, "Roar", false);
  }
  return e;
}
function nearestEnemy(x, z, range, preferHealer = false) {
  let best = null, bd = range * range;
  for (const e of enemies) {
    if (e.dying || e.hp <= 0) continue;
    const d = dist2(x, z, e.x, e.z);
    const score = preferHealer && e.def.healer ? d * 0.12 : d;
    if (score < bd) { bd = score; best = e; }
  }
  return best;
}
function damageEnemy(e, dmg, opts = {}) {
  if (!e || e.dying || e.hp <= 0) return;
  let crit = false;
  if (!opts.noCrit && Math.random() < (opts.crit ?? S.crit)) { dmg *= S.critMult; crit = true; }
  if (e.def.boss || e.type === "brute") dmg *= S.bossDmg;
  dmg = Math.max(1, dmg - (e.def.armour || 0));
  e.hp -= dmg; e.flashT = 0.09;
  e.mesh.scale.setScalar((e.baseScale || 1) * (crit ? 1.1 : 1.05));
  if (opts.knock) { e.kx += opts.knock.x; e.kz += opts.knock.z; }
  if (S.fire > 0 && opts.elemental !== false) e.burnT = Math.max(e.burnT, 2.2);
  if (S.frost > 0 && opts.elemental !== false) { e.slowT = Math.max(e.slowT, 1.4); e.slowAmt = Math.max(e.slowAmt, 0.3); }
  if (S.poison > 0 && opts.elemental !== false) { e.poisonT = 3; e.poisonStacks = Math.min(6, e.poisonStacks + 1); }
  if (!e.def.boss && Math.random() < 0.22 && G.time >= (e.mesh.userData.oneShotUntil || 0))
    playClip(e.mesh, "Hit", false);
  floater(e.x, 2.3 * e.def.scale, e.z, `-${Math.round(dmg)}`, crit ? "crit" : "", crit ? 27 : 18);
  burst(e.x, 1.3 * e.def.scale, e.z, crit ? 0xffd83d : 0xff7a5c, crit ? 10 : 5, 2.6, 2.6, 0.9);
  hitSfx(crit || e.def.boss);
  if (crit) { G.hitStop = Math.max(G.hitStop, 0.035); buzz(12); }
  if (e.hp <= 0) killEnemy(e, opts);
}
function killEnemy(e, opts = {}) {
  e.dying = e.mesh.userData.mixer ? 1.05 : 0.55; e.hp = 0;
  if (e.mesh.userData.mixer) playClip(e.mesh, "Death", false);
  G.kills++; G.waveKills++;
  if(opts.royal) G.kingKills++;
  bumpDaily("kills", 1);
  const now = G.time;
  G.combo = (now - G.comboT < 3.2) ? G.combo + 1 : 1;
  G.comboT = now; G.bestCombo = Math.max(G.bestCombo, G.combo);
  if ([10, 25, 50, 100].includes(G.combo)) {
    const bonus = Math.round(G.combo * 0.6 * S.comboBonus);
    dropCoins(hero.x, hero.z, bonus);
    toast(`🔥 ${G.combo} COMBO! +${bonus} coins`);
    tone(784, 0.16, "triangle", 0.16); setTimeout(() => tone(1047, 0.24, "triangle", 0.16), 110);
    buzz(40);
  }
  let bounty = e.def.bounty * (1 + (G.wave - 1) * 0.06) * S.coinMult;
  if (opts.fromTower) bounty *= S.towerBounty;
  if (e.type === "golden") {
    bounty = (140 + G.wave * 22) * S.goblinMult * S.coinMult;
    toast("👺 Golden goblin caught! Coin explosion!");
    spawnChest(e.x, e.z, Math.random() < 0.5 ? "silver" : "golden");
    checkAchievement("goblin");
  }
  if (bounty > 0) dropCoins(e.x, e.z, bounty);
  if (S.gemChance > 0 && Math.random() < S.gemChance) spawnPickup({ x: e.x, z: e.z, value: 1, kind: "gem" });
  gainXp(e.def.xp);
  burst(e.x, 1.2 * e.def.scale, e.z, e.type === "golden" ? 0xffd83d : 0xd81f26, e.def.boss ? 70 : 14, e.def.boss ? 7 : 3.8, e.def.boss ? 8 : 4.2, e.def.boss ? 1.7 : 1.05);
  sfx.die();
  if (e.def.boss) {
    bossRef = null; $("bossBar").hidden = true;
    banner("GIANT SLAIN!");
    G.slowMo = Math.max(G.slowMo, 0.7); addShake(0.8); buzz(160);
    spawnChest(e.x, e.z, G.wave >= 10 ? "golden" : "silver");
    meta.crowns += 2; saveMeta();
    toast("👑 +2 crowns for slaying the giant!");
    checkAchievement("giant");
    G.giantSlain = true;
    checkQuest();
  } else if ((e.type === "brute" || e.type === "shaman") && Math.random() < 0.3) {
    spawnChest(e.x, e.z);
  } else if (Math.random() < 0.022 + S.chestLuck * 0.1) {
    spawnChest(e.x, e.z);
  }
  if (e.camp) checkCampClear();
}
function gainXp(n) {
  G.xp += n * S.xpMult;
  while (G.xp >= G.xpNext) {
    G.xp -= G.xpNext; G.level++; G.xpNext = Math.round(G.xpNext * 1.42 + 14);
    burst(hero.x, 2, hero.z, 0x7ee7ff, 34, 4.6, 6, 1.2);
    floater(hero.x, 3.4, hero.z, `LEVEL ${G.level}!`, "crit", 30);
    sfx.level(); buzz(50);
    G.pendingChoice = (G.pendingChoice || 0) + 1;
  }
}
function shootArrow(fromX, fromY, fromZ, target, dmg, opts = {}) {
  if (!target) return;
  const spread = () => rand(-0.35, 0.35);
  fireProjectile({
    x: fromX, y: fromY, z: fromZ, target, tx: target.x + spread(), tz: target.z + spread(),
    ty: 1.15 * target.def.scale, dmg, kind: opts.kind || "arrow",
    splash: opts.splash || 0, pierce: opts.pierce ?? S.pierce, fromTower: opts.fromTower,
    royal: opts.royal, speed: opts.speed || 27, arc: opts.arc || 0, crit: opts.crit,
  });
  shootSfx();
  const extra = Math.floor(S.multishot) + (Math.random() < (S.multishot % 1) ? 1 : 0);
  for (let i = 0; i < extra && !opts.noMulti; i++) {
    const t2 = nearestEnemy(fromX, fromZ, S.archerRange + 3) || target;
    fireProjectile({
      x: fromX, y: fromY, z: fromZ, target: t2, tx: t2.x + spread(), tz: t2.z + spread(),
      ty: 1.15 * t2.def.scale, dmg: dmg * 0.85, kind: "arrow", pierce: S.pierce,
      fromTower: opts.fromTower, speed: 27, crit: opts.crit,
    });
  }
}
function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.t += dt;
    if (p.target && !p.target.dying && p.target.hp > 0) { p.tx = p.target.x; p.tz = p.target.z; }
    const k = clamp(p.t / p.dur, 0, 1);
    const px = p.x, pz = p.z;
    p.x = lerp(p.sx, p.tx, k); p.z = lerp(p.sz, p.tz, k);
    p.y = lerp(p.sy, p.ty, k) + Math.sin(k * Math.PI) * (p.arc || (p.kind === "shell" ? 4.2 : 0.55));
    p.mesh.position.set(p.x, p.y, p.z);
    p.mesh.lookAt(p.x + (p.x - px), p.y - (p.arc ? Math.cos(k * Math.PI) * 2.2 : 0.12), p.z + (p.z - pz));
    if (p.kind === "shell" && Math.random() < 0.7) burst(p.x, p.y, p.z, 0x9aa0a8, 1, 0.4, 0.4, 0.8, -1);
    if (k >= 1) {
      p.active = false; p.mesh.visible = false;
      projectiles.splice(i, 1);
      if (p.hostile) {
        hitFriendly(p);
      } else if (p.splash > 0) {
        burst(p.tx, 0.8, p.tz, 0xff8a3a, 30, 5.4, 5.4, 1.35);
        burst(p.tx, 0.5, p.tz, 0x8a6a4a, 18, 4.2, 3.6, 1.2);
        addShake(0.22); noiseBurst(0.32, 0.2, 420); buzz(25);
        // ring decal flash
        for (const e of [...enemies]) {
          if (!e.dying && dist2(p.tx, p.tz, e.x, e.z) < p.splash * p.splash)
            damageEnemy(e, p.dmg, { royal: p.royal, fromTower: p.fromTower, crit: p.crit, knock: { x: (e.x - p.tx) * 0.55, z: (e.z - p.tz) * 0.55 } });
        }
      } else {
        const t = p.target && !p.target.dying ? p.target : nearestEnemy(p.tx, p.tz, 1.6);
        if (t) {
          damageEnemy(t, p.dmg, { royal: p.royal, fromTower: p.fromTower, crit: p.crit });
          let left = p.pierce;
          for (const e of enemies) {
            if (left <= 0) break;
            if (e !== t && !e.dying && dist2(t.x, t.z, e.x, e.z) < 13) { damageEnemy(e, p.dmg * 0.8, { royal: p.royal, fromTower: p.fromTower }); left--; }
          }
        } else {
          burst(p.tx, 0.25, p.tz, 0xd9c9a8, 3, 1.2, 1.4, 0.7);
        }
      }
    }
  }
}
function hitFriendly(p) {
  const t = p.targetObj;
  if (!t) return;
  if (t === hero) {
    // Spit lands where it was aimed. Moving away dodges it.
    if (p.life === hero.life && dist2(p.tx,p.tz,hero.x,hero.z) <= 1.6 ** 2) damageHero(p.dmg);
  }
  else if (t.pad) { t.hp -= p.dmg; burst(t.x, 3.4, t.z, 0xff7a5c, 8, 3, 3, 1); if (t.hp <= 0) destroyTower(t); }
  else damageArcher(t, p.dmg);
}
function kingExposed() {
  return hero.downT <= 0 && hero.shieldT <= 0;
}
function restoreKing() {
  hero.life++;
  hero.downT = hero.hurtT = hero.vx = hero.vz = 0;
  hero.hp = hero.maxHp = S.heroHp;
  hero.shieldT = 4;
}
function respawnKing() {
  // Prefer the usual keep entrance unless enemies are camping there.
  let best = -1;
  for (const [x,z] of [[-23,0],[-19,0],[-16,-4],[-16,4],[-13,0]]) {
    let clearance = 12 ** 2;
    for (const e of enemies) if (!e.dying) clearance = Math.min(clearance,dist2(x,z,e.x,e.z));
    if (clearance > best) { best = clearance; hero.x = x; hero.z = z; }
  }
  restoreKing();
  hero.mesh.position.set(hero.x,0,hero.z);
  camTarget.set(hero.x,0,hero.z);
}
function damageHero(dmg) {
  if (!kingExposed() || G.mode !== "playing") return;
  dmg *= (1 - S.heroArmour);
  hero.hp -= dmg; hero.hurtT = 0.25;
  floater(hero.x, 3.2, hero.z, `-${Math.round(dmg)}`, "hurt", 21);
  burst(hero.x, 1.6, hero.z, 0xff4438, 8, 3, 3.4, 1);
  sfx.hurt(); addShake(0.18); buzz(30);
  if (hero.hp <= 0) {
    resetKingAttack();
    if (S.revive > 0 && !G.reviveUsed) {
      G.reviveUsed = true; restoreKing();
      banner("PHOENIX CROWN!");
      burst(hero.x, 2, hero.z, 0xff8a3a, 60, 6, 7, 1.4);
      for (const e of enemies) if (dist2(hero.x, hero.z, e.x, e.z) < 90) damageEnemy(e, 90, { noCrit: true });
    } else {
      hero.downT = 5; hero.hp = hero.vx = hero.vz = 0;
      const lost = Math.floor(G.coins * 0.5);
      G.coins -= lost; dropCoins(hero.x, hero.z, lost);
      banner("KING DOWN!");
      toast(`You dropped ${lost} coins! Back in 5s…`);
      if (hero.mesh.userData.mixer) playClip(hero.mesh, "Death", false);
      else hero.mesh.rotation.x = -Math.PI / 2 + 0.25;
      addShake(0.5); buzz(140);
    }
  }
}
function damageArcher(a, dmg) {
  if (a.downT > 0) return;
  dmg *= (1 - S.squadArmour);
  a.hp -= dmg;
  burst(a.x, 1.5, a.z, 0xff7a5c, 6, 2.6, 3, 0.9);
  if (a.hp <= 0) {
    a.downT = S.respawnTime; a.hp = 0;
    if (a.mesh.userData.mixer) playClip(a.mesh, "Death", false);
    else a.mesh.rotation.x = -Math.PI / 2 + 0.2;
    floater(a.x, 2.6, a.z, "DOWN!", "hurt", 19);
    if (S.tax > 0) dropCoins(a.x, a.z, Math.min(12, S.tax));
    toast(`Archer down! Back in ${Math.round(S.respawnTime)}s`);
  }
}
function destroyTower(tw) {
  burst(tw.x, 3, tw.z, 0x8a5a33, 46, 6, 6.5, 1.5);
  noiseBurst(0.5, 0.24, 380); addShake(0.45); buzz(90);
  toast(`💥 ${tw.pad.def.name} destroyed! Rebuild it on the pad.`);
  scene.remove(tw.pad.structure);
  tw.pad.structure = null; tw.pad.level = 0; tw.pad.paid = 0;
  towers = towers.filter((t) => t !== tw);
  drawPadLabel(tw.pad);
}
function damageGate(g, dmg, fromX, fromZ) {
  if (!g.alive) return;
  g.hp -= dmg;
  burst(g.x, 1.8, g.z, 0xc9a86a, 7, 3, 3.4, 1);
  sfx.gate(); addShake(0.14);
  if (g.hp <= 0) {
    g.hp = 0; g.alive = false;
    g.doorL.rotation.y = 1.72; g.doorR.rotation.y = -1.72;
    banner(`${g.id === "E" ? "EAST" : g.id === "N" ? "NORTH" : "SOUTH"} GATE DOWN!`);
    burst(g.x, 2, g.z, 0x8a5a33, 55, 6.5, 6, 1.5);
    addShake(0.65); buzz(150); noiseBurst(0.6, 0.28, 320);
    toast("Repair it at the Walls pad inside the base!");
  }
}
function damageKeep(dmg) {
  dmg *= (1 - S.keepShield);
  KEEP.hp -= dmg;
  burst(KEEP.x + 2.6, 3.4, KEEP.z, 0xff7a5c, 10, 3.6, 3.8, 1.1);
  addShake(0.24); sfx.gate();
  if (KEEP.hp <= KEEP.maxHp * 0.25 && !G.comebackUsed) {
    G.comebackUsed = true;
    spawnChest(hero.x + 4, hero.z + 3, "golden");
    toast("💛 Comeback chest! The kingdom believes in you!");
  }
  if (KEEP.hp <= 0) {
    if ((S.lastStand > 0 || metaLv("wind") > 0) && !G.lastStandUsed) {
      G.lastStandUsed = true; KEEP.hp = KEEP.maxHp * 0.35;
      banner("LAST STAND!");
      for (const e of [...enemies]) if (dist2(KEEP.x, KEEP.z, e.x, e.z) < 220) damageEnemy(e, 140, { noCrit: true });
      burst(KEEP.x, 4, KEEP.z, 0xffd83d, 80, 8, 8, 1.6);
    } else {
      KEEP.hp = 0; endRun(false);
    }
  }
}

// ---------------- enemy AI ----------------
function updateEnemies(dt) {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.dying) {
      e.dying -= dt;
      if (e.mesh.userData.mixer) { e.mesh.userData.mixer.update(dt); if (e.dying < 0.25) e.mesh.position.y -= dt * 1.4; }
      else {
        e.mesh.rotation.x = lerp(e.mesh.rotation.x, -Math.PI / 2 + 0.15, dt * 7);
        if (e.dying < 0.22) e.mesh.position.y -= dt * 1.6;
      }
      if (e.dying <= 0) { scene.remove(e.mesh); enemies.splice(i, 1); }
      continue;
    }
    // DoTs
    if (e.burnT > 0) { e.burnT -= dt; e.hp -= (7 + G.wave) * dt; if (Math.random() < dt * 6) burst(e.x, 1.6, e.z, 0xff8a3a, 2, 1, 2.4, 0.9, -2); if (e.hp <= 0) { killEnemy(e); continue; } }
    if (e.poisonT > 0) { e.poisonT -= dt; e.hp -= e.poisonStacks * 3.2 * dt; if (Math.random() < dt * 5) burst(e.x, 1.5, e.z, 0x8ae83a, 2, 1, 2, 0.85, -2); if (e.hp <= 0) { killEnemy(e); continue; } }
    e.slowT = Math.max(0, e.slowT - dt);
    if (e.slowT <= 0) e.slowAmt = 0;
    e.stunT = Math.max(0, e.stunT - dt);
    e.flashT = Math.max(0, e.flashT - dt);
    const targetScale = (e.baseScale || 1) * (e.flashT > 0 ? 1.06 : 1);
    e.mesh.scale.setScalar(lerp(e.mesh.scale.x, targetScale, dt * 14));
    setBar(e.bar, e.hp / e.maxHp);
    if (e.def.boss) $("bossFill").style.width = clamp(e.hp / e.maxHp * 100, 0, 100) + "%";

    // decide target
    let tx, tz, attackRange = 1.9 * e.def.scale, attackWhat = null;
    const heroD = Math.hypot(hero.x - e.x, hero.z - e.z);
    if (e.def.flee) {
      // golden goblin runs away from hero, despawns at map edge
      const a = Math.atan2(e.x - hero.x, e.z - hero.z);
      tx = e.x + Math.sin(a) * 10; tz = e.z + Math.cos(a) * 10;
      if (e.x > WORLD.x1 - 3 || e.z < WORLD.z0 + 3 || e.z > WORLD.z1 - 3) {
        floater(e.x, 3, e.z, "ESCAPED!", "hurt", 22);
        scene.remove(e.mesh); enemies.splice(i, 1); continue;
      }
    } else if (e.camp && heroD > 15) {
      tx = e.homeX + Math.sin(G.time * 0.4 + e.phase) * 2.4;
      tz = e.homeZ + Math.cos(G.time * 0.33 + e.phase) * 2.4;
      attackWhat = null;
    } else if (heroD < 6.5 && kingExposed() && !e.def.boss) {
      tx = hero.x; tz = hero.z; attackWhat = "hero";
    } else if (e.gate.alive && !(e.x < BASE.x1 - 1 && e.x > BASE.x0 && Math.abs(e.z) < BASE.z1)) {
      // head to gate mouth, then smash it
      const gx = e.gate.x + (e.gate.axis === "x" ? 2.6 : 0);
      const gz = e.gate.z + (e.gate.axis === "z" ? (e.gate.z < 0 ? -2.6 : 2.6) : 0);
      tx = gx; tz = gz; attackWhat = "gate"; attackRange = 2.3 * e.def.scale;
      if (Math.hypot(tx - e.x, tz - e.z) > attackRange && e.def.ranged) attackWhat = null;
    } else {
      tx = KEEP.x + 3.4; tz = KEEP.z; attackWhat = "keep"; attackRange = 2.2 * e.def.scale;
      if (heroD < 9 && kingExposed()) { tx = hero.x; tz = hero.z; attackWhat = "hero"; }
    }
    // spitter prefers towers/hero at range
    if (e.def.ranged && !e.camp) {
      let bestT = null, bd = 15 * 15;
      for (const tw of towers) { const d = dist2(e.x, e.z, tw.x, tw.z); if (d < bd) { bd = d; bestT = tw; } }
      if (bestT && heroD > 7) { tx = bestT.x; tz = bestT.z; attackWhat = "tower"; e.towerTarget = bestT; attackRange = e.def.ranged; }
      else if (heroD < 13 && kingExposed()) { tx = hero.x; tz = hero.z; attackWhat = "hero"; attackRange = e.def.ranged; }
    }
    // shaman heals pack, keeps distance
    if (e.def.healer) {
      e.healCd -= dt;
      if (e.healCd <= 0) {
        e.healCd = 2.4;
        let healed = 0;
        for (const o of enemies) {
          if (o !== e && !o.dying && o.hp < o.maxHp && dist2(e.x, e.z, o.x, o.z) < 64) {
            o.hp = Math.min(o.maxHp, o.hp + o.maxHp * 0.09);
            burst(o.x, 1.8, o.z, 0xb98aff, 5, 1.6, 2.6, 0.9, -2);
            floater(o.x, 2.7, o.z, "+", "coin", 20);
            healed++;
          }
        }
        if (healed && e.mesh.userData.parts.orb) e.mesh.userData.parts.orb.scale.setScalar(1.8);
      }
    }
    const dx = tx - e.x, dz = tz - e.z, dist = Math.hypot(dx, dz);
    let speed = e.speed * (1 - e.slowAmt);
    if (S.wallSlow > 0 && Math.abs(e.x - BASE.x1) < 5) speed *= (1 - S.wallSlow);
    let moving = 0;
    e.cd -= dt;
    const inRange = attackWhat && dist <= attackRange;
    if (e.stunT > 0) {
      // stunned: wobble
      e.mesh.rotation.z = Math.sin(G.time * 14) * 0.08;
    } else if (inRange) {
      e.mesh.rotation.z = 0;
      if (e.cd <= 0) {
        e.cd = e.def.boss ? 1.5 : 1.05;
        e.attackT = 0;
        const dmg = e.def.dmg * (1 + (G.wave - 1) * 0.045);
        const life = hero.life;
        setTimeout(() => {
          if (e.dying || !enemies.includes(e) || G.mode !== "playing") return;
          if (attackWhat === "gate") {
            damageGate(e.gate, dmg, e.x, e.z);
            if (S.thorns > 0) damageEnemy(e, S.thorns, { noCrit: true, elemental: false });
            if (e.def.boss) { addShake(0.5); tone(64, 0.35, "sine", 0.24, -24); }
          } else if (attackWhat === "keep") damageKeep(dmg);
          else if (attackWhat === "hero") {
            if (life !== hero.life || !kingExposed()) return;
            if (e.def.ranged) {
              if (dist2(e.x,e.z,hero.x,hero.z) > attackRange ** 2) return;
              fireProjectile({ x: e.x, y: 1.7, z: e.z, tx: hero.x, tz: hero.z, ty: 1.4, dmg, kind: "spit", speed: 15, arc: 1.6, targetObj: hero });
            } else if (Math.hypot(hero.x - e.x, hero.z - e.z) < 3.4 * e.def.scale) {
              damageHero(dmg);
              if (e.type === "brute" || e.def.boss) {
                for (const a of squad) if (a.downT <= 0 && dist2(e.x, e.z, a.x, a.z) < 16) damageArcher(a, dmg * 0.8);
                addShake(0.35);
              }
            }
          } else if (attackWhat === "tower" && e.towerTarget) {
            const tw = e.towerTarget;
            fireProjectile({ x: e.x, y: 1.7, z: e.z, tx: tw.x, tz: tw.z, ty: 3.6, dmg, kind: "spit", speed: 15, arc: 1.8, targetObj: tw });
          }
        }, e.def.boss ? 420 : 300);
      }
    } else if (dist > 0.15) {
      e.mesh.rotation.z = 0;
      const vx = dx / dist, vz = dz / dist;
      // separation from other enemies (cheap, sampled)
      let sx = 0, sz = 0;
      for (let j = 0; j < enemies.length; j += 2) {
        const o = enemies[j];
        if (o === e || o.dying) continue;
        const d2 = dist2(e.x, e.z, o.x, o.z);
        if (d2 < 1.7 && d2 > 0.001) { const d = Math.sqrt(d2); sx += (e.x - o.x) / d * 0.5; sz += (e.z - o.z) / d * 0.5; }
      }
      e.x += (vx * speed + sx + e.kx) * dt;
      e.z += (vz * speed + sz + e.kz) * dt;
      moving = speed;
      e.angle = Math.atan2(vx, vz);
      if (e.def.boss) {
        e.stepT -= dt;
        if (e.stepT <= 0) { e.stepT = 0.72; addShake(0.16); tone(56, 0.22, "sine", 0.16, -18); burst(e.x, 0.3, e.z, 0xcbb59a, 8, 2.6, 1.6, 1.2); }
      }
    }
    e.kx = lerp(e.kx, 0, dt * 6); e.kz = lerp(e.kz, 0, dt * 6);
    e.x = clamp(e.x, WORLD.x0 + 1, WORLD.x1 - 1);
    e.z = clamp(e.z, WORLD.z0 + 1, WORLD.z1 - 1);
    e.mesh.position.set(e.x, 0, e.z);
    let da = e.angle - e.mesh.rotation.y;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    e.mesh.rotation.y += da * clamp(dt * 7, 0, 1);
    if (e.attackT >= 0) { e.attackT += dt * 2.4; if (e.attackT > 1) e.attackT = -1; }
    animatePerson(e.mesh, dt, moving, G.time, e.attackT);
    if (e.type === "runner" && e.mesh.userData.parts.body) e.mesh.userData.parts.body.rotation.x += 0.22;
  }
  // boulder event
  if (boulderRef) {
    const b = boulderRef;
    const pushers = enemies.filter((e) => e.type === "pusher" && !e.dying).length;
    if (pushers > 0 && b.x > GATES[0].x + 3.2) {
      b.x -= dt * 0.55 * Math.min(1, pushers / 4);
      b.mesh.position.x = b.x;
      b.mesh.rotation.z += dt * 0.5;
      if (Math.random() < dt * 4) burst(b.x + 1.6, 0.4, b.z, 0xcbb59a, 3, 1.6, 1.6, 1);
    } else if (b.x <= GATES[0].x + 3.2 && !b.done) {
      b.done = true;
      damageGate(GATES[0], 260, b.x, b.z);
      banner("BOULDER IMPACT!");
      addShake(0.85); buzz(180); noiseBurst(0.7, 0.3, 260);
      burst(b.x, 1.6, b.z, 0x9aa0a8, 60, 7, 6, 1.6);
      scene.remove(b.mesh); boulderRef = null;
    } else if (pushers === 0 && !b.done) {
      b.done = true;
      toast("🪨 Boulder stopped! +80 coins");
      dropCoins(b.x, b.z, 80 * S.coinMult);
      burst(b.x, 1.6, b.z, 0xffd83d, 40, 5, 5.5, 1.3);
      setTimeout(() => { if (b.mesh.parent) scene.remove(b.mesh); }, 2500);
      boulderRef = null;
    }
  }
}

// ---------------- waves (plan §5.5) ----------------
function waveComposition(w) {
  const q = [];
  const add = (type, n, lane) => { for (let i = 0; i < n; i++) q.push({ type, lane }); };
  const lanes = w >= 4 ? ["E", "E", "N", "S"] : w >= 3 ? ["E", "E", "N"] : ["E"];
  const pickLane = () => lanes[Math.floor(Math.random() * lanes.length)];
  if (w === 1) { add("grunt", 8, "E"); return q; }
  if (w === 2) { add("grunt", 9, "E"); add("runner", 4, "E"); return shuffle(q); }
  const boss = w % 5 === 0;
  const breather = w % 5 === 1 && w > 1;
  let count = Math.round(10 + w * 2.6);
  if (breather) count = Math.round(count * 0.62);
  if (boss) count = Math.round(count * 0.55);
  for (let i = 0; i < count; i++) {
    const r = Math.random();
    let type = "grunt";
    if (w >= 2 && r < 0.2) type = "runner";
    else if (w >= 3 && r < 0.32) type = "shield";
    else if (w >= 4 && r < 0.4) type = "spitter";
    else if (w >= 6 && r < 0.47) type = "brute";
    else if (w >= 7 && r < 0.53) type = "shaman";
    q.push({ type, lane: pickLane() });
  }
  if (w % 10 === 0) { add("pusher", 6, "E"); }
  if (boss) q.push({ type: "giant", lane: "E" });
  return shuffle(q, boss);
}
function shuffle(arr, keepBossLast = false) {
  const boss = keepBossLast ? arr.filter((x) => x.type === "giant") : [];
  const rest = arr.filter((x) => x.type !== "giant");
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  // boss enters after ~40% of the wave
  if (boss.length) rest.splice(Math.floor(rest.length * 0.4), 0, ...boss);
  return rest;
}
function startWave(early = false) {
  G.wave++;
  G.phase = "wave"; G.waveKills = 0;
  G.spawnQueue = waveComposition(G.wave);
  G.spawnT = 0.4;
  if (early) {
    const bonus = Math.round(G.phaseT * 2.2 * S.earlyBonus);
    if (bonus > 0) { dropCoins(hero.x, hero.z, bonus); toast(`⏰ Early call bonus +${bonus} coins!`); }
  }
  banner(G.wave % 5 === 0 ? `WAVE ${G.wave} — BOSS` : `WAVE ${G.wave}`);
  sfx.horn(); buzz(60);
  if (G.wave === 3) toast("🧭 North lane open! Mine & tower pads unlocked (follow the minimap).");
  if (G.wave === 4) toast("🧭 South lane open! Ballista & south tower unlocked.");
  if (G.wave === 5) toast("⚠ Something huge is coming down the east lane…");
  if (G.wave % 10 === 0) {
    const mesh = mesh2Boulder();
    boulderRef = { x: 56, z: 0, mesh, done: false };
    mesh.position.set(56, 1.7, 0); scene.add(mesh);
    banner("🪨 BOULDER INCOMING");
    toast("Kill the pushers to stop the boulder!");
  }
  if (G.wave === 3 && !G.ffUnlocked && metaLv("ff") === 0) {
    G.ffUnlocked = true; $("speedBtn").hidden = false;
    toast("⏩ Fast-forward x2 unlocked (top right)!");
  }
  for (const pad of pads) drawPadLabel(pad);
  updateObjective();
}
function mesh2Boulder() {
  const model = cloneModel("boulder");
  if (model) return model;
  const g = new T.Group();
  g.add(mesh(new T.DodecahedronGeometry(1.85, 0), mat(0x8b9099), 0, 0, 0));
  g.add(box(C.red, 0, 1.2, 0, 1.2, 0.8, 0.1));
  return g;
}
function waveCleared() {
  const bonus = Math.round((18 + G.wave * 7) * S.coinMult);
  dropCoins(hero.x, hero.z, bonus);
  banner(`WAVE ${G.wave} CLEARED!`);
  if (hero.mesh?.userData.mixer) playClip(hero.mesh, "Celebrate", false);
  for (const a of squad) if (a.downT <= 0 && a.mesh.userData.mixer) playClip(a.mesh, "Celebrate", false);
  sfx.build(); buzz(70);
  burst(hero.x, 2.4, hero.z, 0xffd83d, 44, 5.5, 6.5, 1.25);
  burst(KEEP.x, 6, KEEP.z, 0x58e02e, 36, 6, 5, 1.2);
  if (S.quake > 1) for (const e of [...enemies]) if (!e.camp) damageEnemy(e, 120, { noCrit: true });
  if (G.wave === 20) {
    toast("🏆 Wave 20 held! Endless mode — how far can you go?");
    meta.crowns += 10; saveMeta();
    checkAchievement("wave20");
  }
  if (G.wave === 10) checkAchievement("wave10");
  bumpDaily("waves", 1);
  G.phase = "prep";
  G.phaseT = 11 + (S.earlyBonus > 1.4 ? 4 : 0);
  G.pendingChoice = (G.pendingChoice || 0) + 1;
  checkQuest();
  updateObjective();
}

// ---------------- chests (plan §5.7) ----------------
const RARITIES = [
  { id: "wooden", name: "Wooden Chest", color: "#c98a4a", chance: 0.55 },
  { id: "silver", name: "Silver Chest", color: "#c9d4e0", chance: 0.28 },
  { id: "golden", name: "Golden Chest", color: "#ffd83d", chance: 0.13 },
  { id: "royal", name: "ROYAL CHEST", color: "#ff5ca8", chance: 0.04 },
];
function rollRarity() {
  G.pity++;
  if (G.pity >= 12) { G.pity = 0; return RARITIES[3]; }
  let r = Math.random() - S.chestLuck;
  for (const rar of RARITIES) {
    if (r < rar.chance) { if (rar.id === "royal") G.pity = 0; return rar; }
    r -= rar.chance;
  }
  return RARITIES[0];
}
function spawnChest(x, z, forcedRarity = null) {
  const g = new T.Group(); g.position.set(x, 0, z);
  let lid = null;
  const model = cloneModel("chest");
  if (model) {
    g.add(model);
    lid = findNode(model, "Lid");
  } else {
    g.add(box(0x8a5a33, 0, 0.45, 0, 1.5, 0.9, 1.05));
    lid = box(0xa86a35, 0, 1.05, 0, 1.6, 0.42, 1.12); g.add(lid);
    g.add(box(C.gold, 0, 0.85, 0.56, 0.34, 0.44, 0.1));
    g.add(box(C.goldDark, 0, 0.45, 0, 1.54, 0.16, 1.09));
  }
  const beam = new T.Mesh(new T.CylinderGeometry(0.55, 0.95, 9, 12, 1, true),
    new T.MeshBasicMaterial({ color: 0xffd83d, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false }));
  beam.position.y = 5.2; g.add(beam);
  scene.add(g);
  const chest = { mesh: g, lid, beam, x, z, t: 0, forced: forcedRarity, lidTarget: 0 };
  chests.push(chest);
  burst(x, 1.4, z, 0xffd83d, 22, 3.6, 5, 1.1);
  tone(1047, 0.3, "triangle", 0.14); setTimeout(() => tone(1319, 0.4, "triangle", 0.14), 140);
  toast("🎁 A chest dropped! Walk to it!");
  return chest;
}
function applyChestRarity(chest, rarityId) {
  selectVariant(chest.mesh, "chest", ["wooden","silver","golden","royal"].indexOf(rarityId));
  if (chest.beam) chest.beam.material.color.set(
    { wooden: 0xffd83d, silver: 0xc9e4ff, golden: 0xffc61a, royal: 0xff5ca8 }[rarityId]);
}
let chestOpening = null;
function openChest(chest) {
  const rarity = chest.forced
    ? RARITIES.find((r) => r.id === chest.forced)
    : rollRarity();
  if (rarity.id === "royal") { G.pity = 0; checkAchievement("royal"); }
  applyChestRarity(chest, rarity.id);
  G.mode = "chest";
  chestOpening = { chest, rarity, stage: "shake", loot: null };
  $("chestScreen").hidden = false;
  $("chestTitle").textContent = rarity.name;
  $("chestTitle").style.color = rarity.color === "#c9d4e0" ? "#5b7a99" : rarity.id === "royal" ? "#d81f7a" : "#7a4a00";
  $("chestOdds").textContent = "Wooden 55% · Silver 28% · Golden 13% · Royal 4% (Royal guaranteed by chest 12)";
  $("chestLoot").innerHTML = "";
  $("chestBtn").textContent = "Opening…";
  $("chestBtn").disabled = true;
  const art = $("chestArt");
  art.className = "shaking";
  // anticipation: creak + rising shimmer, rarity colour leaks into glow
  $("chestGlow").style.background = `radial-gradient(circle, ${rarity.color}cc, transparent 65%)`;
  $("chestGlow").style.opacity = 0.55;
  const big = rarity.id === "golden" || rarity.id === "royal";
  tone(196, 0.5, "sawtooth", 0.05, 60);
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.24, "triangle", 0.1), 220 + i * (big ? 260 : 190)));
  buzz([30, 60, 30, 60, 60]);
  setTimeout(() => revealChest(), big ? 1650 : 1250);
}
function revealChest() {
  if (!chestOpening) return;
  const { rarity, chest } = chestOpening;
  chestOpening.stage = "open";
  chestOpening.chest.lidTarget = -1.85;
  $("chestArt").className = "open";
  const mult = { wooden: 1, silver: 2.1, golden: 4.2, royal: 9 }[rarity.id];
  const loot = [];
  const coins = Math.round((35 + G.wave * 9) * mult * S.coinMult * rand(0.9, 1.25));
  loot.push({ icon: "🪙", text: `+${coins} coins`, apply: () => dropCoins(hero.x, hero.z, coins) });
  const gems = rarity.id === "wooden" ? (Math.random() < 0.4 ? 1 : 0) : Math.round(mult * rand(0.8, 1.4));
  if (gems > 0) loot.push({ icon: "💎", text: `+${gems} gems`, apply: () => { G.gems += gems; } });
  const roll = Math.random();
  if (rarity.id === "royal" || roll < 0.3) {
    const b = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
    loot.push({ icon: b[1], text: b[0], apply: () => { blessingCounts[b[0]] = (blessingCounts[b[0]] || 0) + 1; computeStats(); } });
  } else if (roll < 0.55) {
    loot.push({ icon: "🏹", text: "+1 Archer now", apply: () => addArcher(hero.x + 2, hero.z + 2, true) });
  } else if (roll < 0.8) {
    loot.push({ icon: "🏰", text: "Keep & gates repaired", apply: () => {
      KEEP.hp = Math.min(KEEP.maxHp, KEEP.hp + KEEP.maxHp * 0.4);
      for (const g of GATES) if (g.alive) g.hp = Math.min(g.maxHp, g.hp + g.maxHp * 0.5);
    } });
  } else {
    loot.push({ icon: "👑", text: "+1 crown (meta)", apply: () => { meta.crowns += 1; saveMeta(); } });
  }
  if (rarity.id === "royal") {
    loot.push({ icon: "🌟", text: "Royal blessing + full heal", apply: () => {
      hero.hp = S.heroHp; KEEP.hp = KEEP.maxHp;
      const b = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
      blessingCounts[b[0]] = (blessingCounts[b[0]] || 0) + 1; computeStats();
    } });
    G.slowMo = 0.6;
  }
  chestOpening.loot = loot;
  $("chestLoot").innerHTML = loot.map((l, i) =>
    `<div class="lootCard" style="animation-delay:${i * 0.22}s"><span class="ico">${l.icon}</span>${l.text}</div>`).join("");
  loot.forEach((l, i) => setTimeout(() => tone(880 * Math.pow(2, i * 2 / 12), 0.2, "triangle", 0.13), i * 220));
  if (rarity.id === "royal" || rarity.id === "golden") {
    [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.15), i * 130));
    buzz([60, 40, 60, 40, 140]);
  }
  burst(chest.x, 1.6, chest.z, rarity.id === "royal" ? 0xff5ca8 : 0xffd83d, 50, 5.5, 6.5, 1.3);
  $("chestBtn").textContent = "Collect!";
  $("chestBtn").disabled = false;
  G.chestsOpened++;
  bumpDaily("chests", 1);
  if (G.chestsOpened === 1) checkAchievement("chest1");
}
function collectChest() {
  if (!chestOpening || chestOpening.stage !== "open") return;
  for (const l of chestOpening.loot) l.apply();
  scene.remove(chestOpening.chest.mesh);
  chests = chests.filter((c) => c !== chestOpening.chest);
  chestOpening = null;
  $("chestScreen").hidden = true;
  $("chestGlow").style.opacity = 0;
  G.mode = "playing";
  sfx.build(); buzz(45);
  checkQuest();
}
function checkCampClear() {
  if (!campRef || campRef.cleared) return;
  if (enemies.some((e) => e.camp && !e.dying)) return;
  campRef.cleared = true;
  banner("RUINS CLEARED!");
  spawnChest(52, -26, campRef.level >= 2 ? "royal" : "golden");
  dropCoins(52, -26, 120 * campRef.level * S.coinMult);
  checkAchievement("ruins");
  checkQuest();
}
function spawnCamp(level = 1) {
  campRef = { level, cleared: false };
  const comp = level === 1 ? ["brute", "shield", "shield", "spitter", "grunt", "grunt"]
    : ["brute", "brute", "shaman", "shield", "shield", "spitter", "runner", "runner"];
  comp.forEach((type, i) => {
    const a = (i / comp.length) * Math.PI * 2;
    const e = spawnEnemy(type, "E", { x: 52 + Math.sin(a) * 4.5, z: -26 + Math.cos(a) * 4, camp: true, hpMult: 1 + level * 0.5 });
    e.homeX = e.x; e.homeZ = e.z; e.phase = rand(0, 6);
  });
}

// ---------------- abilities (plan §5.8) ----------------
function castRain() {
  if (G.rainCd > 0 || G.mode !== "playing") return;
  G.rainCd = 30 / S.abilityHaste;
  // target densest pack
  let bx = hero.x + 8, bz = hero.z, best = -1;
  for (const e of enemies) {
    if (e.dying || e.camp) continue;
    let n = 0;
    for (const o of enemies) if (!o.dying && dist2(e.x, e.z, o.x, o.z) < 49) n++;
    if (n > best) { best = n; bx = e.x; bz = e.z; }
  }
  banner("🌧️ ARROW RAIN");
  sfx.rain(); addShake(0.3); buzz(70);
  const ring = mesh(new T.RingGeometry(S.rainRadius - 0.5, S.rainRadius, 36),
    new T.MeshBasicMaterial({ color: 0xff4438, transparent: true, opacity: 0.85, side: T.DoubleSide }), bx, 0.12, bz);
  ring.rotation.x = -Math.PI / 2; ring.castShadow = false; scene.add(ring);
  setTimeout(() => scene.remove(ring), 650);
  const dmg = (26 + G.wave * 4.5) * S.rainDmg;
  for (let i = 0; i < S.rainCount; i++) {
    setTimeout(() => {
      if (G.mode !== "playing" && G.mode !== "choice") return;
      const a = rand(0, Math.PI * 2), r = Math.sqrt(Math.random()) * S.rainRadius;
      const tx = bx + Math.cos(a) * r, tz = bz + Math.sin(a) * r;
      const p = fireProjectile({ x: tx - 3.5, y: 15, z: tz - 3.5, tx, tz, ty: 0.4, dmg, kind: "arrow", speed: 34 });
      p.rain = true;
    }, 320 + i * 16);
  }
  if (S.healRain > 0) { for (const a of squad) a.hp = Math.min(a.maxHp, a.hp + 30); hero.hp = Math.min(S.heroHp, hero.hp + 25); }
  if (S.quake > 0 && bossRef) { bossRef.stunT = Math.max(bossRef.stunT, 2.2); floater(bossRef.x, 7, bossRef.z, "STUNNED!", "crit", 26); }
}
function castRally() {
  if (G.rallyCd > 0 || G.mode !== "playing") return;
  G.rallyCd = 45 / (S.abilityHaste * S.rallyHaste);
  G.rallyT = 6 * Math.min(1.8, S.rallyPower);
  banner("📣 RALLY!");
  sfx.rally(); buzz(60);
  burst(hero.x, 2, hero.z, 0x7ee7ff, 40, 5.5, 5.5, 1.2);
  for (const a of squad) { a.hp = Math.min(a.maxHp, a.hp + 35); if (a.downT > 0) a.downT = Math.min(a.downT, 1); }
  hero.hp = Math.min(S.heroHp, hero.hp + 20);
  if (S.frostNova > 0) {
    for (const e of enemies) if (!e.dying && dist2(hero.x, hero.z, e.x, e.z) < 130) {
      e.slowT = Math.max(e.slowT, 3); e.slowAmt = Math.max(e.slowAmt, 0.65);
      burst(e.x, 1.4, e.z, 0xaee9ff, 6, 2.4, 3, 1);
    }
    toast("❄️ Frost Nova!");
  }
  if (S.summon > 0) {
    for (let i = 0; i < S.summon; i++) {
      const a = addArcher(hero.x + rand(-3, 3), hero.z + rand(-3, 3), true);
      a.temp = 14;
    }
    toast(`🛡️ ${S.summon} guard archers summoned!`);
  }
}

// ---------------- quests, achievements, daily (plan §5.9/§5.10) ----------------
const QUESTS = [
  { text: "Stand on the 🏹 pad — recruit an archer", check: () => squad.length >= 4, reward: 20 },
  { text: "Build an Arrow Tower (🗼 pad outside the gate)", check: () => towers.length >= 1, reward: 30 },
  { text: "Survive to wave 3", check: () => G.wave >= 3, reward: 40 },
  { text: "Use the Forge pad (🔨) — more damage", check: () => (pads.find((p) => p.id === "forge")?.level || 0) >= 1, reward: 40 },
  { text: "Open a chest (elites & giants drop them)", check: () => G.chestsOpened >= 1, reward: 60 },
  { text: "Slay the Giant on wave 5", check: () => G.giantSlain, reward: 100 },
  { text: "Build the Gold Mine (north pines ⛏️)", check: () => (pads.find((p) => p.id === "mine")?.level || 0) >= 1, reward: 80 },
  { text: "Clear the Ruins camp (far east, minimap)", check: () => campRef?.cleared, reward: 150 },
  { text: "Reach wave 10", check: () => G.wave >= 10, reward: 150 },
  { text: "Own 8 upgrades (Upgrades button)", check: () => ownedUpgrades.size >= 8, reward: 150 },
  { text: "Reach wave 15", check: () => G.wave >= 15, reward: 250 },
  { text: "Reach wave 20 — hold the kingdom!", check: () => G.wave >= 20, reward: 400 },
];
// One target for the world marker, compass and minimap.
const ruinsGoal = {x:52,z:-26};
function questGoal() {
  if (guideStep) return guideStep < 3 ? pads.find(p=>p.id==="recruit") : null;
  switch (G.questIdx) {
    case 0: return pads.find(p=>p.id==="recruit");
    case 1: return pads.find(p=>p.id===(hero.z>0 ? "towerSE" : "towerNE"));
    case 3: return pads.find(p=>p.id==="forge");
    case 4: return chests.reduce((best,c)=>!best || dist2(hero.x,hero.z,c.x,c.z) <
      dist2(hero.x,hero.z,best.x,best.z) ? c : best, null);
    case 5: return bossRef;
    case 6: return pads.find(p=>p.id==="mine");
    case 7: return ruinsGoal;
    default: return null;
  }
}
function floorRing(radius, color) {
  const ring = new T.Mesh(new T.RingGeometry(radius-.16,radius,48),
    new T.MeshBasicMaterial({color,transparent:true,depthWrite:false}));
  ring.rotation.x = -Math.PI/2;
  ring.visible = false;
  scene.add(ring);
  return ring;
}
const questRing = floorRing(2.56,0xffda32), shieldRing = floorRing(1.37,0x70faff);
const origin = new T.Vector3(), sample = new T.Vector3();
function updateCompass() {
  const active = G.mode === "playing";
  const goal = active && hero.downT<=0 && questGoal();
  const pointer = $("questPointer");
  $("upgradeBtn").classList.toggle("questFocus",active && !guideStep && G.questIdx===9);
  shieldRing.visible = active && hero.shieldT>0;
  if (shieldRing.visible) {
    shieldRing.position.set(hero.x,.19,hero.z);
    shieldRing.material.opacity=.78+.22*Math.cos(G.time*10);
  }
  pointer.hidden = true;
  questRing.visible = !!goal;
  if (!goal) return;
  questRing.position.set(goal.x,.18,goal.z);
  questRing.scale.setScalar(1+.05*Math.sin(G.time*5));
  const dx=goal.x-hero.x, dz=goal.z-hero.z, distance=Math.hypot(dx,dz);
  if (distance<2.45) return;
  // Project a short ground segment so even destinations behind the camera
  // give the correct screen direction while the camera follows the king.
  camera.updateMatrixWorld();
  origin.set(hero.x,.4,hero.z).project(camera);
  sample.set(hero.x+dx/distance,.4,hero.z+dz/distance).project(camera);
  const angle=Math.atan2((origin.y-sample.y)*innerHeight,(sample.x-origin.x)*innerWidth);
  const radius=Math.min(innerWidth*.31,innerHeight*.19,165);
  const x=clamp((1+origin.x)*innerWidth/2+radius*Math.cos(angle),32,innerWidth-32);
  const y=clamp((1-origin.y)*innerHeight/2+radius*Math.sin(angle),55,innerHeight-65);
  pointer.style.transform="translate("+x+"px,"+y+"px)";
  $("questNeedle").style.transform="rotate("+angle+"rad)";
  const label=Math.ceil(distance)+" m";
  if ($("questDistance").textContent!==label) $("questDistance").textContent=label;
  pointer.hidden=false;
}
function checkQuest() {
  while (G.questIdx < QUESTS.length && QUESTS[G.questIdx].check()) {
    const q = QUESTS[G.questIdx++];
    const reward = Math.round(q.reward * S.questMult);
    dropCoins(hero.x, hero.z, reward);
    toast(`📜 Quest done! +${reward} coins`);
    tone(659, 0.16, "triangle", 0.15); setTimeout(() => tone(988, 0.26, "triangle", 0.15), 120);
  }
  updateObjective();
}
const ACHIEVEMENTS = {
  chest1: "First Chest", giant: "Giant Slayer", goblin: "Goblin Catcher",
  royal: "Royal Luck", ruins: "Ruins Raider", wave10: "Wave 10 Held",
  wave20: "Kingdom Saved", combo50: "50 Combo", rich: "Coin Mountain (500 carried)",
  squad12: "Full Squad (12 archers)", towers5: "Tower Lord (5 towers)", upg24: "Upgrade Master (24)",
};
function checkAchievement(id) {
  meta.ach = meta.ach || {};
  if (meta.ach[id]) return;
  meta.ach[id] = true; meta.crowns += 2; saveMeta();
  toast(`🏆 Achievement: ${ACHIEVEMENTS[id]} (+2 crowns)`);
  tone(784, 0.2, "triangle", 0.16); setTimeout(() => tone(1175, 0.34, "triangle", 0.16), 150);
}
const DAILY_POOL = [
  { key: "kills", text: "Defeat 150 reds", target: 150 },
  { key: "waves", text: "Clear 6 waves", target: 6 },
  { key: "chests", text: "Open 3 chests", target: 3 },
  { key: "coins", text: "Earn 1200 coins", target: 1200 },
  { key: "builds", text: "Buy 8 pads/upgrades", target: 8 },
];
function dailyState() {
  const today = new Date().toISOString().slice(0, 10);
  if (!meta.daily || meta.daily.date !== today) {
    let seed = [...today].reduce((a, c) => a + c.charCodeAt(0) * 7, 0);
    const picks = [];
    const pool = [...DAILY_POOL];
    while (picks.length < 3) { seed = (seed * 31 + 17) % 997; picks.push(pool.splice(seed % pool.length, 1)[0]); }
    meta.daily = { date: today, picks: picks.map((p) => p.key), progress: {}, claimed: {} };
    saveMeta();
  }
  return meta.daily;
}
function bumpDaily(key, n) {
  const d = dailyState();
  if (!d.picks.includes(key)) return;
  d.progress[key] = (d.progress[key] || 0) + n;
  const def = DAILY_POOL.find((p) => p.key === key);
  if (d.progress[key] >= def.target && !d.claimed[key]) {
    d.claimed[key] = true; meta.crowns += 3;
    toast(`📅 Daily done: ${def.text} (+3 crowns)`);
  }
  saveMeta();
}

// ---------------- UI helpers ----------------
let toastT = null;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.hidden = true; }, 3400);
}
let bannerT = null;
function banner(msg) {
  const el = $("banner");
  el.textContent = msg; el.hidden = false;
  el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
  clearTimeout(bannerT);
  bannerT = setTimeout(() => { el.hidden = true; }, 1900);
}
function updateObjective() {
  const q = QUESTS[G.questIdx];
  $("objective").innerHTML = q
    ? `📜 <b>Quest:</b> ${q.text} <span style="color:#b96a00">(+${Math.round(q.reward * S.questMult)}●)</span>`
    : "📜 All quests done — endless glory awaits!";
}
function updateHUD() {
  G.coinsShown = Math.abs(G.coins - G.coinsShown) < 1 ? G.coins : G.coinsShown + (G.coins - G.coinsShown) * 0.18;
  $("coins").textContent = fmt(G.coinsShown);
  $("gems").textContent = G.gems;
  $("wave").textContent = Math.max(1, G.wave);
  const left = G.spawnQueue.length + enemies.filter((e) => !e.dying && !e.camp && e.type !== "golden").length;
  $("enemiesLeft").textContent = G.phase === "wave" ? left : "—";
  $("baseFill").style.width = clamp(KEEP.hp / KEEP.maxHp * 100, 0, 100) + "%";
  $("baseHp").textContent = `${Math.ceil(KEEP.hp)}/${Math.round(KEEP.maxHp)}`;
  $("heroLv").textContent = G.level;
  $("xpFill").style.width = clamp(G.xp / G.xpNext * 100, 0, 100) + "%";
  $("squadInfo").textContent = `🏹${squad.filter((a) => a.downT <= 0).length}/${squad.length} ${hero.downT > 0 ? "⏳"+Math.ceil(hero.downT)+"s" : hero.shieldT > 0 ? "🛡️"+Math.ceil(hero.shieldT)+"s" : "❤️"+Math.ceil(Math.max(0,hero.hp))}`;
  const comboEl = $("combo");
  if (G.combo >= 5 && G.time - G.comboT < 3.2) {
    comboEl.hidden = false;
    comboEl.innerHTML = `x${G.combo}<small>COMBO</small>`;
    comboEl.style.scale = 1 + Math.min(0.5, G.combo * 0.008);
  } else comboEl.hidden = true;
  const wt = $("waveTimer"), cw = $("callWave");
  if (!guideStep && G.phase === "prep" && G.mode === "playing") {
    wt.hidden = false;
    wt.innerHTML = `Wave ${G.wave + 1} in <b>${Math.ceil(G.phaseT)}s</b> — build & collect!`;
    cw.hidden = false;
    cw.innerHTML = `▶ Call wave early <b>+${Math.round(G.phaseT * 2.2 * S.earlyBonus)}●</b>`;
  } else { wt.hidden = true; cw.hidden = true; }
  // ability cooldown sweeps
  const rain = $("rainBtn"), rally = $("rallyBtn");
  const rainMax = 30 / S.abilityHaste, rallyMax = 45 / (S.abilityHaste * S.rallyHaste);
  rain.disabled = G.rainCd > 0;
  rally.disabled = G.rallyCd > 0;
  rain.querySelector("b").style.background = G.rainCd > 0
    ? `conic-gradient(rgba(0,0,0,.55) ${(G.rainCd / rainMax) * 360}deg, transparent 0deg)` : "";
  rally.querySelector("b").style.background = G.rallyCd > 0
    ? `conic-gradient(rgba(0,0,0,.55) ${(G.rallyCd / rallyMax) * 360}deg, transparent 0deg)` : "";
  rain.querySelector("span").innerHTML = G.rainCd > 0 ? `Rain<br/>${Math.ceil(G.rainCd)}s` : "Arrow<br/>Rain";
  rally.querySelector("span").innerHTML = G.rallyCd > 0 ? `Rally<br/>${Math.ceil(G.rallyCd)}s` : (G.rallyT > 0 ? "RALLYING!" : "Rally!");
  // upgrade dot when something affordable
  $("upgradeDot").hidden = !anyUpgradeAffordable();
}
function upgradeCost(catIdx, idx) {
  const tier = Math.floor(idx / 4);
  return Math.round((45 + idx * 16) * Math.pow(1.85, tier));
}
function upgradeUnlocked(cat, idx) {
  const ownedInCat = [...ownedUpgrades].filter((id) => id.startsWith(cat + ":")).length;
  return idx < 4 + ownedInCat; // bands open as you buy (plan §13)
}
function anyUpgradeAffordable() {
  for (const [cat, list] of Object.entries(UPGRADE_TREES))
    for (let i = 0; i < list.length; i++)
      if (!ownedUpgrades.has(`${cat}:${i}`) && upgradeUnlocked(cat, i) && G.coins >= upgradeCost(0, i)) return true;
  return false;
}
let upgradeTab = "Men";
function renderUpgrades() {
  $("upgradeCoins").innerHTML = `You carry <b>● ${fmt(G.coins)}</b> · 💎 ${G.gems} · ${ownedUpgrades.size}/96 upgrades owned`;
  $("upgradeTabs").innerHTML = Object.keys(UPGRADE_TREES).map((cat) => {
    const owned = [...ownedUpgrades].filter((id) => id.startsWith(cat + ":")).length;
    return `<button data-cat="${cat}" class="${cat === upgradeTab ? "on" : ""}">${cat} ${owned}/16</button>`;
  }).join("");
  for (const btn of $("upgradeTabs").querySelectorAll("button"))
    btn.onclick = () => { upgradeTab = btn.dataset.cat; tone(660, 0.07, "triangle", 0.08); renderUpgrades(); };
  $("upgradeGrid").innerHTML = UPGRADE_TREES[upgradeTab].map((u, i) => {
    const id = `${upgradeTab}:${i}`;
    const owned = ownedUpgrades.has(id);
    const unlocked = upgradeUnlocked(upgradeTab, i);
    const cost = upgradeCost(0, i);
    const cls = owned ? "owned" : !unlocked ? "locked" : G.coins < cost ? "poor" : "";
    const costText = owned ? "✓ OWNED" : !unlocked ? "🔒 Buy more in this tree" : `● ${cost}`;
    return `<button class="upg ${cls}" data-i="${i}"><span class="ico">${u[1]}</span><b>${u[0]}</b><span>${u[2]}</span><div class="cost">${costText}</div></button>`;
  }).join("");
  for (const btn of $("upgradeGrid").querySelectorAll(".upg")) {
    btn.onclick = () => {
      const i = +btn.dataset.i, id = `${upgradeTab}:${i}`, cost = upgradeCost(0, i);
      if (ownedUpgrades.has(id) || !upgradeUnlocked(upgradeTab, i)) return;
      if (G.coins < cost) { tone(180, 0.16, "square", 0.08, -60); toast(`Need ● ${cost} — go collect coins!`); return; }
      G.coins -= cost;
      ownedUpgrades.add(id);
      computeStats();
      bumpDaily("builds", 1);
      if (ownedUpgrades.size >= 24) checkAchievement("upg24");
      sfx.build(); buzz(35);
      toast(`${UPGRADE_TREES[upgradeTab][i][1]} ${UPGRADE_TREES[upgradeTab][i][0]} unlocked!`);
      renderUpgrades(); checkQuest();
    };
  }
}
function renderMeta() {
  const d = dailyState();
  const dailyHtml = d.picks.map((key) => {
    const def = DAILY_POOL.find((p) => p.key === key);
    const prog = Math.min(def.target, d.progress[key] || 0);
    return `${d.claimed[key] ? "✅" : "📅"} ${def.text} (${prog}/${def.target})`;
  }).join(" · ");
  const achCount = Object.keys(meta.ach || {}).length;
  $("metaInfo").innerHTML =
    `👑 <b>${meta.crowns} crowns</b> · Best wave <b>${meta.bestWave}</b> · 🏆 ${achCount}/${Object.keys(ACHIEVEMENTS).length}<br/><span style="font-size:13px">${dailyHtml}</span>`;
  $("metaShop").innerHTML = META_DEFS.map((m) => {
    const lv = metaLv(m.id), maxed = lv >= m.max, cost = m.cost(lv);
    return `<div class="metaItem"><b>${m.name} ${"★".repeat(lv)}${"☆".repeat(m.max - lv)}</b><span>${m.desc}</span>
      <button data-id="${m.id}" ${maxed || meta.crowns < cost ? "disabled" : ""}>${maxed ? "MAX" : `👑 ${cost}`}</button></div>`;
  }).join("");
  for (const btn of $("metaShop").querySelectorAll("button")) {
    btn.onclick = () => {
      const m = META_DEFS.find((x) => x.id === btn.dataset.id);
      const lv = metaLv(m.id), cost = m.cost(lv);
      if (lv >= m.max || meta.crowns < cost) return;
      meta.crowns -= cost; meta.levels[m.id] = lv + 1; saveMeta();
      sfx.build(); renderMeta();
    };
  }
}
function showChoice() {
  G.mode = "choice";
  $("choiceScreen").hidden = false;
  $("choiceTitle").textContent = G.phase === "prep" && G.wave > 0 ? `Wave ${G.wave} cleared!` : `Level ${G.level}!`;
  $("choiceSub").innerHTML = `Pick one blessing · 💎 ${G.gems} (reroll costs 1 gem — tap title)`;
  const picks = [];
  const pool = [...BLESSINGS];
  while (picks.length < 3) picks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  $("choiceCards").innerHTML = picks.map((b, i) => {
    const owned = blessingCounts[b[0]] || 0;
    return `<button class="choice" data-i="${i}"><span class="ico">${b[1]}</span><span><b>${b[0]}${owned ? ` ×${owned}` : ""}</b><span>${b[2]}</span></span></button>`;
  }).join("");
  for (const btn of $("choiceCards").querySelectorAll(".choice")) {
    btn.onclick = () => {
      const b = picks[+btn.dataset.i];
      blessingCounts[b[0]] = (blessingCounts[b[0]] || 0) + 1;
      computeStats();
      $("choiceScreen").hidden = true;
      G.mode = "playing";
      toast(`${b[1]} ${b[0]}!`);
      sfx.level(); buzz(40);
      burst(hero.x, 2.2, hero.z, 0xb98aff, 36, 5, 6, 1.2);
    };
  }
  $("choiceTitle").onclick = () => {
    if (G.gems >= 1) { G.gems--; tone(990, 0.12, "triangle", 0.12); showChoice(); }
    else toast("Need 1 gem to reroll (chests drop gems)");
  };
}

// ---------------- run flow ----------------
function clearEntities() {
  resetKingAttack();
  hero.mesh.userData.oneShotUntil=0;
  for (const e of enemies) scene.remove(e.mesh);
  for (const a of squad) scene.remove(a.mesh);
  for (const c of chests) scene.remove(c.mesh);
  for (const p of pickups) { p.active = false; p.mesh.visible = false; }
  for (const p of projectiles) { p.active = false; p.mesh.visible = false; }
  if (boulderRef) { scene.remove(boulderRef.mesh); boulderRef = null; }
  enemies = []; squad = []; chests = []; pickups = []; projectiles = [];
  bossRef = null; $("bossBar").hidden = true;
}
let guideStep = 0;
const lessons = [
  null,
  ["Move your king", "Drag on the ground or use WASD. Follow the gold arrow to the archer pad."],
  ["Recruit an archer", "Stand on +1 Archer under the bouncing arrow until you spend 25 coins."],
  ["Defend the Keep", "Your king shoots at range and swings up close. Tap the compass to pause and see the map."]
];
function showLesson(step) {
  guideStep = step;
  $("hud").classList.toggle("guiding", !!step);
  $("guide").hidden = !step;
  $("upgradeBtn").disabled = !!step;
  if (!step) return;
  $("guideTitle").textContent = step + " / 3  ·  " + lessons[step][0];
  $("guideHint").textContent = lessons[step][1];
  $("guideDone").textContent = step === 3 ? "Finish" : "Skip";
}
function updateLesson() {
  if (guideStep === 1 && Math.hypot(hero.x+16,hero.z) > 1) showLesson(2);
  if (guideStep === 2 && pads.find(p=>p.id==="recruit").level) showLesson(3);
}
$("guideDone").onclick = () => {
  if (!guideStep || G.mode !== "playing") return;
  meta.guideSeen = true;
  saveMeta();
  showLesson(0);
  updateHUD();
};
function startRun(tutorial = false) {
  showLesson(tutorial ? 1 : 0);
  hero.vx = hero.vz = 0;
  audio();
  clearEntities();
  ownedUpgrades.clear();
  for (const k of Object.keys(blessingCounts)) delete blessingCounts[k];
  Object.assign(G, {
    mode: "playing", wave: 0, phase: "prep", phaseT: 14, spawnQueue: [],
    coins: 30 + metaLv("purse") * 25, coinsShown: 0, gems: 0, kills: 0, kingKills: 0,
    chestsOpened: 0, combo: 0, bestCombo: 0, xp: 0, level: 1, xpNext: 30,
    rainCd: 0, rallyCd: 0, rallyT: 0, speedMult: 1, questIdx: 0, giantSlain: false,
    comebackUsed: false, lastStandUsed: false, reviveUsed: false,
    pendingChoice: 0, totalEarned: 0, goldenT: 40, startedAt: performance.now(),
    ffUnlocked: metaLv("ff") > 0,
  });
  G.coinsShown = G.coins;
  $("speedBtn").hidden = !G.ffUnlocked;
  $("speedBtn").textContent = "x2";
  for (const g of GATES) {
    g.maxHp = (g.id === "E" ? 420 : 340) * (1 + metaLv("walls") * 0.2);
    g.hp = g.maxHp; g.alive = true;
    g.doorL.visible = g.doorR.visible = true;
    g.doorL.rotation.set(0, 0, 0); g.doorR.rotation.set(0, 0, 0);

    g.mesh.position.set(g.x, 0, g.z);
  }
  KEEP.maxHp = 900 * (1 + metaLv("walls") * 0.2); KEEP.hp = KEEP.maxHp;
  createPads();
  computeStats();
  hero.x = -16; hero.z = 0; hero.angle = Math.PI / 2; hero.hp = S.heroHp; hero.maxHp = S.heroHp;
  hero.life++; hero.downT = hero.shieldT = hero.hurtT = 0; hero.mesh.rotation.x = 0;
  const startArchers = 3 + metaLv("squad");
  for (let i = 0; i < startArchers; i++) {
    const slot = formationSlot(i);
    addArcher(slot.x, slot.z);
  }
  spawnCamp(1);
  meta.runs++; saveMeta();
  $("startScreen").hidden = true;
  $("endScreen").hidden = true;
  $("hud").hidden = false;
  $("abilities").hidden = false;
  if (!tutorial) banner("DEFEND THE KEEP!");
  updateObjective();
  updateHUD();
}
function endRun(won) {
  if (G.mode === "over") return;
  G.mode = "over";
  resetKingAttack();
  G.slowMo = 0.9; addShake(0.8); buzz(200);
  burst(KEEP.x, 5, KEEP.z, 0xff8a3a, 90, 8, 8, 1.7);
  noiseBurst(0.9, 0.3, 240);
  const crownsEarned = Math.max(1, Math.floor(G.wave * 0.9) + Math.floor(G.kills / 90));
  meta.crowns += crownsEarned;
  meta.bestWave = Math.max(meta.bestWave, G.wave);
  saveMeta();
  const nextMeta = META_DEFS.find((m) => metaLv(m.id) < m.max && meta.crowns >= m.cost(metaLv(m.id)));
  setTimeout(() => {
    $("endTitle").textContent = won ? "🏆 The kingdom stands!" : "The Keep has fallen";
    $("endSub").textContent = nextMeta
      ? `You can now afford ${nextMeta.name} in the crown shop — next run starts stronger!`
      : G.wave >= meta.bestWave ? "New best wave! One more run?" : `Best wave: ${meta.bestWave}. One more run?`;
    $("endStats").innerHTML = [
      [G.wave, "Waves held"], [fmt(G.kills), "Reds defeated"],
      [fmt(G.kingKills), "King’s final blows"], [G.level, "King level"],
      [`x${G.bestCombo}`, "Best combo"], [G.chestsOpened, "Chests opened"],
      [fmt(G.totalEarned), "Coins earned"], [`👑 +${crownsEarned}`, "Crowns earned"],
    ].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
    $("endScreen").hidden = false;
    $("hud").hidden = true; $("abilities").hidden = true;
  }, 1400);
}
function toMenu() {
  showLesson(0);
  G.mode = "menu";
  clearEntities();
  createPads();
  computeStats();
  hero.x = -16; hero.z = 0; hero.mesh.rotation.x = 0;
  for (let i = 0; i < 4; i++) { const s = formationSlot(i); addArcher(s.x, s.z); }
  $("endScreen").hidden = true;
  $("pauseScreen").hidden = true;
  $("hud").hidden = true; $("abilities").hidden = true;
  $("startScreen").hidden = false;
  renderMeta();
}

// ---------------- main update ----------------
let villagersInit = false;
function initVillagers() {
  if (villagersInit) return; villagersInit = true;
  const spots = [[-26, -6], [-14, 8], [-20, 15], [-10, -9], [-27, 5]];
  for (const [x, z] of spots) {
    let m = makeCharacter("villager", 1.8);
    if (m) {
      selectVariant(m, "villager", villagers.length % 3);
    } else {
      m = makePerson({ tunic: [0xe8a33a, 0x7ab648, 0xc95a8a, 0x54b8e8, 0xe8d44a][villagers.length % 5], scale: 0.95 });
    }
    m.position.set(x, 0, z); scene.add(m);
    villagers.push({ mesh: m, x, z, tx: x, tz: z, t: rand(1, 4), angle: rand(0, 6) });
  }
}
let wallArcherMeshes = [];
function updateHeroSquad(dt) {
  hero.shieldT = Math.max(0, hero.shieldT - dt);
  // input vector
  let ix = input.x, iz = input.z;
  const k = input.keys;
  if (k["a"] || k["arrowleft"]) ix -= 1;
  if (k["d"] || k["arrowright"]) ix += 1;
  if (k["w"] || k["arrowup"]) iz -= 1;
  if (k["s"] || k["arrowdown"]) iz += 1;
  const il = Math.hypot(ix, iz);
  if (il > 1) { ix /= il; iz /= il; }
  // screen-relative: gameplay camera sits south-east of the hero
  // (updateCamera offset +back,+back) looking north-west, so
  // screen right = (+X,-Z)/sqrt2 and screen down = (+X,+Z)/sqrt2.
  const wx = 0.7071 * (ix + iz), wz = 0.7071 * (-ix + iz);
  if (hero.downT > 0) {
    hero.downT -= dt;
    if (hero.downT <= 0) {
      respawnKing();
      hero.mesh.rotation.x = 0;
      if (hero.mesh.userData.mixer) { hero.mesh.userData.oneShotUntil = 0; playClip(hero.mesh, "Celebrate", false); }
      burst(hero.x, 2, hero.z, 0x7ee7ff, 30, 4, 5, 1.1);
      toast("Full health · Shielded for 4s");
    }
  } else {
    const tilt = Math.hypot(wx, wz);
    const speed = S.heroSpeed * (G.rallyT > 0 ? 1.18 : 1) * (tilt > 0.92 ? 1.14 : 1);
    const accel = tilt > 0.05 ? 13 : 16; // start fast, stop faster
    hero.vx = lerp(hero.vx, wx * speed, clamp(dt * accel, 0, 1));
    hero.vz = lerp(hero.vz, wz * speed, clamp(dt * accel, 0, 1));
    hero.x += hero.vx * dt; hero.z += hero.vz * dt;
    collideWalls(hero, 0.62);
    const sp = Math.hypot(hero.vx, hero.vz);
    if (sp > 0.7) {
      const targetAngle = Math.atan2(hero.vx, hero.vz);
      let da = targetAngle - hero.angle;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      hero.angle += da * clamp(dt * 11, 0, 1);
      hero.stackLean = lerp(hero.stackLean, clamp(-da * 1.4, -0.65, 0.65), dt * 6);
      if (Math.random() < dt * sp * 1.5) burst(hero.x, 0.18, hero.z, 0xd9c9a8, 1, 0.7, 0.9, 0.8);
    } else {
      hero.stackLean = lerp(hero.stackLean, Math.sin(G.time * 3.2) * 0.07, dt * 5);
    }
    hero.mesh.position.set(hero.x, 0, hero.z);
    updateKingAttack(dt,sp);
    hero.hp = Math.min(S.heroHp, hero.hp + S.heroRegen * dt);
  }
  hero.hurtT = Math.max(0, hero.hurtT - dt);
  setBar(hero.bar, hero.hp / S.heroHp);
  updateCoinStack(dt);

  // squad follow + shoot
  const rallyRate = G.rallyT > 0 ? 1 + 0.6 * S.rallyPower : 1;
  for (let i = squad.length - 1; i >= 0; i--) {
    const a = squad[i];
    if (a.temp > 0) {
      a.temp -= dt;
      if (a.temp <= 0) { burst(a.x, 1.6, a.z, 0x7ee7ff, 16, 3, 4, 1); scene.remove(a.mesh); squad.splice(i, 1); continue; }
    }
    if (a.downT > 0) {
      a.downT -= dt;
      if (a.downT <= 0) {
        a.x = -19 + rand(-1.5, 1.5); a.z = -7 + rand(-1.5, 1.5);
        a.hp = a.maxHp; a.mesh.rotation.x = 0;
        if (a.mesh.userData.mixer) { a.mesh.userData.oneShotUntil = 0; playClip(a.mesh, "Idle", true); }
        burst(a.x, 1.6, a.z, 0x58e02e, 16, 3, 4, 1);
      }
      a.mesh.position.set(a.x, 0, a.z);
      if (a.mesh.userData.mixer) a.mesh.userData.mixer.update(dt);
      continue;
    }
    const slot = formationSlot(i);
    const dx = slot.x - a.x, dz = slot.z - a.z, d = Math.hypot(dx, dz);
    let moving = 0;
    if (d > 9) { a.x = slot.x; a.z = slot.z; }
    else if (d > 0.35) {
      const sp = Math.min(S.squadSpeed * (1 + d * 0.14) * (G.rallyT > 0 ? 1.2 : 1), d / Math.max(dt, 0.001));
      a.x += (dx / d) * sp * dt; a.z += (dz / d) * sp * dt;
      moving = sp;
      a.angle = Math.atan2(dx, dz);
    }
    collideWalls(a, 0.45);
    a.cd -= dt;
    const target = nearestEnemy(a.x, a.z, S.archerRange);
    if (target) {
      a.angle = Math.atan2(target.x - a.x, target.z - a.z);
      if (a.cd <= 0) {
        a.cd = S.archerRate / (S.auraRate * rallyRate) * rand(0.9, 1.1);
        a.attackT = 0;
        const dmg = S.archerDmg * S.auraDmg * (G.rallyT > 0 ? 1.15 : 1);
        setTimeout(() => { if (a.downT <= 0 && target.hp > 0 && squad.includes(a) && enemies.includes(target)) shootArrow(a.x, 1.75, a.z, target, dmg); }, 240);
      }
    }
    if (a.attackT >= 0) { a.attackT += dt * 2.6; if (a.attackT > 1) a.attackT = -1; }
    if (a.popT > 0) { a.popT -= dt; const s = 1 + Math.sin(clamp(a.popT / 0.4, 0, 1) * Math.PI) * 0.22; a.mesh.scale.set(s, 2 - s, s); }
    else a.mesh.scale.setScalar(1);
    a.mesh.position.set(a.x, 0, a.z);
    let da = a.angle - a.mesh.rotation.y;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    a.mesh.rotation.y += da * clamp(dt * 10, 0, 1);
    animatePerson(a.mesh, dt, moving, G.time + i, a.attackT);
    setBar(a.bar, a.hp / a.maxHp);
  }
  if (squad.length >= 12) checkAchievement("squad12");
  // wall archers upgrade
  if (S.wallArchers > 0 && wallArcherMeshes.length === 0) {
    for (let i = 0; i < 2; i++) {
      const m = makeCharacter("archer", 1.8) || makePerson({ tunic: C.blue, bow: true, hood: C.blueDark, scale: 0.95 });
      m.position.set(BASE.x1, 2.75, i === 0 ? -6.5 : 6.5);
      m.rotation.y = Math.PI / 2; scene.add(m);
      wallArcherMeshes.push({ mesh: m, x: BASE.x1, z: i === 0 ? -6.5 : 6.5, cd: rand(0, 0.5), attackT: -1 });
    }
  }
  for (const wa of wallArcherMeshes) {
    wa.cd -= dt;
    const target = nearestEnemy(wa.x, wa.z, S.archerRange + 2);
    if (target && wa.cd <= 0) {
      wa.cd = S.archerRate; wa.attackT = 0;
      setTimeout(() => { if (target.hp > 0) shootArrow(wa.x, 4.4, wa.z, target, S.archerDmg); }, 240);
    }
    if (wa.attackT >= 0) { wa.attackT += dt * 2.6; if (wa.attackT > 1) wa.attackT = -1; }
    animatePerson(wa.mesh, dt, 0, G.time, wa.attackT);
  }
}
function updateTowers(dt) {
  for (const tw of towers) {
    tw.cd -= dt;
    const range = S.towerRange + tw.level * 0.7;
    const target = nearestEnemy(tw.x, tw.z, range, S.towerTargetHeal > 0);
    const topY = tw.mesh.userData.topY;
    if (tw.mesh.userData.aimNode && target) {
      const want = Math.atan2(target.x - tw.x, target.z - tw.z);
      let da = want - tw.mesh.userData.aimNode.rotation.y;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      tw.mesh.userData.aimNode.rotation.y += da * clamp(dt * 6, 0, 1);
      if (tw.mesh.userData.barrel) {
        const dist = Math.hypot(target.x - tw.x, target.z - tw.z);
        tw.mesh.userData.barrel.rotation.x = clamp(-0.32 + dist * 0.012, -0.35, 0.25);
      }
    }
    if (tw.popT > 0 || tw.pad.popT > 0) { /* handled in pads */ }
    if (target && tw.cd <= 0) {
      const baseDmg = S.archerDmg * S.towerDmg * (1 + (tw.level - 1) * 0.45);
      if (tw.type === "arrow") {
        tw.cd = S.archerRate / S.towerRate * 1.15;
        const n = Math.min(6, S.towerArchers + tw.level - 1);
        for (let i = 0; i < n; i++) {
          setTimeout(() => {
            const t = nearestEnemy(tw.x, tw.z, range + 2, S.towerTargetHeal > 0) || target;
            if (t.hp > 0) shootArrow(tw.x + rand(-1, 1), topY, tw.z + rand(-1, 1), t, baseDmg, { fromTower: true, crit: S.towerCrit });
          }, i * 90);
        }
      } else if (tw.type === "frost") {
        tw.cd = 1.5 / S.towerRate;
        fireProjectile({ x: tw.x, y: topY + 0.8, z: tw.z, target, tx: target.x, tz: target.z, ty: 1.1, dmg: baseDmg * 0.55, kind: "bolt", splash: 3.6 + tw.level * 0.4, fromTower: true, speed: 21, arc: 2.2 });
        target.slowT = Math.max(target.slowT, 1.6); target.slowAmt = Math.max(target.slowAmt, S.frostSlow);
        burst(target.x, 1.5, target.z, 0xaee9ff, 12, 3, 3.4, 1);
      } else if (tw.type === "cannon") {
        tw.cd = 2.7 / S.towerRate;
        fireProjectile({ x: tw.x, y: topY + 0.4, z: tw.z, target, tx: target.x, tz: target.z, ty: 0.5, dmg: baseDmg * 3.4, kind: "shell", splash: (3.1 + tw.level * 0.35) * S.splash, fromTower: true, speed: 17, arc: 4.6 });
        noiseBurst(0.22, 0.15, 380); addShake(0.1);
        burst(tw.x, topY + 0.6, tw.z, 0xffc98a, 10, 2.6, 2.2, 1.1);
      } else if (tw.type === "ballista") {
        tw.cd = 2.1 / S.towerRate;
        shootArrow(tw.x, topY + 0.4, tw.z, target, baseDmg * 3.1, { fromTower: true, kind: "bolt", pierce: 99, speed: 38, noMulti: true });
        noiseBurst(0.12, 0.12, 900);
      }
      tw.attackT = 0;
    }
    if (tw.attackT >= 0) { tw.attackT += dt * 2.6; if (tw.attackT > 1) tw.attackT = -1; }
    for (const a of tw.mesh.userData.archers) animatePerson(a, dt, 0, G.time, tw.attackT);
    setBar(tw.bar, tw.hp / tw.maxHp);
    if (S.autoRepair > 0) tw.hp = Math.min(tw.maxHp, tw.hp + S.autoRepair * dt);
  }
  if (towers.length >= 5) checkAchievement("towers5");
}
let padToastT = 0;
function updatePads(dt) {
  padToastT = Math.max(0, padToastT - dt);
  const goal = questGoal();
  for (const pad of pads) {
    const locked = G.wave < (pad.def.unlockWave || 0);
    const maxed = pad.level >= pad.def.max;
    const cost = padCost(pad);
    const remaining = cost - pad.paid;
    const permitted = !guideStep || (pad.id === "recruit" && !pad.level);
    pad.arrow.visible = permitted && !locked && !maxed && (goal ? goal === pad : G.coins >= remaining) && G.mode === "playing";
    if (pad.padTopMat) pad.padTopMat.color.set(locked ? 0x9aa0a8 : maxed ? 0xa8e6a1 : G.coins >= remaining ? 0x68da45 : 0xe7c48c);
    if (pad.arrow.visible) pad.arrow.position.y = 4.35 + Math.sin(G.time * 4.2) * 0.32;
    pad.fill.scale.setScalar(Math.max(0.001, Math.sqrt(clamp(pad.paid / cost, 0, 1))));
    pad.label.position.y = 2.75 + Math.sin(G.time * 2 + pad.x) * 0.09;
    if (pad.popT > 0) {
      pad.popT -= dt;
      const k = 1 - clamp(pad.popT / 0.45, 0, 1);
      const s = 0.2 + 0.8 * (1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)); // back-out-ish
      if (pad.structure) pad.structure.scale.setScalar(clamp(s, 0.2, 1.12));
      if (pad.popT <= 0 && pad.structure) pad.structure.scale.setScalar(1);
    }
    // mine passive pile
    if (pad.def.kind === "mine" && pad.level > 0) {
      pad.minePile = Math.min(S.mineCap * pad.level, pad.minePile + dt * 1.15 * S.mineRate * pad.level * (1 + G.wave * 0.05));
      if (pad.minePile >= 6 && Math.hypot(hero.x - pad.x, hero.z - pad.z) < 3.4) {
        const take = Math.floor(pad.minePile); pad.minePile -= take;
        dropCoins(pad.x + 2.5, pad.z + 1, take);
        floater(pad.x, 3.4, pad.z, `⛏️ +${take}`, "coin", 22);
        coinSfx();
      }
    }
    // spending pour
    const near = Math.hypot(hero.x - pad.x, hero.z - pad.z) < 2.45 && hero.downT <= 0;
    if (near && permitted && !locked && !maxed && G.coins > 0 && G.mode === "playing") {
      if (pad.def.kind === "recruit" && squad.filter((a) => !a.temp).length >= S.squadCap) {
        if (padToastT <= 0) { toast(`Squad full (${S.squadCap})! Bigger Squad upgrade raises the cap.`); padToastT = 4; }
        continue;
      }
      pad.spendT += dt * clamp(cost / 1.9, 9, 65);
      while (pad.spendT >= 1 && G.coins > 0 && pad.paid < cost) {
        pad.spendT -= 1;
        G.coins--; pad.paid++;
        spendSfx(pad.paid / cost);
        spawnPickup({
          mode: "fly", value: 1, x: hero.x, y: 2.6, z: hero.z, tx: pad.x, tz: pad.z,
          onArrive: () => burst(pad.x, 0.7, pad.z, 0xffd83d, 2, 1.4, 2, 0.8),
        });
        if (pad.paid % 5 === 0) drawPadLabel(pad);
      }
      if (pad.paid >= cost) {
        bumpDaily("builds", 1);
        completePad(pad);
      }
    }
    const labelKey = `${locked}|${maxed}|${cost}|${Math.ceil(remaining / 5)}|${pad.level}|${G.wave}`;
    if (pad.labelKey !== labelKey) { pad.labelKey = labelKey; drawPadLabel(pad); }
  }
}
function updatePickups(dt) {
  coinStreakT -= dt;
  if (coinStreakT <= 0) coinStreak = 0;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    p.t += dt;
    if (p.mode === "fly") {
      const k = clamp(p.t / 0.42, 0, 1);
      p.x = lerp(p.sx, p.tx, k); p.z = lerp(p.sz, p.tz, k);
      p.y = lerp(p.sy, 0.7, k) + Math.sin(k * Math.PI) * 1.5;
      if (k >= 1) {
        p.active = false; p.mesh.visible = false; pickups.splice(i, 1);
        if (p.onArrive) p.onArrive();
        continue;
      }
    } else {
      if (p.y > 0.42 || p.vy > 0) {
        p.vy -= 15 * dt;
        p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
        if (p.y < 0.42) { p.y = 0.42; p.vy = Math.abs(p.vy) * 0.42; p.vx *= 0.6; p.vz *= 0.6; if (Math.abs(p.vy) < 0.8) p.vy = 0; }
      }
      const dx = hero.x - p.x, dz = hero.z - p.z, d = Math.hypot(dx, dz);
      if (hero.downT <= 0 && d < S.magnet && p.t > 0.22) {
        const pull = 15 * dt;
        p.x += (dx / Math.max(d, 0.01)) * pull;
        p.z += (dz / Math.max(d, 0.01)) * pull;
        p.y = lerp(p.y, 2.3, dt * 7);
      }
      if (hero.downT <= 0 && d < 1.05 && p.t > 0.18) {
        p.active = false; p.mesh.visible = false; pickups.splice(i, 1);
        if (p.kind === "gem") {
          G.gems += p.value;
          floater(hero.x, 3.1, hero.z, `+${p.value} 💎`, "coin", 22);
          tone(1319, 0.22, "triangle", 0.13);
        } else {
          G.coins += p.value; G.totalEarned += p.value;
          bumpDaily("coins", p.value);
          coinSfx();
          if (p.value >= 5) floater(hero.x, 3.0, hero.z, `+${p.value}`, "coin", 20);
          if (G.coins >= 500) checkAchievement("rich");
        }
        continue;
      }
      if (p.t > 26) { p.active = false; p.mesh.visible = false; pickups.splice(i, 1); continue; }
    }
    p.mesh.position.set(p.x, p.y, p.z);
    p.mesh.rotation.y += dt * 5.5;
    p.mesh.rotation.x = p.mode === "fly" ? p.t * 11 : 0.5;
  }
}
function updateChests(dt) {
  for (const c of chests) {
    c.t += dt;
    c.mesh.position.y = Math.abs(Math.sin(c.t * 2.6)) * 0.16;
    c.mesh.rotation.y += dt * (chestOpening?.chest === c ? 0 : 0.7);
    if (c.lid) c.lid.rotation.x = lerp(c.lid.rotation.x, c.lidTarget || 0, clamp(dt * 7, 0, 1));
    c.beam.material.opacity = 0.22 + Math.sin(c.t * 4) * 0.1;
    if (Math.random() < dt * 7) burst(c.x + rand(-0.8, 0.8), 1.6, c.z + rand(-0.8, 0.8), 0xffd83d, 1, 0.5, 1.8, 0.85, -1.5);
    if (G.mode === "playing" && hero.downT <= 0 && Math.hypot(hero.x - c.x, hero.z - c.z) < 2.7) {
      openChest(c);
      break;
    }
  }
}
function updateTimers(dt) {
  G.rainCd = Math.max(0, G.rainCd - dt);
  G.rallyCd = Math.max(0, G.rallyCd - dt);
  G.rallyT = Math.max(0, G.rallyT - dt);
  if (S.interest > 0 && G.coins > 20) {
    G.interestT += dt;
    if (G.interestT >= 10) {
      G.interestT = 0;
      const gain = Math.max(1, Math.floor(G.coins * S.interest));
      G.coins += gain;
      floater(hero.x, 3.3, hero.z, `🏦 +${gain} interest`, "coin", 19);
    }
  }
  if (S.tax >= 6) {
    G.taxT += dt;
    if (G.taxT >= 20) { G.taxT = 0; dropCoins(KEEP.x + 5, KEEP.z, S.tax + G.wave); toast("🧾 Tax tribute arrived at the Keep!"); }
  }
  if (S.meteor > 0 && G.phase === "wave") {
    G.meteorT -= dt;
    if (G.meteorT <= 0) {
      G.meteorT = S.lightning > 1 ? 11 : 18;
      const t = nearestEnemy(hero.x, hero.z, 42);
      if (t) {
        const p = fireProjectile({ x: t.x - 9, y: 19, z: t.z - 9, tx: t.x, tz: t.z, ty: 0.4, dmg: (60 + G.wave * 9) * S.rainDmg, kind: "shell", splash: 4.6, speed: 26, arc: 1 });
        toast("☄️ Meteor!");
      }
    }
  }
  if (S.lightning > 0 && G.phase === "wave") {
    G.lightningT -= dt;
    if (G.lightningT <= 0) {
      G.lightningT = S.lightning > 1 ? 4.2 : 7;
      const t = nearestEnemy(hero.x, hero.z, 40);
      if (t) {
        burst(t.x, 3.2, t.z, 0xfff27a, 26, 2.4, 5.5, 1.2, -3);
        noiseBurst(0.28, 0.2, 2400); addShake(0.2);
        floater(t.x, 4.2, t.z, "🌩️", "crit", 26);
        damageEnemy(t, (45 + G.wave * 7) * S.rainDmg, { noCrit: true });
        t.stunT = Math.max(t.stunT, 0.7);
      }
    }
  }
  if (G.phase === "wave") {
    G.goldenT -= dt;
    if (G.goldenT <= 0) {
      G.goldenT = rand(38, 62);
      const lane = ["E", "N", "S"][Math.floor(Math.random() * 3)];
      const e = spawnEnemy("golden", lane);
      e.x = lane === "E" ? 40 : lane === "N" ? -30 : 24;
      e.z = lane === "E" ? rand(-16, 16) : lane === "N" ? -38 : 36;
      toast("👺 A GOLDEN GOBLIN! Chase it before it escapes!");
      tone(1175, 0.24, "triangle", 0.15);
    }
  }
  // auto-repair gates/keep
  if (S.autoRepair > 0) {
    KEEP.hp = Math.min(KEEP.maxHp, KEEP.hp + S.autoRepair * dt);
    for (const g of GATES) if (g.alive) g.hp = Math.min(g.maxHp, g.hp + S.autoRepair * dt);
  }
  updateGateDoors(dt);
  if (G.bestCombo >= 50) checkAchievement("combo50");
}
function updateWaveFlow(dt) {
  if (guideStep) return;
  if (G.phase === "prep") {
    G.phaseT -= dt;
    if (G.phaseT <= 0) startWave(false);
  } else if (G.phase === "wave") {
    if (G.spawnQueue.length > 0) {
      G.spawnT -= dt;
      if (G.spawnT <= 0) {
        G.spawnT = Math.max(0.34, 1.12 - G.wave * 0.045);
        const item = G.spawnQueue.shift();
        spawnEnemy(item.type, item.lane);
        if (G.wave >= 8 && G.spawnQueue.length > 6 && Math.random() < 0.5) {
          const item2 = G.spawnQueue.shift();
          spawnEnemy(item2.type, item2.lane);
        }
      }
    } else if (!enemies.some((e) => !e.dying && !e.camp && e.type !== "golden")) {
      waveCleared();
    }
  }
  if (G.pendingChoice > 0 && G.mode === "playing") {
    G.pendingChoice--;
    showChoice();
  }
  // camp respawns stronger every 3 waves
  if (campRef?.cleared && G.phase === "prep" && G.wave > 0 && G.wave % 3 === 0 && campRef.respawnWave !== G.wave) {
    campRef.respawnWave = G.wave;
    spawnCamp(Math.min(3, campRef.level + 1));
    toast("🏛️ New reds occupy the Ruins — another chest awaits!");
  }
}
function updateAmbient(dt) {
  for (const sp of spinners) {
    if (sp.speed) sp.obj.rotation.y += dt * sp.speed;
    if (sp.bob) sp.obj.position.y = sp.baseY + Math.sin(G.time * 2.2 + sp.baseY * 7) * sp.bob;
    if (sp.nod) sp.obj.rotation.x = Math.sin(G.time * 1.6) * 0.14;
  }
  for (const s of swayers) {
    if (s.flag) s.obj.rotation.y = Math.sin(G.time * 3.4 + s.phase) * s.amp;
    else s.obj.rotation.z = Math.sin(G.time * 1.1 + s.phase) * s.amp;
  }
  for (const f of torches) {
    const sc = 1 + Math.sin(G.time * 11 + f.position.x * 7 + f.position.z * 3) * 0.16;
    f.scale.set(sc, 1 + Math.cos(G.time * 13 + f.position.z) * 0.2, sc);
  }
  for (const c of clouds) {
    c.position.x += dt * 0.85;
    if (c.position.x > 95) c.position.x = -75;
  }
  for (const b of birds) {
    const u = b.userData, a = G.time * u.sp + u.ph;
    b.position.set(Math.cos(a) * u.r + 4, u.h + Math.sin(G.time * 0.7 + u.ph) * 1.2, Math.sin(a) * u.r);
    b.rotation.y = -a;
    const flap = Math.sin(G.time * 9 + u.ph) * 0.65;
    u.w1.rotation.z = flap; u.w2.rotation.z = -flap;
  }
  if (forgeHammer) forgeHammer.rotation.x = Math.max(0, Math.sin(G.time * 3.6)) * -0.85;
  if (mineCart) mineCart.position.x = (mineCart.userData.baseX ?? 2.8) + Math.sin(G.time * 0.55) * 0.8;
  for (const v of villagers) {
    v.t -= dt;
    if (v.t <= 0) {
      v.t = rand(2.5, 6);
      v.tx = clamp(v.x + rand(-7, 7), BASE.x0 + 3, BASE.x1 - 3);
      v.tz = clamp(v.z + rand(-7, 7), BASE.z0 + 3, BASE.z1 - 3);
    }
    const dx = v.tx - v.x, dz = v.tz - v.z, d = Math.hypot(dx, dz);
    let moving = 0;
    if (d > 0.4) {
      v.x += (dx / d) * 1.7 * dt; v.z += (dz / d) * 1.7 * dt;
      moving = 1.7; v.angle = Math.atan2(dx, dz);
    }
    v.mesh.position.set(v.x, 0, v.z);
    v.mesh.rotation.y = v.angle;
    animatePerson(v.mesh, dt, moving, G.time);
    if (Math.hypot(hero.x - v.x, hero.z - v.z) < 4.5 && moving === 0) {
      if (v.mesh.userData.mixer) {
        if (G.time >= (v.mesh.userData.oneShotUntil || 0)) playClip(v.mesh, "Wave", false);
      } else if (v.mesh.userData.parts.armR) {
        v.mesh.userData.parts.armR.rotation.x = -2.6 + Math.sin(G.time * 7) * 0.45;
      }
    }
  }
}
const camTarget = new T.Vector3(-16, 0, 0);
function updateCamera(dt) {
  let tx, tz;
  if (G.mode === "menu") {
    const a = G.time * 0.07;
    tx = -14 + Math.cos(a) * 7; tz = Math.sin(a) * 7;
  } else {
    tx = hero.x + hero.vx * 0.48; tz = hero.z + hero.vz * 0.48;
  }
  camTarget.x = lerp(camTarget.x, tx, clamp(dt * 5.2, 0, 1));
  camTarget.z = lerp(camTarget.z, tz, clamp(dt * 5.2, 0, 1));
  const portrait = innerHeight > innerWidth;
  const back = portrait ? 25 : 20.5, height = portrait ? 31 : 26;
  G.shake = Math.max(0, G.shake - dt * 2.4);
  const sh = G.shake * G.shake;
  const shx = (Math.random() - 0.5) * sh * 1.5, shy = (Math.random() - 0.5) * sh * 1.1;
  camera.position.set(camTarget.x + back + shx, height + shy, camTarget.z + back);
  camera.lookAt(camTarget.x + shx * 0.4, 0.6, camTarget.z);
  sun.position.set(camTarget.x + 24, 38, camTarget.z + 12);
  sun.target.position.set(camTarget.x, 0, camTarget.z);
}
let minimapT = 0;
// Match the SE camera: screen right is +X,-Z and screen down is +X,+Z.
function mapPoint(x,z){
  return [240+(x-8-z)*1.93,162+(x-8+z)*1.28];
}
function paintRealm(cv,large){
  const ctx=cv.getContext("2d");
  ctx.save();
  ctx.scale(cv.width/480,cv.height/324);
  ctx.fillStyle="#12353a";ctx.fillRect(0,0,480,324);
  function path(points,fill,line,width=1){
    ctx.beginPath();
    points.forEach(([x,z],i)=>ctx[i?"lineTo":"moveTo"](...mapPoint(x,z)));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke();}
  }
  const zone=(x,z,w,h,color,edge)=>path([[x,z],[x+w,z],[x+w,z+h],[x,z+h]],color,edge,large?3:6);
  const dot=(p,r,color,edge)=>{
    ctx.beginPath();ctx.arc(...mapPoint(p.x,p.z),r,0,Math.PI*2);
    if(color){ctx.fillStyle=color;ctx.fill();}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=large?2.4:5;ctx.stroke();}
  };
  ctx.lineJoin=ctx.lineCap="round";
  zone(-58,-47,132,94,"#508453","#dbbc74");
  zone(-56,-45,46,23,"#215840");
  zone(39,-36,26,20,"#787e8f");
  zone(-8,23,29,20,"#b28360");
  zone(-34,-20,32,40,"#c58b52","#63351e");
  for(const route of [[[-28,0],[69,0]],[[-18,-45],[-18,20],[12,44]]])
    path(route,null,"#f6d395",large?7:10);
  for(const g of GATES)dot(g,large?5:8,g.alive?"#8dff86":"#ff4738","#452a24");
  if(large)for(const p of pads)if(p.level<p.def.max && G.wave>=(p.def.unlockWave||0))
    dot(p,3.5,G.coins>=padCost(p)-p.paid?"#ffda58":"#fff7de","#654023");
  dot(KEEP,large?7:11,"#fff5cd","#774321");
  for(const e of enemies)if(!e.dying)dot(e,e.def.boss?10:large?4:7,e.def.boss?"#ff52c7":"#ff5140");
  for(const c of chests)dot(c,large?5:8,"#ffe24c","#753716");
  const goal=questGoal();
  if(goal){
    ctx.setLineDash([4,7]);path([[hero.x,hero.z],[goal.x,goal.z]],null,"#ffe06b",large?2:5);
    ctx.setLineDash([]);
    dot(goal,large?13:21,null,"#ffdf50");
  }
  dot(hero,large?8:14,"#1e9cff","#fff");
  if(large){
    ctx.font="900 17px Nunito, sans-serif";ctx.textAlign="center";ctx.lineWidth=5;
    for(const [name,x,y] of [["Gold Mine",235,36],["Keep",93,118],["Ruins",408,159],["Quarry",157,261],
      ["W",49,36],["N",431,36],["S",49,301],["E",431,301]]){
      ctx.strokeStyle="#122f32";ctx.strokeText(name,x,y);
      ctx.fillStyle=name==="N"?"#ff9b77":"#fff5d7";ctx.fillText(name,x,y);
    }
  }
  ctx.restore();
}
function drawMinimap(dt) {
  minimapT-=dt;
  if(minimapT>0)return;
  minimapT=.14;
  paintRealm($("minimap"),false);
}
function toggleMap(){
  if(G.mode==="map"){
    $("realmScreen").hidden=true;
    G.mode="playing";
    return;
  }
  if(G.mode!=="playing")return;
  G.mode="map";
  input.joyId=null;input.x=input.z=0;stickEl.hidden=true;
  $("realmScreen").hidden=false;
  paintRealm($("realm"),true);
  $("kingScore").textContent=G.kingKills;
  $("realmQuest").textContent=guideStep ? lessons[guideStep][1] : QUESTS[G.questIdx]?.text || "Hold the Keep";
  $("gateStatus").textContent=GATES.map(g=>g.id+" "+(g.alive?Math.ceil(100*g.hp/g.maxHp)+"%":"Down")).join("   ·   ");
}
const PROJ_GEO = {};
function applyModelGeometries() {
  const coinSubs = submeshList("coin", "Coin");
  if (coinSubs.length) {
    for (const p of pickupPool) {
      if (p.kind !== "gem") { p.mesh.geometry = coinSubs[0].geometry; }
    }
    pickupPool.coinGeo = coinSubs[0];
  }
  const gemSubs = submeshList("gem");
  if (gemSubs.length) pickupPool.gemGeo = gemSubs[0];
  const kinds = { arrow: "Arrow", bolt: "Bolt", shell: "Cannonball", spit: "Spit" };
  for (const [kind, node] of Object.entries(kinds)) {
    const subs = submeshList("projectiles", node);
    if (subs.length) PROJ_GEO[kind] = subs[0];
  }
  if (Object.keys(PROJ_GEO).length) {
    for (const p of projPool) {
      p.mesh.clear();
      const inner = new T.Mesh(PROJ_GEO.arrow.geometry, PROJ_GEO.arrow.material);
      inner.castShadow = false;
      p.mesh.add(inner);
      p.mesh.userData.inner = inner;
    }
  }
}
// ---------------- loop, input, init ----------------
let lastT = performance.now();
let fpsEma = 60, qualityLevel = 0, qualityT = 0;
function autoQuality(dt) {
  if (dt <= 0 || G.mode !== "playing") return;
  fpsEma = lerp(fpsEma, 1 / Math.max(dt, 0.001), 0.04);
  qualityT += dt;
  if (qualityT < 3.5 || qualityLevel >= 3) return;
  qualityT = 0;
  if (fpsEma < 38) {
    qualityLevel++;
    if (qualityLevel === 1) renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
    else if (qualityLevel === 2) renderer.setPixelRatio(1);
    else { sun.castShadow = false; }
    resize();
  }
}
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(G.dtCap || 0.05, (now - lastT) / 1000);
  lastT = now;
  G.slowMo = Math.max(0, G.slowMo - dt);
  let scale = G.speedMult * (G.slowMo > 0 ? 0.35 : 1);
  if (G.hitStop > 0) { G.hitStop -= dt; scale = 0.06; }
  const gdt = dt * scale;
  if (G.mode!=="map" && G.mode!=="paused") G.time += (G.mode === "playing" ? gdt : dt);
  if (G.mode === "playing") {
    updateWaveFlow(gdt);
    updateHeroSquad(gdt);
    updateEnemies(gdt);
    updateTowers(gdt);
    updatePads(gdt);
    updateLesson();
    updatePickups(gdt);
    updateProjectiles(gdt);
    updateChests(gdt);
    updateTimers(gdt);
    updateMusic(gdt);
    updateHUD();
    drawMinimap(dt);
  } else if (G.mode === "menu" || G.mode === "over") {
    updateEnemies(dt * 0.6);
    animatePerson(hero.mesh, dt, 0, G.time);
    for (let i = 0; i < squad.length; i++) animatePerson(squad[i].mesh, dt, 0, G.time + i);
    updatePickups(dt);
    updateProjectiles(dt);
  }
  updateParticles(G.mode === "playing" ? gdt : dt);
  updateFloaters(dt);
  updateAmbient(dt);
  updateCamera(dt);
  updateCompass();
  renderer.render(scene, camera);
}
// joystick (dynamic, anywhere not on UI) + keys
const stickEl = $("stick"), knobEl = $("stickKnob");
addEventListener("pointerdown", (ev) => {
  audio();
  if (G.mode !== "playing") return;
  if (ev.target.closest("button, .screen, header .pill")) return;
  input.joyId = ev.pointerId; input.joyOx = ev.clientX; input.joyOy = ev.clientY;
  stickEl.hidden = false;
  stickEl.style.left = ev.clientX + "px"; stickEl.style.top = ev.clientY + "px";
  knobEl.style.transform = "translate(-50%,-50%)";
});
addEventListener("pointermove", (ev) => {
  if (ev.pointerId !== input.joyId) return;
  let dx = ev.clientX - input.joyOx, dy = ev.clientY - input.joyOy;
  const d = Math.hypot(dx, dy), max = 56;
  if (d > max) {
    // floating stick: origin chases the finger so direction changes stay smooth
    input.joyOx += dx - dx / d * max;
    input.joyOy += dy - dy / d * max;
    stickEl.style.left = input.joyOx + "px"; stickEl.style.top = input.joyOy + "px";
    dx = dx / d * max; dy = dy / d * max;
  }
  knobEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  input.x = dx / max; input.z = dy / max;
  if (Math.hypot(input.x, input.z) < 0.11) { input.x = 0; input.z = 0; }
});
const endJoy = (ev) => {
  if (ev.pointerId !== input.joyId) return;
  input.joyId = null; input.x = 0; input.z = 0; stickEl.hidden = true;
};
addEventListener("pointerup", endJoy);
addEventListener("pointercancel", endJoy);
addEventListener("keydown", (ev) => {
  input.keys[ev.key.toLowerCase()] = true;
  if (ev.key === "1") castRain();
  if (ev.key === "2") castRally();
  if (ev.key.toLowerCase() === "u" && G.mode === "playing") openUpgrades();
  if (ev.key.toLowerCase()==="m" && !ev.repeat) toggleMap();
  if (ev.key === "Escape") {
    if(G.mode==="map"){toggleMap();return;}
    if (G.mode === "upgrades") closeUpgrades();
    else if (G.mode === "playing") pauseGame();
    else if (G.mode === "paused") resumeGame();
  }
});
addEventListener("keyup", (ev) => { input.keys[ev.key.toLowerCase()] = false; });
function openUpgrades() {
  if (guideStep) return;
  if (G.mode !== "playing") return;
  G.mode = "upgrades";
  $("upgradeScreen").hidden = false;
  renderUpgrades();
  tone(587, 0.1, "triangle", 0.1);
}
function closeUpgrades() {
  $("upgradeScreen").hidden = true;
  if (G.mode === "upgrades") G.mode = "playing";
}
function pauseGame() {
  if (G.mode !== "playing") return;
  G.mode = "paused"; $("pauseScreen").hidden = false;
}
function resumeGame() {
  $("pauseScreen").hidden = true;
  if (G.mode === "paused") G.mode = "playing";
}
$("playBtn").onclick = () => { tone(784, 0.16, "triangle", 0.15); startRun(!meta.guideSeen); };
$("tutorialBtn").onclick = () => startRun(true);
$("mapOpen").onclick=$("mapClose").onclick=$("rose").onclick=toggleMap;
$("againBtn").onclick = () => startRun();
$("menuBtn").onclick = () => toMenu();
$("pauseBtn").onclick = () => pauseGame();
$("resumeBtn").onclick = () => resumeGame();
$("restartBtn").onclick = () => { $("pauseScreen").hidden = true; startRun(); };
$("quitBtn").onclick = () => toMenu();
$("upgradeBtn").onclick = () => openUpgrades();
$("upgradeClose").onclick = () => closeUpgrades();
$("rainBtn").onclick = () => castRain();
$("rallyBtn").onclick = () => castRally();
$("callWave").onclick = () => { if (!guideStep && G.phase === "prep" && G.mode === "playing") startWave(true); };
$("chestBtn").onclick = () => collectChest();
$("soundBtn").onclick = () => {
  meta.sound = !meta.sound; saveMeta();
  $("soundBtn").textContent = meta.sound ? "Sound" : "Muted";
  if (meta.sound) tone(880, 0.12, "triangle", 0.12);
};
$("speedBtn").onclick = () => {
  G.speedMult = G.speedMult === 1 ? 2 : 1;
  $("speedBtn").textContent = G.speedMult === 1 ? "x2" : "x1";
  toast(G.speedMult === 2 ? "⏩ Fast-forward ON" : "▶ Normal speed");
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && G.mode === "playing") pauseGame();
});

// init: load Astra models first (procedural fallback), then build the world
function initGame() {
  applyModelGeometries();
  buildWorld();
  createPads();
  computeStats();
  createHero();
  initVillagers();
  hero.x = -16; hero.z = 0;
  hero.mesh.position.set(hero.x, 0, hero.z);
  for (let i = 0; i < 4; i++) { const s = formationSlot(i); addArcher(s.x, s.z); }
  $("soundBtn").textContent = meta.sound ? "Sound" : "Muted";
  renderMeta();
  requestAnimationFrame(loop);
  const testMode = new URLSearchParams(location.search).get("test");
  if (testMode) runTestMode(testMode);
}
window.__KH = { G, hero, enemies: () => enemies, squad: () => squad, pads: () => pads, startRun, spawnEnemy, spawnChest, damageEnemy, S: () => S, MODELS };
$("playBtn").textContent = "Loading models…";
$("playBtn").disabled = true;
loadModels().then(() => {
  initGame();
  $("playBtn").textContent = "Play";
  $("playBtn").disabled = false;
  $("tutorialBtn").disabled = false;
});
function runTestMode(testMode) {
  const snapCam = () => {
    camTarget.set(hero.x, 0, hero.z);
    camera.position.set(hero.x, 33, hero.z + 25);
    camera.lookAt(hero.x, 0, hero.z - 2);
  };
  setTimeout(() => {
    startRun();
    if (testMode === "play" || testMode === "rich") {
      G.coins = 260; G.phaseT = 0.1;
      hero.x = -8; hero.z = 2; snapCam();
      setTimeout(() => { for (let i = 0; i < 7; i++) spawnEnemy(i % 3 === 0 ? "runner" : "grunt", "E", { x: 14 + i * 2.2, z: rand(-4, 4) }); dropCoins(2, 0, 60); }, 600);
    } else if (testMode === "boss") {
      G.wave = 4; G.phaseT = 0.1; G.coins = 420;
      hero.x = 8; hero.z = 0; snapCam();
      const tp = pads.find((p) => p.id === "towerNE"); tp.level = 2; refreshTower(tp);
      const tp2 = pads.find((p) => p.id === "towerSE"); tp2.level = 2; refreshTower(tp2);
      setTimeout(() => { spawnEnemy("giant", "E", { x: 16, z: 0 }); for (let i = 0; i < 8; i++) spawnEnemy("grunt", "E", { x: 20 + i * 1.8, z: rand(-5, 5) }); }, 700);
    } else if (testMode === "chest") {
      G.coins = 120;
      setTimeout(() => spawnChest(hero.x + 2.2, hero.z, "royal"), 500);
    } else if (testMode === "upgrades") {
      G.coins = 900;
      setTimeout(() => openUpgrades(), 500);
    } else if (testMode === "choice") {
      G.wave = 3;
      setTimeout(() => showChoice(), 500);
    } else if (testMode === "sim") {
      // auto-player: validates the full loop headlessly (balance check)
      G.speedMult = 4; G.dtCap = 0.3; sun.castShadow = false; renderer.setPixelRatio(0.5); resize();
      setInterval(() => {
        if (G.mode === "choice") { document.querySelector(".choice")?.click(); return; }
        if (G.mode === "chest") { if (!$("chestBtn").disabled) $("chestBtn").click(); return; }
        if (G.mode !== "playing") return;
        if (G.phase === "prep" && G.phaseT < 6) startWave(true);
        if (G.rainCd <= 0 && enemies.length > 7) castRain();
        if (G.rallyCd <= 0 && enemies.length > 10) castRally();
        let tx = null, tz = null;
        const chest = chests[0];
        const affordable = pads.filter((p) => G.wave >= (p.def.unlockWave || 0) && p.level < p.def.max && G.coins >= padCost(p) - p.paid)
          .sort((a, b) => padCost(a) - padCost(b))[0];
        const nearEnemy = enemies.filter((e) => !e.dying && !e.camp && e.type !== "golden").sort((a, b) => dist2(hero.x, hero.z, a.x, a.z) - dist2(hero.x, hero.z, b.x, b.z))[0];
        if (chest) { tx = chest.x; tz = chest.z; }
        else if (affordable && (G.phase === "prep" || G.coins > 90)) { tx = affordable.x; tz = affordable.z; }
        else if (nearEnemy && !nearEnemy.camp) { tx = nearEnemy.x - 7; tz = nearEnemy.z; }
        else { tx = -8; tz = 0; }
        const dx = tx - hero.x, dz = tz - hero.z, d = Math.hypot(dx, dz);
        if (d > 1.2) {
          // convert world dir to screen input (inverse of hero mapping)
          const wx = dx / d, wz = dz / d;
          input.x = wx; input.z = wz;
        } else { input.x = 0; input.z = 0; }
      }, 90);
    } else if (testMode === "base") {
      hero.x = -19; hero.z = 3; G.coins = 340; snapCam();
      setTimeout(() => dropCoins(-14, 0, 80), 600);
    } else if (testMode === "enemies") {
      hero.x = 11; hero.z = 0; G.coins = 200; snapCam();
      setTimeout(() => {
        ["grunt","runner","shield","spitter","shaman","golden","pusher","brute"].forEach((t, i) => {
          const e = spawnEnemy(t, "E", { x: 17 + Math.floor(i / 4) * 3.4, z: -7.5 + (i % 4) * 4.6 });
          e.camp = true; e.mesh.rotation.y = -Math.PI / 2;
        });
        const g = spawnEnemy("giant", "E", { x: 23.5, z: -1 });
        g.camp = true; g.mesh.rotation.y = -Math.PI / 2;
      }, 600);
    } else if (testMode === "towers") {
      hero.x = 15; hero.z = 0; G.coins = 500; G.wave = 8; snapCam();
      for (const id of ["towerNE", "towerSE", "frost", "cannon", "ballista"]) {
        const tp = pads.find((p) => p.id === id); tp.level = 3; refreshTower(tp); drawPadLabel(tp);
      }
      setTimeout(() => { for (let i = 0; i < 10; i++) spawnEnemy(["grunt","runner","shield"][i % 3], "E", { x: 30 + i * 1.8, z: rand(-5, 5) }); }, 600);
    } else if (testMode === "map") {
      hero.x = 16; hero.z = -2; G.coins = 500; snapCam();
      for (const id of ["towerNE", "towerSE", "frost", "cannon"]) {
        const tp = pads.find((p) => p.id === id); tp.level = 3; refreshTower(tp);
      }
      setTimeout(() => { for (let i = 0; i < 14; i++) spawnEnemy(["grunt", "runner", "shield", "brute"][i % 4], "E", { x: 34 + i * 1.7, z: rand(-6, 6) }); }, 600);
    }
    const dbg = $("debug");
    dbg.hidden = false;
    setInterval(() => {
      dbg.textContent = JSON.stringify({
        mode: G.mode, wave: G.wave, phase: G.phase, coins: Math.round(G.coins),
        enemies: enemies.length, squad: squad.length, towers: towers.length,
        keep: Math.round(KEEP.hp), hero: [Math.round(hero.x), Math.round(hero.z)],
        upgrades: ownedUpgrades.size,
      });
    }, 400);
  }, 350);
}
