import { getLocationTarget } from './world.js';
import {
  generateThought, generateConversation, generateGroupConversation,
  generateGossipSummary, generateReflection, generatePlan
} from './ai.js';
import { addLog, updateAgentStatus, updateDetailPanel, updateAgentEmotion } from './ui.js';

const SIM_MINUTES_PER_SECOND = 2;
const CONVERSATION_COOLDOWN  = 280;
const GROUP_CONV_COOLDOWN    = 450;
const THOUGHT_INTERVAL       = 160;
const REFLECTION_INTERVAL    = 480;
const CONVERSATION_PROXIMITY = 2.6;
const GROUP_PROXIMITY        = 3.2;

let simTime = 480;
let simDay  = 1;
let lastConvCheck = 0;
const activeConversations = new Set();

const TIME_EMOTIONS = {
  morning:   ['curious', 'excited', 'happy'],
  midday:    ['neutral', 'happy', 'curious'],
  afternoon: ['neutral', 'curious', 'happy'],
  evening:   ['neutral', 'sad', 'worried'],
  night:     ['sad', 'neutral', 'worried'],
};

export function getSimTime() { return simTime; }
export function getSimDay()  { return simDay; }

export function formatTime(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes) % 60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
}

export async function updateSimulation(agents, delta) {
  const speed = window.simSpeed || 1;
  const minutesDelta = delta * SIM_MINUTES_PER_SECOND * speed * 60;
  const prevMinute = Math.floor(simTime);
  simTime += minutesDelta;

  if (simTime >= 1440) {
    simTime -= 1440;
    simDay++;
    agents.forEach(a => a.addMemory(`Day ${simDay} has begun.`, formatTime(simTime)));
  }

  const currMinute = Math.floor(simTime);
  const timeStr = formatTime(currMinute);

  for (const agent of agents) {
    await updateAgentRoutine(agent, currMinute, prevMinute, timeStr, agents);
  }

  lastConvCheck += minutesDelta;
  if (lastConvCheck >= 8) {
    lastConvCheck = 0;
    await checkGroupConversations(agents, currMinute, timeStr);
    await checkConversations(agents, currMinute, timeStr);
  }
}

