/**
 * SecurityCenter — Reports Page Logic
 * Credit: lautandigital.id
 */

'use strict';

/* =========================================================
   DATA
   ========================================================= */
const REPORT_TEMPLATES = [
  { id:'iso27001',   title:'ISO 27001',          desc:'Laporan kepatuhan lengkap terhadap standar ISO/IEC 27001:2022',       tag:'Compliance' },
  { id:'soc2',       title:'SOC 2',              desc:'Service Organization Control 2 Type II — keamanan & ketersediaan',   tag:'Audit' },
  { id:'pcidss',     title:'PCI-DSS',            desc:'Payment Card Industry Data Security Standard v4.0',                 tag:'Compliance' },
  { id:'executive',  title:'Executive Summary',  desc:'Ringkasan eksekutif postur keamanan untuk jajaran manajemen',       tag:'Manajemen' },
  { id:'vuln',       title:'Vulnerability Report',desc:'Laporan detail semua CVE yang ditemukan beserta rekomendasi patch', tag:'Teknis' },
  { id:'incident',   title:'Incident Summary',   desc:'Ringkasan insiden keamanan dan waktu penyelesaian dalam periode',   tag:'Operasional' },
];

const SCHEDULED_REPORTS = [
  { name:'Laporan ISO 27001 Bulanan',    template:'ISO 27001',       schedule:'Setiap tanggal 1',    recipients:'ciso@company.id',          lastRun:'01 Jun 2025' },
  { name:'Executive Security Briefing',  template:'Executive Summary',schedule:'Setiap Senin 08:00', recipients:'direksi@company.id',        lastRun:'16 Jun 2025' },
  { name:'Weekly Vulnerability Digest',  template:'Vulnerability Report',schedule:'Setiap Jumat 17:00',recipients:'soc@company.id',         lastRun:'20 Jun 2025' },
  { name:'PCI-DSS Quarterly Audit',      template:'PCI-DSS',         schedule:'Per kuartal (Jan/Apr/Jul/Okt)', recipients:'audit@company.id', lastRun:'01 Apr 2025' },
];

const ALL_REPORTS = [
  { name:'Laporan Keamanan Juni 2025',      type:'Executive Summary',    date:'22 Jun 2025 10:30', size:'2.4 MB', format:'PDF',  status:'ready' },
  { name:'Vulnerability Assessment Q2',    type:'Vulnerability Report',  date:'20 Jun 2025 08:00', size:'5.7 MB', format:'PDF',  status:'ready' },
  { name:'ISO 27001 Compliance Jun 2025',  type:'ISO 27001',            date:'01 Jun 2025 03:00', size:'8.1 MB', format:'PDF',  status:'ready' },
  { name:'Incident Report Mei 2025',       type:'Incident Summary',      date:'31 Mei 2025 23:59', size:'1.8 MB', format:'PDF',  status:'ready' },
  { name:'SOC 2 Type II Assessment',       type:'SOC 2',                date:'15 Mei 2025 09:00', size:'12.3 MB', format:'PDF', status:'ready' },
  { name:'PCI-DSS Q1 2025 Audit',          type:'PCI-DSS',              date:'01 Apr 2025 03:00', size:'6.4 MB', format:'Excel',status:'ready' },
  { name:'Vulnerability Scan 19 Jun',      type:'Vulnerability Report',  date:'19 Jun 2025 15:20', size:'3.2 MB', format:'CSV', status:'ready' },
  { name:'Weekly Briefing 16 Jun 2025',    type:'Executive Summary',    date:'16 Jun 2025 08:00', size:'0.9 MB', format:'PDF',  status:'ready' },
  { name:'Threat Intelligence Report',     type:'Incident Summary',      date:'10 Jun 2025 14:00', size:'4.1 MB', format:'PDF',  status:'processing' },
];

/* =========================================================
   REPORT TEMPLATES
   ========================================================= */
function renderTemplates() {
  const grid = document.getElementById('reportTemplateGrid');
  if (!grid) return;

  const icons = {
    iso27001:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    soc2:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>`,
    pcidss:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
    executive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    vuln:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    incident:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
  };

  grid.innerHTML = REPORT_TEMPLATES.map(t => `
    <div class="report-card" data-tpl="${escHtml(t.id)}" tabindex="0" role="button">
      <div class="report-card__icon">${icons[t.id] || icons.executive}</div>
      <div class="report-card__title">${escHtml(t.title)}</div>
      <div class="report-card__desc">${escHtml(t.desc)}</div>
      <div class="report-card__footer">
        <span class="report-card__tag">${escHtml(t.tag)}</span>
        <span style="font-size:0.78rem;color:var(--color-primary)">Generate →</span>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.report-card').forEach(card => {
    card.addEventListener('click', () => {
      const tpl = REPORT_TEMPLATES.find(t => t.id === card.dataset.tpl);
      if (tpl) {
        showToast(`Mempersiapkan template ${tpl.title}...`, 'info');
        openCreateModal(tpl.title);
      }
    });
  });
}

/* =========================================================
   SCHEDULED REPORTS TABLE
   ========================================================= */
function renderScheduledReports() {
  const body = document.getElementById('scheduledReportsBody');
  if (!body) return;
  body.innerHTML = SCHEDULED_REPORTS.map(r => `
    <tr>
      <td style="font-weight:600;color:var(--color-text)">${escHtml(r.name)}</td>
      <td><span style="font-size:0.75rem;background:rgba(59,130,246,0.1);color:var(--color-primary);padding:2px 8px;border-radius:6px">${escHtml(r.template)}</span></td>
      <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(r.schedule)}</td>
      <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(r.recipients)}</td>
      <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(r.lastRun)}</td>
      <td><span class="status-pill status-pill--blocked">Aktif</span></td>
    </tr>
  `).join('');
}

