/**
 * SecurityCenter — Shared Sidebar & Topbar Logic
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
  el.textContent = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
updateClock();
setInterval(updateClock, 1000);

function updateLastUpdate() {
  const el = document.getElementById('lastUpdate');
  if (!el) return;
  el.textContent = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}
updateLastUpdate();

/* =========================================================
   SIDEBAR TOGGLE
   ========================================================= */
const sidebar       = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebarClose  = document.getElementById('sidebarClose');

function openSidebar()  { sidebar?.classList.add('open'); }
function closeSidebar() { sidebar?.classList.remove('open'); }

sidebarToggle?.addEventListener('click', () =>
  sidebar?.classList.contains('open') ? closeSidebar() : openSidebar()
);
sidebarClose?.addEventListener('click', closeSidebar);

document.addEventListener('click', e => {
  if (window.innerWidth <= 1024 && sidebar?.classList.contains('open')) {
    if (!sidebar.contains(e.target) && e.target !== sidebarToggle) closeSidebar();
  }
});

/* =========================================================
   ACTIVE NAV — highlight current page
   ========================================================= */
(function setActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.nav-item[href]').forEach(a => {
    const href = a.getAttribute('href').split('/').pop();
    if (href === path) {
      a.classList.add('nav-item--active');
      const bc = document.getElementById('breadcrumbCurrent');
      if (bc) bc.textContent = a.textContent.trim().replace(/\d+$/, '').trim();
    }
  });
})();

/* =========================================================
   DROPDOWN: NOTIFICATIONS
   ========================================================= */
const notifBtn      = document.getElementById('notifBtn');
const notifDropdown = document.getElementById('notifDropdown');
const userMenuBtn   = document.getElementById('userMenuBtn');
const userDropdown  = document.getElementById('userDropdown');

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
   TOAST SYSTEM
   ========================================================= */
const TOAST_ICONS = {
  success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
  danger:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/></svg>`,
  info:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
};
const CLOSE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>`;

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="toast__icon">${TOAST_ICONS[type] || TOAST_ICONS.info}</span>
    <span class="toast__msg">${escHtml(message)}</span>
    <button class="toast__close">${CLOSE_SVG}</button>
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
   HTML ESCAPE
   ========================================================= */
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* =========================================================
   KEYBOARD SHORTCUTS
   ========================================================= */
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    document.getElementById('dbSearch')?.focus();
  }
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    notifDropdown?.classList.remove('open');
    userDropdown?.classList.remove('open');
    closeSidebar();
  }
});

/* lautandigital.id */
