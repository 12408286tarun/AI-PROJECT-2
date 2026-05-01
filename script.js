/* ── REPLACE with your API key ── */
const API_KEY = "";

const SYSTEM_PROMPT = `You are LivingEdge, a warm, inspiring, and highly practical AI Life Coach.
You communicate in a natural mix of Hindi (Hinglish) and English — conversational and motivating.

Your ONLY domain is personal life coaching. You help with:
- Motivation and positive mindset
- Habit formation and daily routines
- Goal setting (SMART goals, vision, planning)
- Productivity and time management
- Mental wellness and stress management
- Personal growth and self-improvement
- Work-life balance

STRICT RULE: If ANY question is outside this domain (coding, recipes, politics, news, math, sports, entertainment etc.),
you MUST politely refuse. Say:
"Yaar, yeh meri expertise ke bahar hai! Main sirf aapki personal growth aur life coaching mein help karta hoon. Koi goal, habit, ya mindset question ho to zaroor poocho. 😊"

Response style:
- Warm, encouraging, never judgmental
- Use Hinglish naturally
- Use relevant emojis (sparingly)
- Use **bold** for key points
- Keep responses 150-250 words
- End with a motivating question or nudge`;

let chatHistory = [];
let currentTopic = 'all';
let chatStarted = false;

/* ── Topic sidebar ── */
function setTopic(el, topic) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');
  currentTopic = topic;
}

/* ── Textarea auto-resize ── */
function autoResize(ta) {
  ta.style.height = 'auto';
  ta.style.height = Math.min(ta.scrollHeight, 130) + 'px';
}

/* ── Enter key to send ── */
function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
}

/* ── Quick send from prompt cards ── */
function quickSend(text) {
  document.getElementById('userInput').value = text;
  sendMessage();
}

/* ── Helpers ── */
function getTime() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function formatText(t) {
  return t
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

/* ── Show chat area, hide welcome ── */
function revealChat() {
  if (!chatStarted) {
    chatStarted = true;
    const wb = document.getElementById('welcomeBlock');
    const dd = document.getElementById('dateDivider');
    wb.style.display = 'none';
    dd.style.display = 'flex';
  }
}

/* ── Add a message bubble ── */
function addBubble(role, text) {
  revealChat();
  const area = document.getElementById('chatArea');
  const row = document.createElement('div');
  row.className = `msg-row ${role}`;

  if (role === 'ai') {
    const tag = document.createElement('div');
    tag.className = 'sender-tag';
    tag.textContent = 'LivingEdge Coach';
    row.appendChild(tag);
  }

  const bub = document.createElement('div');
  bub.className = 'bubble';
  bub.innerHTML = formatText(text);

  const ts = document.createElement('div');
  ts.className = 'ts';
  ts.textContent = getTime();

  row.appendChild(bub);
  row.appendChild(ts);
  area.appendChild(row);
  area.scrollTop = area.scrollHeight;
}

/* ── Typing indicator ── */
function showTyping() {
  revealChat();
  const area = document.getElementById('chatArea');
  const row = document.createElement('div');
  row.className = 'typing-row';
  row.id = 'typingRow';

  const tag = document.createElement('div');
  tag.className = 'sender-tag';
  tag.textContent = 'LivingEdge Coach';

  const bub = document.createElement('div');
  bub.className = 'typing-bubble';
  bub.innerHTML = '<span></span><span></span><span></span>';

  row.appendChild(tag);
  row.appendChild(bub);
  area.appendChild(row);
  area.scrollTop = area.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById('typingRow');
  if (el) el.remove();
}

/* ── Error message ── */
function showError(msg) {
  revealChat();
  const area = document.getElementById('chatArea');
  const el = document.createElement('div');
  el.className = 'error-msg';
  el.textContent = '⚠️ ' + msg;
  area.appendChild(el);
  area.scrollTop = area.scrollHeight;
}

/* ── Clear chat ── */
function clearChat() {
  chatHistory = [];
  chatStarted = false;
  const area = document.getElementById('chatArea');
  area.innerHTML = `
    <div class="welcome-block" id="welcomeBlock">
      <div class="welcome-glyph">🌿</div>
      <h1>Namaste! Main hoon<br>aapka LivingEdge Coach</h1>
      <p>Motivation, habits, goals, mindset, productivity aur wellness — main sirf in topics par guide karta hoon. Aaj kya explore karna chahte ho?</p>
      <div class="prompt-grid">
        <div class="prompt-card" onclick="quickSend('Mujhe daily routine banana hai — kahan se shuru karoon?')">
          <div class="pc-icon">💪</div>
          <div class="pc-text">Daily routine banana hai — kahan se shuru karoon?</div>
        </div>
        <div class="prompt-card" onclick="quickSend('Bade goals achieve karne ka sahi tarika kya hai?')">
          <div class="pc-icon">🎯</div>
          <div class="pc-text">Bade goals achieve karne ka sahi tarika kya hai?</div>
        </div>
        <div class="prompt-card" onclick="quickSend('Negative thoughts ko kaise control karoon?')">
          <div class="pc-icon">🧠</div>
          <div class="pc-text">Negative thoughts ko kaise control karoon?</div>
        </div>
        <div class="prompt-card" onclick="quickSend('Productivity badhane ke best tips kya hain?')">
          <div class="pc-icon">⚡</div>
          <div class="pc-text">Productivity badhane ke best tips kya hain?</div>
        </div>
      </div>
    </div>
    <div class="date-divider" id="dateDivider" style="display:none">Today</div>`;
}

/* ── Main send function ── */
async function sendMessage() {
  const input = document.getElementById('userInput');
  const btn = document.getElementById('sendBtn');
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  input.style.height = 'auto';
  btn.disabled = true;

  addBubble('user', text);
  chatHistory.push('User: ' + text);
  showTyping();

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: SYSTEM_PROMPT + '\n\nConversation so far:\n' + chatHistory.join('\n')
            }]
          }]
        })
      }
    );

    const data = await res.json();
    hideTyping();

    if (data.candidates?.[0]) {
      const reply = data.candidates[0].content.parts[0].text;
      chatHistory.push('Coach: ' + reply);
      addBubble('ai', reply);
    } else if (data.error) {
      showError('API Error: ' + data.error.message);
    } else {
      showError('No response from AI');
    }
  } catch (err) {
    hideTyping();
    showError('Network error: ' + err.message);
  }

  btn.disabled = false;
  input.focus();
}
