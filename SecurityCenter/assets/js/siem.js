/**
 * SecurityCenter — SIEM Page Logic
 * Credit: lautandigital.id
 */

'use strict';

/* =========================================================
   LOG TEMPLATES
   ========================================================= */
const LOG_SOURCES = ['firewall','auth','web-server','api-gateway','db-server','ids-ips','vpn','dns'];
const LOG_POOL = [
  { lvl:'CRIT', src:'ids-ips',    msg:'Brute force attack detected from <span class="highlight">185.234.218.100</span> — 470 attempts in 10min' },
  { lvl:'CRIT', src:'firewall',   msg:'DDoS SYN flood detected — packet rate <span class="highlight">2.4M pps</span> — auto-mitigation triggered' },
  { lvl:'HIGH', src:'auth',       msg:'Failed login for root@prod-db-01 from <span class="highlight">45.33.32.156</span> — IP blocked' },
  { lvl:'HIGH', src:'web-server', msg:'SQL injection payload detected on <span class="highlight">/api/v2/users?id=</span> — request blocked' },
  { lvl:'HIGH', src:'api-gateway',msg:'Rate limit exceeded: 1200 req/min from <span class="highlight">103.21.x.x</span> — throttled' },
  { lvl:'WARN', src:'firewall',   msg:'Unusual outbound traffic to 104.21.x.x:443 — 2.3GB transfer in 1 hour' },
  { lvl:'WARN', src:'auth',       msg:'Admin login from new location: <span class="highlight">Tokyo, JP</span> — MFA challenge sent' },
  { lvl:'WARN', src:'db-server',  msg:'Slow query detected: 12.4s execution on users table — possible DoS' },
  { lvl:'WARN', src:'ids-ips',    msg:'Port scan detected from 45.79.x.x — 1024 ports targeted in 30s' },
  { lvl:'INFO', src:'auth',       msg:'User andi.rizky@company.id logged in from 192.168.1.101' },
  { lvl:'INFO', src:'firewall',   msg:'Firewall rule updated: ALLOW 10.0.0.0/8 → 10.0.2.10:5432' },
  { lvl:'INFO', src:'vpn',        msg:'VPN tunnel established: site-to-site Surabaya office — 1Gbps' },
  { lvl:'INFO', src:'web-server', msg:'SSL certificate auto-renewed for api.company.id — valid 90 days' },
  { lvl:'INFO', src:'api-gateway',msg:'Health check passed: all 24 upstream endpoints responding' },
  { lvl:'DEBUG',src:'dns',        msg:'DNS query: mail.company.id → 10.0.8.25 (internal MX resolved)' },
  { lvl:'DEBUG',src:'db-server',  msg:'Connection pool: 48/100 active connections — status healthy' },
  { lvl:'DEBUG',src:'ids-ips',    msg:'Rule evaluation: 156 active rules processed 48,293 events today' },
];

const CORRELATION_RULES = [
  { name:'Brute Force Detection',    condition:'Failed login > 50 in 5 min from same IP', action:'Block IP + Alert',      hits:127, enabled:true },
  { name:'SQL Injection Pattern',    condition:'HTTP request matches SQLI signature list', action:'Block Request + Log',   hits:34,  enabled:true },
  { name:'Port Scan Detection',      condition:'Single IP → 100+ ports in 30s',            action:'Alert + Throttle',      hits:18,  enabled:true },
  { name:'Data Exfiltration Alert',  condition:'Outbound transfer > 500MB to external IP', action:'Alert + Block',         hits:7,   enabled:true },
  { name:'Privilege Escalation',     condition:'Process spawns shell as root unexpectedly', action:'Terminate + Alert',    hits:3,   enabled:true },
  { name:'After-Hours Admin Login',  condition:'Admin login 22:00–06:00 WIB',               action:'Alert + MFA Required', hits:12,  enabled:false },
  { name:'DNS Tunneling Detection',  condition:'DNS query payload > 50 chars to external', action:'Block DNS + Alert',     hits:2,   enabled:true },
  { name:'XSS Pattern Match',        condition:'HTTP body contains script injection tag',   action:'Block + Log',           hits:89,  enabled:false },
];

const ALERT_RULES = [
  { name:'Critical Threat Alert',   desc:'Kirim ke Slack + Email saat CRIT level terdeteksi', enabled:true  },
  { name:'High Severity Alert',     desc:'Notifikasi email untuk event HIGH',                  enabled:true  },
  { name:'Failed Auth Threshold',   desc:'Alert jika > 5 gagal login dalam 1 menit',          enabled:true  },
  { name:'System Health Degraded',  desc:'Notifikasi saat uptime turun dari 99.9%',            enabled:true  },
  { name:'Weekly Threat Summary',   desc:'Laporan mingguan ringkasan ancaman via email',       enabled:false },
];

