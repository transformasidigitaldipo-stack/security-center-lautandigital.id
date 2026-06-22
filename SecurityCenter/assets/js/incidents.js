/**
 * SecurityCenter — Incidents Page Logic
 * Credit: lautandigital.id
 */

'use strict';

/* =========================================================
   DATA
   ========================================================= */
const INCIDENTS = {
  baru: [
    { id:'INC-2025-047', title:'Brute Force SSH — Server Produksi', desc:'470 percobaan login gagal dari IP 185.234.218.100 (RU)', severity:'critical', assign:'AR', time:'18 menit lalu' },
    { id:'INC-2025-046', title:'SQL Injection — API /users Endpoint', desc:'Payload terdeteksi: OR 1=1 -- pada parameter id', severity:'critical', assign:'RP', time:'1 jam lalu' },
    { id:'INC-2025-045', title:'Unusual Login — Tokyo, JP', desc:'admin@company.id login dari lokasi tidak dikenal', severity:'high', assign:'SR', time:'3 jam lalu' },
  ],
  sedang: [
    { id:'INC-2025-044', title:'Port Scan Terdeteksi', desc:'SYN scan dari IP 45.33.32.156 pada 1024 port target', severity:'high', assign:'BW', time:'5 jam lalu' },
    { id:'INC-2025-043', title:'Malware Alert — endpoint-03', desc:'File mencurigakan terdeteksi oleh EDR: trojan.gen.2', severity:'critical', assign:'DL', time:'6 jam lalu' },
    { id:'INC-2025-042', title:'Data Exfiltration Warning', desc:'Transfer data besar ke IP eksternal 104.21.x.x (CF)', severity:'high', assign:'AR', time:'8 jam lalu' },
  ],
  selesai: [
    { id:'INC-2025-041', title:'DDoS Attack — Mitigated', desc:'Serangan volumetrik 45 Gbps berhasil dimitigasi oleh WAF', severity:'critical', assign:'RP', time:'12 jam lalu' },
    { id:'INC-2025-040', title:'Phishing Email Campaign', desc:'7 karyawan menerima email phishing, 0 mengklik tautan', severity:'medium', assign:'SR', time:'1 hari lalu' },
    { id:'INC-2025-039', title:'Expired SSL Certificate', desc:'Sertifikat SSL api.internal.id kadaluarsa, sudah diperbarui', severity:'medium', assign:'BW', time:'1 hari lalu' },
    { id:'INC-2025-038', title:'Unauthorized USB Device', desc:'USB drive tidak dikenal terhubung ke endpoint-07', severity:'low', assign:'DL', time:'2 hari lalu' },
    { id:'INC-2025-037', title:'Config Drift Detected', desc:'Konfigurasi firewall berubah dari baseline tanpa tiket', severity:'medium', assign:'AR', time:'2 hari lalu' },
  ],
};

const TIMELINE = [
  { type:'danger',  time:'18:42', title:'INC-2025-047 dibuat', desc:'Brute force SSH terdeteksi dari 185.234.218.100' },
  { type:'warning', time:'17:30', title:'INC-2025-046 dieskalasi', desc:'SQL injection ditingkatkan ke prioritas kritis' },
  { type:'info',    time:'15:55', title:'INC-2025-044 ditetapkan', desc:'Port scan ditugaskan ke Budi W.' },
  { type:'success', time:'14:20', title:'INC-2025-041 diselesaikan', desc:'DDoS berhasil dimitigasi, semua layanan normal' },
  { type:'warning', time:'12:10', title:'INC-2025-043 diperbarui', desc:'Sample malware dikirim ke lab analisis' },
  { type:'success', time:'09:45', title:'INC-2025-039 diselesaikan', desc:'SSL certificate diperbarui dan diverifikasi' },
];

const MTTR_DATA = { labels:['Sen','Sel','Rab','Kam','Jum','Sab','Min'], values:[3.2,1.8,4.5,2.1,5.2,0.8,2.4] };

/* =========================================================
   COUNTER ANIMATION
   ========================================================= */
function animateCounter(el, target, decimals=0) {
  if (!el) return;
  let start = 0;
  const dur = 900, step = 16;
  const inc = target / (dur / step);
  const timer = setInterval(() => {
    start += inc;
    if (start >= target) { start = target; clearInterval(timer); }
    el.textContent = decimals ? start.toFixed(decimals) : Math.round(start).toLocaleString('id-ID');
  }, step);
}

function renderStats() {
  const totalBaru   = INCIDENTS.baru.length;
  const escalated   = INCIDENTS.baru.filter(i => i.severity === 'critical').length;
  const resolved    = INCIDENTS.selesai.length;

  animateCounter(document.getElementById('statActive'),    totalBaru);
  animateCounter(document.getElementById('statEscalated'), escalated);
  animateCounter(document.getElementById('statResolved'),  resolved);
  animateCounter(document.getElementById('statMTTR'),      2.4, 1);
}

