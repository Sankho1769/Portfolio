// ═══════════════════════════════════════
// DATA
// ═══════════════════════════════════════
const CREW = [
  { id:'cmd', initials:'CR', name:'Cmdr. Reyes', role:'Mission Commander', hr:112, stress:45, o2:98, mood:82, temp:37.0, fatigue:38, status:'warn' },
  { id:'plt', initials:'AK', name:'Pilot Kowalski', role:'Flight Engineer', hr:68, stress:22, o2:99, mood:91, temp:36.6, fatigue:25, status:'good' },
  { id:'cmo', initials:'LC', name:'Dr. Chen', role:'Chief Medical Officer', hr:78, stress:72, o2:97, mood:64, temp:36.9, fatigue:55, status:'warn' },
  { id:'sci', initials:'NS', name:'Dr. Sharma', role:'Science Officer', hr:65, stress:18, o2:99, mood:88, temp:36.5, fatigue:20, status:'good' },
  { id:'eng', initials:'MP', name:'Eng. Petrov', role:'Systems Engineer', hr:74, stress:31, o2:98, mood:79, temp:36.7, fatigue:33, status:'good' },
  { id:'med', initials:'EA', name:'Dr. Al-Rashid', role:'Medical Specialist', hr:70, stress:28, o2:98, mood:85, temp:36.6, fatigue:29, status:'good' },
];

const ALERTS = [
  { type:'critical', title:'O₂ Anomaly — Module 3', desc:'Oxygen 19.2% — below threshold', time:'02:14 ago' },
  { type:'warning', title:'HR Elevated — Cmdr. Reyes', desc:'112 BPM sustained for 18 min', time:'08:31 ago' },
  { type:'warning', title:'Stress Level — Dr. Chen', desc:'Psychological stress at 72%', time:'23:00 ago' },
  { type:'info', title:'Sleep Cycle Completed', desc:'All crew achieved 7+ hours', time:'06:00 ago' },
  { type:'info', title:'AI Recommendation Issued', desc:'Recreational break recommended', time:'12:00 ago' },
];

const REPORTS = [
  { id:'RPT-2025-127-D', date:'2025-05-12', type:'Daily', by:'ASTRA-AI', status:'Complete' },
  { id:'RPT-2025-126-D', date:'2025-05-11', type:'Daily', by:'ASTRA-AI', status:'Complete' },
  { id:'RPT-2025-W18', date:'2025-05-10', type:'Weekly', by:'ASTRA-AI', status:'Complete' },
  { id:'RPT-2025-PSY-18', date:'2025-05-09', type:'Psych', by:'Dr. Chen', status:'Complete' },
  { id:'RPT-2025-125-D', date:'2025-05-10', type:'Daily', by:'ASTRA-AI', status:'Complete' },
  { id:'RPT-2025-EMG-03', date:'2025-05-07', type:'Emergency', by:'System', status:'Reviewed' },
  { id:'RPT-2025-W17', date:'2025-05-03', type:'Weekly', by:'ASTRA-AI', status:'Complete' },
  { id:'RPT-2025-PSY-17', date:'2025-05-02', type:'Psych', by:'Dr. Chen', status:'Complete' },
];

// ASTRA AI system context for Claude
const ASTRA_SYSTEM = `You are ASTRA-AI, the onboard artificial intelligence for the ISS mission ASTRA-7. 
You are a mission control assistant specializing in astronaut health monitoring, mental wellness, and spacecraft systems.
Current mission data:
- Mission Day: 127 of 180
- Crew: Cmdr. Reyes (HR 112, stress 45%, status: MONITOR), Pilot Kowalski (HR 68, stress 22%, NOMINAL), Dr. Chen (HR 78, stress 72%, status: WATCH), Dr. Sharma (HR 65, stress 18%, NOMINAL), Eng. Petrov (HR 74, stress 31%, NOMINAL), Dr. Al-Rashid (HR 70, stress 28%, NOMINAL)
- Active alerts: O₂ anomaly Module 3 (19.2%), Cmdr Reyes elevated HR, Dr. Chen stress elevated
- Overall crew wellbeing: 87%
- Mission success probability: 96.3%
Respond concisely in 2-4 sentences max. Use technical but clear language appropriate for mission control. Reference specific crew member data when relevant.`;

let chatHistory = [];

const CHAT_HISTORY_INIT = [
  { role:'ai', text:'ASTRA AI online. All systems nominal. Mission Day 127. 6 crew members operational. 3 active monitoring alerts. How can I assist?', time:'08:00' },
  { role:'user', text:'Show me Dr. Chen stress profile for the past week.', time:'08:03', name:'Ground Control' },
  { role:'ai', text:'Dr. Chen stress analysis: week average 64.3/100. Peak Day 124 at 78.2. Trend shows gradual increase. Recommend psychological support session within 24 hours.', time:'08:03' },
];

const EMOTIONS = [
  { label:'Happy', color:'#00ff88' },
  { label:'Calm', color:'#00f5ff' },
  { label:'Neutral', color:'#7abcd4' },
  { label:'Stressed', color:'#ff7700', active:true },
  { label:'Lonely', color:'#8866ff' },
  { label:'Fatigued', color:'#ffcc00' },
];

const PREDICTIONS = [
  { label:'Burnout Risk', score:24, trend:'stable ↔', level:'low' },
  { label:'Mental Breakdown Risk', score:18, trend:'declining ↓', level:'low' },
  { label:'Sleep Decline Forecast', score:41, trend:'rising ↑', level:'mid' },
  { label:'Social Isolation Risk', score:33, trend:'stable ↔', level:'mid' },
  { label:'Physical Fatigue Risk', score:52, trend:'rising ↑', level:'mid' },
  { label:'Medical Emergency Risk', score:7, trend:'stable ↔', level:'low' },
];

