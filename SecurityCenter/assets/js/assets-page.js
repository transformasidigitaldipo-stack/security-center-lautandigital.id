/**
 * SecurityCenter — Assets Page Logic
 * Credit: lautandigital.id
 */

'use strict';

/* =========================================================
   DATA
   ========================================================= */
const ASSETS_DATA = [
  { name:'web-prod-01',      type:'Server',   ip:'10.0.1.10', os:'Ubuntu 22.04 LTS',   risk:'high',     riskScore:78, lastScan:'22 Jun 2025', status:'online', needPatch:true  },
  { name:'web-prod-02',      type:'Server',   ip:'10.0.1.11', os:'Ubuntu 22.04 LTS',   risk:'medium',   riskScore:52, lastScan:'22 Jun 2025', status:'online', needPatch:false },
  { name:'db-master-01',     type:'Database', ip:'10.0.2.10', os:'PostgreSQL 16.2',     risk:'critical', riskScore:91, lastScan:'21 Jun 2025', status:'online', needPatch:true  },
  { name:'db-replica-01',    type:'Database', ip:'10.0.2.11', os:'PostgreSQL 16.2',     risk:'high',     riskScore:74, lastScan:'21 Jun 2025', status:'online', needPatch:true  },
  { name:'api-gateway-01',   type:'API',      ip:'10.0.3.10', os:'Kong Gateway 3.4',    risk:'high',     riskScore:81, lastScan:'22 Jun 2025', status:'online', needPatch:true  },
  { name:'cache-01',         type:'Server',   ip:'10.0.4.10', os:'Redis 7.2.4',         risk:'low',      riskScore:22, lastScan:'20 Jun 2025', status:'online', needPatch:false },
  { name:'container-host-01',type:'Server',   ip:'10.0.5.10', os:'Docker 26.1 / K8s',  risk:'medium',   riskScore:61, lastScan:'22 Jun 2025', status:'online', needPatch:true  },
  { name:'fw-edge-01',       type:'Network',  ip:'10.0.0.1',  os:'pfSense 2.7.2',       risk:'medium',   riskScore:45, lastScan:'19 Jun 2025', status:'online', needPatch:false },
  { name:'fw-edge-02',       type:'Network',  ip:'10.0.0.2',  os:'pfSense 2.7.2',       risk:'low',      riskScore:30, lastScan:'19 Jun 2025', status:'online', needPatch:false },
  { name:'switch-core-01',   type:'Network',  ip:'10.0.0.10', os:'Cisco IOS 17.x',      risk:'low',      riskScore:18, lastScan:'18 Jun 2025', status:'online', needPatch:false },
  { name:'endpoint-AR01',    type:'Endpoint', ip:'192.168.1.101','os':'Windows 11 Pro',  risk:'medium',   riskScore:55, lastScan:'22 Jun 2025', status:'online', needPatch:true  },
  { name:'endpoint-RP02',    type:'Endpoint', ip:'192.168.1.102','os':'Windows 11 Pro',  risk:'low',      riskScore:28, lastScan:'22 Jun 2025', status:'online', needPatch:false },
  { name:'endpoint-BW03',    type:'Endpoint', ip:'192.168.1.103','os':'macOS Sonoma 14', risk:'low',      riskScore:15, lastScan:'21 Jun 2025', status:'online', needPatch:false },
  { name:'monitoring-01',    type:'Server',   ip:'10.0.6.10', os:'Prometheus/Grafana',  risk:'low',      riskScore:20, lastScan:'20 Jun 2025', status:'online', needPatch:false },
  { name:'backup-server-01', type:'Server',   ip:'10.0.7.10', os:'Veeam on Rocky 9',   risk:'low',      riskScore:12, lastScan:'17 Jun 2025', status:'offline', needPatch:false },
  { name:'vpn-server-01',    type:'Server',   ip:'203.0.113.5','os':'OpenVPN 2.6',      risk:'medium',   riskScore:48, lastScan:'22 Jun 2025', status:'offline', needPatch:false },
];

let filteredAssets = [...ASSETS_DATA];
let currentPage = 1;
const PAGE_SIZE = 8;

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
  animateCounter(document.getElementById('statTotalAsset'), ASSETS_DATA.length);
  animateCounter(document.getElementById('statOnline'),     ASSETS_DATA.filter(a => a.status === 'online').length);
  animateCounter(document.getElementById('statOffline'),    ASSETS_DATA.filter(a => a.status === 'offline').length);
  animateCounter(document.getElementById('statNeedPatch'),  ASSETS_DATA.filter(a => a.needPatch).length);
}

/* =========================================================
   RISK BADGE
   ========================================================= */
function riskBadge(risk, score) {
  const map = {
    critical: { cls:'severity-badge--critical', label:'KRITIS' },
    high:     { cls:'severity-badge--high',     label:'TINGGI' },
    medium:   { cls:'severity-badge--medium',   label:'SEDANG' },
    low:      { cls:'severity-badge--low',      label:'RENDAH' },
  };
  const m = map[risk] || map.low;
  return `<span class="severity-badge ${m.cls}">${m.label}</span> <span style="font-size:0.75rem;font-weight:700;color:var(--color-text)">${score}</span>`;
}

function statusPill(s) {
  return s === 'online'
    ? `<span class="status-pill status-pill--blocked">Online</span>`
    : `<span class="status-pill status-pill--active">Offline</span>`;
}

/* =========================================================
   TABLE
   ========================================================= */