/* =========================================================
   KANBAN
   ========================================================= */
function severityClass(s) {
  if (s === 'critical') return 'kanban-card--critical';
  if (s === 'high')     return 'kanban-card--high';
  return 'kanban-card--medium';
}

function renderKanban() {
  const board = document.getElementById('kanbanBoard');
  if (!board) return;

  const cols = [
    { key:'baru',   label:'Baru', color:'var(--color-danger)' },
    { key:'sedang', label:'Sedang Ditangani', color:'var(--color-warning)' },
    { key:'selesai',label:'Selesai', color:'var(--color-success)' },
  ];

  board.innerHTML = cols.map(col => `
    <div class="kanban-col">
      <div class="kanban-col__head">
        <span class="kanban-col__title" style="color:${col.color}">${escHtml(col.label)}</span>
        <span class="kanban-col__count">${INCIDENTS[col.key].length}</span>
      </div>
      <div class="kanban-col__cards">
        ${INCIDENTS[col.key].map(inc => `
          <div class="kanban-card ${severityClass(inc.severity)}" data-id="${escHtml(inc.id)}" tabindex="0" role="button">
            <div class="kanban-card__id">${escHtml(inc.id)}</div>
            <div class="kanban-card__title">${escHtml(inc.title)}</div>
            <div style="font-size:0.72rem;color:var(--color-text-muted);margin-bottom:8px;line-height:1.4">${escHtml(inc.desc)}</div>
            <div class="kanban-card__meta">
              <span class="kanban-card__time">${escHtml(inc.time)}</span>
              <div class="kanban-card__assign" title="${escHtml(inc.assign)}">${escHtml(inc.assign)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  board.querySelectorAll('.kanban-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      const allInc = [...INCIDENTS.baru, ...INCIDENTS.sedang, ...INCIDENTS.selesai];
      const inc = allInc.find(i => i.id === id);
      if (inc) showToast(`${inc.id}: ${inc.title} — ${inc.desc.substring(0, 60)}`, 'info');
    });
  });
}

/* =========================================================
   TIMELINE
   ========================================================= */
function renderTimeline() {
  const tl = document.getElementById('incidentTimeline');
  if (!tl) return;
  tl.innerHTML = TIMELINE.map(t => `
    <div class="timeline-item timeline-item--${t.type}">
      <div class="timeline-item__time">${escHtml(t.time)}</div>
      <div class="timeline-item__body">
        <div class="timeline-item__title">${escHtml(t.title)}</div>
        <div class="timeline-item__desc">${escHtml(t.desc)}</div>
      </div>
    </div>
  `).join('');
}

/* =========================================================
   MTTR CHART (Canvas)
   ========================================================= */
function renderMttrChart() {
  const canvas = document.getElementById('mttrChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 320;
  const H = 200;
  canvas.width  = W;
  canvas.height = H;

  const padL = 36, padR = 16, padT = 20, padB = 32;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxVal = Math.max(...MTTR_DATA.values) + 1;
  const barW   = chartW / MTTR_DATA.labels.length;
  const barPad = barW * 0.25;

  ctx.clearRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = '#1e2a44';
  ctx.lineWidth   = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padT + chartH - (i / 4) * chartH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.textAlign = 'right';
    ctx.fillText(((i / 4) * maxVal).toFixed(1), padL - 4, y + 3);
  }

  // Bars
  MTTR_DATA.values.forEach((val, i) => {
    const x  = padL + i * barW + barPad / 2;
    const bw = barW - barPad;
    const bh = (val / maxVal) * chartH;
    const y  = padT + chartH - bh;

    const grad = ctx.createLinearGradient(x, y, x, padT + chartH);
    grad.addColorStop(0, '#3b82f6');
    grad.addColorStop(1, 'rgba(59,130,246,0.3)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, [4, 4, 0, 0]);
    ctx.fill();

    // Value label
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(val.toFixed(1), x + bw / 2, y - 5);

    // Day label
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.fillText(MTTR_DATA.labels[i], x + bw / 2, H - padB + 16);
  });

  // Y axis label
  ctx.save();
  ctx.translate(10, padT + chartH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#64748b';
  ctx.font = '10px Inter';
  ctx.textAlign = 'center';
  ctx.fillText('Jam', 0, 0);
  ctx.restore();
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  renderStats();
  renderKanban();
  renderTimeline();
  setTimeout(renderMttrChart, 100);

  document.getElementById('createIncBtn')?.addEventListener('click', () => showToast('Fitur buat insiden akan segera tersedia', 'info'));
  document.getElementById('exportIncBtn')?.addEventListener('click', () => showToast('Mengekspor data insiden...', 'info'));

  window.addEventListener('resize', renderMttrChart);
}

document.addEventListener('DOMContentLoaded', init);

/* Credit: lautandigital.id */
