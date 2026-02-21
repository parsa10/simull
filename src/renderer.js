import * as THREE from 'three';

export function setupScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a15);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 250);
  camera.position.set(0, 26, 32);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('canvas-container').appendChild(renderer.domElement);

  // Lighting
  const ambient = new THREE.AmbientLight(0x334466, 0.8);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffeedd, 1.2);
  sun.position.set(15, 28, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 100;
  sun.shadow.camera.left = -40;
  sun.shadow.camera.right = 40;
  sun.shadow.camera.top = 40;
  sun.shadow.camera.bottom = -40;
  scene.add(sun);

  const fill = new THREE.PointLight(0x6688aa, 0.5, 80);
  fill.position.set(-10, 10, -10);
  scene.add(fill);

  // Stars
  const starGeo = new THREE.BufferGeometry();
  const starVerts = [];
  for (let i = 0; i < 400; i++) {
    starVerts.push(
      (Math.random() - 0.5) * 220,
      22 + Math.random() * 50,
      (Math.random() - 0.5) * 220
    );
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.55 });
  scene.add(new THREE.Points(starGeo, starMat));

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { scene, camera, renderer };
}

export function setupCamera(camera, renderer) {
  let isDragging = false;
  let lastMouse = { x: 0, y: 0 };
  let camTheta = 0.3, camPhi = 0.82, camRadius = 36;
  let targetTheta = camTheta, targetPhi = camPhi, targetRadius = camRadius;
  const center = new THREE.Vector3(0, 0, 0);

  function updateCamera() {
    camTheta += (targetTheta - camTheta) * 0.08;
    camPhi   += (targetPhi   - camPhi)   * 0.08;
    camRadius += (targetRadius - camRadius) * 0.08;
    camera.position.x = center.x + camRadius * Math.sin(camPhi) * Math.sin(camTheta);
    camera.position.y = center.y + camRadius * Math.cos(camPhi);
    camera.position.z = center.z + camRadius * Math.sin(camPhi) * Math.cos(camTheta);
    camera.lookAt(center);
  }

  renderer.domElement.addEventListener('mousedown', e => {
    isDragging = true;
    lastMouse = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    lastMouse = { x: e.clientX, y: e.clientY };
    targetTheta -= dx * 0.007;
    targetPhi = Math.max(0.18, Math.min(1.45, targetPhi + dy * 0.007));
  });
  renderer.domElement.addEventListener('wheel', e => {
    targetRadius = Math.max(10, Math.min(65, targetRadius + e.deltaY * 0.05));
    e.preventDefault();
  }, { passive: false });

  return { updateCamera };
}

// ── Per-agent accessory ────────────────────────────────────────────────────
function makeAgentAccessory(agent) {
  const configs = {
    alice:  { geo: new THREE.CylinderGeometry(0.26, 0.32, 0.1,  12), color: 0xcc4466, y: 1.38 },
    bob:    { geo: new THREE.BoxGeometry(0.36, 0.11, 0.26),           color: 0x334499, y: 1.35 },
    claire: { geo: new THREE.CylinderGeometry(0.18, 0.18, 0.28,  8), color: 0xeeeeee, y: 1.44 },
    david:  { geo: new THREE.SphereGeometry(0.23, 6, 4),              color: 0x887700, y: 1.35 },
    elena:  { geo: new THREE.ConeGeometry(0.2, 0.28, 6),              color: 0x993366, y: 1.42 },
    frank:  { geo: new THREE.CylinderGeometry(0.21, 0.21, 0.14,  8), color: 0xffffff, y: 1.35 },
    grace:  { geo: new THREE.CylinderGeometry(0.15, 0.15, 0.38,  8), color: 0xeeeedd, y: 1.5  },
    henry:  { geo: new THREE.CylinderGeometry(0.24, 0.31, 0.11,  6), color: 0x220044, y: 1.36 },
    parsa:  { geo: new THREE.BoxGeometry(0.38, 0.12, 0.28),           color: 0xff5500, y: 1.35 },
    ramin:  { geo: new THREE.BoxGeometry(0.38, 0.12, 0.28),           color: 0x0099cc, y: 1.35 },
  };
  const cfg = configs[agent.id];
  if (!cfg) return null;
  const mat = new THREE.MeshLambertMaterial({ color: cfg.color });
  const mesh = new THREE.Mesh(cfg.geo, mat);
  mesh.position.y = cfg.y;
  return mesh;
}

