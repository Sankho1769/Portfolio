/* ── ASTRONAUT JS ── CrewMind v2.0 ── */
const API = 'http://127.0.0.1:8001';

let isSpeaking = false;
let selectedCharacter = null;
let isRecording = false;
let autoScanActive = false;
let autoScanInterval = null;
let sessionStart = Date.now();
let sessionTimerInterval = null;
let backendOnline = false;
let currentFaceData = { emotion: 'neutral', stress: 0, anxiety: 0, fatigue: 0 };
let webcamStream = null;

// ── Startup ──────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  generateStars();
  setMissionDay();
  loadCharacters();
  checkBackend();
  setInterval(checkBackend, 8000);
});

function generateStars() {
  const s = document.getElementById('stars');
  if (!s) return;
  let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">';
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * 2000, y = Math.random() * 1200;
    const r = Math.random() * 1.2 + 0.3, o = Math.random() * 0.5 + 0.1;
    svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="white" opacity="${o}"/>`;
  }
  s.innerHTML = svg + '</svg>';
}

function setMissionDay() {
  const dayEl = document.getElementById('mission-day');
  if (dayEl) {
    const d = Math.floor((Date.now() - new Date('2025-01-01').getTime()) / 86400000);
    dayEl.textContent = d;
  }
}

// ── Backend ───────────────────────────────────────────────────────────────
async function checkBackend() {
  const badge = document.getElementById('backend-badge');
  try {
    const r = await fetch(`${API}/health`, { signal: AbortSignal.timeout(3000) });
    backendOnline = r.ok;
  } catch { 
    backendOnline = false; 
  }
  
  if (badge) {
    badge.textContent = backendOnline ? '● ONLINE' : '● OFFLINE';
    badge.className = 'badge ' + (backendOnline ? 'online' : 'offline');
  }
}

// ── Characters ────────────────────────────────────────────────────────────
async function loadCharacters() {
  const grid = document.getElementById('character-grid');
  if (!grid) return;
  
  let chars = DEFAULT_CHARACTERS;
  if (backendOnline) {
    try {
      const r = await fetch(`${API}/characters`);
      const d = await r.json();
      if (d.characters) chars = d.characters;
    } catch {}
  }
  grid.innerHTML = chars.map(c => `
    <div class="char-card" id="card-${c.id}" style="--card-color:${c.color}"
         onclick="selectCharacter('${c.id}', '${c.color}', '${c.icon}', '${c.name}', \`${c.greeting}\`)">
      <span class="char-icon">${c.icon}</span>
      <div class="char-name">${c.name.toUpperCase()}</div>
      <div class="char-desc">${c.description}</div>
      <div class="char-tone">${c.tone}</div>
      <button class="char-select-btn">SELECT →</button>
    </div>
  `).join('');
}

const DEFAULT_CHARACTERS = [
  { id:'mother', name:'Mother', icon:'🌸', color:'#ff88cc', description:'Warm, unconditional love and gentle wisdom', tone:'warm · nurturing · calming', greeting:'Hello sweetheart. I\'m right here with you. How are you feeling today?' },
  { id:'father', name:'Father', icon:'⭐', color:'#5588ff', description:'Steady, proud, and quietly supportive', tone:'steady · proud · grounding', greeting:'Good to hear from you. I\'ve been thinking about you. How\'s it going up there?' },
  { id:'sister', name:'Sister', icon:'💫', color:'#aa55ff', description:'Playful, honest, and fiercely loyal', tone:'honest · playful · loyal', greeting:'Hey! I was literally just thinking about you. What\'s going on up there?' },
  { id:'friend', name:'Friend', icon:'🌟', color:'#00ff88', description:'Casual, non-judgmental, always present', tone:'casual · supportive · present', greeting:'Hey! So glad you reached out. What\'s on your mind?' },
  { id:'partner', name:'Partner', icon:'❤️', color:'#ff5577', description:'Intimate, deeply understanding, full of longing', tone:'intimate · loving · tender', greeting:'I\'ve been counting the days. Seeing your message means everything. How are you really doing?' },
  { id:'commander', name:'Commander', icon:'🚀', color:'#00d4ff', description:'Focused, motivating, mission-operational', tone:'focused · motivating · precise', greeting:'Crew member. Status check. How are you holding up?' }
];

function selectCharacter(id, color, icon, name, greeting) {
  selectedCharacter = { id, color, icon, name, greeting };
  document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
  const card = document.getElementById(`card-${id}`);
  if (card) card.classList.add('selected');
  setTimeout(() => showVoiceScreen(selectedCharacter), 300);
}

// ── Voice Screen ──────────────────────────────────────────────────────────
function showVoiceScreen(char) {
  document.getElementById('screen-select')?.classList.remove('active');
  document.getElementById('screen-voice')?.classList.add('active');

  // Apply character styling
  document.documentElement.style.setProperty('--accent-color', char.color);
  
  const orbIcon = document.getElementById('orb-icon');
  if (orbIcon) orbIcon.textContent = char.icon;
  
  const compName = document.getElementById('companion-name-display');
  if (compName) compName.textContent = char.name.toUpperCase();
  
  const activeName = document.getElementById('active-char-name');
  if (activeName) activeName.textContent = char.name.toUpperCase();
  
  const aiGreeting = document.getElementById('ai-greeting');
  if (aiGreeting) aiGreeting.textContent = char.greeting;

  // Start session timer
  sessionStart = Date.now();
  sessionTimerInterval = setInterval(updateSessionTimer, 1000);

  // Init webcam
  initWebcam();

  // Initial face scan after 2s
  setTimeout(triggerFaceScan, 2000);
}

function goBack() {
  clearInterval(sessionTimerInterval);
  clearInterval(autoScanInterval);
  stopMic();
  if (webcamStream) webcamStream.getTracks().forEach(t => t.stop());
  document.getElementById('screen-voice')?.classList.remove('active');
  document.getElementById('screen-select')?.classList.add('active');
  selectedCharacter = null;
}

function updateSessionTimer() {
  const s = Math.floor((Date.now() - sessionStart) / 1000);
  const m = Math.floor(s / 60), sec = s % 60;
  const el = document.getElementById('session-time');
  if (el) el.textContent = `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}

