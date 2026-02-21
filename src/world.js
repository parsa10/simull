import * as THREE from 'three';

export const LOCATIONS = {
  home:       { label: 'Home',        positions: [] },
  park:       { label: 'Park',        center: { x: 0,    z: 0    }, radius: 5  },
  cafe:       { label: 'Cafe',        center: { x: -8,   z: 4    }, radius: 3  },
  library:    { label: 'Library',     center: { x: 8,    z: 4    }, radius: 3  },
  townsquare: { label: 'Town Square', center: { x: 0,    z: -8   }, radius: 4  },
  gym:        { label: 'Gym',         center: { x: 14,   z: -4   }, radius: 3  },
  grocery:    { label: 'Grocery',     center: { x: -14,  z: -4   }, radius: 3  },
  restaurant: { label: 'Restaurant',  center: { x: 0,    z: 14   }, radius: 3  },
  school:     { label: 'School',      center: { x: -8,   z: -10  }, radius: 4  },
};

// Registry of street lamps — exported so main.js can animate them
export const streetLamps = [];

export function getLocationTarget(locationName, agentHome) {
  if (locationName === 'home') return { ...agentHome };
  const loc = LOCATIONS[locationName];
  if (!loc) return { x: 0, z: 0 };
  const angle = Math.random() * Math.PI * 2;
  const r = Math.random() * (loc.radius * 0.65);
  return {
    x: loc.center.x + Math.cos(angle) * r,
    z: loc.center.z + Math.sin(angle) * r
  };
}