const ENV_METRICS = [
  { name:'Oxygen Reserves', val:87, color:'#00ff88' },
  { name:'CO₂ Level', val:22, color:'#00f5ff' },
  { name:'Humidity', val:56, color:'#00c8d4' },
  { name:'Cabin Pressure', val:91, color:'#1a7fff' },
  { name:'Water Supply', val:74, color:'#00f5ff' },
  { name:'Fuel Reserve', val:63, color:'#ff7700' },
  { name:'Radiation Level', val:18, color:'#ffcc00' },
  { name:'Power Systems', val:92, color:'#00ff88' },
];

const TIMELINE_EVENTS = [
  { title:'O₂ Anomaly Detected', time:'02:14 ago', desc:'Module 3 oxygen drop to 19.2%. AI alert generated.', color:'var(--red)' },
  { title:'Cmdr. Reyes HR Spike', time:'08:31 ago', desc:'Heart rate elevated to 112 BPM. Monitoring initiated.', color:'var(--orange)' },
  { title:'Sleep Cycle Complete', time:'6h ago', desc:'All 6 crew completed full rest cycle. Average: 7.4h.', color:'var(--green)' },
  { title:'AI Recommendation', time:'12h ago', desc:'Recreational activity scheduled. Vitamin D dosage adjusted.', color:'var(--cyan)' },
  { title:'EVA Completed', time:'Day 126', desc:'Petrov & Kowalski external inspection. 4h 22m. Nominal.', color:'var(--purple)' },
];

const SYS_HEALTH = [
  { name:'Life Support', val:96, color:'#00ff88' },
  { name:'Propulsion', val:88, color:'#00f5ff' },
  { name:'Communications', val:99, color:'#00ff88' },
  { name:'Solar Arrays', val:92, color:'#00ff88' },
  { name:'Navigation', val:97, color:'#00ff88' },
  { name:'Thermal Control', val:84, color:'#ffcc00' },
];

// ═══════════════════════════════════════
// LOADING SCREEN
// ═══════════════════════════════════════
const loadMsgs = ['INITIALIZING SYSTEMS...','LOADING CREW DATA...','SYNCING SENSORS...','CALIBRATING AI MODELS...','ESTABLISHING UPLINK...','ASTRA ONLINE ✓'];
let loadPct = 0, loadIdx = 0;
let loadInterval = null;

function initLoadingScreen() {
  const loadBar = document.getElementById('load-bar');
  const loadMsgEl = document.getElementById('load-msg');
  if (!loadBar || !loadMsgEl) return;
  
  loadInterval = setInterval(() => {
    loadPct += Math.random() * 20;
    if (loadPct >= 100) { loadPct = 100; if (loadInterval) clearInterval(loadInterval); }
    if (loadBar) loadBar.style.width = loadPct + '%';
    if (loadMsgEl) loadMsgEl.textContent = loadMsgs[Math.min(loadIdx++, loadMsgs.length - 1)];
    if (loadPct >= 100) {
      setTimeout(() => {
        const screen = document.getElementById('loading-screen');
        if (screen) screen.classList.add('fade-out');
        setTimeout(() => { 
          const s = document.getElementById('loading-screen');
          if (s) s.style.display = 'none'; 
        }, 500);
      }, 600);
    }
  }, 220);
}