// ── Webcam ─────────────────────────────────────────────────────────────────
async function initWebcam() {
  try {
    webcamStream = await navigator.mediaDevices.getUserMedia({ 
      video: { width: 320, height: 240 }, 
      audio: false 
    });
    const video = document.getElementById('webcam');
    if (video) {
      video.srcObject = webcamStream;
      console.log('Webcam Started');
    }
  } catch (e) { 
    console.warn('Webcam unavailable:', e); 
  }
}

async function triggerFaceScan() {

  console.log("SCAN STARTED");

  if (!webcamStream) {
    console.log("No webcam stream");
    return;
  }

  const video = document.getElementById('webcam');
  const canvas = document.getElementById('capture-canvas');

  if (!video || !canvas) {
    console.log("Missing video or canvas");
    return;
  }

  const ctx = canvas.getContext('2d');

  canvas.width = video.videoWidth || 320;
  canvas.height = video.videoHeight || 240;

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const imageData = canvas.toDataURL('image/jpeg');

  console.log("Image captured");

  try {

    const response = await fetch(
      "http://127.0.0.1:8001/detect-emotion",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image: imageData
        })
      }
    );

    console.log("Response received");

    const data = await response.json();

    console.log("Emotion API:", data);

    if (data.success) {

      currentFaceData = {
  emotion: data.emotion.toLowerCase(),
  stress: data.stress || 0,
  anxiety: data.anxiety || 0,
  fatigue: data.fatigue || 0
};

      updateHUD(
        currentFaceData.emotion,
        currentFaceData.stress,
        currentFaceData.anxiety,
        currentFaceData.fatigue
      );

      console.log("HUD UPDATED");
    }

  } catch (error) {

    console.error("FULL ERROR:", error);
  }
}
function toggleAutoScan() {
  autoScanActive = !autoScanActive;
  const btn = document.getElementById('auto-scan-btn');
  if (!btn) return;

  if (autoScanActive) {
    btn.classList.add('active');
    btn.innerHTML = '<span>⟳</span> AUTO ON';
    triggerFaceScan(); 
    autoScanInterval = setInterval(triggerFaceScan, 10000);
  } else {
    btn.classList.remove('active');
    btn.innerHTML = '<span>⟳</span> AUTO SCAN';
    clearInterval(autoScanInterval);
  }
}