export function buildWorld(scene) {
  // Ground
  const groundGeo = new THREE.PlaneGeometry(80, 80);
  const groundMat = new THREE.MeshLambertMaterial({ color: 0x141e14 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const gridHelper = new THREE.GridHelper(80, 40, 0x1a2e1a, 0x172517);
  gridHelper.position.y = 0.01;
  scene.add(gridHelper);

  // ── Park (center) ──────────────────────────────────────────────────
  const parkGeo = new THREE.CircleGeometry(5.8, 32);
  const parkMat = new THREE.MeshLambertMaterial({ color: 0x1e4a1e });
  const park = new THREE.Mesh(parkGeo, parkMat);
  park.rotation.x = -Math.PI / 2;
  park.position.set(0, 0.02, 0);
  scene.add(park);

  const treePositions = [
    [-3, 3], [3, 3], [-3, -3], [3, -3], [0, 4.5], [0, -4.5], [-4.5, 0], [4.5, 0],
    [-2, 5.2], [2, 5.2], [-2, -5.2], [2, -5.2]
  ];
  treePositions.forEach(([x, z]) => addTree(scene, x, z));

  addBench(scene, 1.5, 1.5, 0.5);
  addBench(scene, -1.5, -1.5, -2.2);
  addBench(scene, 0, 3.5, 0);
  addBench(scene, 0, -3.5, Math.PI);
  addLabel(scene, 'Park', 0, 0.1, -6.2);

  addFlowerBed(scene, 2.5, -0.5);
  addFlowerBed(scene, -2.5, 0.5);

  // ── Town Square (south of park) ────────────────────────────────────
  addTownSquare(scene, 0, -8);

  // ── Cafe (left) ────────────────────────────────────────────────────
  addBuilding(scene, -8, 4, 4.5, 3.5, 2.5, 0x4a2010, 0x6a3020, 'Cafe ☕');

  // ── Library (right) ────────────────────────────────────────────────
  addBuilding(scene, 8, 4, 5, 4, 3, 0x102040, 0x1a3060, 'Library 📚');

  // ── Gym (east) ─────────────────────────────────────────────────────
  addBuilding(scene, 14, -4, 5, 4, 2.8, 0x1a2a3a, 0x2a4a6a, 'Gym 🏋️');

  // ── Grocery (west) ─────────────────────────────────────────────────
  addBuilding(scene, -14, -4, 5, 4, 2.5, 0x1a3a1a, 0x2a6a3a, 'Grocery 🛒');

  // ── Restaurant (north) ─────────────────────────────────────────────
  addBuilding(scene, 0, 14, 5.5, 4.5, 3, 0x3a1a0a, 0x7a3a10, 'Restaurant 🍽️');

  // ── School (southwest) ─────────────────────────────────────────────
  addBuilding(scene, -8, -10, 6, 5, 3.2, 0x2a1a0a, 0x5a3a10, 'School 🏫');

  // ── Houses ─────────────────────────────────────────────────────────
  addHouse(scene, -12, -10, 0x8b4513, 0xcc6633, "Alice's");
  addHouse(scene, 12, -10,  0x2d5a8e, 0x4a7ab5, "Bob's");
  addHouse(scene, -2,  10,  0x6b8e23, 0x8fbc3a, "Claire's");
  addHouse(scene, 10,  10,  0x8b6914, 0xc49a2a, "David's");
  addHouse(scene, -12,  6,  0x8b2252, 0xb03070, "Elena's");
  addHouse(scene, 14,   6,  0x336644, 0x449955, "Frank's");
  addHouse(scene, -14,  4,  0x664422, 0x997733, "Grace's");
  addHouse(scene, 2,  -12,  0x443366, 0x6655aa, "Henry's");
  addHouse(scene, 6,  -14,  0xaa4411, 0xff7733, "Parsa's");
  addHouse(scene, 8,  -14,  0x115566, 0x33ddff, "Ramin's");

  // ── Street Lamps ────────────────────────────────────────────────────
  const lampPositions = [
    [4, -4], [-4, -4], [4, 4], [-4, 4],
    [0, -12], [8, -8], [-8, -8],
    [12, 0], [-12, 0],
    [0, 10], [6, 10], [-6, 10],
    [10, -6], [-10, -6],
  ];
  lampPositions.forEach(([x, z]) => addStreetLamp(scene, x, z));

  // ── Extra trees ─────────────────────────────────────────────────────
  [
    [6, -6], [-6, -6], [10, 6], [-10, 6],
    [4, 12], [-4, 12], [10, -10], [-10, -2],
    [16, 0], [-16, 0], [0, -16]
  ].forEach(([x, z]) => addTree(scene, x, z));

  // ── Flower beds ─────────────────────────────────────────────────────
  addFlowerBed(scene, 4, -7.5);
  addFlowerBed(scene, -4, -7.5);
  addFlowerBed(scene, 0, 5.8);
  addFlowerBed(scene, 6, 0);
  addFlowerBed(scene, -6, 0);

  // ── Road network ────────────────────────────────────────────────────
  // Park N→restaurant
  addPath(scene, [{ x: 0, z: 5.8 }, { x: 0, z: 10 }, { x: 0, z: 14 }]);
  // Park W→cafe
  addPath(scene, [{ x: -5.8, z: 0 }, { x: -8, z: 0 }, { x: -8, z: 2.5 }]);
  // Park E→library
  addPath(scene, [{ x: 5.8, z: 0 }, { x: 8, z: 0 }, { x: 8, z: 2.5 }]);
  // Park S→town square
  addPath(scene, [{ x: 0, z: -5.8 }, { x: 0, z: -8 }]);
  // Town square S→school
  addPath(scene, [{ x: -4, z: -8 }, { x: -8, z: -10 }]);
  // Town square S→Alice
  addPath(scene, [{ x: 0, z: -10 }, { x: -12, z: -10 }]);
  // Town square S→Henry
  addPath(scene, [{ x: 2, z: -8 }, { x: 2, z: -12 }]);
  // Town square S→Bob
  addPath(scene, [{ x: 6, z: -8 }, { x: 12, z: -10 }]);
  // Park E→gym
  addPath(scene, [{ x: 5.8, z: 0 }, { x: 14, z: 0 }, { x: 14, z: -4 }]);
  // Park W→grocery
  addPath(scene, [{ x: -5.8, z: 0 }, { x: -14, z: 0 }, { x: -14, z: -4 }]);
  // Claire's→restaurant
  addPath(scene, [{ x: -2, z: 10 }, { x: 0, z: 14 }]);
  // David's→restaurant
  addPath(scene, [{ x: 10, z: 10 }, { x: 0, z: 14 }]);
  // Grace's→grocery
  addPath(scene, [{ x: -14, z: 4 }, { x: -14, z: -4 }]);
  // Frank's→gym
  addPath(scene, [{ x: 14, z: 6 }, { x: 14, z: -4 }]);
  // Elena's→cafe
  addPath(scene, [{ x: -12, z: 6 }, { x: -8, z: 4 }]);
  // Parsa's & Ramin's→town square
  addPath(scene, [{ x: 6, z: -14 }, { x: 8, z: -14 }, { x: 8, z: -10 }, { x: 0, z: -8 }]);

  scene.fog = new THREE.FogExp2(0x0a0a15, 0.012);
}

// ── Helpers ───────────────────────────────────────────────────────────────

function addTownSquare(scene, x, z) {
  // Plaza surface
  const plazaGeo = new THREE.CircleGeometry(4.2, 32);
  const plazaMat = new THREE.MeshLambertMaterial({ color: 0x3a3020 });
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(x, 0.02, z);
  scene.add(plaza);

  // Outer rim
  const rimGeo = new THREE.RingGeometry(4.0, 4.4, 32);
  const rimMat = new THREE.MeshLambertMaterial({ color: 0x5a4a30, side: THREE.DoubleSide });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(x, 0.025, z);
  scene.add(rim);

  // Fountain base
  const baseGeo = new THREE.CylinderGeometry(0.9, 1.1, 0.22, 16);
  const baseMat = new THREE.MeshLambertMaterial({ color: 0x5a5040 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.set(x, 0.11, z);
  scene.add(base);

  // Fountain pool
  const poolGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.18, 16);
  const poolMat = new THREE.MeshLambertMaterial({ color: 0x2244aa, transparent: true, opacity: 0.75 });
  const pool = new THREE.Mesh(poolGeo, poolMat);
  pool.position.set(x, 0.22, z);
  pool.name = 'fountain';
  scene.add(pool);

  // Fountain spout column
  const spoutGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8);
  const spoutMat = new THREE.MeshLambertMaterial({ color: 0x8888aa });
  const spout = new THREE.Mesh(spoutGeo, spoutMat);
  spout.position.set(x, 0.56, z);
  scene.add(spout);

  // Animated rings (named so main.js can find them)
  const ring1Geo = new THREE.TorusGeometry(0.42, 0.045, 8, 28);
  const ring1Mat = new THREE.MeshBasicMaterial({ color: 0x4488ff, transparent: true, opacity: 0.6 });
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.position.set(x, 0.35, z);
  ring1.name = 'fountainRing1';
  scene.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(0.28, 0.035, 8, 24);
  const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x88ccff, transparent: true, opacity: 0.5 });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.position.set(x, 0.42, z);
  ring2.name = 'fountainRing2';
  scene.add(ring2);

  // Benches around square
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    addBench(scene, x + Math.cos(angle) * 2.8, z + Math.sin(angle) * 2.8, angle + Math.PI / 2);
  }

  addLabel(scene, 'Town Square', x, 1.2, z - 4.6);
}

