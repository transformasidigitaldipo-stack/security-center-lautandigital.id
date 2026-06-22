/**
 * SecurityCenter — Compliance Page Logic
 * Credit: lautandigital.id
 */

'use strict';

/* =========================================================
   DATA
   ========================================================= */
const FRAMEWORKS = [
  { id:'ISO27001', name:'ISO 27001', score:96, color:'#10b981', desc:'Information Security Management', controls:114, pass:110, fail:4 },
  { id:'SOC2',     name:'SOC 2',     score:91, color:'#3b82f6', desc:'Service Org. Control 2 Type II',   controls:61,  pass:56,  fail:5 },
  { id:'PCIDSS',   name:'PCI-DSS',   score:88, color:'#f59e0b', desc:'Payment Card Industry DSS v4.0',   controls:51,  pass:45,  fail:6 },
  { id:'PDPA',     name:'PDPA',      score:79, color:'#a78bfa', desc:'Personal Data Protection Act',      controls:34,  pass:27,  fail:7 },
];

const CONTROLS = [
  // ISO 27001
  { fw:'ISO27001', id:'A.5.1',  name:'Kebijakan keamanan informasi',           status:'pass', score:100 },
  { fw:'ISO27001', id:'A.6.1',  name:'Organisasi keamanan internal',           status:'pass', score:95 },
  { fw:'ISO27001', id:'A.7.1',  name:'Keamanan sumber daya manusia',           status:'warn', score:78 },
  { fw:'ISO27001', id:'A.8.1',  name:'Manajemen aset',                         status:'pass', score:92 },
  { fw:'ISO27001', id:'A.9.1',  name:'Kontrol akses — kebijakan',              status:'pass', score:100 },
  { fw:'ISO27001', id:'A.10.1', name:'Kriptografi — kebijakan penggunaan',     status:'pass', score:88 },
  { fw:'ISO27001', id:'A.12.1', name:'Prosedur operasional & tanggung jawab',  status:'fail', score:45 },
  { fw:'ISO27001', id:'A.13.1', name:'Keamanan jaringan',                      status:'pass', score:96 },
  // SOC 2
  { fw:'SOC2', id:'CC6.1',  name:'Akses logis & fisik dibatasi',              status:'pass', score:100 },
  { fw:'SOC2', id:'CC6.2',  name:'Registrasi & otorisasi pengguna',           status:'pass', score:94 },
  { fw:'SOC2', id:'CC6.3',  name:'Penghapusan akses yang tidak perlu',        status:'warn', score:72 },
  { fw:'SOC2', id:'CC7.1',  name:'Deteksi dan monitoring ancaman',            status:'pass', score:98 },
  { fw:'SOC2', id:'CC7.2',  name:'Evaluasi insiden keamanan',                 status:'fail', score:62 },
  { fw:'SOC2', id:'CC8.1',  name:'Proses manajemen perubahan',                status:'pass', score:85 },
  // PCI-DSS
  { fw:'PCIDSS', id:'1.1', name:'Pasang dan kelola firewall',                 status:'pass', score:100 },
  { fw:'PCIDSS', id:'2.1', name:'Jangan gunakan password default vendor',     status:'pass', score:100 },
  { fw:'PCIDSS', id:'3.1', name:'Lindungi data pemegang kartu tersimpan',     status:'warn', score:68 },
  { fw:'PCIDSS', id:'4.1', name:'Enkripsi transmisi data CHD di jaringan publik', status:'pass', score:100 },
  { fw:'PCIDSS', id:'6.1', name:'Kembangkan & maintain sistem yang aman',    status:'fail', score:58 },
  { fw:'PCIDSS', id:'8.1', name:'Identifikasi & autentikasi akses komponen', status:'pass', score:92 },
  // PDPA
  { fw:'PDPA', id:'P.1', name:'Dasar pemrosesan data pribadi',               status:'pass', score:100 },
  { fw:'PDPA', id:'P.2', name:'Hak subjek data',                             status:'warn', score:75 },
  { fw:'PDPA', id:'P.3', name:'Keamanan data pribadi',                       status:'fail', score:55 },
  { fw:'PDPA', id:'P.4', name:'Notifikasi pelanggaran data',                 status:'pass', score:88 },
  { fw:'PDPA', id:'P.5', name:'Data retention & penghapusan',                status:'fail', score:48 },
];