function updateHUD(emotion, stress, anxiety, fatigue) {

  emotion = (emotion || "neutral").toLowerCase();

  const stateMap = {
    angry: 'STRESSED',
    fear: 'ANXIOUS',
    anxiety: 'ANXIOUS',
    sad: 'FATIGUED',
    happy: 'CALM',
    neutral: 'NOMINAL',
    surprise: 'ALERT',
    disgust: 'UNEASY'
  };

  const colorMap = {
    angry: '#ff3366',
    fear: '#ff6600',
    anxiety: '#ff6600',
    sad: '#7b2fff',
    happy: '#00ff88',
    neutral: '#00d4ff',
    surprise: '#ffaa00',
    disgust: '#ff6600'
  };

  const emotionEl = document.getElementById('hud-emotion');
  const stressEl = document.getElementById('hud-stress');
  const anxietyEl = document.getElementById('hud-anxiety');
  const fatigueEl = document.getElementById('hud-fatigue');

  console.log("HUD UPDATE:", emotion);

  if (emotionEl) {
    emotionEl.textContent =
      stateMap[emotion] || emotion.toUpperCase();

    emotionEl.style.color =
      colorMap[emotion] || '#00d4ff';
  }

  if (stressEl) {
    stressEl.textContent =
      `${Math.round(stress * 100)}%`;
  }

  if (anxietyEl) {
    anxietyEl.textContent =
      `${Math.round(anxiety * 100)}%`;
  }

  if (fatigueEl) {
    fatigueEl.textContent =
      `${Math.round(fatigue * 100)}%`;
  }
}

function toggleMic() {

  if (isRecording) {

    stopMic();

    return;
  }

  startMic();
}
// ── Voice Input (Speech Recognition) ──────────────────────────────────────
async function startMic() {

  // STOP OLD SPEECH
  window.speechSynthesis.cancel();

  isSpeaking = false;

  isRecording = true;

  document.getElementById('mic-btn')
    ?.classList.add('recording');

  const micLabel =
    document.getElementById(
      'mic-label'
    );

  if (micLabel)
    micLabel.textContent =
      'LISTENING...';

  const micStatus =
    document.getElementById(
      'mic-status'
    );

  if (micStatus)
    micStatus.textContent =
      'Listening offline...';

  document.getElementById(
    'waveform'
  )?.classList.add('active');

  try {

    const response =
      await fetch(
        `${API}/offline-listen`,
        {
          method: 'POST'
        }
      );

    const data =
      await response.json();

    stopMic();

    console.log(
      "VOICE DATA:",
      data
    );

    // EMPTY SPEECH
    if (
      !data ||
      !data.text ||
      data.text.trim() === ""
    ) {

      addMessage(
        'ai',
        "I couldn't hear that clearly."
      );

      speakResponse(
        "I couldn't hear that clearly."
      );

      return;
    }

    const transBox =
      document.getElementById(
        'transcript-box'
      );

    const transText =
      document.getElementById(
        'transcript-text'
      );

    if (transText)
      transText.textContent =
        data.text;

    if (transBox)
      transBox.classList.remove(
        'hidden'
      );

    await sendVoiceMessage(
      data.text
    );

  } catch (err) {

    console.error(
      "MIC ERROR:",
      err
    );

    stopMic();

    if (micStatus)
      micStatus.textContent =
        'Offline voice failed';

    addMessage(
      'ai',
      'Voice system error.'
    );
  }
}


function stopMic() {

  isRecording = false;

  document.getElementById('mic-btn')
    ?.classList.remove('recording');

  const micLabel =
    document.getElementById(
      'mic-label'
    );

  if (micLabel)
    micLabel.textContent =
      'HOLD TO SPEAK';

  const micStatus =
    document.getElementById(
      'mic-status'
    );

  if (micStatus)
    micStatus.textContent =
      'Tap the button and speak';

  document.getElementById(
    'waveform'
  )?.classList.remove('active');
}

