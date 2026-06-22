/**
 * SecurityCenter — Settings Page Logic
 * Credit: lautandigital.id
 */

'use strict';

/* =========================================================
   DATA
   ========================================================= */
const API_KEYS = [
  { name:'Production API Key',  prefix:'sc_prod_',    value:'sc_prod_xK9j2mN8qR3pL6wZ•••••••••••', created:'01 Jan 2025', lastUsed:'22 Jun 2025 10:32', id:0 },
  { name:'Monitoring Integration', prefix:'sc_mon_', value:'sc_mon_hT4bV7cS1dY5nQ2•••••••••••',  created:'15 Mar 2025', lastUsed:'22 Jun 2025 09:45', id:1 },
  { name:'SIEM Connector Key',  prefix:'sc_siem_',   value:'sc_siem_eA3kF8gX6mU1rW0•••••••••••',  created:'01 Jun 2025', lastUsed:'22 Jun 2025 08:00', id:2 },
];

const INTEGRATIONS = [
  { id:'slack',  name:'Slack',           status:'connected',    logo:'SL', desc:'Notifikasi channel #security-alerts' },
  { id:'pd',     name:'PagerDuty',       status:'connected',    logo:'PD', desc:'On-call escalation & alerting' },
  { id:'jira',   name:'Jira',            status:'disconnected', logo:'JI', desc:'Buat ticket otomatis dari insiden' },
  { id:'splunk', name:'Splunk',          status:'disconnected', logo:'SP', desc:'Forward logs ke Splunk Enterprise' },
  { id:'teams',  name:'Microsoft Teams', status:'connected',    logo:'MT', desc:'Notifikasi ke channel Teams' },
  { id:'webhook',name:'Webhook',         status:'connected',    logo:'WH', desc:'Custom webhook ke endpoint Anda' },
];

let apiKeys = [...API_KEYS];
let integrations = [...INTEGRATIONS];
let keyVisibility = {};

/* =========================================================
   TAB SWITCHER
   ========================================================= */
function initTabs() {
  const tabs = document.querySelectorAll('.settings-tab');
  const panels = document.querySelectorAll('.settings-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('settings-tab--active'));
      panels.forEach(p => p.classList.remove('settings-panel--active'));
      tab.classList.add('settings-tab--active');
      document.getElementById('tab-' + target)?.classList.add('settings-panel--active');
    });
  });
}

/* =========================================================
   TOGGLE SWITCHES (Notifikasi)
   ========================================================= */
function initToggles() {
  document.querySelectorAll('.toggle-switch input[type="checkbox"]').forEach(chk => {
    chk.addEventListener('change', () => {
      const label = chk.closest('.form-toggle')?.querySelector('.form-toggle__label')?.textContent || chk.id;
      showToast(`${escHtml(label)} ${chk.checked ? 'diaktifkan' : 'dinonaktifkan'}`, chk.checked ? 'success' : 'info');
    });
  });
}

/* =========================================================
   API KEYS
   ========================================================= */
function renderApiKeys() {
  const container = document.getElementById('apiKeysList');
  if (!container) return;

  container.innerHTML = apiKeys.map(k => `
    <div class="api-key-row">
      <div>
        <div class="api-key-name">${escHtml(k.name)}</div>
        <div style="font-size:0.72rem;color:var(--color-text-muted);margin-top:2px">
          Dibuat: ${escHtml(k.created)} · Terakhir digunakan: ${escHtml(k.lastUsed)}
        </div>
      </div>
      <div class="api-key-value" id="keyVal${k.id}">
        ${escHtml(keyVisibility[k.id] ? k.value.replace(/•+/, '') : k.value)}
      </div>
      <button class="row-btn" onclick="toggleKeyVisibility(${k.id})" id="keyToggle${k.id}">
        ${keyVisibility[k.id] ? 'Sembunyikan' : 'Tampilkan'}
      </button>
      <button class="row-btn row-btn--danger" onclick="revokeKey(${k.id}, '${escHtml(k.name)}')">Revoke</button>
    </div>
  `).join('');
}

function toggleKeyVisibility(id) {
  keyVisibility[id] = !keyVisibility[id];
  renderApiKeys();
}

function revokeKey(id, name) {
  if (!confirm(`Yakin ingin merevoke API key "${name}"? Tindakan ini tidak dapat dibatalkan.`)) return;
  apiKeys = apiKeys.filter(k => k.id !== id);
  delete keyVisibility[id];
  renderApiKeys();
  showToast(`API key "${escHtml(name)}" berhasil direvoke`, 'success');
}

function createNewApiKey() {
  const name = prompt('Nama API Key baru:');
  if (!name || !name.trim()) return;
  const newKey = {
    id: Date.now(),
    name: name.trim(),
    prefix: 'sc_new_',
    value: 'sc_new_' + Math.random().toString(36).substr(2, 16) + '•••••••••••',
    created: new Date().toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' }),
    lastUsed: '—',
  };
  apiKeys.unshift(newKey);
  renderApiKeys();
  showToast(`API key "${escHtml(name)}" berhasil dibuat`, 'success');
}