// ═══════════════════════════════════════
// STAR FIELD
// ═══════════════════════════════════════
function initStarfield() {
  try {
    const canvas = document.getElementById('space-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let W = window.innerWidth, H = window.innerHeight;
    canvas.width = W; canvas.height = H;
    const stars = Array.from({ length: 220 }, () => ({ x:Math.random()*W, y:Math.random()*H, r:Math.random()*1.4+0.2, a:Math.random()*Math.PI*2, s:Math.random()*0.8+0.2 }));
    
    function draw() {
      ctx.clearRect(0, 0, W, H);
      stars.forEach(s => {
        s.a += 0.003 * s.s;
        const o = (Math.sin(s.a) + 1) / 2 * 0.75 + 0.1;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(170,215,255,${o})`; ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener('resize', () => { 
      W = window.innerWidth; H = window.innerHeight; 
      canvas.width = W; canvas.height = H; 
    });
  } catch (e) {
    console.warn('Starfield initialization failed:', e);
  }
}

// ═══════════════════════════════════════
// THREE.JS EARTH
// ═══════════════════════════════════════
function initThreeEarth() {
  try {
    const canvas = document.getElementById('three-canvas');
    if (!canvas || typeof THREE === 'undefined') return;
    
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(300, 300);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 4;
    const geo = new THREE.SphereGeometry(1.4, 28, 28);
    const mat = new THREE.MeshBasicMaterial({ color: 0x00c8d4, wireframe: true, opacity: 0.35, transparent: true });
    const earth = new THREE.Mesh(geo, mat); scene.add(earth);
    const atmGeo = new THREE.SphereGeometry(1.56, 24, 24);
    const atmMat = new THREE.MeshBasicMaterial({ color: 0x001428, wireframe: false, opacity: 0.25, transparent: true });
    scene.add(new THREE.Mesh(atmGeo, atmMat));
    const pts = new THREE.BufferGeometry();
    const pos = new Float32Array(900);
    for (let i = 0; i < 900; i++) pos[i] = (Math.random() - 0.5) * 12;
    pts.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(pts, new THREE.PointsMaterial({ color: 0x00f5ff, size: 0.025, opacity: 0.5, transparent: true })));
    let t = 0;
    function animate() { 
      requestAnimationFrame(animate); 
      t += 0.004; 
      earth.rotation.y = t; 
      renderer.render(scene, camera); 
    }
    animate();
  } catch (e) {
    console.warn('Three.js Earth initialization failed:', e);
  }
}

// ═══════════════════════════════════════
// MISSION CLOCK
// ═══════════════════════════════════════
let metSec = 127 * 86400 + 14 * 3600 + 33 * 60;

function initMissionClock() {
  setInterval(() => {
    metSec++;
    const d = Math.floor(metSec / 86400);
    const h = Math.floor((metSec % 86400) / 3600).toString().padStart(2, '0');
    const m = Math.floor((metSec % 3600) / 60).toString().padStart(2, '0');
    const s = (metSec % 60).toString().padStart(2, '0');
    const clock = document.getElementById('mission-clock');
    if (clock) clock.textContent = `MET: ${d}:${h}:${m}:${s}`;
  }, 1000);
}

function updateDatetime() {
  const n = new Date();
  const dt = document.getElementById('dash-datetime');
  if (dt) dt.textContent = n.toUTCString().slice(0, 25) + ' UTC';
}

function initDatetimeClock() {
  updateDatetime();
  setInterval(updateDatetime, 1000);
}

// ═══════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════
function showSection(id, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('sec-' + id).classList.add('active');
  if (el) el.classList.add('active');
  if (id === 'health') initHealthCharts();
  if (id === 'wellness') initWellnessCharts();
  if (id === 'comms') initCommsCharts();
  if (id === 'environment') initEnvCharts();
  if (id === 'analytics') initAnalyticsCharts();
}
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('main');
  sidebar.classList.toggle('expanded');
  if (sidebar.classList.contains('expanded')) {
    main.style.marginLeft = '230px';
  } else {
    main.style.marginLeft = '72px';
  }
}

// ═══════════════════════════════════════
// RENDER CREW CARDS
// ═══════════════════════════════════════
function renderCrewCards() {
  const g = document.getElementById('crew-grid');
  if (!g) return;
  g.innerHTML = CREW.map(c => `
    <div class="astro-card">
      <div class="astro-avatar">${c.initials}</div>
      <div class="astro-name">${c.name}</div>
      <div class="astro-role">${c.role}</div>
      <div class="astro-status"><span class="status-badge status-${c.status}">${c.status === 'good' ? 'NOMINAL' : c.status === 'warn' ? 'MONITOR' : 'CRITICAL'}</span></div>
      <div class="vitals-row">
        <div class="vital"><div class="vital-val">${c.hr}</div><div class="vital-label">BPM</div></div>
        <div class="vital"><div class="vital-val">${c.stress}%</div><div class="vital-label">Stress</div></div>
        <div class="vital"><div class="vital-val">${c.o2}%</div><div class="vital-label">SpO₂</div></div>
        <div class="vital"><div class="vital-val">${c.mood}</div><div class="vital-label">Mood</div></div>
      </div>
    </div>`).join('');
}

// ═══════════════════════════════════════
// RENDER ALERTS
// ═══════════════════════════════════════
function renderAlerts() {
  const tmpl = a => `<div class="alert-card ${a.type}">
    <div class="alert-icon">${a.type === 'critical' ? '🚨' : a.type === 'warning' ? '⚠️' : 'ℹ️'}</div>
    <div class="alert-text"><div class="alert-title">${a.title}</div><div class="alert-desc">${a.desc}</div></div>
    <div class="alert-time">${a.time}</div>
  </div>`;
  const ap = document.getElementById('alert-panel');
  const ah = document.getElementById('alert-history');
  if (ap) ap.innerHTML = ALERTS.map(tmpl).join('');
  if (ah) ah.innerHTML = ALERTS.map(tmpl).join('');
}

// ═══════════════════════════════════════
// CHART HELPERS
// ═══════════════════════════════════════
const chartReg = {};
const commonOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { color: 'rgba(0,245,255,0.04)', borderColor: 'transparent' }, ticks: { color: '#3a6a7f', font: { family: 'Share Tech Mono', size: 10 } } },
    y: { grid: { color: 'rgba(0,245,255,0.04)', borderColor: 'transparent' }, ticks: { color: '#3a6a7f', font: { family: 'Share Tech Mono', size: 10 } } }
  },
  animation: { duration: 800 }
};

function mkChart(id, type, data, opts = {}) {
  try {
    if (chartReg[id]) { 
      chartReg[id].destroy(); 
      delete chartReg[id]; 
    }
    const ctx = document.getElementById(id);
    if (!ctx) return;
    
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js not loaded');
      return;
    }
    
    chartReg[id] = new Chart(ctx, { 
      type, 
      data, 
      options: Object.assign({}, commonOpts, opts) 
    });
  } catch (e) {
    console.warn(`Chart initialization failed for ${id}:`, e);
  }
}

const days7 = ['D121', 'D122', 'D123', 'D124', 'D125', 'D126', 'D127'];
const days14 = Array.from({ length: 14 }, (_, i) => 'D' + (114 + i));

// ═══════════════════════════════════════
// OVERVIEW CHARTS
// ═══════════════════════════════════════
function initOverviewCharts() {
  mkChart('chart-hr-overview', 'bar', {
    labels: CREW.map(c => c.initials),
    datasets: [{ data: CREW.map(c => c.hr), backgroundColor: CREW.map(c => c.hr > 100 ? 'rgba(255,119,0,0.5)' : 'rgba(0,245,255,0.22)'), borderColor: CREW.map(c => c.hr > 100 ? '#ff7700' : '#00f5ff'), borderWidth: 1.5, borderRadius: 4 }]
  }, { scales: { x: { grid: { color: 'rgba(0,245,255,0.04)' }, ticks: { color: '#3a6a7f', font: { family: 'Share Tech Mono', size: 10 } } }, y: { grid: { color: 'rgba(0,245,255,0.04)' }, ticks: { color: '#3a6a7f', font: { family: 'Share Tech Mono', size: 10 } }, min: 50, max: 130 } } });
  mkChart('chart-wellbeing-trend', 'line', {
    labels: days7,
    datasets: [{ data: [80, 82, 79, 84, 83, 85, 87], borderColor: '#00ff88', backgroundColor: 'rgba(0,255,136,0.07)', fill: true, tension: 0.4, borderWidth: 2, pointBackgroundColor: '#00ff88', pointRadius: 3 }]
  });
}

// ═══════════════════════════════════════
// HEALTH CHARTS
// ═══════════════════════════════════════
let ecgAnimId;
function initHealthCharts() {
  if (ecgAnimId) cancelAnimationFrame(ecgAnimId);
  if (chartReg['chart-ecg']) { chartReg['chart-ecg'].destroy(); delete chartReg['chart-ecg']; }
  const ctx = document.getElementById('chart-ecg');
  if (!ctx) return;
  const ecgData = Array(80).fill(0);
  let ecgIdx = 0;
  function ecgWave(i) {
    const p = i % 28;
    if (p === 9) return 0.25; if (p === 10) return 1.0; if (p === 11) return -0.55; if (p === 12) return 0.38; if (p === 13) return 0.08;
    return (Math.random() - 0.5) * 0.04;
  }
  const ecgChart = new Chart(ctx, {
    type: 'line',
    data: { labels: Array(80).fill(''), datasets: [{ data: [...ecgData], borderColor: '#00ff88', backgroundColor: 'transparent', borderWidth: 1.5, pointRadius: 0, tension: 0 }] },
    options: { responsive: true, maintainAspectRatio: false, animation: false, plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { display: false, min: -1, max: 1.5 } } }
  });
  chartReg['chart-ecg'] = ecgChart;
  function tick() {
    ecgData.shift(); ecgData.push(ecgWave(ecgIdx++));
    ecgChart.data.datasets[0].data = [...ecgData]; ecgChart.update('none');
    ecgAnimId = requestAnimationFrame(() => setTimeout(tick, 30));
  }
  tick();
  mkChart('chart-spo2', 'line', {
    labels: days7,
    datasets: [{ data: [98, 97, 99, 97, 98, 97, 97], borderColor: '#00f5ff', backgroundColor: 'rgba(0,245,255,0.08)', fill: true, tension: 0.4, borderWidth: 2, pointRadius: 3, pointBackgroundColor: '#00f5ff' }]
  }, { scales: { x: { grid: { color: 'rgba(0,245,255,0.04)' }, ticks: { color: '#3a6a7f', font: { family: 'Share Tech Mono', size: 10 } } }, y: { grid: { color: 'rgba(0,245,255,0.04)' }, ticks: { color: '#3a6a7f', font: { family: 'Share Tech Mono', size: 10 } }, min: 94, max: 100 } } });
  mkChart('chart-sleep', 'bar', {
    labels: days7,
    datasets: [{ data: [7.2, 6.8, 7.5, 7.1, 6.9, 7.4, 7.3], backgroundColor: 'rgba(0,245,255,0.15)', borderColor: '#00f5ff', borderWidth: 1.5, borderRadius: 4 }]
  });
  mkChart('chart-radiation', 'line', {
    labels: days7,
    datasets: [{ data: [0.22, 0.24, 0.21, 0.26, 0.23, 0.25, 0.22], borderColor: '#ff7700', backgroundColor: 'rgba(255,119,0,0.07)', fill: true, tension: 0.4, borderWidth: 2, pointRadius: 3, pointBackgroundColor: '#ff7700' }]
  });
  renderCrewSelector();
}

function renderCrewSelector() {
  const el = document.getElementById('crew-selector');
  if (!el) return;
  el.innerHTML = CREW.map((c, i) => `<button class="crew-btn ${i === selCrew ? 'active' : ''}" onclick="selectCrew(${i})">${c.initials} — ${c.name.split(' ').slice(-1)[0]}</button>`).join('');
}

let selCrew = 0;
function selectCrew(i) {
  selCrew = i;
  const c = CREW[i];
  const setEl = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setEl('val-hr', c.hr); setEl('val-o2', c.o2); setEl('val-temp', c.temp); setEl('val-fatigue', c.fatigue);
  setCircle('circ-hr', c.hr / 200); setCircle('circ-o2', c.o2 / 100); setCircle('circ-temp', (c.temp - 35) / 5); setCircle('circ-fatigue', c.fatigue / 100);
  const hrl = document.getElementById('hr-status-label');
  if (hrl) { hrl.textContent = c.hr > 100 ? 'ELEVATED' : c.hr < 60 ? 'LOW' : 'NORMAL'; hrl.style.color = c.hr > 100 ? 'var(--orange)' : 'var(--green)'; }
  renderCrewSelector();
}
function setCircle(id, pct) {
  const el = document.getElementById(id); if (!el) return;
  el.style.strokeDashoffset = 264 * (1 - Math.min(1, Math.max(0, pct)));
}

// ═══════════════════════════════════════
// WELLNESS
// ═══════════════════════════════════════
function renderWellness() {
  const eg = document.getElementById('emotion-grid');
  if (eg) eg.innerHTML = EMOTIONS.map(e => `<div class="emotion-badge ${e.active ? 'selected' : ''}" style="color:${e.color};border-color:${e.color};background:${e.active ? e.color + '22' : 'transparent'}" onclick="this.classList.toggle('selected')">${e.label}</div>`).join('');

  const im = document.getElementById('isolation-meters');
  if (im) im.innerHTML = CREW.map(c => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;margin-bottom:3px">
        <span style="font-size:11px;color:var(--text-secondary)">${c.name.split(' ').slice(-1)[0]}</span>
        <span style="font-family:var(--font-mono);font-size:11px;color:${c.stress > 60 ? 'var(--orange)' : 'var(--cyan)'}">${c.stress}%</span>
      </div>
      <div class="progress-bar"><div class="progress-fill ${c.stress > 60 ? 'fill-orange' : c.stress > 40 ? 'fill-yellow' : 'fill-cyan'}" style="width:${c.stress}%"></div></div>
    </div>`).join('');

  const wr = document.getElementById('wellness-recs');
  if (wr) wr.innerHTML = [
    { icon: '🎮', title: 'Scheduled Recreation', desc: '24h window opens tomorrow. Gaming session recommended for crew morale.', p: 'low' },
    { icon: '🧘', title: 'Meditation Protocol', desc: 'Dr. Chen stress elevated. Recommend 20-min guided session today.', p: 'medium' },
    { icon: '👥', title: 'Group Communication', desc: 'Earth video call in 6h. Maintain social bonds per protocol.', p: 'low' },
    { icon: '💊', title: 'Supplement Review', desc: 'Vitamin D declining. Adjust dosage within 48h per medical order.', p: 'medium' },
  ].map(r => `<div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid rgba(0,245,255,0.06)">
    <div style="font-size:20px">${r.icon}</div>
    <div style="flex:1"><div style="font-size:12px;font-weight:600;color:var(--text-primary);margin-bottom:2px">${r.title}</div><div style="font-size:11px;color:var(--text-secondary);line-height:1.5">${r.desc}</div></div>
    <span style="font-size:9px;height:fit-content;padding:2px 8px;border-radius:10px;border:1px solid;${r.p === 'medium' ? 'color:var(--orange);border-color:var(--orange)' : 'color:var(--cyan);border-color:var(--cyan)'}">${r.p.toUpperCase()}</span>
  </div>`).join('');
}

function initWellnessCharts() {
  mkChart('chart-stress', 'line', {
    labels: days14,
    datasets: [
      { label: 'Cmdr Reyes', data: [30, 35, 40, 38, 42, 50, 48, 52, 55, 48, 44, 47, 45, 45], borderColor: '#00f5ff', borderWidth: 1.5, tension: 0.4, pointRadius: 2, fill: false },
      { label: 'Dr. Chen', data: [40, 45, 50, 55, 60, 58, 65, 70, 68, 72, 70, 71, 72, 72], borderColor: '#ff7700', borderWidth: 1.5, tension: 0.4, pointRadius: 2, fill: false },
      { label: 'Others avg', data: [20, 22, 18, 25, 20, 22, 19, 21, 20, 23, 21, 20, 22, 22], borderColor: '#00ff88', borderWidth: 1.5, tension: 0.4, pointRadius: 2, fill: false },
    ]
  }, { plugins: { legend: { display: true, labels: { color: '#7abcd4', font: { family: 'Share Tech Mono', size: 10 }, boxWidth: 10, padding: 14 } } } });
}

// ═══════════════════════════════════════
// COMMS — AI CHAT via Claude API
// ═══════════════════════════════════════
function renderChat() {
  const log = document.getElementById('chat-log');
  if (!log) return;
  log.innerHTML = CHAT_HISTORY_INIT.concat(chatHistory).map(m => `
    <div class="chat-msg ${m.role}">
      <div class="chat-avatar">${m.role === 'ai' ? 'AI' : m.name ? m.name.slice(0, 2) : 'GC'}</div>
      <div>
        <div class="chat-bubble">${m.text}</div>
        <div class="chat-meta">${m.role === 'ai' ? 'ASTRA-AI' : (m.name || 'Ground Control')} — ${m.time} UTC</div>
      </div>
    </div>`).join('');
  log.scrollTop = log.scrollHeight;
}

function addTypingIndicator() {
  const log = document.getElementById('chat-log');
  if (!log) return;
  const div = document.createElement('div');
  div.className = 'chat-msg ai'; div.id = 'typing-indicator';
  div.innerHTML = `<div class="chat-avatar">AI</div><div><div class="chat-bubble"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div></div>`;
  log.appendChild(div); log.scrollTop = log.scrollHeight;
}
function removeTypingIndicator() {
  const t = document.getElementById('typing-indicator'); if (t) t.remove();
}

async function sendChat() {
  try {
    const inp = document.getElementById('chat-input');
    const btn = document.getElementById('send-btn');
    
    if (!inp || !btn) return;
    
    const txt = inp.value.trim(); 
    if (!txt) return;

    const now = new Date().toTimeString().slice(0, 5);
    chatHistory.push({ role: 'user', text: txt, time: now, name: 'Operator' });
    renderChat(); 
    inp.value = '';
    inp.disabled = true; 
    btn.disabled = true; 
    btn.textContent = '...';

    // Build messages for API
    const msgs = chatHistory.slice(0, -1).map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text }));
    msgs.push({ role: 'user', content: txt });

    addTypingIndicator();
    
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: ASTRA_SYSTEM,
          messages: msgs
        })
      });
      
      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }
      
      const data = await res.json();
      const reply = data.content?.find(b => b.type === 'text')?.text || 'Unable to retrieve response. Please retry.';
      removeTypingIndicator();
      chatHistory.push({ role: 'ai', text: reply, time: new Date().toTimeString().slice(0, 5) });
      
      const sc = document.getElementById('session-count');
      if (sc) sc.textContent = parseInt(sc.textContent) + 1;
    } catch (err) {
      console.warn('Chat API error:', err);
      removeTypingIndicator();
      chatHistory.push({ role: 'ai', text: 'Connection error. AI subsystem temporarily unavailable. Retry in 30 seconds.', time: new Date().toTimeString().slice(0, 5) });
    }
    
    renderChat(); 
    if (inp) inp.disabled = false; 
    if (btn) { 
      btn.disabled = false; 
      btn.textContent = 'SEND'; 
    }
  } catch (e) {
    console.error('sendChat error:', e);
  }
}