// ── Send Message to Backend ────────────────────────────────────────────────
async function sendVoiceMessage(text) {

  if (
    !text.trim() ||
    !selectedCharacter
  ) return;

  addMessage(
    'user',
    text
  );

  setOrbState(
    'thinking'
  );

  const payload = {

    message: text,

    character:
      selectedCharacter.id,

    session_id:
      `session_${sessionStart}`,

    face_emotion:
      currentFaceData.emotion,

    face_stress:
      currentFaceData.stress,

    face_anxiety:
      currentFaceData.anxiety,

    face_fatigue:
      currentFaceData.fatigue,

    voice_stress: 0
  };

  if (backendOnline) {

    try {

      const res = await fetch(
        `${API}/converse`,
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json'
          },

          body: JSON.stringify(
            payload
          )
        }
      );

      const d =
        await res.json();

      handleResponse(d);

    } catch (e) {

      handleOfflineResponse(
        text
      );
    }

  } else {

    handleOfflineResponse(
      text
    );
  }
}
function handleResponse(d) {

  console.log(
    "FULL BACKEND RESPONSE:",
    d
  );

  let response =
    d.response;

  // EMPTY RESPONSE
  if (
    !response ||
    response.trim() === ""
  ) {

    handleOfflineResponse(
      "fallback"
    );

    return;
  }

  // SHOW AI MESSAGE
  addMessage(
    'ai',
    response
  );

  // SPEAK
  speakResponse(
    response
  );

  // ORB STATE
  setOrbState(
    'speaking'
  );

  // RESET ORB
  setTimeout(() => {

    setOrbState(
      'idle'
    );

  }, 5000);

  // UPDATE HUD
  updateHUD(
    d.emotional_state || 'neutral',
    d.combined_stress || 0,
    currentFaceData.anxiety,
    currentFaceData.fatigue
  );
}