function renderTable() {
  const body = document.getElementById('assetTableBody');
  if (!body) return;

  const totalPages = Math.ceil(filteredAssets.length / PAGE_SIZE);
  if (currentPage > totalPages && totalPages > 0) currentPage = 1;

  const start = (currentPage - 1) * PAGE_SIZE;
  const slice = filteredAssets.slice(start, start + PAGE_SIZE);

  if (slice.length === 0) {
    body.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--color-text-muted)">Tidak ada aset ditemukan</td></tr>`;
  } else {
    body.innerHTML = slice.map(a => `
      <tr>
        <td>
          <div style="font-weight:600;color:var(--color-text);font-size:0.85rem">${escHtml(a.name)}</div>
          <div style="font-size:0.72rem;color:var(--color-text-muted)">${escHtml(a.type)}</div>
        </td>
        <td>
          <span style="font-size:0.75rem;background:var(--color-bg-elevated);padding:2px 8px;border-radius:6px;color:var(--color-text-muted)">${escHtml(a.type)}</span>
        </td>
        <td><code style="font-family:var(--font-mono);font-size:0.78rem;color:var(--color-primary)">${escHtml(a.ip)}</code></td>
        <td style="font-size:0.80rem;color:var(--color-text-subtle)">${escHtml(a.os)}</td>
        <td>${riskBadge(a.risk, a.riskScore)}</td>
        <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(a.lastScan)}</td>
        <td>${statusPill(a.status)}</td>
        <td>
          <div class="row-actions">
            <button class="row-btn row-btn--primary" onclick="handleScanAsset('${escHtml(a.name)}')">Scan</button>
            <button class="row-btn" onclick="handleAssetDetail('${escHtml(a.name)}')">Detail</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  const countEl = document.getElementById('assetCount');
  if (countEl) countEl.textContent = `Menampilkan ${filteredAssets.length} aset`;

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const info    = document.getElementById('assetPaginationInfo');
  const numbers = document.getElementById('assetPgNumbers');
  const prev    = document.getElementById('assetPgPrev');
  const next    = document.getElementById('assetPgNext');
  if (!info || !numbers) return;

  const start = (currentPage - 1) * PAGE_SIZE + 1;
  const end   = Math.min(currentPage * PAGE_SIZE, filteredAssets.length);
  info.textContent = filteredAssets.length ? `${start}–${end} dari ${filteredAssets.length}` : '0 hasil';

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
  const search  = (document.getElementById('assetSearch')?.value || '').toLowerCase();
  const type    = document.getElementById('filterAssetType')?.value || '';
  const status  = document.getElementById('filterAssetStatus')?.value || '';
  const risk    = document.getElementById('filterRisk')?.value || '';

  filteredAssets = ASSETS_DATA.filter(a => {
    const matchSearch = !search || a.name.toLowerCase().includes(search) || a.ip.includes(search) || a.os.toLowerCase().includes(search);
    const matchType   = !type   || a.type === type;
    const matchStatus = !status || a.status === status;
    const matchRisk   = !risk   || a.risk === risk;
    return matchSearch && matchType && matchStatus && matchRisk;
  });

  currentPage = 1;
  renderTable();
}

/* =========================================================
   MODAL
   ========================================================= */
function openModal()  { document.getElementById('modalAddAsset')?.classList.add('open'); }
function closeModal() { document.getElementById('modalAddAsset')?.classList.remove('open'); }

function handleAddAsset() {
  const name = document.getElementById('newAssetName')?.value.trim();
  const ip   = document.getElementById('newAssetIP')?.value.trim();
  if (!name || !ip) { showToast('Nama dan IP Address wajib diisi', 'warning'); return; }

  const newAsset = {
    name, type: document.getElementById('newAssetType')?.value || 'Server',
    ip, os: document.getElementById('newAssetOS')?.value || 'Unknown',
    risk: 'low', riskScore: 10, lastScan: '—', status: 'online', needPatch: false,
  };

  ASSETS_DATA.unshift(newAsset);
  filteredAssets = [...ASSETS_DATA];
  renderStats();
  renderTable();
  closeModal();
  showToast(`Aset ${escHtml(name)} berhasil ditambahkan`, 'success');
}

/* =========================================================
   ACTION HANDLERS
   ========================================================= */
function handleScanAsset(name) { showToast(`Scan dimulai untuk ${name}`, 'info'); }
function handleAssetDetail(name) {
  const a = ASSETS_DATA.find(x => x.name === name);
  if (a) showToast(`${a.name} — Risk: ${a.risk.toUpperCase()} (${a.riskScore}) — ${a.os}`, 'info');
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  renderStats();
  renderTable();

  document.getElementById('assetSearch')?.addEventListener('input', applyFilters);
  document.getElementById('filterAssetType')?.addEventListener('change', applyFilters);
  document.getElementById('filterAssetStatus')?.addEventListener('change', applyFilters);
  document.getElementById('filterRisk')?.addEventListener('change', applyFilters);

  document.getElementById('assetPgPrev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
  document.getElementById('assetPgNext')?.addEventListener('click', () => {
    const max = Math.ceil(filteredAssets.length / PAGE_SIZE);
    if (currentPage < max) { currentPage++; renderTable(); }
  });

  document.getElementById('addAssetBtn')?.addEventListener('click', openModal);
  document.getElementById('closeAddAsset')?.addEventListener('click', closeModal);
  document.getElementById('cancelAddAsset')?.addEventListener('click', closeModal);
  document.getElementById('confirmAddAsset')?.addEventListener('click', handleAddAsset);
  document.getElementById('exportAssetBtn')?.addEventListener('click', () => showToast('Mengekspor inventaris aset...', 'info'));
}

document.addEventListener('DOMContentLoaded', init);

/* Credit: lautandigital.id */