export function createAgentMesh(agent) {
  const group = new THREE.Group();

  // Body
  const bodyGeo = new THREE.CapsuleGeometry(0.23, 0.52, 6, 8);
  const bodyMat = new THREE.MeshLambertMaterial({ color: agent.color });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.62;
  body.castShadow = true;
  group.add(body);

  // Head
  const headGeo = new THREE.SphereGeometry(0.21, 10, 10);
  const headMat = new THREE.MeshLambertMaterial({ color: 0xf0c890 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.18;
  head.castShadow = true;
  group.add(head);

  // Accessory
  const accessory = makeAgentAccessory(agent);
  if (accessory) group.add(accessory);

  // Selection ring
  const ringGeo = new THREE.RingGeometry(0.36, 0.48, 28);
  const ringMat = new THREE.MeshBasicMaterial({ color: agent.color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  ring.visible = false;
  ring.name = 'ring';
  group.add(ring);

  // Glow
  const glowLight = new THREE.PointLight(agent.color, 0.5, 3.5);
  glowLight.position.y = 0.9;
  glowLight.name = 'glow';
  group.add(glowLight);

  // Name sprite
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 256; nameCanvas.height = 48;
  const nCtx = nameCanvas.getContext('2d');
  nCtx.font = 'bold 19px Arial';
  nCtx.fillStyle = '#' + agent.color.toString(16).padStart(6, '0');
  nCtx.textAlign = 'center';
  nCtx.fillText(agent.name.split(' ')[0], 128, 34);
  const nameTex = new THREE.CanvasTexture(nameCanvas);
  const nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTex, transparent: true }));
  nameSprite.position.y = 1.85;
  nameSprite.scale.set(2.6, 0.52, 1);
  nameSprite.name = 'nameSprite';
  group.add(nameSprite);

  // Emotion sprite
  const emotionCanvas = document.createElement('canvas');
  emotionCanvas.width = 64; emotionCanvas.height = 64;
  const emotionTex = new THREE.CanvasTexture(emotionCanvas);
  const emotionSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: emotionTex, transparent: true }));
  emotionSprite.position.y = 2.25;
  emotionSprite.scale.set(0.62, 0.62, 1);
  emotionSprite.name = 'emotionSprite';
  group.add(emotionSprite);

  agent._emotionCanvas = emotionCanvas;
  agent._emotionTex = emotionTex;
  agent._emotionCurrent = null;

  group.position.set(agent.position.x, 0, agent.position.z);
  agent.mesh = group;

  // Draw initial emotion
  drawEmotion(agent, 'neutral');

  return group;
}

const EMOTION_MAP = {
  happy: '😊', sad: '😢', excited: '🤩',
  worried: '😟', neutral: '😐', curious: '🤔'
};

function drawEmotion(agent, emotion) {
  if (!agent._emotionCanvas) return;
  const ctx = agent._emotionCanvas.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  ctx.font = '38px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(EMOTION_MAP[emotion] || '😐', 32, 32);
  if (agent._emotionTex) agent._emotionTex.needsUpdate = true;
}

