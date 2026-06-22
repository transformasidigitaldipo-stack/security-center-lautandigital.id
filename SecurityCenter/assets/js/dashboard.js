/**
 * SecurityCenter — Dashboard JavaScript
 * Micro SaaS Template: Security Center
 * Author / Credit: lautandigital.id
 * Version: 1.0.0
 */

'use strict';

/* =========================================================
   CLOCK
   ========================================================= */
function updateClock() {
  const el = document.getElementById('dbTime');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
updateClock();
setInterval(updateClock, 1000);

function updateLastUpdate() {
  const el = document.getElementById('lastUpdate');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}
updateLastUpdate();

/* =========================================================
   SIDEBAR TOGGLE
   ========================================================= */
const sidebar        = document.getElementById('sidebar');
const sidebarToggle  = document.getElementById('sidebarToggle');
const sidebarClose   = document.getElementById('sidebarClose');
const dbWrapper      = document.getElementById('dbWrapper');

function openSidebar()  { sidebar?.classList.add('open'); }
function closeSidebar() { sidebar?.classList.remove('open'); }

sidebarToggle?.addEventListener('click', () => {
  sidebar?.classList.contains('open') ? closeSidebar() : openSidebar();
});
sidebarClose?.addEventListener('click', closeSidebar);

document.addEventListener('click', e => {
  if (window.innerWidth <= 1024 && sidebar?.classList.contains('open')) {
    if (!sidebar.contains(e.target) && e.target !== sidebarToggle) closeSidebar();
  }
});

/* =========================================================
   NAV ITEMS — active state & breadcrumb
   ========================================================= */
const pageLabels = {
  overview: 'Overview', threats: 'Ancaman', vulnerabilities: 'Kerentanan',
  incidents: 'Insiden', assets: 'Aset', siem: 'SIEM Logs',
  reports: 'Laporan', compliance: 'Kepatuhan', iam: 'Identitas & Akses', settings: 'Pengaturan',
};

document.querySelectorAll('.nav-item[data-page]').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('nav-item--active'));
    item.classList.add('nav-item--active');
    const page = item.dataset.page;
    const label = pageLabels[page] || page;
    const bc = document.getElementById('breadcrumbCurrent');
    if (bc) bc.textContent = label;
    if (window.innerWidth <= 1024) closeSidebar();
  });
});

/* =========================================================
   DROPDOWN: NOTIFICATIONS
   ========================================================= */
const notifBtn      = document.getElementById('notifBtn');
const notifDropdown = document.getElementById('notifDropdown');

notifBtn?.addEventListener('click', e => {
  e.stopPropagation();
  notifDropdown?.classList.toggle('open');
  userDropdown?.classList.remove('open');
});

document.querySelector('.notif-markall')?.addEventListener('click', () => {
  document.querySelectorAll('.notif-item--unread').forEach(el => el.classList.remove('notif-item--unread'));
  const dot = notifBtn?.querySelector('.notif-dot');
  if (dot) dot.style.display = 'none';
});

/* =========================================================
   DROPDOWN: USER MENU
   ========================================================= */
const userMenuBtn  = document.getElementById('userMenuBtn');
const userDropdown = document.getElementById('userDropdown');

userMenuBtn?.addEventListener('click', e => {
  e.stopPropagation();
  userDropdown?.classList.toggle('open');
  notifDropdown?.classList.remove('open');
});

document.addEventListener('click', () => {
  notifDropdown?.classList.remove('open');
  userDropdown?.classList.remove('open');
});

/* =========================================================
   REFRESH BUTTON
   ========================================================= */
document.getElementById('refreshBtn')?.addEventListener('click', function () {
  this.classList.add('spinning');
  updateLastUpdate();
  setTimeout(() => this.classList.remove('spinning'), 1200);
  showToast('Data berhasil diperbarui', 'success');
});

/* =========================================================
   KPI COUNTER ANIMATION
   ========================================================= */
function animateKpi(el) {
  const target  = parseFloat(el.dataset.count);
  const suffix  = el.dataset.suffix || '';
  const isFloat = target % 1 !== 0;
  const duration = 1600;
  const step = 16;
  const steps = Math.ceil(duration / step);
  const inc = target / steps;
  let cur = 0;

  const timer = setInterval(() => {
    cur += inc;
    if (cur >= target) { cur = target; clearInterval(timer); }
    el.textContent = isFloat
      ? cur.toFixed(1) + suffix
      : Math.floor(cur).toLocaleString('id-ID') + suffix;
  }, step);
}

const kpiObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateKpi(entry.target);
      kpiObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.kpi-card__value[data-count]').forEach(el => kpiObs.observe(el));

/* =========================================================
   SPARKLINE MINI CHARTS (pure canvas, no lib)
   ========================================================= */
function drawSparkline(id, data, color) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || canvas.width;
  const H = canvas.offsetHeight || canvas.height;
  canvas.width  = W;
  canvas.height = H;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * W,
    y: H - ((v - min) / range) * (H * 0.7) - H * 0.1,
  }));

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, color + '55');
  grad.addColorStop(1, color + '00');

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

const rand = (base, amp, len) => Array.from({ length: len }, (_, i) =>
  Math.round(base + Math.sin(i * 0.8) * amp + (Math.random() - 0.5) * amp * 0.4)
);

setTimeout(() => {
  drawSparkline('sparkThreat',     rand(60, 25, 14), '#ef4444');
  drawSparkline('sparkBlocked',    rand(55, 20, 14), '#10b981');
  drawSparkline('sparkVuln',       rand(10, 5,  14), '#f59e0b');
  drawSparkline('sparkCompliance', rand(92, 3,  14), '#3b82f6');
  drawSparkline('sparkAsset',      rand(25, 1,  14), '#8b5cf6');
  drawSparkline('sparkIncident',   rand(3,  2,  14), '#a78bfa');
}, 200);

/* =========================================================
   THREAT ACTIVITY CHART (canvas)
   ========================================================= */
const threatCanvas = document.getElementById('threatChart');
let threatCtx, currentRange = 30;

function generateThreatData(days) {
  return {
    labels: Array.from({ length: days }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (days - 1 - i));
      return days <= 7
        ? d.toLocaleDateString('id-ID', { weekday: 'short' })
        : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }),
    threats: rand(55, 35, days),
    blocked: rand(50, 30, days),
  };
}

function drawThreatChart(days) {
  if (!threatCanvas) return;
  const data  = generateThreatData(days);
  const W     = threatCanvas.parentElement.offsetWidth - 40;
  const H     = 240;
  threatCanvas.width  = W;
  threatCanvas.height = H;
  const ctx   = threatCanvas.getContext('2d');
  const pad   = { top: 20, right: 20, bottom: 40, left: 44 };
  const cW    = W - pad.left - pad.right;
  const cH    = H - pad.top - pad.bottom;

  ctx.clearRect(0, 0, W, H);
  const allVals = [...data.threats, ...data.blocked];
  const maxV    = Math.max(...allVals) * 1.15;

  const stepX = cW / (data.labels.length - 1);

  function drawLine(values, color, fillColor) {
    const pts = values.map((v, i) => ({
      x: pad.left + i * stepX,
      y: pad.top + cH - (v / maxV) * cH,
    }));

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1].x + pts[i].x) / 2;
      ctx.bezierCurveTo(mx, pts[i - 1].y, mx, pts[i].y, pts[i].x, pts[i].y);
    }
    ctx.lineTo(pts[pts.length - 1].x, pad.top + cH);
    ctx.lineTo(pts[0].x, pad.top + cH);
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1].x + pts[i].x) / 2;
      ctx.bezierCurveTo(mx, pts[i - 1].y, mx, pts[i].y, pts[i].x, pts[i].y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth   = 2;
    ctx.stroke();
  }

  const gT = ctx.createLinearGradient(0, pad.top, 0, pad.top + cH);
  gT.addColorStop(0, 'rgba(239,68,68,0.25)');
  gT.addColorStop(1, 'rgba(239,68,68,0)');

  const gB = ctx.createLinearGradient(0, pad.top, 0, pad.top + cH);
  gB.addColorStop(0, 'rgba(16,185,129,0.25)');
  gB.addColorStop(1, 'rgba(16,185,129,0)');

  drawLine(data.blocked, '#10b981', gB);
  drawLine(data.threats,  '#ef4444', gT);

  ctx.strokeStyle = 'rgba(30,42,68,0.7)';
  ctx.lineWidth   = 1;
  const gridLines = 5;
  for (let i = 0; i <= gridLines; i++) {
    const y = pad.top + (cH / gridLines) * i;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + cW, y); ctx.stroke();
    const val = Math.round(maxV * (1 - i / gridLines));
    ctx.fillStyle = 'rgba(100,116,139,0.8)';
    ctx.font      = '10px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(val, pad.left - 6, y + 4);
  }

  const showEvery = days <= 7 ? 1 : days <= 14 ? 2 : 5;
  ctx.fillStyle = 'rgba(100,116,139,0.8)';
  ctx.font      = '10px Inter, sans-serif';
  ctx.textAlign = 'center';
  data.labels.forEach((label, i) => {
    if (i % showEvery !== 0) return;
    ctx.fillText(label, pad.left + i * stepX, H - 8);
  });
}