function initCommsCharts() {
  renderChat();
  mkChart('chart-tone', 'doughnut', {
    labels: ['Positive', 'Neutral', 'Stressed', 'Urgent'],
    datasets: [{ data: [62, 20, 12, 6], backgroundColor: ['rgba(0,255,136,0.7)', 'rgba(0,245,255,0.5)', 'rgba(255,119,0,0.6)', 'rgba(255,34,68,0.6)'], borderColor: 'transparent', borderWidth: 0 }]
  }, { cutout: '62%', plugins: { legend: { display: true, position: 'bottom', labels: { color: '#7abcd4', font: { family: 'Share Tech Mono', size: 10 }, boxWidth: 10, padding: 10 } } }, scales: { x: { display: false }, y: { display: false } } });
}

// ═══════════════════════════════════════
// ENVIRONMENT
// ═══════════════════════════════════════
function renderEnvMeters() {
  const el = document.getElementById('env-meters');
  if (!el) return;
  el.innerHTML = ENV_METRICS.map(m => `
    <div class="env-meter">
      <div class="env-name">${m.name}</div>
      <div class="env-bar-wrap"><div class="env-bar-fill" style="width:${m.val}%;background:${m.color};box-shadow:0 0 5px ${m.color}"></div></div>
      <div class="env-val" style="color:${m.color}">${m.val}%</div>
    </div>`).join('');
}

