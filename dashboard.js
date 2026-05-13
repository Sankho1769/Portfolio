/* CrewMind — Ground Control Dashboard JS */
const API = 'http://127.0.0.1:8000';
let backendOnline = false;
let timelineChart = null, pieChart = null, barChart = null;
let timelineLabels = [], stressData = [], anxietyData = [], fatigueData = [];
let missionStart = Date.now();

// ── Init ────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  startMissionClock();
  initCharts();
  checkBackend();
  setInterval(checkBackend, 5000);
  setInterval(refreshAll, 4000);
});

function startMissionClock() {
  setInterval(() => {
    const s = Math.floor((Date.now() - missionStart) / 1000);
    const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
    const el = document.getElementById('mission-clock');
    if(el) el.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  }, 1000);
}

function showTab(id) {
  document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`tab-${id}`).classList.add('active');
  document.getElementById(`tab-${id}-btn`) || document.querySelector(`[onclick="showTab('${id}')"]`).classList.add('active');
  if (id === 'alerts') loadAlerts();
  if (id === 'logs') loadLogs();
  if (id === 'biometrics') loadBiometrics();
}

// ── Backend Check ────────────────────────────────────────────────────────
async function checkBackend() {
  const badge = document.getElementById('api-badge');
  try {
    const r = await fetch(`${API}/health`, { signal: AbortSignal.timeout(3000) });
    backendOnline = r.ok;
  } catch { backendOnline = false; }
  if(badge) {
    badge.textContent = backendOnline ? '● BACKEND ONLINE' : '● BACKEND OFFLINE';
    badge.className = 'badge ' + (backendOnline ? 'online' : 'offline');
  }
  if (backendOnline) refreshAll();
  else loadDemoData();
}

// ── Main Refresh ─────────────────────────────────────────────────────────
async function refreshAll() {
  if (!backendOnline) return;
  try {
    const [status, drift] = await Promise.all([
      fetch(`${API}/status`).then(r => r.json()),
      fetch(`${API}/drift`).then(r => r.json())
    ]);
    updateKPIs(status, drift);
    updateTimeline(status.emotional_timeline || []);
    updatePieChart(status.emotion_distribution || {});
    updateConversations(status.recent_conversations || []);
    updateInsight(status);
    updateDrift(drift);
    checkInterventionFlag(status, drift);
  } catch(e) { console.warn('Refresh error:', e); }
}

// ── KPI Update ───────────────────────────────────────────────────────────
function updateKPIs(status, drift) {
  const stress = Math.round((status.stress_level || 0) * 100);
  const anxiety = Math.round((status.anxiety_level || 0) * 100);
  const fatigue = Math.round((status.fatigue_score || 0) * 100);
  const stability = Math.round(status.mission_stability || 100);

  setKPI('val-state', (status.current_emotion || 'nominal').toUpperCase());
  setKPI('sub-state', 'Multimodal analysis');

  setKPI('val-stress', `${stress}%`);
  setBar('bar-stress', stress, 'var(--red)');
  setKPI('val-anxiety', `${anxiety}%`);
  setBar('bar-anxiety', anxiety, 'var(--orange)');
  setKPI('val-fatigue', `${fatigue}%`);
  setBar('bar-fatigue', fatigue, 'var(--purple)');
  setKPI('val-stability', `${stability}%`);
  setBar('bar-stability', stability, 'var(--green)');

  const dSev = drift.severity || 'NORMAL';
  setKPI('val-drift', dSev);
  setKPI('sub-drift', drift.message || 'Baseline nominal');
  const dCard = document.getElementById('kpi-drift');
  if(dCard) {
    const colors = {NORMAL:'var(--green)',WATCH:'var(--yellow)',DRIFT:'var(--orange)',CRITICAL:'var(--red)'};
    document.getElementById('val-drift').style.color = colors[dSev] || 'var(--accent)';
  }
}

function setKPI(id, val) { const el = document.getElementById(id); if(el) el.textContent = val; }
function setBar(id, pct, color) {
  const el = document.getElementById(id);
  if(el) { el.style.width = Math.min(pct, 100) + '%'; if(color) el.style.background = color; }
}