drawThreatChart(currentRange);
window.addEventListener('resize', () => drawThreatChart(currentRange));

document.querySelectorAll('.chart-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab').forEach(b => b.classList.remove('chart-tab--active'));
    btn.classList.add('chart-tab--active');
    currentRange = parseInt(btn.dataset.range);
    drawThreatChart(currentRange);
  });
});

/* =========================================================
   ATTACK TYPE DONUT CHART (canvas)
   ========================================================= */
const attackData = [
  { label: 'Brute Force',    value: 412, color: '#ef4444' },
  { label: 'SQL Injection',  value: 287, color: '#f59e0b' },
  { label: 'XSS',            value: 198, color: '#3b82f6' },
  { label: 'Port Scan',      value: 241, color: '#8b5cf6' },
  { label: 'Phishing',       value: 146, color: '#06b6d4' },
];

function drawDonut() {
  const canvas = document.getElementById('attackTypeChart');
  if (!canvas) return;
  const ctx  = canvas.getContext('2d');
  const size = 180;
  canvas.width  = size;
  canvas.height = size;

  const cx    = size / 2;
  const cy    = size / 2;
  const outer = 80;
  const inner = 54;
  const total = attackData.reduce((s, d) => s + d.value, 0);
  let   angle = -Math.PI / 2;

  attackData.forEach(item => {
    const sweep = (item.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = item.color;
    ctx.fill();
    angle += sweep;
  });

  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#0f1320';
  ctx.fill();
}

drawDonut();

const legendEl = document.getElementById('attackLegend');
const totalAtt = attackData.reduce((s, d) => s + d.value, 0);
attackData.forEach(item => {
  const pct = ((item.value / totalAtt) * 100).toFixed(1);
  const li  = document.createElement('li');
  li.className = 'donut-legend-item';
  li.innerHTML = `
    <span class="donut-legend-dot" style="background:${item.color}"></span>
    <span class="donut-legend-label">${item.label}</span>
    <span class="donut-legend-value">${item.value.toLocaleString('id-ID')}</span>
    <span class="donut-legend-pct">${pct}%</span>
  `;
  legendEl?.appendChild(li);
});

/* =========================================================
   ALERT TABLE
   ========================================================= */
const alertData = [
  { severity: 'critical', type: 'Brute Force SSH',       src: '185.234.218.99',    target: 'prod-server-01',   time: '2 mnt lalu',   status: 'active'  },
  { severity: 'high',     type: 'SQL Injection',          src: '91.108.4.200',      target: '/api/v2/users',    time: '15 mnt lalu',  status: 'review'  },
  { severity: 'medium',   type: 'Suspicious Login',       src: 'Tokyo, JP',         target: 'admin@co.id',      time: '1 jam lalu',   status: 'review'  },
  { severity: 'high',     type: 'Port Scan',              src: '178.62.248.70',     target: '10.0.0.0/24',      time: '2 jam lalu',   status: 'blocked' },
  { severity: 'critical', type: 'Ransomware Signature',   src: 'WORKSTATION-07',    target: 'C:\\Users\\dev',   time: '3 jam lalu',   status: 'active'  },
  { severity: 'low',      type: 'SSL Weak Cipher',        src: 'api.legacy.co.id',  target: 'TLS 1.0',          time: '4 jam lalu',   status: 'review'  },
  { severity: 'high',     type: 'Privilege Escalation',   src: 'devops-bot',        target: 'root@db-01',       time: '5 jam lalu',   status: 'blocked' },
  { severity: 'medium',   type: 'DDoS SYN Flood',         src: '104.21.34.xx (CF)', target: 'api.company.id',   time: '6 jam lalu',   status: 'blocked' },
  { severity: 'low',      type: 'Dir Traversal Attempt',  src: '45.55.68.22',       target: '/var/www/html',    time: '7 jam lalu',   status: 'blocked' },
  { severity: 'medium',   type: 'XSS Attempt',            src: '192.168.1.104',     target: '/dashboard/search', time: '8 jam lalu',  status: 'blocked' },
  { severity: 'critical', type: 'Data Exfiltration',      src: 'intern-pc-03',      target: 'db-prod-01:5432',  time: '9 jam lalu',   status: 'active'  },
  { severity: 'high',     type: 'CSRF Token Missing',     src: 'Web Scanner',       target: '/api/transfer',    time: '10 jam lalu',  status: 'review'  },
];

const ROWS_PER_PAGE = 6;
let alertPage  = 1;
let alertFilter = '';

function filterAlerts() {
  return alertData.filter(a =>
    !alertFilter ||
    a.type.toLowerCase().includes(alertFilter) ||
    a.src.toLowerCase().includes(alertFilter)  ||
    a.target.toLowerCase().includes(alertFilter)
  );
}

function renderAlertTable() {
  const filtered = filterAlerts();
  const total    = filtered.length;
  const pages    = Math.ceil(total / ROWS_PER_PAGE);
  alertPage      = Math.min(alertPage, pages || 1);

  const start = (alertPage - 1) * ROWS_PER_PAGE;
  const slice = filtered.slice(start, start + ROWS_PER_PAGE);

  const tbody = document.getElementById('alertTableBody');
  if (!tbody) return;

  tbody.innerHTML = slice.map(row => `
    <tr>
      <td><span class="severity-badge severity-badge--${row.severity}">${row.severity.toUpperCase()}</span></td>
      <td>${escHtml(row.type)}</td>
      <td>
        <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--color-text-muted)">${escHtml(row.src)}</span>
        <span style="font-size:0.7rem;color:var(--color-text-muted);display:block">→ ${escHtml(row.target)}</span>
      </td>
      <td style="white-space:nowrap">${escHtml(row.time)}</td>
      <td><span class="status-pill status-pill--${row.status}">${statusLabel(row.status)}</span></td>
      <td>
        <button class="table-action-btn">Detail</button>
      </td>
    </tr>
  `).join('');

  const info = document.getElementById('paginationInfo');
  if (info) info.textContent = `Menampilkan ${start + 1}–${Math.min(start + ROWS_PER_PAGE, total)} dari ${total} alert`;

  const pgPrev = document.getElementById('pgPrev');
  const pgNext = document.getElementById('pgNext');
  if (pgPrev) pgPrev.disabled = alertPage <= 1;
  if (pgNext) pgNext.disabled = alertPage >= pages;

  const pgNumbers = document.getElementById('pgNumbers');
  if (pgNumbers) {
    pgNumbers.innerHTML = '';
    for (let p = 1; p <= pages; p++) {
      const btn = document.createElement('button');
      btn.className = 'pg-btn' + (p === alertPage ? ' pg-btn--active' : '');
      btn.textContent = p;
      btn.addEventListener('click', () => { alertPage = p; renderAlertTable(); });
      pgNumbers.appendChild(btn);
    }
  }
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function statusLabel(s) {
  return { active: 'Aktif', blocked: 'Diblokir', review: 'Review' }[s] || s;
}

renderAlertTable();

document.getElementById('pgPrev')?.addEventListener('click', () => { alertPage--; renderAlertTable(); });
document.getElementById('pgNext')?.addEventListener('click', () => { alertPage++; renderAlertTable(); });

document.getElementById('alertFilter')?.addEventListener('input', function () {
  alertFilter = this.value.toLowerCase().trim();
  alertPage   = 1;
  renderAlertTable();
});

/* =========================================================
   VULNERABILITY LIST
   ========================================================= */
const vulnData = [
  { label: 'Kritis', count: 2,  pct: 17, cls: 'critical' },
  { label: 'Tinggi', count: 3,  pct: 25, cls: 'high' },
  { label: 'Sedang', count: 4,  pct: 33, cls: 'medium' },
  { label: 'Rendah', count: 3,  pct: 25, cls: 'low' },
];

const vulnListEl = document.getElementById('vulnList');
vulnData.forEach(v => {
  const div = document.createElement('div');
  div.className = 'vuln-item';
  div.innerHTML = `
    <span class="vuln-item__label">${v.label}</span>
    <div class="vuln-bar">
      <div class="vuln-bar-fill vuln-bar-fill--${v.cls}" style="width:0%" data-w="${v.pct}%"></div>
    </div>
    <span class="vuln-item__count">${v.count}</span>
  `;
  vulnListEl?.appendChild(div);
});

const vulnObs = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) {
    document.querySelectorAll('.vuln-bar-fill[data-w]').forEach(el => {
      setTimeout(() => { el.style.width = el.dataset.w; }, 100);
    });
    vulnObs.unobserve(entry.target);
  }
}, { threshold: 0.3 });
if (vulnListEl) vulnObs.observe(vulnListEl);