function handleOfflineResponse(text) {

  const charId =
    selectedCharacter?.id || "friend";

  const responses =
    OFFLINE_RESPONSES[charId] ||
    OFFLINE_RESPONSES.friend;

  const tl =
    text.toLowerCase();

  let cat = 'neutral';

  if (
    /tired|exhaust|sleep|fatigue/
    .test(tl)
  ) {
    cat = 'fatigued';
  }

  else if (
    /scared|fear|afraid|worry|anxious/
    .test(tl)
  ) {
    cat = charId === 'father'
      ? 'anxious'
      : 'fear';
  }

  else if (
    /sad|depress/
    .test(tl)
  ) {
    cat = charId === 'father'
      ? 'depressed'
      : 'sad';
  }

  else if (
    /alone|lonely/
    .test(tl)
  ) {
    cat = charId === 'father'
      ? 'lonely'
      : 'sad';
  }

  else if (
    /fail|failure|lost|cannot|can't/
    .test(tl)
  ) {
    cat = charId === 'father'
      ? 'failure'
      : 'stressed';
  }

  else if (
    /stress|overwhelm|pressure|hard|difficult|overthink/
    .test(tl)
  ) {
    cat = charId === 'father'
      ? 'overthinking'
      : 'stressed';
  }

  let pool =
    responses[cat];

  if (
    !pool ||
    !Array.isArray(pool) ||
    pool.length === 0
  ) {

    pool =
      responses.neutral ||
      ["I'm here with you."];
  }

  const response =
    pool[
      Math.floor(
        Math.random() *
        pool.length
      )
    ];

  addMessage(
    'ai',
    response
  );

  speakResponse(
    response
  );

  setOrbState(
    'speaking'
  );

  setTimeout(() => {

    setOrbState(
      'idle'
    );

  }, 5000);
}
const OFFLINE_RESPONSES = {
  mother: {
    neutral: ["I'm always so glad when you reach out, Jpydip.", "Tell me what's on your mind, my dear."],
    stressed: ["You don't have to hold it all in. I'm right here.", "Take a breath with me. You've handled hard things before."],
    sad: ["It's okay to feel this way. Let yourself have this moment.", "I wish I could hold you right now. You are loved."],
    fear: ["Fear just means your heart is still open. That's beautiful.", "I believe in you more than you know."],
    fatigued: ["Rest isn't giving up — it's how you come back stronger.", "Even the stars need the darkness to shine. Rest now."]
  },
  commander: {
    neutral: ["Status check complete. What's on your mind?", "Mission logs show you've been pushing hard. How are you holding up?"],
    stressed: ["Stress is data. Acknowledge it and redirect to what you can control.", "You have the training. Trust it."],
    sad: ["Low morale is an operational factor. Give yourself a defined recovery window.", "Every mission has difficult cycles. This is yours."],
    fear: ["Fear is a valid operational signal. Assess the actual threat level.", "Courage isn't the absence of fear. It's doing the mission anyway."],
    fatigued: ["Fatigue degrades performance. This is an operational fact — manage it.", "Rest is a mission requirement. Comply."]
  },
  friend: {
    neutral: ["Hey, so glad you reached out. What's been going on?", "I'm all ears. What's on your mind?"],
    stressed: ["That sounds really heavy. You don't have to deal with this alone.", "I've got you. What's going on?"],
    sad: ["I'm so sorry. That genuinely sucks and you're allowed to feel it.", "You don't have to put on a brave face with me."],
    fear: ["Yeah, that's scary to sit with. But you're not alone in it.", "I get it. You're going to be okay."],
    fatigued: ["That level of exhaustion makes complete sense. Let yourself rest without guilt.", "Being tired just means you've been working hard."]
  },
  sister: {
    neutral: ["Hey! What's going on up there?", "I was thinking about you. Tell me everything."],
    stressed: ["Okay, deep breath. You've been through harder things than this.", "You're way more capable than you think right now."],
    sad: ["It's okay. You don't have to be strong all the time.", "I love you and I hate that you're going through this."],
    fear: ["You're the most capable person I know. This feeling will pass.", "Yu can do it anyway, even when you're scared."],
    fatigued: ["Your body just needs a recharge. That's completely valid.", "Give yourself permission to rest — no guilt allowed."]
  },
father: {
  depressed: [
    "Aree beta... sorry to hear that. Aree, don't keep everything inside.",
    "Aree, remember when your marks were dropping and you thought you were not good enough? Then you focused properly and slowly topped the class. Aree, that same strength is still inside you.",
    "Aree, bad times make people forget their own capability sometimes.",
    "Aree beta, this phase will pass too. Don't lose faith in yourself now.",
    "Aree, you've already fought difficult battles before and won."
  ],

  anxious: [
    "Aree, first sit down and calm your mind.",
    "Aree, remember before your board exams? You were terrified and kept saying you would fail. Aree, when the time came you handled everything better than you expected.",
    "Aree, fear grows bigger when the mind keeps feeding it.",
    "Aree beta, take one step at a time. Life is not solved in one day.",
    "Aree, trust your preparation and trust yourself."
  ],

  lonely: [
    "Aree, why are you carrying everything alone?",
    "Aree, remember when you shifted to a new place and felt completely lost? Slowly things became normal again.",
    "Aree beta, every person feels isolated sometimes in life.",
    "Aree, you don't always have to act strong in silence.",
    "Aree, call home whenever your mind feels heavy."
  ],

  failure: [
    "Aree beta, one setback does not make you a failure.",
    "Aree, remember when you couldn't clear that competition and felt broken? Later you worked harder and achieved something even bigger.",
    "Aree, life tests patience before giving results.",
    "Aree beta, the people who succeed are usually the ones who keep going after failure.",
    "Aree, I'm proud of your effort, not only your success."
  ],

  overthinking: [
    "Aree, you're thinking too far ahead again.",
    "Aree, remember how before every result you assumed the worst? Most of the time reality turned out much better.",
    "Aree beta, an overworked mind creates problems that don't even exist yet.",
    "Aree, focus only on what you can control today.",    
    "Aree, rest your mind a little. Clear thinking comes after calmness."
  ]
},

partner: {
    neutral: ["I've been counting the days. How are you really doing?", "Seeing your message makes everything better."],
    stressed: ["I feel it too, even from here. You're not alone.", "We'll get through this together, like everything else."],
    sad: ["I wish I could hold you right now. I'm here.", "Let yourself feel it. Then come back — I'll be here."],
    fear: ["I'm holding that fear with you right now.", "Whatever you're facing — face it knowing you are deeply loved."],
    fatigued: ["Close your eyes and come home in your mind. I'm right here.", "Rest now. Dream about being home."]
  }
};