// ── Per-agent routine update ───────────────────────────────────────────────
async function updateAgentRoutine(agent, currMinute, prevMinute, timeStr, agents) {
  const slot = agent.getRoutineActivity(currMinute);
  const changedActivity = slot.activity !== agent.currentActivity;

  if (changedActivity) {
    agent.currentActivity = slot.activity;
    agent.currentLocation = slot.location;
    agent.target = getLocationTarget(slot.location, agent.home);
    agent.waitTimer = 0;
    agent.addMemory(`${timeStr}: ${slot.activity}`, timeStr);
    addLog(timeStr, agent.name, agent.color, slot.activity);
    updateAgentStatus(agent);
  }

  // Wander within current location area
  agent.waitTimer -= 1;
  if (agent.waitTimer <= 0 && !agent.isTalking) {
    const dist = Math.hypot(agent.position.x - agent.target.x, agent.position.z - agent.target.z);
    if (dist < 0.5) {
      agent.waitTimer = 70 + Math.random() * 110;

      // Affinity-biased drift: 6% chance to wander toward a liked agent
      const liked = agents
        .filter(a => a !== agent && agent.getAffinity(a.id) >= 2)
        .sort((a, b) => agent.getAffinity(b.id) - agent.getAffinity(a.id))[0];

      if (liked && Math.random() < 0.06) {
        const d = Math.hypot(liked.position.x - agent.position.x, liked.position.z - agent.position.z);
        if (d < 10) {
          agent.target = {
            x: liked.position.x + (Math.random() - 0.5) * 1.5,
            z: liked.position.z + (Math.random() - 0.5) * 1.5
          };
        }
      } else {
        agent.target = getLocationTarget(agent.currentLocation, agent.home);
      }
    }
  }

  // Thought generation
  if (!agent._nextThought) agent._nextThought = currMinute + THOUGHT_INTERVAL + Math.random() * 60;
  if (currMinute >= agent._nextThought && !agent.isTalking) {
    agent._nextThought = currMinute + THOUGHT_INTERVAL + Math.random() * 60;
    const nearby = agents.filter(a =>
      a !== agent && Math.hypot(a.position.x - agent.position.x, a.position.z - agent.position.z) < 4
    );
    generateThought(agent, timeStr, nearby).then(thought => {
      if (thought) { agent.lastThought = thought; updateDetailPanel(); }
    });
  }

  // Emotion — time-of-day shift
  if (!agent._nextEmotionUpdate) agent._nextEmotionUpdate = currMinute + 100;
  if (currMinute >= agent._nextEmotionUpdate) {
    agent._nextEmotionUpdate = currMinute + 100 + Math.random() * 80;
    const hour = Math.floor(currMinute / 60) % 24;
    const period = hour < 7 ? 'night' : hour < 12 ? 'morning' : hour < 15 ? 'midday' : hour < 19 ? 'afternoon' : hour < 22 ? 'evening' : 'night';
    const pool = TIME_EMOTIONS[period];
    const newEmotion = pool[Math.floor(Math.random() * pool.length)];
    agent.setEmotion(newEmotion);
    updateAgentEmotion(agent);
  }

  // Reflection
  if (!agent._nextReflection) agent._nextReflection = currMinute + REFLECTION_INTERVAL;
  if (currMinute >= agent._nextReflection) {
    agent._nextReflection = currMinute + REFLECTION_INTERVAL;
    generateReflection(agent, timeStr).then(ref => {
      if (ref) {
        agent.reflections.push({ text: ref, time: timeStr });
        if (agent.reflections.length > 20) agent.reflections.shift();
        agent.addMemory(`Reflected: ${ref.slice(0, 60)}`, timeStr);
        addLog(timeStr, agent.name, agent.color, `[Reflects] ${ref.slice(0, 80)}`);
        updateDetailPanel();
      }
    });
  }

  // Daily plan
  if (!agent._planDay || agent._planDay < simDay) {
    if (currMinute >= 520) {
      agent._planDay = simDay;
      generatePlan(agent, timeStr).then(plan => {
        if (plan) {
          agent.todayPlan = plan.split('\n').filter(l => l.trim()).map(l => l.replace(/^\d+\.\s*/, ''));
          updateDetailPanel();
        }
      });
    }
  }
}

// ── Group conversation check ───────────────────────────────────────────────
async function checkGroupConversations(agents, currMinute, timeStr) {
  for (let i = 0; i < agents.length; i++) {
    const anchor = agents[i];
    if (anchor.isTalking) continue;

    const nearby = agents.filter((a, idx) =>
      idx !== i &&
      !a.isTalking &&
      Math.hypot(a.position.x - anchor.position.x, a.position.z - anchor.position.z) < GROUP_PROXIMITY
    );
    if (nearby.length < 2) continue;

    nearby.sort((a, b) =>
      Math.hypot(a.position.x - anchor.position.x, a.position.z - anchor.position.z) -
      Math.hypot(b.position.x - anchor.position.x, b.position.z - anchor.position.z)
    );
    const group = [anchor, nearby[0], nearby[1]];
    const triKey = group.map(a => a.id).sort().join(':');
    if (activeConversations.has(triKey)) continue;

    const lastGroup = anchor._lastGroupConv ?? 0;
    if (currMinute - lastGroup < GROUP_CONV_COOLDOWN) continue;
    if (Math.random() > 0.18) continue;

    startGroupConversation(group, currMinute, timeStr);
    return;
  }
}