/* =========================================================
   TOP ASSETS
   ========================================================= */
const assetData = [
  { name: 'prod-server-01',   type: 'Linux Server',   count: 312, pct: 100 },
  { name: 'api.company.id',   type: 'Web API',        count: 247, pct: 79 },
  { name: 'db-prod-01',       type: 'PostgreSQL DB',  count: 189, pct: 61 },
  { name: 'vpn.company.id',   type: 'VPN Gateway',    count: 134, pct: 43 },
  { name: 'mail.company.id',  type: 'Mail Server',    count: 98,  pct: 31 },
];

const serverIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="4" rx="1"/><rect x="2" y="10" width="20" height="4" rx="1"/><rect x="2" y="17" width="20" height="4" rx="1"/></svg>`;
const webIcon    = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>`;
const dbIcon     = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4.03 3-9 3S3 13.66 3 12"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>`;

const assetListEl = document.getElementById('assetList');
assetData.forEach((a, i) => {
  const icon = a.type.includes('DB') ? dbIcon : a.type.includes('API') || a.type.includes('Web') || a.type.includes('Mail') ? webIcon : serverIcon;
  const div  = document.createElement('div');
  div.className = 'asset-item';
  div.innerHTML = `
    <span class="asset-rank">${i + 1}</span>
    <div class="asset-icon">${icon}</div>
    <div class="asset-info">
      <div class="asset-name">${escHtml(a.name)}</div>
      <div class="asset-type">${escHtml(a.type)}</div>
    </div>
    <div class="asset-bar-wrap">
      <div class="asset-bar"><div class="asset-bar-fill" style="width:${a.pct}%"></div></div>
      <div class="asset-count">${a.count} hits</div>
    </div>
  `;
  assetListEl?.appendChild(div);
});

