let API_KEY = '';

export function setApiKey(key) { API_KEY = key; }

const BASE_URL = 'https://api.anthropic.com/v1/messages';

async function callClaude(systemPrompt, userMessage, maxTokens = 200) {
  if (!API_KEY) return null;
  try {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }]
      })
    });
    if (!res.ok) { console.error('API error:', await res.text()); return null; }
    const data = await res.json();
    return data.content?.[0]?.text?.trim() ?? null;
  } catch (e) {
    console.error('Fetch error:', e);
    return null;
  }
}

// ── Agent thought ──────────────────────────────────────────────────────────
export async function generateThought(agent, timeStr, nearbyAgents) {
  const system = `You are ${agent.name}, a ${agent.occupation}.
Personality: ${agent.traits.join(', ')}.
Bio: ${agent.bio}
Respond with a single short internal thought (max 20 words). First person only.`;

  const nearby = nearbyAgents.length > 0
    ? `Nearby: ${nearbyAgents.map(a => a.name).join(', ')}.`
    : 'You are alone.';

  return await callClaude(system,
    `Time: ${timeStr}. Activity: ${agent.currentActivity}. ${nearby}\nMemories:\n${agent.getRecentMemories(5)}\nYour thought?`,
    65);
}

// ── 5-line conversation between two agents ────────────────────────────────
export async function generateConversation(agentA, agentB, timeStr, context, emotionA, emotionB) {
  const affinityDesc = agentA.getAffinity(agentB.id) >= 2 ? 'good friends'
    : agentA.getAffinity(agentB.id) <= -2 ? 'not very close'
    : 'acquaintances';

  const system = `You are writing a realistic conversation between two people in a small town.
${agentA.name} (${agentA.occupation}): ${agentA.bio}. Traits: ${agentA.traits.join(', ')}. Currently feeling: ${emotionA}.
${agentB.name} (${agentB.occupation}): ${agentB.bio}. Traits: ${agentB.traits.join(', ')}. Currently feeling: ${emotionB}.
They are ${affinityDesc}.

Write exactly 5 lines alternating, starting with ${agentA.name}. Format strictly:
${agentA.name}: [line]
${agentB.name}: [line]
${agentA.name}: [line]
${agentB.name}: [line]
${agentA.name}: [line]

Each line max 18 words. Natural, personality-driven. No stage directions or narration.`;

  return await callClaude(system,
    `Time: ${timeStr}. Location: ${context}.\n${agentA.name} memories: ${agentA.getRecentMemories(3)}\n${agentB.name} memories: ${agentB.getRecentMemories(3)}`,
    280);
}

// ── 6-line group conversation among 3 agents ─────────────────────────────
export async function generateGroupConversation(agents, timeStr, context) {
  const [a, b, c] = agents;
  const system = `You are writing a lively group conversation between three people in a small town.
${a.name} (${a.occupation}, ${a.traits.join(', ')}): ${a.bio}
${b.name} (${b.occupation}, ${b.traits.join(', ')}): ${b.bio}
${c.name} (${c.occupation}, ${c.traits.join(', ')}): ${c.bio}

Write exactly 6 lines rotating naturally among all three. Format:
SpeakerFirstName: [line]

Each line max 16 words. Engaging, personality-consistent. No narration.`;

  return await callClaude(system,
    `Time: ${timeStr}. Location: ${context}. Write their exchange.`,
    320);
}

// ── Gossip: agent shares something from their recent memories ────────────
export async function generateGossipSummary(agent, timeStr) {
  const mems = agent.getRecentMemories(6);
  if (!mems || mems.trim().length < 20) return null;

  const system = `You are ${agent.name}, a ${agent.occupation} with traits: ${agent.traits.join(', ')}.
Share ONE interesting piece of news or gossip from your recent experiences. Max 20 words. First person, conversational.`;

  return await callClaude(system,
    `Your recent memories:\n${mems}\nWhat's one interesting thing you'd share with a neighbor?`,
    65);
}

// ── Reflection ────────────────────────────────────────────────────────────
export async function generateReflection(agent, timeStr) {
  const system = `You are ${agent.name}, a ${agent.occupation}.
Personality: ${agent.traits.join(', ')}. Bio: ${agent.bio}
Write a brief personal reflection (1-2 sentences, max 40 words). First person, stay in character.`;

  return await callClaude(system,
    `Time: ${timeStr}. Memories:\n${agent.getRecentMemories(10)}\nYour reflection:`,
    90);
}

// ── Daily plan ────────────────────────────────────────────────────────────
export async function generatePlan(agent, timeStr) {
  const system = `You are ${agent.name}, a ${agent.occupation}.
Personality: ${agent.traits.join(', ')}. Bio: ${agent.bio}
Generate 3 concrete plans for later today. Numbered list. Each under 12 words.`;

  return await callClaude(system,
    `Time: ${timeStr}. Currently: ${agent.currentActivity}.\nMemories: ${agent.getRecentMemories(5)}\nYour plans:`,
    110);
}

// ── Reaction to an event ──────────────────────────────────────────────────
export async function generateReaction(agent, event, timeStr) {
  const system = `You are ${agent.name}, a ${agent.occupation}.
Personality: ${agent.traits.join(', ')}.
React to an event in one sentence (max 20 words, first person).`;

  return await callClaude(system, `Time: ${timeStr}. Event: "${event}"\nYour reaction?`, 65);
}