function addStreetLamp(scene, x, z) {
  const poleGeo = new THREE.CylinderGeometry(0.05, 0.07, 3.0, 7);
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x4a4a5a });
  const pole = new THREE.Mesh(poleGeo, poleMat);
  pole.position.set(x, 1.5, z);
  scene.add(pole);

  // Arm
  const armGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6);
  const arm = new THREE.Mesh(armGeo, poleMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(x + 0.3, 3.0, z);
  scene.add(arm);

  const headGeo = new THREE.SphereGeometry(0.2, 8, 8);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xffee88 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.set(x + 0.3, 3.0, z);
  scene.add(head);

  const light = new THREE.PointLight(0xffdd66, 0, 7);
  light.position.set(x + 0.3, 2.9, z);
  scene.add(light);

  streetLamps.push({ head, light });
}

function addFlowerBed(scene, x, z) {
  const soilGeo = new THREE.PlaneGeometry(1.4, 0.7);
  const soilMat = new THREE.MeshLambertMaterial({ color: 0x3a2010 });
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.set(x, 0.03, z);
  scene.add(soil);

  const flowerColors = [0xff4466, 0xffcc00, 0xff88aa, 0xcc44ff, 0xff6600, 0x44ffaa];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const flGeo = new THREE.SphereGeometry(0.08, 5, 5);
    const flMat = new THREE.MeshBasicMaterial({ color: flowerColors[i] });
    const fl = new THREE.Mesh(flGeo, flMat);
    fl.position.set(x + Math.cos(angle) * 0.35, 0.17, z + Math.sin(angle) * 0.22);
    scene.add(fl);

    // Stem
    const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.14, 4);
    const stemMat = new THREE.MeshBasicMaterial({ color: 0x336622 });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.set(x + Math.cos(angle) * 0.35, 0.1, z + Math.sin(angle) * 0.22);
    scene.add(stem);
  }
}