/* =========================================================
   INTEGRATIONS
   ========================================================= */
function renderIntegrations() {
  const grid = document.getElementById('integrationGrid');
  if (!grid) return;

  grid.innerHTML = integrations.map(intg => `
    <div class="integration-card">
      <div class="integration-card__logo">${escHtml(intg.logo)}</div>
      <div style="flex:1;min-width:0">
        <div class="integration-card__name">${escHtml(intg.name)}</div>
        <div class="integration-card__status integration-card__status--${intg.status === 'connected' ? 'on' : 'off'}">
          ${intg.status === 'connected' ? '● Terhubung' : '○ Tidak terhubung'}
        </div>
        <div style="font-size:0.7rem;color:var(--color-text-muted);margin-top:2px">${escHtml(intg.desc)}</div>
      </div>
      <button class="row-btn ${intg.status === 'connected' ? 'row-btn--danger' : 'row-btn--success'}"
        onclick="toggleIntegration('${escHtml(intg.id)}')" style="white-space:nowrap;margin-top:auto">
        ${intg.status === 'connected' ? 'Putuskan' : 'Hubungkan'}
      </button>
    </div>
  `).join('');
}

function toggleIntegration(id) {
  const intg = integrations.find(i => i.id === id);
  if (!intg) return;

  if (intg.status === 'connected') {
    if (!confirm(`Putuskan koneksi ${intg.name}?`)) return;
    intg.status = 'disconnected';
    showToast(`${intg.name} berhasil diputuskan`, 'info');
  } else {
    intg.status = 'connected';
    showToast(`${intg.name} berhasil dihubungkan`, 'success');
  }
  renderIntegrations();
}

/* =========================================================
   WEBHOOK VISIBILITY
   ========================================================= */
function initWebhookToggle() {
  const btn    = document.getElementById('showWebhookSecret');
  const input  = document.getElementById('webhookSecret');
  if (!btn || !input) return;

  btn.addEventListener('click', () => {
    if (input.type === 'password') {
      input.type = 'text';
      btn.textContent = 'Sembunyikan';
    } else {
      input.type = 'password';
      btn.textContent = 'Tampilkan';
    }
  });
}

/* =========================================================
   DANGER ZONE
   ========================================================= */
function initDangerZone() {
  document.getElementById('resetConfigBtn')?.addEventListener('click', () => {
    if (!confirm('Reset semua konfigurasi ke default? Data tidak akan hilang.')) return;
    showToast('Konfigurasi berhasil direset ke nilai default', 'success');
  });

  document.getElementById('deleteLogsBtn')?.addEventListener('click', () => {
    if (!confirm('PERINGATAN: Hapus semua log secara permanen? Tindakan ini tidak dapat dibatalkan!')) return;
    showToast('Seluruh log telah dihapus secara permanen', 'danger');
  });

  document.getElementById('deactivateAccountBtn')?.addEventListener('click', () => {
    if (!confirm('Nonaktifkan akun organisasi? Semua pengguna akan kehilangan akses segera.')) return;
    showToast('Permintaan nonaktif akun dikirim ke administrator', 'warning');
  });

  document.getElementById('deleteAccountBtn')?.addEventListener('click', () => {
    const confirm1 = confirm('BAHAYA: Hapus akun dan SEMUA data permanen?\nKlik OK untuk konfirmasi pertama.');
    if (!confirm1) return;
    const typed = prompt('Ketik "HAPUS PERMANEN" untuk konfirmasi:');
    if (typed !== 'HAPUS PERMANEN') {
      showToast('Konfirmasi tidak cocok. Penghapusan dibatalkan.', 'warning');
      return;
    }
    showToast('Permintaan penghapusan akun dikirim. Tim kami akan menghubungi Anda.', 'danger');
  });
}

/* =========================================================
   GENERAL SETTINGS
   ========================================================= */
function initGeneralSettings() {
  document.getElementById('saveGeneralBtn')?.addEventListener('click', () => {
    showToast('Pengaturan umum berhasil disimpan', 'success');
  });
  document.getElementById('cancelGeneralBtn')?.addEventListener('click', () => {
    showToast('Perubahan dibatalkan', 'info');
  });
  document.getElementById('saveNotifBtn')?.addEventListener('click', () => {
    showToast('Pengaturan notifikasi berhasil disimpan', 'success');
  });
  document.getElementById('testWebhookBtn')?.addEventListener('click', () => {
    showToast('Webhook test event dikirim...', 'info');
    setTimeout(() => showToast('Webhook test berhasil — status 200 OK', 'success'), 1500);
  });
  document.getElementById('createApiKeyBtn')?.addEventListener('click', createNewApiKey);
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  initTabs();
  initToggles();
  renderApiKeys();
  renderIntegrations();
  initWebhookToggle();
  initDangerZone();
  initGeneralSettings();
}

document.addEventListener('DOMContentLoaded', init);

/* Credit: lautandigital.id */