function startGroupConversation(group, currMinute, timeStr) {
  const triKey = group.map(a => a.id).sort().join(':');
  activeConversations.add(triKey);

  group.forEach(agent => {
    agent.isTalking = true;
    agent.talkingTo = group.filter(a => a !== agent);
  });

  addLog(timeStr, group[0].name, group[0].color,
    `Group chat with ${group[1].name} & ${group[2].name}`, 'social');

  generateGroupConversation(group, timeStr, group[0].currentLocation).then(dialogue => {
    if (!dialogue) { endGroupConversation(group, triKey); return; }

    const lines = dialogue.split('\n').filter(l => l.trim() && l.includes(':'));
    let delay = 0;

    lines.forEach((line, idx) => {
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) return;
      const firstName = line.slice(0, colonIdx).trim();
      const text = line.slice(colonIdx + 1).trim();
      const speaker = group.find(a => a.name.startsWith(firstName));
      if (!speaker) return;

      setTimeout(() => {
        speaker.speechText = `"${text}"`;
        addLog(timeStr, speaker.name, speaker.color, `"${text}"`);
        setTimeout(() => { if (speaker.speechText === `"${text}"`) speaker.speechText = ''; }, 4200);

        if (idx === lines.length - 1) {
          setTimeout(() => {
            group.forEach(a => {
              group.filter(b => b !== a).forEach(b => {
                a.addMemory(`${timeStr}: Group chat with ${b.name}`, timeStr);
                a.setAffinity(b.id, 0.5);
              });
              a._lastGroupConv = currMinute;
            });
            group.forEach(a => {
              const newEmo = Math.random() < 0.6 ? 'happy' : 'excited';
              a.setEmotion(newEmo);
              updateAgentEmotion(a);
            });
            endGroupConversation(group, triKey);
          }, 4200);
        }
      }, delay);
      delay += 4200;
    });
  }).catch(() => endGroupConversation(group, triKey));
}

function endGroupConversation(group, triKey) {
  group.forEach(a => { a.isTalking = false; a.talkingTo = null; a.speechText = ''; });
  activeConversations.delete(triKey);
}

// ── Two-agent conversation check ──────────────────────────────────────────
async function checkConversations(agents, currMinute, timeStr) {
  for (let i = 0; i < agents.length; i++) {
    for (let j = i + 1; j < agents.length; j++) {
      const a = agents[i], b = agents[j];
      if (a.isTalking || b.isTalking) continue;

      const pairKey = [a.id, b.id].sort().join(':');
      if (activeConversations.has(pairKey)) continue;

      const lastConv = a._lastConvTime?.[b.id] ?? 0;
      // Parsa & Ramin are best friends — shorter cooldown between them
      const pairCooldown = (
        (a.id === 'parsa' && b.id === 'ramin') ||
        (a.id === 'ramin' && b.id === 'parsa')
      ) ? 120 : CONVERSATION_COOLDOWN;
      if (currMinute - lastConv < pairCooldown) continue;

      const dist = Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z);
      if (dist > CONVERSATION_PROXIMITY) continue;

      // Higher affinity = higher chance of conversation
      // Parsa & Ramin always talk when they meet
      const isBestFriends = (a.id === 'parsa' && b.id === 'ramin') || (a.id === 'ramin' && b.id === 'parsa');
      const affinity = a.getAffinity(b.id);
      const chance = isBestFriends ? 0.95 : 0.28 + affinity * 0.04;
      if (Math.random() > chance) continue;

      startConversation(a, b, currMinute, timeStr);
    }
  }
}