/* =========================================================
   COMPLIANCE LIST
   ========================================================= */
const complianceData = [
  { name: 'ISO 27001', score: 96, color: 'green',  logo: 'ISO' },
  { name: 'SOC 2',     score: 91, color: 'blue',   logo: 'SOC' },
  { name: 'PCI-DSS',   score: 88, color: 'blue',   logo: 'PCI' },
  { name: 'PDPA',      score: 79, color: 'yellow', logo: 'PDP' },
];

const compListEl = document.getElementById('complianceList');
complianceData.forEach(c => {
  const div = document.createElement('div');
  div.className = 'compliance-item';
  div.innerHTML = `
    <div class="compliance-logo">${c.logo}</div>
    <div class="compliance-info">
      <div class="compliance-name">${c.name}</div>
      <div class="compliance-bar">
        <div class="compliance-fill compliance-fill--${c.color}" style="width:0%" data-w="${c.score}%"></div>
      </div>
    </div>
    <span class="compliance-score">${c.score}%</span>
  `;
  compListEl?.appendChild(div);
});

const compObs = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) {
    document.querySelectorAll('.compliance-fill[data-w]').forEach(el => {
      setTimeout(() => { el.style.width = el.dataset.w; }, 100);
    });
    compObs.unobserve(entry.target);
  }
}, { threshold: 0.3 });
if (compListEl) compObs.observe(compListEl);