/* =========================================================
   STATE
   ========================================================= */
let streamPaused  = false;
let streamTimer   = null;
let logLines      = [];
let logFilter     = 'ALL';
let logSearch     = '';
let logSrcFilter  = '';
let lineCounter   = 0;

/* =========================================================
   COUNTER ANIMATION
   ========================================================= */
function animateCounter(el, target) {
  if (!el) return;
  let start = 0;
  const dur = 900, step = 16;
  const inc = target / (dur / step);
  const timer = setInterval(() => {
    start += inc;
    if (start >= target) { start = target; clearInterval(timer); }
    el.textContent = Math.round(start).toLocaleString('id-ID');
  }, step);
}

function renderStats() {
  animateCounter(document.getElementById('statLogs'),   48293);
  animateCounter(document.getElementById('statAlerts'), 47);
  animateCounter(document.getElementById('statRules'),  156);
  const fpEl = document.getElementById('statFP');
  if (fpEl) { let v=0; const t = setInterval(() => { v+=0.1; if(v>=3.2){v=3.2;clearInterval(t);} fpEl.textContent=v.toFixed(1)+'%'; },30); }
}

/* =========================================================
   LOG STREAM
   ========================================================= */
function nowTs() {
  return new Date().toLocaleTimeString('id-ID', { hour12:false });
}

function addLogLine(entry) {
  logLines.unshift({ ...entry, ts: nowTs(), id: lineCounter++ });
  if (logLines.length > 200) logLines.pop();
  renderLogBody();
  updateLogCount();
}

function renderLogBody() {
  const body = document.getElementById('siemLogBody');
  if (!body) return;

  const filtered = logLines.filter(l => {
    const matchLevel = logFilter === 'ALL' || l.lvl === logFilter;
    const matchSrc   = !logSrcFilter || l.src === logSrcFilter;
    const matchSearch= !logSearch || l.msg.toLowerCase().includes(logSearch) || l.src.includes(logSearch) || l.lvl.includes(logSearch);
    return matchLevel && matchSrc && matchSearch;
  });

  if (filtered.length === 0) {
    body.innerHTML = `<div style="text-align:center;padding:40px;color:var(--color-text-muted);font-family:var(--font-mono);font-size:0.8rem">Tidak ada log yang cocok dengan filter</div>`;
    return;
  }

  body.innerHTML = filtered.slice(0, 80).map(l => `
    <div class="siem-log-line">
      <span class="log-ts">${escHtml(l.ts)}</span>
      <span class="log-lvl log-lvl--${l.lvl}">${escHtml(l.lvl)}</span>
      <span class="log-src">[${escHtml(l.src)}]</span>
      <span class="log-msg">${l.msg}</span>
    </div>
  `).join('');
}

function updateLogCount() {
  const el = document.getElementById('logCount');
  if (el) el.textContent = `${logLines.length.toLocaleString('id-ID')} baris`;
}

function startStream() {
  // Seed with 20 initial lines
  for (let i = 0; i < 20; i++) {
    const entry = LOG_POOL[Math.floor(Math.random() * LOG_POOL.length)];
    logLines.push({ ...entry, ts: nowTs(), id: lineCounter++ });
  }
  renderLogBody();
  updateLogCount();

  streamTimer = setInterval(() => {
    if (!streamPaused) {
      const entry = LOG_POOL[Math.floor(Math.random() * LOG_POOL.length)];
      addLogLine(entry);
    }
  }, 2000);
}

/* =========================================================
   LOG LEVEL FILTERS
   ========================================================= */
function initLogFilters() {
  document.getElementById('logLevelFilters')?.querySelectorAll('[data-level]').forEach(tag => {
    tag.addEventListener('click', () => {
      logFilter = tag.dataset.level;
      document.querySelectorAll('#logLevelFilters [data-level]').forEach(t => t.classList.remove('badge-tag--active'));
      tag.classList.add('badge-tag--active');
      renderLogBody();
    });
  });

  document.getElementById('logSearchInput')?.addEventListener('input', e => {
    logSearch = e.target.value.toLowerCase();
    renderLogBody();
  });

  document.getElementById('logSourceFilter')?.addEventListener('change', e => {
    logSrcFilter = e.target.value;
    renderLogBody();
  });

  document.getElementById('pauseStreamBtn')?.addEventListener('click', function () {
    streamPaused = !streamPaused;
    const statusEl = document.getElementById('logStatus');
    if (streamPaused) {
      this.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:13px;height:13px"><polygon points="5 3 19 12 5 21 5 3"/></svg> Resume`;
      if (statusEl) statusEl.textContent = 'Dijeda — klik Resume untuk melanjutkan';
    } else {
      this.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:13px;height:13px"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Pause`;
      if (statusEl) statusEl.textContent = 'Live — memperbarui setiap 2 detik';
    }
    showToast(streamPaused ? 'Stream dijeda' : 'Stream dilanjutkan', 'info');
  });

  document.getElementById('clearLogBtn')?.addEventListener('click', () => {
    logLines = [];
    renderLogBody();
    updateLogCount();
    showToast('Log dibersihkan', 'info');
  });
}