const EVIDENCE = [
  { name:'Kebijakan Keamanan v3.2.pdf',  size:'1.2 MB', date:'15 Jun 2025', fw:'ISO27001' },
  { name:'Risk Assessment Report Q2.xlsx',size:'3.4 MB', date:'01 Jun 2025', fw:'ISO27001' },
  { name:'Penetration Test Results.pdf', size:'8.7 MB', date:'30 Mei 2025', fw:'SOC2' },
  { name:'PCI-DSS ROC 2025.pdf',         size:'12.1 MB', date:'01 Apr 2025', fw:'PCIDSS' },
  { name:'Data Flow Diagram v2.pdf',     size:'0.9 MB', date:'20 Mar 2025', fw:'PDPA' },
];

const AUDIT_SCHEDULE = [
  { name:'ISO 27001 Internal Audit',  date:'15 Jul 2025', type:'Internal',  status:'scheduled' },
  { name:'SOC 2 Type II External',    date:'01 Sep 2025', type:'Eksternal', status:'scheduled' },
  { name:'PCI-DSS QSA Assessment',    date:'15 Okt 2025', type:'Eksternal', status:'planned' },
];

/* =========================================================
   STATE
   ========================================================= */
let activeFramework = 'ALL';

/* =========================================================
   COUNTER ANIMATION
   ========================================================= */
function animateCounter(el, target, suffix='') {
  if (!el) return;
  let start = 0;
  const dur = 900, step = 16;
  const inc = target / (dur / step);
  const timer = setInterval(() => {
    start += inc;
    if (start >= target) { start = target; clearInterval(timer); }
    el.textContent = Math.round(start).toLocaleString('id-ID') + suffix;
  }, step);
}

function renderStats() {
  const avgScore = Math.round(FRAMEWORKS.reduce((s, f) => s + f.score, 0) / FRAMEWORKS.length);
  const totalPass = FRAMEWORKS.reduce((s, f) => s + f.pass, 0);
  const totalFail = FRAMEWORKS.reduce((s, f) => s + f.fail, 0);

  animateCounter(document.getElementById('statAvgScore'), avgScore, '%');
  animateCounter(document.getElementById('statFrameworks'), FRAMEWORKS.length);
  animateCounter(document.getElementById('statPass'), totalPass);
  animateCounter(document.getElementById('statFail'), totalFail);
}

/* =========================================================
   SVG RING CHART
   ========================================================= */
function makeRing(score, color, size=90) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const fill = circ * (score / 100);
  const center = size / 2;
  return `
    <svg class="score-ring__svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
      <circle class="score-ring__track" cx="${center}" cy="${center}" r="${r}"/>
      <circle class="score-ring__fill" cx="${center}" cy="${center}" r="${r}"
        stroke="${color}" stroke-dasharray="${circ}" stroke-dashoffset="${circ - fill}" style="transition:stroke-dashoffset 1.2s ease"/>
    </svg>
    <div class="score-ring__label">
      <span class="score-ring__value" style="color:${color};font-size:1.1rem">${score}%</span>
    </div>
  `;
}

function renderFrameworkCards() {
  const section = document.getElementById('frameworkCards');
  if (!section) return;

  section.innerHTML = FRAMEWORKS.map(f => `
    <div class="pg-card" style="padding:20px;text-align:center;cursor:pointer;border-color:${activeFramework===f.id ? f.color : 'var(--color-border)'}" data-fw="${f.id}">
      <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-muted);margin-bottom:12px">${escHtml(f.name)}</div>
      <div class="score-ring" style="margin:0 auto 12px">${makeRing(f.score, f.color)}</div>
      <div style="font-size:0.75rem;color:var(--color-text-muted);margin-bottom:8px">${escHtml(f.desc)}</div>
      <div style="display:flex;justify-content:center;gap:12px;font-size:0.73rem">
        <span style="color:var(--color-success)">✓ ${f.pass} pass</span>
        <span style="color:var(--color-danger)">✗ ${f.fail} fail</span>
      </div>
    </div>
  `).join('');

  section.querySelectorAll('[data-fw]').forEach(card => {
    card.addEventListener('click', () => {
      activeFramework = activeFramework === card.dataset.fw ? 'ALL' : card.dataset.fw;
      renderFrameworkCards();
      renderControlList();
      updateFrameworkFilter();
    });
  });
}