// ── Timeline Chart ────────────────────────────────────────────────────────
function initCharts() {
  Chart.defaults.color = 'rgba(184,216,240,0.5)';
  Chart.defaults.borderColor = 'rgba(10,32,53,0.8)';

  // Timeline (line)
  const tlCtx = document.getElementById('timeline-chart')?.getContext('2d');
  if(tlCtx) {
    timelineChart = new Chart(tlCtx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          { label: 'Stress', data: [], borderColor: '#ff3366', backgroundColor: 'rgba(255,51,102,.1)', tension: 0.4, fill: true, pointRadius: 3 },
          { label: 'Anxiety', data: [], borderColor: '#ff6600', backgroundColor: 'rgba(255,102,0,.08)', tension: 0.4, fill: true, pointRadius: 3 },
          { label: 'Fatigue', data: [], borderColor: '#7b2fff', backgroundColor: 'rgba(123,47,255,.08)', tension: 0.4, fill: true, pointRadius: 3 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, animation: { duration: 300 },
        scales: { x: { ticks: { maxTicksLimit: 8, font: { family: 'Orbitron', size: 8 } } },
          y: { min: 0, max: 1, ticks: { font: { family: 'Orbitron', size: 9 } } } },
        plugins: { legend: { labels: { font: { family: 'Orbitron', size: 9 }, boxWidth: 12 } } }
      }
    });
  }

  // Pie (emotion distribution)
  const pieCtx = document.getElementById('pie-chart')?.getContext('2d');
  if(pieCtx) {
    pieChart = new Chart(pieCtx, {
      type: 'doughnut',
      data: { labels: [], datasets: [{ data: [], backgroundColor: ['#00d4ff','#00ff88','#7b2fff','#ff3366','#ff6600','#ffaa00','#5588ff'], borderWidth: 2, borderColor: '#040d1a' }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '65%',
        plugins: { legend: { position: 'bottom', labels: { font: { family: 'Orbitron', size: 8 }, boxWidth: 10, padding: 8 } } }
      }
    });
  }

  // Bar chart (biometrics tab)
  const barCtx = document.getElementById('bar-chart')?.getContext('2d');
  if(barCtx) {
    barChart = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [
          { label: 'Stress', data: [], backgroundColor: 'rgba(255,51,102,.7)', borderRadius: 4 },
          { label: 'Anxiety', data: [], backgroundColor: 'rgba(255,102,0,.7)', borderRadius: 4 },
          { label: 'Fatigue', data: [], backgroundColor: 'rgba(123,47,255,.7)', borderRadius: 4 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, animation: { duration: 400 },
        scales: { x: { ticks: { maxTicksLimit: 10, font: { family: 'Orbitron', size: 8 } } },
          y: { min: 0, max: 1, ticks: { font: { family: 'Orbitron', size: 9 } } },
          stacked: false },
        plugins: { legend: { labels: { font: { family: 'Orbitron', size: 9 }, boxWidth: 12 } } }
      }
    });
  }
}

function updateTimeline(timeline) {
  if(!timelineChart || !timeline.length) return;
  const last20 = timeline.slice(-20);
  timelineChart.data.labels = last20.map(e => {
    const d = new Date(e.timestamp);
    return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
  });
  timelineChart.data.datasets[0].data = last20.map(e => e.stress || 0);
  timelineChart.data.datasets[1].data = last20.map(e => e.anxiety || 0);
  timelineChart.data.datasets[2].data = last20.map(e => e.fatigue || 0);
  timelineChart.update('none');

  // Also update bar chart in biometrics tab
  if(barChart) {
    barChart.data.labels = timelineChart.data.labels;
    barChart.data.datasets[0].data = timelineChart.data.datasets[0].data;
    barChart.data.datasets[1].data = timelineChart.data.datasets[1].data;
    barChart.data.datasets[2].data = timelineChart.data.datasets[2].data;
    barChart.update('none');
  }
}

