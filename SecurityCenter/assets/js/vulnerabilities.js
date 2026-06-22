/**
 * SecurityCenter — Vulnerabilities Page Logic
 * Credit: lautandigital.id
 */

'use strict';

/* =========================================================
   DATA
   ========================================================= */
const CVE_DATA = [
  { id:'CVE-2025-1234', desc:'OpenSSL Buffer Overflow via crafted TLS handshake', severity:'critical', cvss:9.8, asset:'web-prod-01', assetType:'web-server', status:'open', age:'3 hari' },
  { id:'CVE-2025-2891', desc:'Apache Log4j2 Remote Code Execution (Log4Shell variant)', severity:'critical', cvss:9.5, asset:'api-gateway-01', assetType:'api-gateway', status:'in-progress', age:'7 hari' },
  { id:'CVE-2025-3310', desc:'Linux Kernel privilege escalation via dirty pipe', severity:'high', cvss:8.4, asset:'db-master-01', assetType:'db-server', status:'open', age:'5 hari' },
  { id:'CVE-2025-4021', desc:'Nginx integer overflow leading to DoS', severity:'high', cvss:7.9, asset:'web-prod-02', assetType:'web-server', status:'in-progress', age:'2 hari' },
  { id:'CVE-2025-4567', desc:'MySQL authentication bypass in remote connections', severity:'high', cvss:8.1, asset:'db-replica-01', assetType:'db-server', status:'open', age:'10 hari' },
  { id:'CVE-2025-5002', desc:'Spring Framework path traversal via URL manipulation', severity:'medium', cvss:6.5, asset:'api-gateway-01', assetType:'api-gateway', status:'open', age:'4 hari' },
  { id:'CVE-2025-5483', desc:'Node.js SSRF via undici HTTP redirect', severity:'medium', cvss:6.1, asset:'web-prod-01', assetType:'web-server', status:'patched', age:'14 hari' },
  { id:'CVE-2025-6011', desc:'PHP deserialization vulnerability in Laravel framework', severity:'medium', cvss:7.2, asset:'web-prod-02', assetType:'web-server', status:'open', age:'6 hari' },
  { id:'CVE-2025-6234', desc:'Docker container escape via runc vulnerability', severity:'medium', cvss:7.0, asset:'container-host-01', assetType:'server', status:'in-progress', age:'8 hari' },
  { id:'CVE-2025-7001', desc:'Redis unauthorized access via weak AUTH configuration', severity:'low', cvss:4.3, asset:'cache-01', assetType:'server', status:'patched', age:'20 hari' },
  { id:'CVE-2025-7345', desc:'SSL certificate validation bypass in curl library', severity:'low', cvss:3.7, asset:'endpoint-AR01', assetType:'endpoint', status:'open', age:'12 hari' },
  { id:'CVE-2025-7891', desc:'Information disclosure via HTTP response headers', severity:'low', cvss:3.1, asset:'web-prod-01', assetType:'web-server', status:'patched', age:'30 hari' },
];

const SCAN_HISTORY = [
  { date:'22 Jun 2025 03:00', found:12, critical:2, status:'selesai' },
  { date:'21 Jun 2025 03:00', found:15, critical:3, status:'selesai' },
  { date:'20 Jun 2025 03:00', found:11, critical:2, status:'selesai' },
  { date:'19 Jun 2025 03:00', found:18, critical:4, status:'selesai' },
  { date:'18 Jun 2025 03:00', found:9,  critical:1, status:'selesai' },
];

/* =========================================================
   STATE
   ========================================================= */
let filteredData = [...CVE_DATA];
let currentPage  = 1;
const PAGE_SIZE  = 8;

/* =========================================================
   COUNTER ANIMATION
   ========================================================= */
function animateCounter(el, target, suffix='') {
  if (!el) return;
  let start    = 0;
  const dur    = 900;
  const step   = 16;
  const inc    = target / (dur / step);
  const timer  = setInterval(() => {
    start += inc;
    if (start >= target) { start = target; clearInterval(timer); }
    el.textContent = Math.round(start).toLocaleString('id-ID') + suffix;
  }, step);
}

