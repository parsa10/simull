let selectedAgent = null;
let currentTab = 'current';

const detailPanel  = document.getElementById('detail-panel');
const detailName   = document.getElementById('detail-name');
const detailBio    = document.getElementById('detail-bio');
const detailContent= document.getElementById('detail-content');
const logEntries   = document.getElementById('log-entries');
const agentList    = document.getElementById('agent-list');
const clockEl      = document.getElementById('clock');
const dayLabel     = document.getElementById('day-label');
const tooltip      = document.getElementById('tooltip');

const EMOTION_LABEL = {
  happy: '😊 Happy', sad: '😢 Sad', excited: '🤩 Excited',
  worried: '😟 Worried', neutral: '😐 Neutral', curious: '🤔 Curious'
};
const EMOTION_EMOJI = {
  happy: '😊', sad: '😢', excited: '🤩', worried: '😟', neutral: '😐', curious: '🤔'
};

const MAX_LOG = 60;
const logBuffer = [];

export function initUI(agents, onSelectAgent) {
  agentList.innerHTML = '';
  agents.forEach(agent => {
    const li = document.createElement('li');
    li.id = `hud-${agent.id}`;
    li.innerHTML = `
      <span class="agent-dot" style="background:#${agent.color.toString(16).padStart(6,'0')}"></span>
      <span id="emotion-badge-${agent.id}" style="font-size:13px;flex-shrink:0">😐</span>
      <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${agent.name}</span>
      <span class="agent-status" id="status-${agent.id}">${agent.currentActivity}</span>
    `;
    li.addEventListener('click', () => onSelectAgent(agent));
    agentList.appendChild(li);
  });

  document.querySelectorAll('.dtab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dtab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentTab = tab.dataset.tab;
      if (selectedAgent) renderDetailContent(selectedAgent);
    });
  });

  document.querySelectorAll('.speed-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.simSpeed = parseFloat(btn.dataset.speed);
    });
  });
  window.simSpeed = 1;
}

export function updateAgentEmotion(agent) {
  const badge = document.getElementById(`emotion-badge-${agent.id}`);
  if (badge) badge.textContent = EMOTION_EMOJI[agent.emotion] || '😐';
  if (selectedAgent?.id === agent.id) renderDetailContent(agent);
}

export function selectAgent(agent) {
  selectedAgent = agent;
  detailPanel.classList.remove('hidden');
  detailName.textContent = agent.name;
  detailBio.textContent = `${agent.occupation} · ${agent.traits.join(', ')}`;
  renderDetailContent(agent);
}

export function deselectAgent() {
  selectedAgent = null;
  detailPanel.classList.add('hidden');
}

export function updateDetailPanel() {
  if (selectedAgent) renderDetailContent(selectedAgent);
}