/* =========================================================
   ACTIVITY LOG STREAM
   ========================================================= */
const logMessages = [
  { type: 'network', color: 'danger',  tag: 'network', msg: 'Paket SYN flood terdeteksi — 192.168.1.55 → prod-server-01 (port 80)' },
  { type: 'auth',    color: 'warning', tag: 'auth',    msg: 'Login gagal ke-5 — user: dev@company.id — IP 185.234.xx.xx' },
  { type: 'system',  color: 'success', tag: 'system',  msg: 'Firewall rule diperbarui — blokir CIDR 185.0.0.0/8' },
  { type: 'auth',    color: 'success', tag: 'auth',    msg: 'MFA berhasil diverifikasi — admin@company.id' },
  { type: 'network', color: 'danger',  tag: 'network', msg: 'Port scan terdeteksi — 178.62.248.70 memindai 1024 port' },
  { type: 'system',  color: 'info',    tag: 'system',  msg: 'Backup konfigurasi berhasil — size: 4.2 MB' },
  { type: 'auth',    color: 'warning', tag: 'auth',    msg: 'Session tidak biasa — user login dari 3 lokasi berbeda' },
  { type: 'system',  color: 'success', tag: 'system',  msg: 'Patch keamanan diterapkan — kernel 6.1.55-hardened' },
  { type: 'network', color: 'info',    tag: 'network', msg: 'Koneksi VPN baru — client: 10.8.0.14 — Jakarta, ID' },
  { type: 'auth',    color: 'danger',  tag: 'auth',    msg: 'Akun dikunci — 10 percobaan login gagal — intern-01' },
];

let logPointer   = 0;
let logTypeFilter = 'all';
const logStream  = document.getElementById('logStream');

function getTime() {
  const now = new Date();
  return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function addLogEntry(msg) {
  if (!logStream) return;
  if (logTypeFilter !== 'all' && msg.type !== logTypeFilter) return;

  const el = document.createElement('div');
  el.className = 'log-entry';
  el.setAttribute('data-type', msg.type);
  el.innerHTML = `
    <span class="log-entry__time">${getTime()}</span>
    <span class="log-entry__dot log-entry__dot--${msg.color}"></span>
    <span class="log-entry__tag log-entry__tag--${msg.tag}">${msg.tag}</span>
    <span class="log-entry__text">${escHtml(msg.msg)}</span>
  `;

  logStream.insertBefore(el, logStream.firstChild);
  if (logStream.children.length > 25) logStream.removeChild(logStream.lastChild);
}

logMessages.forEach(m => addLogEntry(m));

setInterval(() => {
  addLogEntry(logMessages[logPointer % logMessages.length]);
  logPointer++;
}, 3500);

document.querySelectorAll('.log-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.log-filter-btn').forEach(b => b.classList.remove('log-filter-btn--active'));
    btn.classList.add('log-filter-btn--active');
    logTypeFilter = btn.dataset.type;

    if (logStream) {
      Array.from(logStream.children).forEach(el => {
        const t = el.getAttribute('data-type');
        el.style.display = (logTypeFilter === 'all' || t === logTypeFilter) ? '' : 'none';
      });
    }
  });
});

/* =========================================================
   QUICK ACTIONS
   ========================================================= */
document.getElementById('qa-block')?.addEventListener('click', () => {
  document.getElementById('modalBlockIP')?.classList.add('open');
});

document.getElementById('qa-scan')?.addEventListener('click', startScan);
document.getElementById('scanNowBtn')?.addEventListener('click', startScan);

document.getElementById('qa-report')?.addEventListener('click', () => {
  showToast('Memproses laporan PDF...', 'info');
  setTimeout(() => showToast('Laporan berhasil dibuat dan siap diunduh', 'success'), 2500);
});

document.getElementById('qa-backup')?.addEventListener('click', () => {
  showToast('Backup konfigurasi dimulai...', 'info');
  setTimeout(() => showToast('Backup berhasil — 4.2 MB disimpan', 'success'), 2000);
});

document.getElementById('qa-2fa')?.addEventListener('click', () => {
  showToast('MFA enforcement aktif untuk semua pengguna', 'success');
});