/* =========================================================
   CORRELATION RULES TABLE
   ========================================================= */
function renderCorrelationRules() {
  const body = document.getElementById('correlationRulesBody');
  if (!body) return;
  body.innerHTML = CORRELATION_RULES.map((r, i) => `
    <tr>
      <td style="font-weight:600;color:var(--color-text);font-size:0.85rem">${escHtml(r.name)}</td>
      <td style="font-size:0.78rem;color:var(--color-text-muted);max-width:200px">${escHtml(r.condition)}</td>
      <td style="font-size:0.78rem">${escHtml(r.action)}</td>
      <td style="font-weight:700;color:${r.hits > 50 ? 'var(--color-danger)' : r.hits > 10 ? 'var(--color-warning)' : 'var(--color-text)'}">${r.hits.toLocaleString('id-ID')}</td>
      <td>
        <label class="toggle-switch" style="position:relative;width:44px;height:24px;display:inline-block">
          <input type="checkbox" ${r.enabled ? 'checked' : ''} data-rule="${i}" style="opacity:0;width:0;height:0" />
          <span class="toggle-track" style="position:absolute;inset:0;background:${r.enabled ? 'var(--color-primary)' : 'var(--color-bg-elevated)'};border:1px solid ${r.enabled ? 'var(--color-primary)' : 'var(--color-border)'};border-radius:99px;cursor:pointer;transition:all 0.2s">
            <span style="position:absolute;width:16px;height:16px;border-radius:50%;background:#fff;top:3px;left:${r.enabled ? '23px' : '3px'};transition:all 0.2s"></span>
          </span>
        </label>
      </td>
    </tr>
  `).join('');

  body.querySelectorAll('input[data-rule]').forEach(chk => {
    chk.addEventListener('change', () => {
      const idx = parseInt(chk.dataset.rule);
      CORRELATION_RULES[idx].enabled = chk.checked;
      showToast(`Rule "${CORRELATION_RULES[idx].name}" ${chk.checked ? 'diaktifkan' : 'dinonaktifkan'}`, chk.checked ? 'success' : 'info');
      renderCorrelationRules();
    });
  });
}

/* =========================================================
   ALERT RULES
   ========================================================= */
function renderAlertRules() {
  const container = document.getElementById('alertRulesList');
  if (!container) return;
  container.innerHTML = ALERT_RULES.map((r, i) => `
    <div class="form-toggle" style="padding:12px 16px">
      <div class="form-toggle__info">
        <div class="form-toggle__label">${escHtml(r.name)}</div>
        <div class="form-toggle__desc">${escHtml(r.desc)}</div>
      </div>
      <label class="toggle-switch" style="position:relative;width:44px;height:24px;display:inline-block;flex-shrink:0">
        <input type="checkbox" ${r.enabled ? 'checked' : ''} data-alert="${i}" style="opacity:0;width:0;height:0" />
        <span style="position:absolute;inset:0;background:${r.enabled ? 'var(--color-primary)' : 'var(--color-bg-elevated)'};border:1px solid ${r.enabled ? 'var(--color-primary)' : 'var(--color-border)'};border-radius:99px;cursor:pointer;transition:all 0.2s">
          <span style="position:absolute;width:16px;height:16px;border-radius:50%;background:#fff;top:3px;left:${r.enabled ? '23px' : '3px'};transition:all 0.2s"></span>
        </span>
      </label>
    </div>
  `).join('');

  container.querySelectorAll('input[data-alert]').forEach(chk => {
    chk.addEventListener('change', () => {
      const idx = parseInt(chk.dataset.alert);
      ALERT_RULES[idx].enabled = chk.checked;
      showToast(`Alert rule "${ALERT_RULES[idx].name}" ${chk.checked ? 'aktif' : 'nonaktif'}`, chk.checked ? 'success' : 'info');
      renderAlertRules();
    });
  });
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  renderStats();
  startStream();
  initLogFilters();
  renderCorrelationRules();
  renderAlertRules();

  document.getElementById('exportLogBtn')?.addEventListener('click', () => showToast('Mengekspor log ke file...', 'info'));
  document.getElementById('createRuleBtn')?.addEventListener('click', () => showToast('Fitur tambah rule tersedia di Enterprise plan', 'info'));
}

document.addEventListener('DOMContentLoaded', init);
window.addEventListener('beforeunload', () => { if (streamTimer) clearInterval(streamTimer); });

/* Credit: lautandigital.id */