function initEnvCharts() {
  mkChart('chart-power', 'line', {
    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now'],
    datasets: [{ data: [90, 88, 92, 95, 91, 89, 92], borderColor: '#00ff88', backgroundColor: 'rgba(0,255,136,0.07)', fill: true, tension: 0.4, borderWidth: 2, pointRadius: 3, pointBackgroundColor: '#00ff88' }]
  });
  mkChart('chart-temp-zones', 'bar', {
    labels: ['Lab-A', 'Lab-B', 'Crew-1', 'Crew-2', 'Cmd', 'Eng', 'Med'],
    datasets: [{ data: [21.2, 20.8, 22.1, 21.5, 20.9, 22.3, 21.0], backgroundColor: 'rgba(0,245,255,0.2)', borderColor: '#00f5ff', borderWidth: 1.5, borderRadius: 4 }]
  });
  mkChart('chart-resources', 'line', {
    labels: Array.from({ length: 24 }, (_, i) => i + ':00'),
    datasets: [
      { data: [100, 98, 96, 94, 92, 90, 88, 85, 83, 80, 78, 75, 72, 70, 68, 65, 63, 60, 58, 56, 54, 52, 50, 48], borderColor: '#00f5ff', borderWidth: 2, tension: 0.4, pointRadius: 0, fill: false, label: 'Oxygen' },
      { data: [100, 99, 98, 97, 96, 95, 94, 93, 92, 91, 90, 89, 88, 87, 86, 85, 84, 83, 82, 81, 80, 79, 78, 74], borderColor: '#00ff88', borderWidth: 2, tension: 0.4, pointRadius: 0, fill: false, label: 'Water' },
    ]
  }, { plugins: { legend: { display: true, labels: { color: '#7abcd4', font: { family: 'Share Tech Mono', size: 10 }, boxWidth: 10 } } } });
  mkChart('chart-air', 'radar', {
    labels: ['O₂', 'N₂', 'CO₂', 'Humidity', 'Pressure', 'Trace'],
    datasets: [{ data: [87, 72, 22, 56, 91, 15], borderColor: '#00f5ff', backgroundColor: 'rgba(0,245,255,0.1)', pointBackgroundColor: '#00f5ff', borderWidth: 1.5 }]
  }, { scales: { r: { grid: { color: 'rgba(0,245,255,0.1)' }, ticks: { color: '#3a6a7f', font: { size: 9 }, backdropColor: 'transparent' }, pointLabels: { color: '#7abcd4', font: { family: 'Share Tech Mono', size: 10 } } } } });
}