function updateFrameworkFilter() {
  document.querySelectorAll('#frameworkFilter [data-fw]').forEach(tag => {
    tag.classList.toggle('badge-tag--active', tag.dataset.fw === activeFramework);
  });
}

/* =========================================================
   CONTROL CHECKLIST
   ========================================================= */
function controlStatusIcon(s) {
  if (s === 'pass') return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
  if (s === 'fail') return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
}

function renderControlList() {
  const list = document.getElementById('controlList');
  if (!list) return;

  const data = activeFramework === 'ALL' ? CONTROLS : CONTROLS.filter(c => c.fw === activeFramework);

  if (data.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-state__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg></div><p>Pilih framework untuk melihat kontrol</p></div>`;
    return;
  }

  list.innerHTML = data.map(c => `
    <div class="control-item">
      <div class="control-status control-status--${c.status}">${controlStatusIcon(c.status)}</div>
      <div class="control-id">${escHtml(c.id)}</div>
      <div class="control-name">${escHtml(c.name)}</div>
      <div class="control-score" style="color:${c.score >= 80 ? 'var(--color-success)' : c.score >= 60 ? 'var(--color-warning)' : 'var(--color-danger)'}">${c.score}%</div>
    </div>
  `).join('');

  const countEl = document.getElementById('controlCount');
  if (countEl) countEl.textContent = `Menampilkan ${data.length} kontrol${activeFramework !== 'ALL' ? ' — ' + activeFramework : ''}`;
}

/* =========================================================
   EVIDENCE PANEL
   ========================================================= */
function renderEvidence() {
  const list = document.getElementById('evidenceList');
  if (!list) return;
  list.innerHTML = EVIDENCE.map(e => `
    <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(30,42,68,0.5)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;color:var(--color-primary);flex-shrink:0"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      <div style="flex:1;min-width:0">
        <div style="font-size:0.78rem;color:var(--color-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(e.name)}</div>
        <div style="font-size:0.7rem;color:var(--color-text-muted)">${escHtml(e.size)} — ${escHtml(e.date)}</div>
      </div>
      <button class="row-btn row-btn--primary" onclick="showToast('Mengunduh ${escHtml(e.name)}', \'info\')">↓</button>
    </div>
  `).join('');
}

function renderAuditSchedule() {
  const container = document.getElementById('auditSchedule');
  if (!container) return;
  container.innerHTML = AUDIT_SCHEDULE.map(a => `
    <div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(30,42,68,0.4)">
      <div style="width:8px;height:8px;border-radius:50%;background:${a.status === 'scheduled' ? 'var(--color-success)' : 'var(--color-text-muted)'};flex-shrink:0"></div>
      <div style="flex:1">
        <div style="font-size:0.82rem;font-weight:600;color:var(--color-text)">${escHtml(a.name)}</div>
        <div style="font-size:0.72rem;color:var(--color-text-muted)">${escHtml(a.date)} — ${escHtml(a.type)}</div>
      </div>
    </div>
  `).join('');
}

/* =========================================================
   FRAMEWORK FILTER TABS
   ========================================================= */
function initFrameworkFilter() {
  document.getElementById('frameworkFilter')?.querySelectorAll('[data-fw]').forEach(tag => {
    tag.addEventListener('click', () => {
      activeFramework = tag.dataset.fw;
      renderControlList();
      renderFrameworkCards();
      updateFrameworkFilter();
      document.querySelectorAll('#frameworkFilter [data-fw]').forEach(t => t.classList.remove('badge-tag--active'));
      tag.classList.add('badge-tag--active');
    });
  });
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  renderStats();
  renderFrameworkCards();
  renderControlList();
  renderEvidence();
  renderAuditSchedule();
  initFrameworkFilter();

  document.getElementById('exportComplianceBtn')?.addEventListener('click', () => showToast('Mengekspor laporan kepatuhan...', 'info'));
  document.getElementById('runAuditBtn')?.addEventListener('click', () => showToast('Memulai audit otomatis...', 'success'));
  document.getElementById('uploadEvidenceBtn')?.addEventListener('click', () => showToast('Fitur upload evidence segera tersedia', 'info'));
}

document.addEventListener('DOMContentLoaded', init);

/* Credit: lautandigital.id */
