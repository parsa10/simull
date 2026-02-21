import * as THREE from 'three';
import { setupScene, setupCamera, createAgentMesh, updateAgentMesh, updateSpeechBubbles, updateConversationParticles } from './renderer.js';
import { buildWorld, streetLamps } from './world.js';
import { AGENT_TEMPLATES, Agent } from './agents.js';
import { setApiKey } from './ai.js';
import { initUI, selectAgent, deselectAgent, updateClock, showTooltip, hideTooltip } from './ui.js';
import { updateSimulation, getSimTime, getSimDay } from './simulation.js';

// ─── Boot: use build-time env key if available, else show modal ────────────
const builtInKey = import.meta.env.VITE_ANTHROPIC_KEY;
if (builtInKey) {
  setApiKey(builtInKey);
  document.getElementById('api-modal').classList.add('hidden');
  init();
} else {
  const startBtn = document.getElementById('start-btn');
  const apiInput = document.getElementById('api-key-input');
  startBtn.addEventListener('click', () => {
    const key = apiInput.value.trim();
    if (!key || !key.startsWith('sk-')) { apiInput.style.borderColor = '#ff4444'; return; }
    setApiKey(key);
    document.getElementById('api-modal').classList.add('hidden');
    init();
  });
  apiInput.addEventListener('keydown', e => { if (e.key === 'Enter') startBtn.click(); });
}

// ─── Main init ─────────────────────────────────────────────────────────────
function init() {
  const { scene, camera, renderer } = setupScene();
  const { updateCamera } = setupCamera(camera, renderer);

  buildWorld(scene);

  // Collect animated fountain rings
  let fountainRing1 = null, fountainRing2 = null;
  scene.traverse(obj => {
    if (obj.name === 'fountainRing1') fountainRing1 = obj;
    if (obj.name === 'fountainRing2') fountainRing2 = obj;
  });

  // Create agents
  const agents = AGENT_TEMPLATES.map(t => new Agent(t));
  window._allAgents = agents;
  agents.forEach(agent => scene.add(createAgentMesh(agent)));

  // Parsa & Ramin start as best friends (max affinity)
  const parsa = agents.find(a => a.id === 'parsa');
  const ramin = agents.find(a => a.id === 'ramin');
  if (parsa && ramin) {
    parsa.affinities['ramin'] = 5;
    ramin.affinities['parsa'] = 5;
    parsa.setEmotion('happy');
    ramin.setEmotion('happy');
  }

  // Get lights for day/night
  let ambientLight = null, sunLight = null;
  scene.traverse(obj => {
    if (obj.isAmbientLight) ambientLight = obj;
    if (obj.isDirectionalLight) sunLight = obj;
  });

  // UI
  initUI(agents, agent => {
    agents.forEach(a => { a.selected = false; });
    agent.selected = true;
    selectAgent(agent);
  });

  // Raycasting for click/hover
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  renderer.domElement.addEventListener('mousemove', e => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(agents.map(a => a.mesh).filter(Boolean), true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj.parent && !agents.find(a => a.mesh === obj)) obj = obj.parent;
      const agent = agents.find(a => a.mesh === obj);
      if (agent) {
        showTooltip(`${agent.name} · ${EMOTION_EMOJI[agent.emotion] || '😐'}\n${agent.currentActivity}`, e.clientX, e.clientY);
        renderer.domElement.style.cursor = 'pointer';
        return;
      }
    }
    hideTooltip();
    renderer.domElement.style.cursor = 'default';
  });

  renderer.domElement.addEventListener('click', e => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(agents.map(a => a.mesh).filter(Boolean), true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj.parent && !agents.find(a => a.mesh === obj)) obj = obj.parent;
      const agent = agents.find(a => a.mesh === obj);
      if (agent) {
        agents.forEach(a => { a.selected = false; });
        agent.selected = true;
        selectAgent(agent);
        return;
      }
    }
    agents.forEach(a => { a.selected = false; });
    deselectAgent();
  });

  // ─── Day/night cycle ────────────────────────────────────────────────────
  function updateDayNight(minuteOfDay) {
    const hour = minuteOfDay / 60;
    const sinVal = Math.sin(((hour / 24) - 0.25) * Math.PI * 2);
    const skyAlpha = Math.max(0, sinVal);

    const nightColor = new THREE.Color(0x2a3050);
    const dayColor   = new THREE.Color(0x0a0a15);
    scene.background = nightColor.clone().lerp(dayColor, skyAlpha * 0.35);
    if (scene.fog) scene.fog.color = nightColor.clone().lerp(new THREE.Color(0x1a2035), skyAlpha * 0.4);

    if (ambientLight) ambientLight.intensity = 0.9 + skyAlpha * 0.4;
    if (sunLight) {
      sunLight.intensity = Math.max(0, sinVal * 1.4);
      const angle = ((hour / 24) - 0.25) * Math.PI * 2;
      sunLight.position.set(Math.cos(angle) * 22, Math.abs(Math.sin(angle)) * 28 + 2, 12);
    }

    // Street lamps: fade on after 18:00, off after 06:00
    const isNight = hour < 6 || hour >= 18;
    const lampTarget = isNight ? 2.0 : 0;
    streetLamps.forEach(({ light }) => {
      light.intensity += (lampTarget - light.intensity) * 0.025;
    });
  }

  // ─── Game loop ───────────────────────────────────────────────────────────
  let lastTime = performance.now();
  let simAccum = 0;

  function loop() {
    requestAnimationFrame(loop);

    const now = performance.now();
    const delta = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    updateCamera();
    agents.forEach(agent => updateAgentMesh(agent, delta));
    updateSpeechBubbles(agents, camera);
    updateConversationParticles(agents, scene, delta);

    // Fountain animation
    const t = Date.now();
    if (fountainRing1) {
      fountainRing1.scale.setScalar(1 + Math.sin(t * 0.0012) * 0.18);
      fountainRing1.material.opacity = 0.38 + Math.sin(t * 0.0015) * 0.28;
    }
    if (fountainRing2) {
      fountainRing2.scale.setScalar(1 + Math.sin(t * 0.0014 + 1.2) * 0.14);
      fountainRing2.material.opacity = 0.28 + Math.sin(t * 0.001 + 2.1) * 0.22;
    }

    updateDayNight(getSimTime());
    updateClock(Math.floor(getSimTime()), getSimDay());

    // Throttle simulation tick
    simAccum += delta;
    if (simAccum >= 0.25) {
      simAccum = 0;
      updateSimulation(agents, 0.25).catch(console.error);
    }

    renderer.render(scene, camera);
  }

  loop();
}

// Emotion emoji lookup used in tooltip
const EMOTION_EMOJI = {
  happy: '😊', sad: '😢', excited: '🤩', worried: '😟', neutral: '😐', curious: '🤔'
};