// ═══════════════════════════════════════
// ANALYTICS
// ═══════════════════════════════════════
function renderPredictions() {
  const el = document.getElementById('pred-cards');
  if (!el) return;
  el.innerHTML = PREDICTIONS.map(p => `
    <div class="pred-card">
      <div class="pred-header">
        <div class="pred-label">${p.label}</div>
        <div class="pred-score ${p.level}">${p.score}%</div>
      </div>
      <div class="progress-bar" style="height:5px"><div class="progress-fill ${p.level === 'low' ? 'fill-green' : p.level === 'mid' ? 'fill-yellow' : 'fill-red'}" style="width:${p.score}%"></div></div>
      <div class="pred-trend">${p.trend}</div>
    </div>`).join('');
}

function initAnalyticsCharts() {
  const labels = Array.from({ length: 30 }, (_, i) => `D${128 + i}`);
  mkChart('chart-burnout', 'line', {
    labels,
    datasets: [
      { data: Array.from({ length: 30 }, (_, i) => 24 + Math.sin(i / 3) * 4 + i * 0.3 + Math.random() * 1.5), label: 'Cmdr Reyes', borderColor: '#00f5ff', borderWidth: 1.5, tension: 0.4, pointRadius: 0, fill: false },
      { data: Array.from({ length: 30 }, (_, i) => 18 + Math.sin(i / 4) * 3 + i * 0.15 + Math.random() * 1.5), label: 'Dr. Chen', borderColor: '#ff7700', borderWidth: 1.5, tension: 0.4, pointRadius: 0, fill: false },
      { data: Array.from({ length: 30 }, (_, i) => 15 + Math.sin(i / 5) * 2 + Math.random() * 1.5), label: 'Others', borderColor: '#00ff88', borderWidth: 1.5, tension: 0.4, pointRadius: 0, fill: false },
    ]
  }, { plugins: { legend: { display: true, labels: { color: '#7abcd4', font: { family: 'Share Tech Mono', size: 10 }, boxWidth: 10 } } } });
}