function addTree(scene, x, z) {
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.18, 0.9, 6);
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4a2d0a });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.set(x, 0.45, z);
  scene.add(trunk);

  // Double foliage layer
  const f1Geo = new THREE.ConeGeometry(0.8, 1.5, 7);
  const f1Mat = new THREE.MeshLambertMaterial({ color: 0x2d6a2d });
  const f1 = new THREE.Mesh(f1Geo, f1Mat);
  f1.position.set(x, 1.55, z);
  f1.castShadow = true;
  scene.add(f1);

  const f2Geo = new THREE.ConeGeometry(0.55, 1.1, 6);
  const f2Mat = new THREE.MeshLambertMaterial({ color: 0x3a8a3a });
  const f2 = new THREE.Mesh(f2Geo, f2Mat);
  f2.position.set(x, 2.2, z);
  scene.add(f2);
}

function addBench(scene, x, z, ry) {
  const benchGeo = new THREE.BoxGeometry(1.2, 0.1, 0.4);
  const benchMat = new THREE.MeshLambertMaterial({ color: 0x7a5a2a });
  const bench = new THREE.Mesh(benchGeo, benchMat);
  bench.position.set(x, 0.25, z);
  bench.rotation.y = ry;
  scene.add(bench);

  // Backrest
  const backGeo = new THREE.BoxGeometry(1.2, 0.3, 0.06);
  const back = new THREE.Mesh(backGeo, benchMat);
  back.position.set(x, 0.45, z);
  back.rotation.y = ry;
  scene.add(back);
}

function addBuilding(scene, x, z, w, d, h, wallColor, roofColor, labelText) {
  const wallGeo = new THREE.BoxGeometry(w, h, d);
  const wallMat = new THREE.MeshLambertMaterial({ color: wallColor });
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.set(x, h / 2, z);
  wall.castShadow = true;
  scene.add(wall);

  // Roof
  const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.4, 4);
  const roofMat = new THREE.MeshLambertMaterial({ color: roofColor });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(x, h + 0.7, z);
  roof.rotation.y = Math.PI / 4;
  scene.add(roof);

  // Window glow
  const winGeo = new THREE.PlaneGeometry(0.7, 0.55);
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffee88, transparent: true, opacity: 0.65 });
  const win = new THREE.Mesh(winGeo, winMat);
  win.position.set(x, h * 0.6, z + d / 2 + 0.01);
  scene.add(win);

  // Second window
  const win2 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.45),
    winMat.clone()
  );
  win2.position.set(x + w * 0.25, h * 0.6, z + d / 2 + 0.01);
  scene.add(win2);

  // Door
  const doorGeo = new THREE.PlaneGeometry(0.35, 0.55);
  const doorMat = new THREE.MeshBasicMaterial({ color: 0x6b3a10 });
  const door = new THREE.Mesh(doorGeo, doorMat);
  door.position.set(x - w * 0.2, h * 0.18, z + d / 2 + 0.01);
  scene.add(door);

  addLabel(scene, labelText, x, h + 1.8, z);
}

function addHouse(scene, x, z, wallColor, roofColor, ownerName) {
  const h = 1.5;
  const wallGeo = new THREE.BoxGeometry(2.4, h, 2.4);
  const wallMat = new THREE.MeshLambertMaterial({ color: wallColor });
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.set(x, h / 2, z);
  wall.castShadow = true;
  scene.add(wall);

  const roofGeo = new THREE.ConeGeometry(1.9, 1.1, 4);
  const roofMat = new THREE.MeshLambertMaterial({ color: roofColor });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(x, h + 0.55, z);
  roof.rotation.y = Math.PI / 4;
  scene.add(roof);

  // Window
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffee88, transparent: true, opacity: 0.6 });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), winMat);
  win.position.set(x, h * 0.65, z + 1.21);
  scene.add(win);

  addLabel(scene, ownerName, x, h + 1.3, z);
}

function addPath(scene, points) {
  if (points.length < 2) return;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const dx = b.x - a.x, dz = b.z - a.z;
    const len = Math.sqrt(dx * dx + dz * dz);
    const pathGeo = new THREE.PlaneGeometry(0.55, len);
    const pathMat = new THREE.MeshLambertMaterial({ color: 0x3a3020 });
    const path = new THREE.Mesh(pathGeo, pathMat);
    path.rotation.x = -Math.PI / 2;
    path.rotation.z = -Math.atan2(dz, dx) + Math.PI / 2;
    path.position.set((a.x + b.x) / 2, 0.015, (a.z + b.z) / 2);
    scene.add(path);
  }
}

function addLabel(scene, text, x, y, z) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);
  ctx.font = 'bold 20px Arial';
  ctx.fillStyle = 'rgba(200,200,255,0.88)';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, 40);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(x, y, z);
  sprite.scale.set(3.2, 0.8, 1);
  scene.add(sprite);
}