document.getElementById('qa-whitelist')?.addEventListener('click', () => {
  showToast('Membuka manajemen whitelist...', 'info');
});

document.getElementById('exportBtn')?.addEventListener('click', () => {
  showToast('Mengekspor laporan PDF...', 'info');
  setTimeout(() => showToast('Export berhasil diunduh', 'success'), 2000);
});

/* =========================================================
   MODAL: BLOCK IP
   ========================================================= */
document.querySelectorAll('[data-modal]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.modal)?.classList.remove('open');
  });
});

document.getElementById('confirmBlock')?.addEventListener('click', () => {
  const ip  = document.getElementById('blockIpInput')?.value.trim();
  if (!ip) { showToast('Masukkan IP address yang valid', 'warning'); return; }
  document.getElementById('modalBlockIP')?.classList.remove('open');
  showToast(`IP ${escHtml(ip)} berhasil diblokir`, 'success');
  document.getElementById('blockIpInput').value = '';
});

/* =========================================================
   SCAN OVERLAY
   ========================================================= */
const scanSteps = [
  'Menginisialisasi scanner...', 'Memindai port terbuka...',
  'Memeriksa CVE database...', 'Menganalisis konfigurasi SSL...',
  'Memvalidasi firewall rules...', 'Memeriksa dependency libraries...',
  'Menjalankan OWASP checks...', 'Menghasilkan laporan akhir...',
];

let scanTimer;

function startScan() {
  const overlay = document.getElementById('scanOverlay');
  const fill    = document.getElementById('scanProgressFill');
  const status  = document.getElementById('scanStatusText');
  if (!overlay) return;

  overlay.classList.add('open');
  let pct  = 0;
  let step = 0;

  if (status) status.textContent = scanSteps[0];
  if (fill)   fill.style.width = '0%';

  scanTimer = setInterval(() => {
    pct  += Math.random() * 14 + 4;
    step  = Math.min(Math.floor((pct / 100) * scanSteps.length), scanSteps.length - 1);

    if (fill)   fill.style.width = Math.min(pct, 100) + '%';
    if (status) status.textContent = scanSteps[step];

    if (pct >= 100) {
      clearInterval(scanTimer);
      setTimeout(() => {
        overlay.classList.remove('open');
        showToast('Scan selesai — 12 kerentanan ditemukan, 0 kritis', 'success');
      }, 600);
    }
  }, 450);
}

document.getElementById('cancelScan')?.addEventListener('click', () => {
  clearInterval(scanTimer);
  document.getElementById('scanOverlay')?.classList.remove('open');
  showToast('Scan dibatalkan', 'warning');
});

/* =========================================================
   TOAST SYSTEM
   ========================================================= */
const ICONS = {
  success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
  danger:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  info:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
};

const CLOSE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>`;

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="toast__icon">${ICONS[type] || ICONS.info}</span>
    <span class="toast__msg">${escHtml(message)}</span>
    <button class="toast__close">${CLOSE_ICON}</button>
  `;

  toast.querySelector('.toast__close')?.addEventListener('click', () => removeToast(toast));
  container.appendChild(toast);

  setTimeout(() => removeToast(toast), 4500);
}

function removeToast(toast) {
  toast.classList.add('removing');
  setTimeout(() => toast.remove(), 300);
}

/* =========================================================
   DATE RANGE CHANGE
   ========================================================= */
document.getElementById('dateRange')?.addEventListener('change', function () {
  const days = parseInt(this.value);
  drawThreatChart(days);
  showToast(`Menampilkan data ${days} hari terakhir`, 'info');
  updateLastUpdate();
});

/* =========================================================
   KEYBOARD SHORTCUT — ⌘K / Ctrl+K focus search
   ========================================================= */
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    document.getElementById('dbSearch')?.focus();
  }
  if (e.key === 'Escape') {
    document.getElementById('modalBlockIP')?.classList.remove('open');
    document.getElementById('scanOverlay')?.classList.remove('open');
    notifDropdown?.classList.remove('open');
    userDropdown?.classList.remove('open');
    closeSidebar();
  }
});

/* =========================================================
   lautandigital.id — SecurityCenter Dashboard v1.0.0
   ========================================================= */