function renderStats() {
  const total    = CVE_DATA.length;
  const critical = CVE_DATA.filter(c => c.severity === 'critical').length;
  const high     = CVE_DATA.filter(c => c.severity === 'high').length;
  const medium   = CVE_DATA.filter(c => c.severity === 'medium').length;
  const low      = CVE_DATA.filter(c => c.severity === 'low').length;

  animateCounter(document.getElementById('statTotal'),    total);
  animateCounter(document.getElementById('statCritical'), critical);
  animateCounter(document.getElementById('statHigh'),     high);
  animateCounter(document.getElementById('statMedium'),   medium);
  animateCounter(document.getElementById('statLow'),      low);

  const el = document.getElementById('statLastScan');
  if (el) el.textContent = '22 Jun 2025';
}

/* =========================================================
   SEVERITY PROGRESS BARS
   ========================================================= */
function renderSeverityBars() {
  const container = document.getElementById('severityBars');
  if (!container) return;

  const total    = CVE_DATA.length;
  const groups   = [
    { label:'Kritis', key:'critical', color:'var(--color-danger)',  count: CVE_DATA.filter(c=>c.severity==='critical').length },
    { label:'Tinggi', key:'high',     color:'var(--color-warning)', count: CVE_DATA.filter(c=>c.severity==='high').length },
    { label:'Sedang', key:'medium',   color:'var(--color-primary)', count: CVE_DATA.filter(c=>c.severity==='medium').length },
    { label:'Rendah', key:'low',      color:'var(--color-success)', count: CVE_DATA.filter(c=>c.severity==='low').length },
  ];

  container.innerHTML = groups.map(g => {
    const pct = total ? Math.round((g.count / total) * 100) : 0;
    return `
      <div style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:5px">
          <span style="color:var(--color-text-subtle)">${g.label}</span>
          <span style="color:var(--color-text);font-weight:700">${g.count} <span style="color:var(--color-text-muted);font-weight:400">(${pct}%)</span></span>
        </div>
        <div style="height:6px;background:var(--color-border);border-radius:99px;overflow:hidden">
          <div style="height:100%;background:${g.color};border-radius:99px;width:0%;transition:width 1s ease" data-width="${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  // Animate bars
  requestAnimationFrame(() => {
    container.querySelectorAll('[data-width]').forEach(el => {
      el.style.width = el.dataset.width;
    });
  });
}

/* =========================================================
   SCAN HISTORY
   ========================================================= */
function renderScanHistory() {
  const container = document.getElementById('scanHistory');
  if (!container) return;
  container.innerHTML = SCAN_HISTORY.map(s => `
    <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid rgba(30,42,68,0.5)">
      <div style="width:6px;height:6px;border-radius:50%;background:var(--color-success);flex-shrink:0"></div>
      <div style="flex:1;min-width:0">
        <div style="font-size:0.78rem;color:var(--color-text)">${escHtml(s.date)}</div>
        <div style="font-size:0.72rem;color:var(--color-text-muted)">${s.found} ditemukan — ${s.critical} kritis</div>
      </div>
      <span class="severity-badge severity-badge--low" style="font-size:0.65rem">${escHtml(s.status)}</span>
    </div>
  `).join('');
}

/* =========================================================
   TABLE RENDER
   ========================================================= */
function severityClass(s) {
  if (s === 'critical') return 'severity-badge--critical';
  if (s === 'high')     return 'severity-badge--high';
  if (s === 'medium')   return 'severity-badge--medium';
  return 'severity-badge--low';
}

function statusPill(s) {
  if (s === 'open')        return `<span class="status-pill status-pill--active">Open</span>`;
  if (s === 'in-progress') return `<span class="status-pill status-pill--review">In Progress</span>`;
  return `<span class="status-pill status-pill--blocked">Patched</span>`;
}

function renderTable() {
  const body = document.getElementById('cveTableBody');
  if (!body) return;

  const totalPages = Math.ceil(filteredData.length / PAGE_SIZE);
  if (currentPage > totalPages) currentPage = 1;

  const start = (currentPage - 1) * PAGE_SIZE;
  const slice = filteredData.slice(start, start + PAGE_SIZE);

  if (slice.length === 0) {
    body.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--color-text-muted)">Tidak ada CVE ditemukan</td></tr>`;
  } else {
    body.innerHTML = slice.map(c => `
      <tr>
        <td><span style="font-family:var(--font-mono);font-size:0.8rem;color:var(--color-primary)">${escHtml(c.id)}</span>
          <div style="font-size:0.72rem;color:var(--color-text-muted);margin-top:2px;max-width:260px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(c.desc)}</div>
        </td>
        <td><span class="severity-badge ${severityClass(c.severity)}">${escHtml(c.severity.toUpperCase())}</span></td>
        <td>
          <span style="font-weight:700;color:${c.cvss >= 9 ? 'var(--color-danger)' : c.cvss >= 7 ? 'var(--color-warning)' : 'var(--color-primary)'}">${c.cvss}</span>
        </td>
        <td style="font-size:0.82rem">${escHtml(c.asset)}</td>
        <td>${statusPill(c.status)}</td>
        <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(c.age)}</td>
        <td>
          <div class="row-actions">
            ${c.status !== 'patched' ? `<button class="row-btn row-btn--success" onclick="handlePatch('${escHtml(c.id)}')">Patch</button>` : ''}
            <button class="row-btn row-btn--primary" onclick="handleDetail('${escHtml(c.id)}')">Detail</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  // Update count
  const countEl = document.getElementById('cveCount');
  if (countEl) countEl.textContent = `Menampilkan ${filteredData.length} kerentanan`;

  renderPagination(totalPages);
}

/* =========================================================
   PAGINATION
   ========================================================= */
function renderPagination(totalPages) {
  const info    = document.getElementById('cvePaginationInfo');
  const numbers = document.getElementById('cvePgNumbers');
  const prev    = document.getElementById('cvePgPrev');
  const next    = document.getElementById('cvePgNext');

  if (!info || !numbers) return;

  const start = (currentPage - 1) * PAGE_SIZE + 1;
  const end   = Math.min(currentPage * PAGE_SIZE, filteredData.length);
  info.textContent = filteredData.length ? `${start}–${end} dari ${filteredData.length}` : '0 hasil';

  if (prev) prev.disabled = currentPage === 1;
  if (next) next.disabled = currentPage === totalPages || totalPages === 0;

  let html = '';
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="pg-btn ${i === currentPage ? 'pg-btn--active' : ''}" data-pg="${i}">${i}</button>`;
  }
  numbers.innerHTML = html;

  numbers.querySelectorAll('[data-pg]').forEach(btn => {
    btn.addEventListener('click', () => { currentPage = parseInt(btn.dataset.pg); renderTable(); });
  });
}

/* =========================================================
   FILTERS
   ========================================================= */
function applyFilters() {
  const search   = (document.getElementById('cveSearch')?.value || '').toLowerCase();
  const severity = document.getElementById('filterSeverity')?.value || '';
  const status   = document.getElementById('filterStatus')?.value || '';
  const asset    = document.getElementById('filterAsset')?.value || '';

  filteredData = CVE_DATA.filter(c => {
    const matchSearch   = !search   || c.id.toLowerCase().includes(search) || c.desc.toLowerCase().includes(search) || c.asset.toLowerCase().includes(search);
    const matchSeverity = !severity || c.severity === severity;
    const matchStatus   = !status   || c.status === status;
    const matchAsset    = !asset    || c.assetType === asset;
    return matchSearch && matchSeverity && matchStatus && matchAsset;
  });

  currentPage = 1;
  renderTable();
}

/* =========================================================
   ACTION HANDLERS
   ========================================================= */
function handlePatch(id) {
  const item = CVE_DATA.find(c => c.id === id);
  if (item) {
    item.status = 'in-progress';
    showToast(`Patch dimulai untuk ${id}`, 'info');
    applyFilters();
  }
}

function handleDetail(id) {
  const item = CVE_DATA.find(c => c.id === id);
  if (item) showToast(`Detail ${id}: CVSS ${item.cvss} — ${item.desc.substring(0, 60)}...`, 'info');
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  renderStats();
  renderSeverityBars();
  renderScanHistory();
  renderTable();

  document.getElementById('cveSearch')?.addEventListener('input', applyFilters);
  document.getElementById('filterSeverity')?.addEventListener('change', applyFilters);
  document.getElementById('filterStatus')?.addEventListener('change', applyFilters);
  document.getElementById('filterAsset')?.addEventListener('change', applyFilters);

  document.getElementById('cvePgPrev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
  document.getElementById('cvePgNext')?.addEventListener('click', () => {
    const max = Math.ceil(filteredData.length / PAGE_SIZE);
    if (currentPage < max) { currentPage++; renderTable(); }
  });

  document.getElementById('exportVulnBtn')?.addEventListener('click', () => showToast('Mengekspor data CVE ke CSV...', 'info'));
  document.getElementById('startScanBtn')?.addEventListener('click', () => showToast('Vulnerability scan dimulai...', 'success'));
  document.getElementById('scheduleScanBtn')?.addEventListener('click', () => showToast('Jadwal scan diperbarui', 'success'));
}

document.addEventListener('DOMContentLoaded', init);

/* Credit: lautandigital.id */