// ═══════════════════════════════════════
// REPORTS
// ═══════════════════════════════════════
function renderReports() {
  const tbody = document.getElementById('reports-tbody');
  if (!tbody) return;
  const sColor = { Complete: 'var(--green)', Reviewed: 'var(--cyan)', Pending: 'var(--yellow)' };
  tbody.innerHTML = REPORTS.map(r => `<tr>
    <td>${r.id}</td><td>${r.date}</td>
    <td><span style="padding:2px 8px;border-radius:4px;font-size:9px;background:rgba(0,245,255,0.08);border:1px solid var(--border-glow)">${r.type}</span></td>
    <td>${r.by}</td>
    <td><span style="color:${sColor[r.status]};font-size:10px">● ${r.status}</span></td>
    <td><button class="dl-btn">⤓ DL</button></td>
  </tr>`).join('');
}

// ═══════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════
function renderSettings() {
  function buildToggles(items) {
    return items.map(it => `<div class="setting-row">
      <div><div class="setting-label">${it.label}</div><div class="setting-desc">${it.desc}</div></div>
      <div class="toggle-switch ${it.on ? 'on' : ''}" onclick="this.classList.toggle('on')"><div class="toggle-thumb"></div></div>
    </div>`).join('');
  }
  const sd = document.getElementById('settings-display');
  const sai = document.getElementById('settings-ai');
  const sn = document.getElementById('settings-notif');
  if (sd) sd.innerHTML = buildToggles([
    { label: 'Dark HUD Mode', desc: 'Futuristic dark interface', on: true },
    { label: 'Neon Glow Effects', desc: 'Cyan glow on UI elements', on: true },
    { label: 'Scan Line Effect', desc: 'Retro scan line overlay', on: true },
    { label: '3D Earth View', desc: 'Rotating holographic Earth', on: true },
    { label: 'Star Field', desc: 'Animated space background', on: true },
  ]);
  if (sai) sai.innerHTML = buildToggles([
    { label: 'Real-time Monitoring', desc: 'Continuous AI analysis', on: true },
    { label: 'Anomaly Detection', desc: 'Automatic alert generation', on: true },
    { label: 'Predictive Analytics', desc: '30-day risk forecasting', on: true },
    { label: 'Chat Assistant', desc: 'Natural language interface', on: true },
    { label: 'Auto-recommendations', desc: 'AI wellness suggestions', on: false },
  ]);
  if (sn) sn.innerHTML = buildToggles([
    { label: 'Critical Alerts', desc: 'Immediate push for critical events', on: true },
    { label: 'Warning Alerts', desc: 'Push for monitoring events', on: true },
    { label: 'Daily Reports', desc: 'Automated daily summary', on: true },
    { label: 'System Updates', desc: 'Software and firmware updates', on: false },
  ]);
}

// ═══════════════════════════════════════
// EMERGENCY
// ═══════════════════════════════════════
function activateEmergency(type) {
  const msgs = {
    contact: '🛰 GROUND TEAM CONTACTED\n\nSignal transmitted on frequency 2287.5 MHz.\nEstimated response time: 14 minutes.\nAll systems standing by.',
    medical: '⚕ MEDICAL AI ACTIVATED\n\nRunning full crew biometric diagnostic.\nScanning: HR, SpO₂, neurological markers.\nEstimated completion: 90 seconds.',
    protocol: '⚡ EMERGENCY PROTOCOL ALPHA\n\nAll systems entering emergency mode.\nCrew notification dispatched.\nGround Control alerted.',
  };
  alert(msgs[type]);
}

// ═══════════════════════════════════════
// DASHBOARD EXTRAS
// ═══════════════════════════════════════
function renderTimeline() {
  const el = document.getElementById('mission-timeline');
  if (!el) return;
  el.innerHTML = TIMELINE_EVENTS.map((ev, i) => `
    <div class="timeline-item">
      <div style="display:flex;flex-direction:column;align-items:center;gap:0">
        <div class="timeline-dot" style="background:${ev.color};box-shadow:0 0 8px ${ev.color}"></div>
        ${i < TIMELINE_EVENTS.length - 1 ? `<div style="width:1px;height:30px;background:var(--border-glow);margin:2px 0"></div>` : ''}
      </div>
      <div class="timeline-content">
        <div style="display:flex;gap:8px;align-items:center">
          <div class="timeline-title">${ev.title}</div>
          <div class="timeline-time">${ev.time}</div>
        </div>
        <div class="timeline-desc">${ev.desc}</div>
      </div>
    </div>`).join('');
}