/* =========================================================
   REPORT HISTORY SIDEBAR
   ========================================================= */
function renderReportHistory() {
  const container = document.getElementById('reportHistoryList');
  if (!container) return;
  container.innerHTML = ALL_REPORTS.slice(0, 5).map(r => `
    <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid rgba(30,42,68,0.5)">
      <div style="flex:1;min-width:0">
        <div style="font-size:0.82rem;font-weight:600;color:var(--color-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(r.name)}</div>
        <div style="font-size:0.72rem;color:var(--color-text-muted)">${escHtml(r.date)} — ${escHtml(r.size)}</div>
      </div>
      <button class="row-btn row-btn--primary" onclick="downloadReport('${escHtml(r.name)}')">↓</button>
    </div>
  `).join('');
}

/* =========================================================
   ALL REPORTS TABLE
   ========================================================= */
function renderAllReports(filter='') {
  const body = document.getElementById('allReportsBody');
  if (!body) return;
  const data = filter ? ALL_REPORTS.filter(r => r.name.toLowerCase().includes(filter) || r.type.toLowerCase().includes(filter)) : ALL_REPORTS;
  body.innerHTML = data.map(r => `
    <tr>
      <td style="font-weight:600;color:var(--color-text);font-size:0.85rem">${escHtml(r.name)}</td>
      <td><span style="font-size:0.75rem;background:rgba(59,130,246,0.1);color:var(--color-primary);padding:2px 8px;border-radius:6px">${escHtml(r.type)}</span></td>
      <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(r.date)}</td>
      <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(r.size)}</td>
      <td><span style="font-family:var(--font-mono);font-size:0.72rem;background:var(--color-bg-elevated);padding:1px 6px;border-radius:4px">${escHtml(r.format)}</span></td>
      <td>
        ${r.status === 'ready'
          ? `<span class="status-pill status-pill--blocked">Siap</span>`
          : `<span class="status-pill status-pill--review">Memproses</span>`}
      </td>
      <td>
        <div class="row-actions">
          ${r.status === 'ready' ? `<button class="row-btn row-btn--success" onclick="downloadReport('${escHtml(r.name)}')">Download</button>` : ''}
          <button class="row-btn" onclick="previewReport('${escHtml(r.name)}')">Preview</button>
        </div>
      </td>
    </tr>
  `).join('');
}

/* =========================================================
   MODAL
   ========================================================= */
function openCreateModal(templateName) {
  const overlay = document.getElementById('modalCreateReport');
  if (overlay) overlay.classList.add('open');
  const tplSel = document.getElementById('reportTemplate');
  if (tplSel && templateName) {
    for (const opt of tplSel.options) {
      if (opt.text === templateName) { opt.selected = true; break; }
    }
  }
}

function closeCreateModal() {
  document.getElementById('modalCreateReport')?.classList.remove('open');
}

function handleCreateReport() {
  const name     = document.getElementById('reportName')?.value.trim();
  const template = document.getElementById('reportTemplate')?.value;
  if (!name) { showToast('Nama laporan wajib diisi', 'warning'); return; }
  if (!template) { showToast('Pilih template laporan', 'warning'); return; }

  const format = document.getElementById('reportFormat')?.value || 'PDF';
  const now = new Date().toLocaleString('id-ID', { dateStyle:'medium', timeStyle:'short' });
  ALL_REPORTS.unshift({ name, type:template, date:now, size:'—', format, status:'processing' });
  renderAllReports();
  renderReportHistory();
  closeCreateModal();
  showToast(`Laporan "${escHtml(name)}" sedang dibuat...`, 'success');

  // Simulate completion
  setTimeout(() => {
    ALL_REPORTS[0].status = 'ready';
    ALL_REPORTS[0].size   = (Math.random() * 5 + 1).toFixed(1) + ' MB';
    renderAllReports();
    renderReportHistory();
    showToast(`Laporan "${escHtml(name)}" siap diunduh!`, 'success');
  }, 3500);
}

/* =========================================================
   ACTION HANDLERS
   ========================================================= */
function downloadReport(name) { showToast(`Mengunduh "${escHtml(name)}"...`, 'success'); }
function previewReport(name) { showToast(`Membuka preview "${escHtml(name)}"`, 'info'); }

/* =========================================================
   INIT
   ========================================================= */
function init() {
  renderTemplates();
  renderScheduledReports();
  renderReportHistory();
  renderAllReports();

  document.getElementById('createReportBtn')?.addEventListener('click', () => openCreateModal(''));
  document.getElementById('closeCreateReport')?.addEventListener('click', closeCreateModal);
  document.getElementById('cancelCreateReport')?.addEventListener('click', closeCreateModal);
  document.getElementById('confirmCreateReport')?.addEventListener('click', handleCreateReport);
  document.getElementById('addScheduleBtn')?.addEventListener('click', () => showToast('Fitur jadwalkan laporan segera tersedia', 'info'));

  document.getElementById('reportSearch')?.addEventListener('input', e => {
    renderAllReports(e.target.value.toLowerCase());
  });
}

document.addEventListener('DOMContentLoaded', init);

/* Credit: lautandigital.id */