function renderDetailContent(agent) {
  switch (currentTab) {
    case 'current': {
      const partner = agent.talkingTo
        ? (Array.isArray(agent.talkingTo)
            ? agent.talkingTo.map(a => a.name).join(' & ')
            : agent.talkingTo.name)
        : null;
      const latestGossip = agent.gossipMemories.slice(-1)[0];
      detailContent.innerHTML = `
        <div class="detail-row"><b>Activity:</b> ${agent.currentActivity}</div>
        <div class="detail-row"><b>Location:</b> ${agent.currentLocation}</div>
        <div class="detail-row"><b>Emotion:</b> ${EMOTION_LABEL[agent.emotion] || '😐 Neutral'}</div>
        <div class="detail-row"><b>Thought:</b> <em>${agent.lastThought || '...'}</em></div>
        ${partner ? `<div class="detail-row" style="color:#a0a0ff"><b>Talking to:</b> ${partner}</div>` : ''}
        ${agent.speechText ? `<div class="speech-preview">${agent.speechText}</div>` : ''}
        ${agent.isTalking && agent.chatHistory?.length ? (() => {
          const cur = agent.chatHistory[0];
          if (!cur || cur.lines.length === 0) return '';
          return `<div style="margin-top:8px;font-size:0.72rem;color:#888">Latest exchange:</div>` +
            cur.lines.slice(-3).map(l => {
              const hex = '#' + l.color.toString(16).padStart(6,'0');
              return `<div class="chat-line"><span class="chat-speaker" style="color:${hex}">${l.speaker.split(' ')[0]}:</span><span class="chat-text">${l.text}</span></div>`;
            }).join('');
        })() : ''}
        ${latestGossip ? `<div class="gossip-preview"><b>Latest gossip:</b> "${latestGossip.text}"<br><span style="color:#666;font-size:0.68rem">— from ${latestGossip.from} at ${latestGossip.time}</span></div>` : ''}
      `;
      break;
    }
    case 'chats': {
      if (!agent.chatHistory?.length) {
        detailContent.innerHTML = '<em style="color:#666">No conversations yet — wait for them to meet someone.</em>';
        break;
      }
      detailContent.innerHTML = agent.chatHistory.map(conv => {
        const partnerHex = '#' + conv.partnerColor.toString(16).padStart(6, '0');
        const linesHtml = conv.lines.map(l => {
          const speakerHex = '#' + l.color.toString(16).padStart(6, '0');
          return `<div class="chat-line">
            <span class="chat-speaker" style="color:${speakerHex}">${l.speaker.split(' ')[0]}:</span>
            <span class="chat-text">${l.text}</span>
          </div>`;
        }).join('');
        return `<div class="chat-record">
          <div class="chat-meta">${conv.time} · <span style="color:${partnerHex}">${conv.partner}</span> · ${conv.location}</div>
          ${linesHtml}
        </div>`;
      }).join('');
      break;
    }
    case 'memory':
      if (!agent.memories.length) {
        detailContent.innerHTML = '<em style="color:#666">No memories yet...</em>';
      } else {
        detailContent.innerHTML = agent.memories.slice().reverse().map(m => `
          <div class="memory-item">
            <div class="memory-time">${m.time} · ★${m.importance}</div>
            <div>${m.text}</div>
          </div>
        `).join('');
      }
      break;
    case 'plan':
      detailContent.innerHTML = agent.todayPlan?.length
        ? agent.todayPlan.map((p, i) => `<div style="padding:4px 0">${i + 1}. ${p}</div>`).join('')
        : '<em style="color:#666">No plan generated yet...</em>';
      break;
    case 'reflect':
      detailContent.innerHTML = agent.reflections.length
        ? agent.reflections.slice().reverse().map(r => `
          <div class="memory-item">
            <div class="memory-time">${r.time}</div>
            <div>${r.text}</div>
          </div>
        `).join('')
        : '<em style="color:#666">No reflections yet...</em>';
      break;
    case 'relations': {
      const others = (window._allAgents || []).filter(a => a.id !== agent.id);
      if (!others.length) {
        detailContent.innerHTML = '<em style="color:#666">No relationships yet...</em>';
        break;
      }
      const affinityBar = (val) => {
        const pct = ((val + 5) / 10) * 100;
        const color = val > 0 ? '#44cc88' : val < 0 ? '#cc4444' : '#6666aa';
        return `
          <div style="display:flex;align-items:center;gap:8px">
            <div style="width:72px;height:7px;background:#1a1a3a;border-radius:4px;overflow:hidden">
              <div style="width:${pct}%;height:100%;background:${color};border-radius:4px"></div>
            </div>
            <span style="font-size:0.7rem;color:${color}">${val > 0 ? '+' : ''}${val.toFixed(1)}</span>
          </div>`;
      };
      const sorted = others.slice().sort((a, b) => agent.getAffinity(b.id) - agent.getAffinity(a.id));
      detailContent.innerHTML = sorted.map(other => `
        <div class="memory-item">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
            <span style="color:#${other.color.toString(16).padStart(6,'0')}">
              ${EMOTION_EMOJI[other.emotion] || '😐'} ${other.name}
            </span>
            <span style="font-size:0.68rem;color:#666">${other.occupation}</span>
          </div>
          ${affinityBar(agent.getAffinity(other.id))}
        </div>
      `).join('');
      break;
    }
  }
}

export function updateAgentStatus(agent) {
  const el = document.getElementById(`status-${agent.id}`);
  if (el) el.textContent = agent.currentActivity;
  if (selectedAgent?.id === agent.id) renderDetailContent(agent);
}

export function updateClock(minuteOfDay, day) {
  const h = Math.floor(minuteOfDay / 60) % 24;
  const m = minuteOfDay % 60;
  clockEl.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  let period = 'Night';
  if (h >= 5 && h < 12) period = 'Morning';
  else if (h >= 12 && h < 17) period = 'Afternoon';
  else if (h >= 17 && h < 21) period = 'Evening';
  dayLabel.textContent = `Day ${day} — ${period}`;
}

export function addLog(timeStr, agentName, agentColor, message, type = 'normal') {
  const colorHex = '#' + agentColor.toString(16).padStart(6, '0');
  const entry = document.createElement('div');
  entry.className = `log-entry${type === 'social' ? ' log-social' : ''}`;
  entry.innerHTML = `<span class="log-time">[${timeStr}]</span> <span class="log-name" style="color:${colorHex}">${agentName}</span>: ${message}`;
  logBuffer.push(entry);
  if (logBuffer.length > MAX_LOG) {
    const old = logBuffer.shift();
    if (old.parentNode) old.parentNode.removeChild(old);
  }
  logEntries.appendChild(entry);
  logEntries.scrollTop = logEntries.scrollHeight;
}

export function showTooltip(text, x, y) {
  tooltip.style.display = 'block';
  tooltip.textContent = text;
  tooltip.style.left = (x + 14) + 'px';
  tooltip.style.top = (y - 10) + 'px';
}

export function hideTooltip() {
  tooltip.style.display = 'none';
}