export function updateAgentMesh(agent, delta) {
  if (!agent.mesh) return;

  // Talking lock — stay put and face partner
  if (agent.isTalking && agent.talkingTo) {
    const partner = Array.isArray(agent.talkingTo) ? agent.talkingTo[0] : agent.talkingTo;
    if (partner) {
      const tdx = partner.position.x - agent.position.x;
      const tdz = partner.position.z - agent.position.z;
      if (Math.abs(tdx) + Math.abs(tdz) > 0.01) {
        agent.mesh.rotation.y = Math.atan2(tdx, tdz);
      }
    }
    agent.mesh.position.x = agent.position.x;
    agent.mesh.position.z = agent.position.z;
    agent.mesh.position.y = 0;
  } else {
    // Move toward target
    const dx = agent.target.x - agent.position.x;
    const dz = agent.target.z - agent.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist > 0.1) {
      const speed = agent.moveSpeed * delta * 60;
      agent.position.x += (dx / dist) * Math.min(speed, dist);
      agent.position.z += (dz / dist) * Math.min(speed, dist);
      agent.mesh.position.y = Math.sin(Date.now() * 0.008) * 0.04;
      agent.mesh.rotation.y = Math.atan2(dx, dz);
    } else {
      agent.mesh.position.y = 0;
    }

    agent.mesh.position.x = agent.position.x;
    agent.mesh.position.z = agent.position.z;
  }

  // Selection ring
  const ring = agent.mesh.getObjectByName('ring');
  if (ring) ring.visible = agent.selected;

  // Glow pulse when talking
  const glow = agent.mesh.getObjectByName('glow');
  if (glow) {
    glow.intensity = agent.isTalking
      ? 0.5 + Math.sin(Date.now() * 0.006) * 0.5
      : 0.15;
  }

  // Emotion sprite — only redraw when changed
  if (agent.emotion !== agent._emotionCurrent) {
    agent._emotionCurrent = agent.emotion;
    drawEmotion(agent, agent.emotion);
  }
}

export function updateSpeechBubbles(agents, camera) {
  agents.forEach(agent => {
    if (!agent.speechText || !agent.mesh) {
      if (agent._bubbleEl) { agent._bubbleEl.remove(); agent._bubbleEl = null; }
      return;
    }
    const pos = new THREE.Vector3(agent.position.x, 2.0, agent.position.z);
    const projected = pos.clone().project(camera);
    const x = (projected.x + 1) / 2 * window.innerWidth;
    const y = -(projected.y - 1) / 2 * window.innerHeight;

    if (!agent._bubbleEl) {
      agent._bubbleEl = document.createElement('div');
      agent._bubbleEl.className = 'speech-bubble';
      document.body.appendChild(agent._bubbleEl);
    }
    agent._bubbleEl.textContent = agent.speechText;
    agent._bubbleEl.style.left = x + 'px';
    agent._bubbleEl.style.top = (y - 90) + 'px';
  });
}

export function updateConversationParticles(agents, scene, delta) {
  // Build set of active talking pairs
  const activePairs = new Set();
  agents.forEach(agent => {
    if (agent.isTalking && agent.talkingTo) {
      const partners = Array.isArray(agent.talkingTo) ? agent.talkingTo : [agent.talkingTo];
      partners.forEach(partner => {
        const key = [agent.id, partner.id].sort().join('_');
        activePairs.add(key);
      });
    }
  });

  // Remove stale sparkle systems
  const toRemove = [];
  scene.children.forEach(c => {
    if (c.name?.startsWith('_sparkle_') && !activePairs.has(c.name.replace('_sparkle_', ''))) {
      toRemove.push(c);
    }
  });
  toRemove.forEach(c => scene.remove(c));

  // Create/animate sparkle systems
  activePairs.forEach(key => {
    const [idA, idB] = key.split('_');
    const agentA = agents.find(a => a.id === idA);
    const agentB = agents.find(a => a.id === idB);
    if (!agentA || !agentB) return;

    let sparkle = scene.getObjectByName(`_sparkle_${key}`);
    if (!sparkle) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(12 * 3);
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xaaaaff, size: 0.14, transparent: true, opacity: 0.7
      });
      sparkle = new THREE.Points(geo, mat);
      sparkle.name = `_sparkle_${key}`;
      scene.add(sparkle);
    }

    const pos = sparkle.geometry.attributes.position;
    const mx = (agentA.position.x + agentB.position.x) / 2;
    const mz = (agentA.position.z + agentB.position.z) / 2;
    const t = Date.now();
    for (let i = 0; i < 12; i++) {
      pos.setXYZ(
        i,
        mx + (Math.sin(t * 0.002 + i * 1.7) * 0.7),
        0.9 + Math.sin(t * 0.003 + i) * 0.45 + (i % 3) * 0.2,
        mz + (Math.cos(t * 0.002 + i * 1.3) * 0.7)
      );
    }
    pos.needsUpdate = true;
    sparkle.material.opacity = 0.45 + Math.sin(t * 0.004) * 0.35;
  });
}