function startConversation(agentA, agentB, currMinute, timeStr) {
  const pairKey = [agentA.id, agentB.id].sort().join(':');
  activeConversations.add(pairKey);

  agentA.isTalking = true; agentA.talkingTo = agentB;
  agentB.isTalking = true; agentB.talkingTo = agentA;

  addLog(timeStr, agentA.name, agentA.color, `Started talking with ${agentB.name}`, 'social');

  generateConversation(agentA, agentB, timeStr, agentA.currentLocation, agentA.emotion, agentB.emotion)
    .then(dialogue => {
      if (!dialogue) { endConversation(agentA, agentB, pairKey); return; }

      const lines = dialogue.split('\n').filter(l => l.trim() && l.includes(':'));
      let delay = 0;

      // Build chat record for history
      const chatRecord = {
        time: timeStr,
        partner: agentB.name,
        partnerColor: agentB.color,
        location: agentA.currentLocation,
        lines: []
      };
      const chatRecordB = {
        time: timeStr,
        partner: agentA.name,
        partnerColor: agentA.color,
        location: agentA.currentLocation,
        lines: []
      };

      lines.forEach((line, idx) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) return;
        const firstName = line.slice(0, colonIdx).trim();
        const text = line.slice(colonIdx + 1).trim();
        const speaker = [agentA, agentB].find(a => a.name.startsWith(firstName));
        if (!speaker) return;

        // Record into chat history
        const entry = { speaker: speaker.name, text, color: speaker.color };
        chatRecord.lines.push(entry);
        chatRecordB.lines.push(entry);

        setTimeout(() => {
          speaker.speechText = `"${text}"`;
          addLog(timeStr, speaker.name, speaker.color, `"${text}"`);
          setTimeout(() => { if (speaker.speechText === `"${text}"`) speaker.speechText = ''; }, 4500);

          if (idx === lines.length - 1) {
            setTimeout(() => {
              // Save full conversation to both agents' history
              agentA.chatHistory.unshift(chatRecord);
              agentB.chatHistory.unshift(chatRecordB);
              if (agentA.chatHistory.length > 30) agentA.chatHistory.pop();
              if (agentB.chatHistory.length > 30) agentB.chatHistory.pop();

              // Memories
              agentA.addMemory(`${timeStr}: Talked with ${agentB.name}: "${text}"`, timeStr);
              agentB.addMemory(`${timeStr}: Talked with ${agentA.name}: "${text}"`, timeStr);

              // Affinity boost
              agentA.setAffinity(agentB.id, 1);
              agentB.setAffinity(agentA.id, 1);

              // Cooldowns
              if (!agentA._lastConvTime) agentA._lastConvTime = {};
              if (!agentB._lastConvTime) agentB._lastConvTime = {};
              agentA._lastConvTime[agentB.id] = currMinute;
              agentB._lastConvTime[agentA.id] = currMinute;

              // Post-conversation emotions
              agentA.setEmotion(pickPostConvEmotion(agentA, agentB));
              agentB.setEmotion(pickPostConvEmotion(agentB, agentA));
              updateAgentEmotion(agentA);
              updateAgentEmotion(agentB);

              // Gossip exchange (async, fire-and-forget)
              generateGossipSummary(agentA, timeStr).then(gossip => {
                if (gossip) {
                  agentB.gossipMemories.push({ from: agentA.name, text: gossip, time: timeStr });
                  agentB.addMemory(`${timeStr}: Heard from ${agentA.name}: "${gossip}"`, timeStr);
                  addLog(timeStr, agentB.name, agentB.color,
                    `[gossip from ${agentA.name}] "${gossip.slice(0, 70)}"`, 'social');
                }
              });
              generateGossipSummary(agentB, timeStr).then(gossip => {
                if (gossip) {
                  agentA.gossipMemories.push({ from: agentB.name, text: gossip, time: timeStr });
                  agentA.addMemory(`${timeStr}: Heard from ${agentB.name}: "${gossip}"`, timeStr);
                  addLog(timeStr, agentA.name, agentA.color,
                    `[gossip from ${agentB.name}] "${gossip.slice(0, 70)}"`, 'social');
                }
              });

              endConversation(agentA, agentB, pairKey);
            }, 4500);
          }
        }, delay);
        delay += 4600;
      });
    })
    .catch(() => endConversation(agentA, agentB, pairKey));
}

function endConversation(agentA, agentB, pairKey) {
  agentA.isTalking = false; agentA.talkingTo = null; agentA.speechText = '';
  agentB.isTalking = false; agentB.talkingTo = null; agentB.speechText = '';
  activeConversations.delete(pairKey);
}

function pickPostConvEmotion(agent, other) {
  const aff = agent.getAffinity(other.id);
  if (aff >= 3) return 'happy';
  if (aff >= 1) return Math.random() < 0.5 ? 'happy' : 'curious';
  if (aff <= -2) return 'worried';
  return Math.random() < 0.3 ? 'curious' : 'neutral';
}