function renderSysHealth() {
  const el = document.getElementById('sys-health-bars');
  if (!el) return;
  el.innerHTML = SYS_HEALTH.map(s => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;margin-bottom:3px">
        <span style="font-size:11px;color:var(--text-secondary)">${s.name}</span>
        <span style="font-family:var(--font-mono);font-size:11px;color:${s.color}">${s.val}%</span>
      </div>
      <div class="progress-bar" style="height:5px"><div class="progress-fill" style="width:${s.val}%;background:${s.color};box-shadow:0 0 5px ${s.color}"></div></div>
    </div>`).join('');
}

// ═══════════════════════════════════════
// LIVE SIMULATION
// ═══════════════════════════════════════
function liveSimulate() {
  try {
    CREW.forEach(c => {
      c.hr = Math.max(55, Math.min(130, c.hr + (Math.random() - 0.5) * 4));
      c.o2 = Math.max(94, Math.min(100, c.o2 + (Math.random() - 0.5) * 0.5));
      c.stress = Math.max(10, Math.min(95, c.stress + (Math.random() - 0.5) * 2));
      c.mood = Math.max(40, Math.min(100, c.mood + (Math.random() - 0.5) * 1.5));
      c.hr = Math.round(c.hr); c.o2 = Math.round(c.o2); c.stress = Math.round(c.stress); c.mood = Math.round(c.mood);
    });
    
    const crewGrid = document.getElementById('crew-grid');
    if (crewGrid && crewGrid.children.length) {
      try { renderCrewCards(); } catch (e) { console.warn('renderCrewCards update failed:', e); }
    }
    
    const valHr = document.getElementById('val-hr');
    if (valHr) {
      const c = CREW[selCrew];
      ['val-hr', 'val-o2', 'val-fatigue'].forEach((id, j) => {
        const el = document.getElementById(id); 
        if (el) el.textContent = [c.hr, c.o2, c.fatigue][j];
      });
      setCircle('circ-hr', c.hr / 200); 
      setCircle('circ-o2', c.o2 / 100); 
      setCircle('circ-fatigue', c.fatigue / 100);
    }
    
    const avg = Math.round(CREW.reduce((a, c) => a + (100 - c.stress * 0.3 + c.mood * 0.7) / 2, 0) / CREW.length);
    const ws = document.getElementById('wellbeing-score'); 
    if (ws) ws.textContent = avg + '%';
    
    const wi = document.getElementById('wellness-idx'); 
    if (wi) wi.textContent = avg;
    
    const emrg = document.getElementById('emrg-hr'); 
    if (emrg) emrg.textContent = Math.round(CREW[0].hr);
    
    const emrgs = document.getElementById('emrg-stress'); 
    if (emrgs) emrgs.textContent = Math.round(CREW[2].stress);
  } catch (e) {
    console.warn('liveSimulate cycle error:', e);
  }
}

function startLiveSimulation() {
  setInterval(liveSimulate, 3000);
}

// ═══════════════════════════════════════
// REPORT FILTERS
// ═══════════════════════════════════════
function initReportFilters() {
  const searchEl = document.getElementById('report-search');
  const filterEl = document.getElementById('report-filter');
  
  if (searchEl) {
    searchEl.addEventListener('input', function () {
      const q = this.value.toLowerCase();
      let vis = 0;
      document.querySelectorAll('#reports-tbody tr').forEach(r => {
        const show = r.textContent.toLowerCase().includes(q); 
        r.style.display = show ? '' : 'none'; 
        if (show) vis++;
      });
      const rc = document.getElementById('report-count'); 
      if (rc) rc.textContent = vis + ' records';
    });
  }
  
  if (filterEl) {
    filterEl.addEventListener('change', function () {
      const v = this.value; 
      let vis = 0;
      document.querySelectorAll('#reports-tbody tr').forEach(r => {
        const show = v === 'All Types' || r.textContent.includes(v); 
        r.style.display = show ? '' : 'none'; 
        if (show) vis++;
      });
      const rc = document.getElementById('report-count'); 
      if (rc) rc.textContent = vis + ' records';
    });
  }
}

// ═══════════════════════════════════════
// SEARCH
// ═══════════════════════════════════════
function initSearch() {
  const searchEl = document.getElementById('search-input');
  if (searchEl) {
    searchEl.addEventListener('input', function () {
      const q = this.value.toLowerCase();
      if (document.querySelector('#sec-dashboard.active')) {
        document.querySelectorAll('.astro-card').forEach(c => { 
          c.style.display = c.textContent.toLowerCase().includes(q) ? '' : 'none'; 
        });
      }
    });
  }
}

// ═══════════════════════════════════════
// CHAT ENTER KEY
// ═══════════════════════════════════════
function initChatInput() {
  const chatEl = document.getElementById('chat-input');
  if (chatEl) {
    chatEl.addEventListener('keydown', e => { 
      if (e.key === 'Enter') sendChat(); 
    });
  }
}

// ═══════════════════════════════════════
// INIT ALL
// ═══════════════════════════════════════
function initApp() {
  try {
    // Initialize visual elements
    initLoadingScreen();
    initStarfield();
    initThreeEarth();
    initMissionClock();
    initDatetimeClock();
    
    // Initialize UI components - wrapped in try-catch for safety
    try { renderCrewCards(); } catch (e) { console.warn('renderCrewCards failed:', e); }
    try { renderAlerts(); } catch (e) { console.warn('renderAlerts failed:', e); }
    try { initOverviewCharts(); } catch (e) { console.warn('initOverviewCharts failed:', e); }
    try { renderTimeline(); } catch (e) { console.warn('renderTimeline failed:', e); }
    try { renderSysHealth(); } catch (e) { console.warn('renderSysHealth failed:', e); }
    try { renderWellness(); } catch (e) { console.warn('renderWellness failed:', e); }
    try { renderPredictions(); } catch (e) { console.warn('renderPredictions failed:', e); }
    try { renderReports(); } catch (e) { console.warn('renderReports failed:', e); }
    try { renderSettings(); } catch (e) { console.warn('renderSettings failed:', e); }
    try { renderEnvMeters(); } catch (e) { console.warn('renderEnvMeters failed:', e); }
    
    // Initialize event listeners and interactions
    try { initReportFilters(); } catch (e) { console.warn('initReportFilters failed:', e); }
    try { initSearch(); } catch (e) { console.warn('initSearch failed:', e); }
    try { initChatInput(); } catch (e) { console.warn('initChatInput failed:', e); }
    
    // Start live simulation
    try { startLiveSimulation(); } catch (e) { console.warn('startLiveSimulation failed:', e); }
    
    // Select default crew member
    setTimeout(() => {
      try { selectCrew(0); } catch (e) { console.warn('selectCrew failed:', e); }
    }, 100);
  } catch (e) {
    console.error('Critical app initialization error:', e);
  }
}

// Ensure DOM is ready before initializing
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  // Delay to ensure all resources are loaded
  setTimeout(initApp, 100);
}