function updatePieChart(distribution) {
  if(!pieChart) return;
  const entries = Object.entries(distribution);
  if(!entries.length) return;
  pieChart.data.labels = entries.map(([k]) => k.toUpperCase());
  pieChart.data.datasets[0].data = entries.map(([,v]) => v);
  pieChart.update('none');

  // Update breakdown bars in biometrics tab
  const total = entries.reduce((sum,[,v]) => sum+v, 0);
  const colors = { happy:'#00ff88', neutral:'#00d4ff', sad:'#7b2fff', angry:'#ff3366',
    fear:'#ff6600', surprise:'#ffaa00', disgust:'#5588ff' };
  const breakdown = document.getElementById('emotion-breakdown');
  if(breakdown) {
    breakdown.innerHTML = entries.map(([k,v]) => `
      <div class="eb-row">
        <span class="eb-label">${k}</span>
        <div class="eb-bar"><div class="eb-fill" style="width:${total ? Math.round(v/total*100) : 0}%;background:${colors[k]||'var(--accent)'}"></div></div>
        <span class="eb-val">${v}</span>
      </div>`).join('');
  }
}

// ── Drift Update ──────────────────────────────────────────────────────────
function updateDrift(drift) {
  const badge = document.getElementById('drift-severity-badge');
  if(badge) {
    badge.textContent = drift.severity || 'NORMAL';
    badge.className = 'severity-badge ' + (drift.severity || 'normal').toLowerCase();
  }

  const devs = drift.deviations || {};
  const setDev = (id, valId, val) => {
    const pct = Math.min(Math.abs(val) * 200, 100);
    const el = document.getElementById(id);
    if(el) el.style.width = pct + '%';
    const vEl = document.getElementById(valId);
    if(vEl) vEl.textContent = (val >= 0 ? '+' : '') + (val || 0).toFixed(3);
  };
  setDev('dm-stress','dmv-stress', devs.stress || 0);
  setDev('dm-anxiety','dmv-anxiety', devs.anxiety || 0);
  setDev('dm-fatigue','dmv-fatigue', devs.fatigue || 0);

  const msg = document.getElementById('drift-message');
  if(msg) msg.textContent = drift.message || 'Monitoring behavioral patterns...';

  // Draw gauge
  drawGauge(drift.drift_score || 0, drift.severity || 'NORMAL');
}

function drawGauge(score, severity) {
  const canvas = document.getElementById('gauge-chart');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width/2, cy = canvas.height - 20, r = 90;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background arc
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(10,32,53,0.9)'; ctx.stroke();

  // Value arc
  const colors = {NORMAL:'#00ff88',WATCH:'#ffaa00',DRIFT:'#ff6600',CRITICAL:'#ff3366'};
  const angle = Math.PI + (Math.min(score, 1) * Math.PI);
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, angle);
  ctx.lineWidth = 14; ctx.strokeStyle = colors[severity] || '#00d4ff';
  ctx.lineCap = 'round'; ctx.stroke();

  const lbl = document.getElementById('gauge-label');
  const sub = document.getElementById('gauge-sub');
  if(lbl) { lbl.textContent = score.toFixed(3); lbl.style.color = colors[severity] || 'var(--accent)'; }
  if(sub) { sub.textContent = severity; sub.style.color = colors[severity] || 'var(--accent)'; }
}

// ── Conversations ─────────────────────────────────────────────────────────
function updateConversations(convos) {
  const el = document.getElementById('convo-list');
  const cnt = document.getElementById('convo-count');
  if(!el) return;
  if(!convos.length) { el.innerHTML = '<div class="empty-state">No sessions recorded</div>'; return; }
  if(cnt) cnt.textContent = `${convos.length} sessions`;
  el.innerHTML = convos.map(c => `
    <div class="convo-item">
      <div class="ci-header">
        <span class="ci-char">${(c.character||'—').toUpperCase()}</span>
        <span class="ci-time">${formatTime(c.timestamp)}</span>
      </div>
      <div class="ci-text">${c.summary||'—'}</div>
      <span class="ci-emotion">${c.emotion||'neutral'}</span>
    </div>`).join('');
}

function updateInsight(status) {
  const el = document.getElementById('adaptive-insight');
  if(el) el.textContent = status.adaptive_insight || 'Analyzing behavioral patterns across sessions...';
  const ss = document.getElementById('stat-sessions');
  const sc = document.getElementById('stat-convos');
  if(ss) ss.textContent = status.conversation_count || 0;
  if(sc) sc.textContent = status.conversation_count || 0;
}