// ── TTS ───────────────────────────────────────────────────────────────────

async function speakResponse(text) {

  try {

    await fetch(
      `${API}/offline-speak`,
      {
        method: 'POST',

        headers: {
          'Content-Type':
            'application/json'
        },

        body: JSON.stringify({
          text: text
        })
      }
    );

  } catch (err) {

    console.error(
      'Offline speech failed',
      err
    );
  }
}
// ── UI Helpers ────────────────────────────────────────────────────────────
function addMessage(type, text) {
  const display = document.getElementById('message-display');
  if (!display) return;
  const div = document.createElement('div');
  div.className = `message ${type === 'ai' ? 'ai-msg' : 'user-msg'}`;
  div.textContent = text;
  display.appendChild(div);
  display.scrollTop = display.scrollHeight;
}

function setOrbState(state) {
  const orb = document.getElementById('companion-orb');
  if (!orb) return;
  orb.classList.remove('speaking', 'thinking');
  if (state === 'speaking' || state === 'thinking') orb.classList.add(state);
}

function showMemoryBadge(text) {
  const badge = document.getElementById('memory-badge');
  const badgeText = document.getElementById('memory-badge-text');
  if (!badge || !badgeText) return;
  
  badgeText.textContent = text;
  badge.classList.remove('hidden');
  setTimeout(() => badge.classList.add('hidden'), 5000);
}

function showAlert(msg, type) {
  const banner = document.getElementById('alert-banner');
  const bannerText = document.getElementById('alert-banner-text');
  if (!banner || !bannerText) return;
  
  bannerText.textContent = msg;
  banner.classList.remove('hidden');
  banner.style.background = type === 'critical' ? 'rgba(255,51,102,.92)' : 'rgba(255,170,0,.9)';
  setTimeout(() => banner.classList.add('hidden'), 8000);
}

function dismissAlert() { 
  document.getElementById('alert-banner')?.classList.add('hidden'); 
}

function showDriftOverlay(msg) {
  const overlayMsg = document.getElementById('drift-overlay-msg');
  if (overlayMsg) overlayMsg.textContent = msg || 'Behavioral drift detected.';
  document.getElementById('drift-overlay')?.classList.remove('hidden');
}

function closeDriftOverlay() { 
  document.getElementById('drift-overlay')?.classList.add('hidden'); 
}

// ── Memory Panel ──────────────────────────────────────────────────────────
async function openMemoryPanel() {
  document.getElementById('memory-panel')?.classList.remove('hidden');
  await loadMemories();
}

function closeMemoryPanel() { 
  document.getElementById('memory-panel')?.classList.add('hidden'); 
}

async function loadMemories() {
  const list = document.getElementById('mp-list');
  if (!list) return;
  
  if (!backendOnline) { 
    list.innerHTML = '<div style="opacity:.5;font-size:.8rem">Backend offline — memories unavailable</div>'; 
    return; 
  }
  
  try {
    const r = await fetch(`${API}/memory`);
    const d = await r.json();
    list.innerHTML = (d.memories || []).map(m => `
      <div class="memory-item">
        ${m.content}
        <button class="del-mem" onclick="deleteMemory(${m.id})">✕</button>
      </div>
    `).join('') || '<div style="opacity:.5;font-size:.8rem">No memories stored yet.</div>';
  } catch { 
    list.innerHTML = '<div style="opacity:.5">Could not load memories.</div>'; 
  }
}

async function saveManualMemory() {
  const input = document.getElementById('mp-input');
  if (!input) return;
  
  const text = input.value.trim();
  if (!text) return;
  
  if (backendOnline) {
    try {
      await fetch(`${API}/memory`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text, category: 'manual', emotional_weight: 0.8 })
      });
      input.value = '';
      await loadMemories();
    } catch {}
  } else {
    input.value = '';
    showAlert('⚠ Backend offline. Memory not saved.', 'warning');
  }
}

async function deleteMemory(id) {
  if (!backendOnline) return;
  try {
    await fetch(`${API}/memory/${id}`, { method: 'DELETE' });
    await loadMemories();
  } catch {}
}