// ── Intervention Flag ─────────────────────────────────────────────────────
function checkInterventionFlag(status, drift) {
  const flag = document.getElementById('intervention-flag');
  if(!flag) return;
  const critical = (status.stress_level||0) > 0.75 || (status.anxiety_level||0) > 0.70
    || drift.severity === 'CRITICAL';
  flag.classList.toggle('hidden', !critical);
}

// ── Alerts Tab ────────────────────────────────────────────────────────────
async function loadAlerts() {
  if(!backendOnline) return;
  try {
    const d = await fetch(`${API}/alerts`).then(r => r.json());
    const alerts = d.alerts || [];
    const summary = d.summary || {};
    const el = document.getElementById('alerts-list');

    const s = (id, v) => { const e = document.getElementById(id); if(e) e.textContent = v; };
    s('ac-critical', summary.critical_count||0);
    s('ac-warning', summary.warning_count||0);
    s('ac-watch', summary.watch_count||0);

    if(!el) return;
    if(!alerts.length) { el.innerHTML = '<div class="empty-state">No alerts recorded</div>'; return; }
    el.innerHTML = alerts.map(a => `
      <div class="alert-item ${a.severity}">
        <div class="ai-header">
          <span class="ai-type">${a.alert_type||a.severity}</span>
          <span class="ai-time">${formatTime(a.timestamp)}</span>
        </div>
        <div class="ai-msg">${a.message}</div>
      </div>`).join('');
  } catch {}
}

async function clearAlerts() {
  if(!backendOnline) return;
  try { await fetch(`${API}/alerts/clear`, {method:'DELETE'}); await loadAlerts(); } catch {}
}

// ── Logs Tab ──────────────────────────────────────────────────────────────
async function loadLogs() {
  if(!backendOnline) return;
  try {
    const d = await fetch(`${API}/conversation/history?limit=50`).then(r => r.json());
    const convos = d.conversations || [];
    const el = document.getElementById('full-log');
    const cnt = document.getElementById('log-count');
    if(cnt) cnt.textContent = `${convos.length} records`;
    if(!el) return;
    if(!convos.length) { el.innerHTML = '<div class="empty-state">No conversations recorded yet</div>'; return; }
    el.innerHTML = convos.map(c => `
      <div class="log-item">
        <div class="log-header">
          <span class="log-char">${(c.character||'—').toUpperCase()}</span>
          <span class="log-time">${formatTime(c.timestamp)}</span>
          <span class="log-emotion">${c.detected_emotion||'neutral'}</span>
          <span class="log-stress">STRESS: ${Math.round((c.stress_level||0)*100)}%</span>
        </div>
        <div class="log-q">💬 ${c.astronaut_text||'—'}</div>
        <div class="log-a">AI: ${c.ai_response||'—'}</div>
      </div>`).join('');
  } catch {}
}

// ── Biometrics Tab ────────────────────────────────────────────────────────
async function loadBiometrics() {
  if(!backendOnline) return;
  try {
    const [status, drift] = await Promise.all([
      fetch(`${API}/status`).then(r=>r.json()),
      fetch(`${API}/drift`).then(r=>r.json())
    ]);
    updatePieChart(status.emotion_distribution || {});
    updateTimeline(status.emotional_timeline || []);
    updateDrift(drift);
  } catch {}
}

// ── Demo Data (offline mode) ──────────────────────────────────────────────
function loadDemoData() {
  updateTimeline([
    {timestamp: new Date(Date.now()-18e5).toISOString(), stress:0.15, anxiety:0.10, fatigue:0.20},
    {timestamp: new Date(Date.now()-12e5).toISOString(), stress:0.22, anxiety:0.18, fatigue:0.30},
    {timestamp: new Date(Date.now()-6e5).toISOString(), stress:0.18, anxiety:0.15, fatigue:0.25},
    {timestamp: new Date().toISOString(), stress:0.20, anxiety:0.12, fatigue:0.28}
  ]);
  updatePieChart({neutral:8, happy:3, sad:2, stressed:1});
  drawGauge(0.05, 'NORMAL');
}

// ── Utils ─────────────────────────────────────────────────────────────────
function formatTime(iso) {
  if(!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  } catch { return iso; }
}
