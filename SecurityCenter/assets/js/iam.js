/**
 * SecurityCenter — IAM (Identity & Access Management) Page Logic
 * Credit: lautandigital.id
 */

'use strict';

/* =========================================================
   DATA
   ========================================================= */
const USERS_DATA = [
  { name:'Andi Rizky',      email:'andi.rizky@company.id',    role:'Admin',   mfa:true,  lastLogin:'22 Jun 2025 09:14', status:'active',   initials:'AR' },
  { name:'Rizky Pratama',   email:'rizky.p@company.id',       role:'Admin',   mfa:true,  lastLogin:'22 Jun 2025 08:30', status:'active',   initials:'RP' },
  { name:'Siti Rahayu',     email:'siti.r@company.id',        role:'Admin',   mfa:true,  lastLogin:'21 Jun 2025 17:45', status:'active',   initials:'SR' },
  { name:'Budi Wicaksono',  email:'budi.w@company.id',        role:'Analyst', mfa:true,  lastLogin:'22 Jun 2025 10:02', status:'active',   initials:'BW' },
  { name:'Dewi Lestari',    email:'dewi.l@company.id',        role:'Analyst', mfa:true,  lastLogin:'22 Jun 2025 09:55', status:'active',   initials:'DL' },
  { name:'Ahmad Fauzi',     email:'ahmad.f@company.id',       role:'Analyst', mfa:true,  lastLogin:'21 Jun 2025 16:20', status:'active',   initials:'AF' },
  { name:'Nina Oktavia',    email:'nina.o@company.id',        role:'Analyst', mfa:true,  lastLogin:'22 Jun 2025 08:45', status:'active',   initials:'NO' },
  { name:'Hendra Gunawan',  email:'hendra.g@company.id',      role:'Analyst', mfa:false, lastLogin:'20 Jun 2025 14:30', status:'active',   initials:'HG' },
  { name:'Rina Susanti',    email:'rina.s@company.id',        role:'Analyst', mfa:true,  lastLogin:'22 Jun 2025 07:59', status:'active',   initials:'RS' },
  { name:'Dodi Firmansyah', email:'dodi.f@company.id',        role:'Analyst', mfa:false, lastLogin:'19 Jun 2025 11:00', status:'active',   initials:'DF' },
  { name:'Maya Kusuma',     email:'maya.k@company.id',        role:'Analyst', mfa:true,  lastLogin:'22 Jun 2025 10:30', status:'active',   initials:'MK' },
  { name:'Fajar Nugroho',   email:'fajar.n@company.id',       role:'Analyst', mfa:true,  lastLogin:'21 Jun 2025 15:40', status:'active',   initials:'FN' },
  { name:'Indah Permata',   email:'indah.p@company.id',       role:'Analyst', mfa:true,  lastLogin:'22 Jun 2025 09:12', status:'active',   initials:'IP' },
  { name:'Tri Wahyudi',     email:'tri.w@company.id',         role:'Analyst', mfa:false, lastLogin:'18 Jun 2025 13:20', status:'inactive', initials:'TW' },
  { name:'Linda Setiawan',  email:'linda.s@company.id',       role:'Viewer',  mfa:true,  lastLogin:'22 Jun 2025 08:00', status:'active',   initials:'LS' },
  { name:'Bambang Sutrisno',email:'bambang.s@company.id',     role:'Viewer',  mfa:true,  lastLogin:'21 Jun 2025 09:30', status:'active',   initials:'BS' },
  { name:'Wulandari',       email:'wulandari@company.id',     role:'Viewer',  mfa:true,  lastLogin:'22 Jun 2025 10:00', status:'active',   initials:'WL' },
  { name:'Agus Santoso',    email:'agus.s@company.id',        role:'Viewer',  mfa:false, lastLogin:'17 Jun 2025 16:00', status:'active',   initials:'AS' },
  { name:'Citra Dewi',      email:'citra.d@company.id',       role:'Viewer',  mfa:true,  lastLogin:'22 Jun 2025 07:45', status:'active',   initials:'CD' },
  { name:'Eko Prasetyo',    email:'eko.p@company.id',         role:'Viewer',  mfa:true,  lastLogin:'20 Jun 2025 12:00', status:'active',   initials:'EP' },
  { name:'Fitri Handayani', email:'fitri.h@company.id',       role:'Viewer',  mfa:true,  lastLogin:'22 Jun 2025 09:40', status:'active',   initials:'FH' },
  { name:'Galih Satria',    email:'galih.s@company.id',       role:'Viewer',  mfa:false, lastLogin:'21 Jun 2025 11:15', status:'active',   initials:'GS' },
  { name:'Hani Wijayanti',  email:'hani.w@company.id',        role:'Viewer',  mfa:true,  lastLogin:'19 Jun 2025 14:00', status:'active',   initials:'HW' },
  { name:'Ivan Kurniawan',  email:'ivan.k@company.id',        role:'Viewer',  mfa:true,  lastLogin:'22 Jun 2025 08:20', status:'active',   initials:'IK' },
  { name:'Juliana Sari',    email:'juliana.s@company.id',     role:'Viewer',  mfa:false, lastLogin:'16 Jun 2025 10:30', status:'inactive', initials:'JS' },
  { name:'Kevin Alif',      email:'kevin.a@company.id',       role:'Viewer',  mfa:true,  lastLogin:'22 Jun 2025 09:55', status:'active',   initials:'KA' },
  { name:'Lena Maharani',   email:'lena.m@company.id',        role:'Viewer',  mfa:true,  lastLogin:'21 Jun 2025 13:45', status:'active',   initials:'LM' },
  { name:'Marco Utama',     email:'marco.u@company.id',       role:'Viewer',  mfa:true,  lastLogin:'20 Jun 2025 15:30', status:'active',   initials:'MU' },
];

const ROLES = [
  { name:'Admin',   users:3,  perms:47, desc:'Akses penuh ke semua fitur dan konfigurasi' },
  { name:'Analyst', users:12, perms:28, desc:'Akses baca/tulis ke monitoring dan insiden' },
  { name:'Viewer',  users:13, perms:12, desc:'Akses baca saja ke dashboard dan laporan' },
];

const SESSIONS = [
  { name:'Andi Rizky',    device:'Chrome 125 / Windows 11',     ip:'192.168.1.101', location:'Jakarta, ID',  since:'2 jam lalu', initials:'AR' },
  { name:'Rizky Pratama', device:'Firefox 128 / macOS Sonoma',  ip:'192.168.1.45',  location:'Jakarta, ID',  since:'4 jam lalu', initials:'RP' },
  { name:'Budi Wicaksono',device:'Chrome 125 / Windows 11',     ip:'192.168.1.52',  location:'Surabaya, ID', since:'1 hari lalu', initials:'BW' },
  { name:'Maya Kusuma',   device:'Safari 17 / iPhone 15 Pro',   ip:'103.245.x.x',   location:'Bandung, ID',  since:'3 jam lalu', initials:'MK' },
];

/* =========================================================
   STATE
   ========================================================= */
let filteredUsers = [...USERS_DATA];
let currentPage   = 1;
const PAGE_SIZE   = 8;

/* =========================================================
   COUNTER ANIMATION
   ========================================================= */
function animateCounter(el, target, text=null) {
  if (!el) return;
  if (text) { el.textContent = text; return; }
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
  const mfaOn = USERS_DATA.filter(u => u.mfa).length;
  animateCounter(document.getElementById('statUsers'),   USERS_DATA.length);
  animateCounter(document.getElementById('statAdmins'),  USERS_DATA.filter(u => u.role === 'Admin').length);
  animateCounter(document.getElementById('statAnalysts'),USERS_DATA.filter(u => u.role === 'Analyst').length);
  animateCounter(document.getElementById('statViewers'), USERS_DATA.filter(u => u.role === 'Viewer').length);
  animateCounter(document.getElementById('statMFA'),     0, `${mfaOn}/${USERS_DATA.length}`);
}

/* =========================================================
   USER TABLE
   ========================================================= */
function roleBadge(role) {
  const map = { Admin:'role-badge--admin', Analyst:'role-badge--analyst', Viewer:'role-badge--viewer' };
  return `<span class="role-badge ${map[role] || ''}">${escHtml(role)}</span>`;
}

function mfaBadge(mfa) {
  return mfa
    ? `<span class="mfa-on"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>Aktif</span>`
    : `<span class="mfa-off"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>Nonaktif</span>`;
}

function renderTable() {
  const body = document.getElementById('userTableBody');
  if (!body) return;

  const totalPages = Math.ceil(filteredUsers.length / PAGE_SIZE);
  if (currentPage > totalPages && totalPages > 0) currentPage = 1;

  const start = (currentPage - 1) * PAGE_SIZE;
  const slice = filteredUsers.slice(start, start + PAGE_SIZE);

  if (slice.length === 0) {
    body.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--color-text-muted)">Tidak ada pengguna ditemukan</td></tr>`;
  } else {
    body.innerHTML = slice.map(u => `
      <tr>
        <td>
          <div class="user-cell">
            <div class="user-cell__avatar">${escHtml(u.initials)}</div>
            <div>
              <div class="user-cell__name">${escHtml(u.name)}</div>
              <div class="user-cell__email">${escHtml(u.email)}</div>
            </div>
          </div>
        </td>
        <td>${roleBadge(u.role)}</td>
        <td>${mfaBadge(u.mfa)}</td>
        <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(u.lastLogin)}</td>
        <td>${u.status === 'active'
          ? `<span class="status-pill status-pill--blocked">Aktif</span>`
          : `<span class="status-pill status-pill--active">Nonaktif</span>`}
        </td>
        <td>
          <div class="row-actions">
            <button class="row-btn row-btn--primary" onclick="editUser('${escHtml(u.email)}')">Edit</button>
            <button class="row-btn row-btn--danger" onclick="revokeUser('${escHtml(u.email)}', '${escHtml(u.name)}')">Cabut</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  const countEl = document.getElementById('userCount');
  if (countEl) countEl.textContent = `Menampilkan ${filteredUsers.length} pengguna`;

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const info    = document.getElementById('userPaginationInfo');
  const numbers = document.getElementById('userPgNumbers');
  const prev    = document.getElementById('userPgPrev');
  const next    = document.getElementById('userPgNext');
  if (!info || !numbers) return;

  const start = (currentPage - 1) * PAGE_SIZE + 1;
  const end   = Math.min(currentPage * PAGE_SIZE, filteredUsers.length);
  info.textContent = filteredUsers.length ? `${start}–${end} dari ${filteredUsers.length}` : '0 hasil';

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

function applyFilters() {
  const search = (document.getElementById('userSearch')?.value || '').toLowerCase();
  const role   = document.getElementById('filterRole')?.value || '';

  filteredUsers = USERS_DATA.filter(u => {
    const matchSearch = !search || u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search);
    const matchRole   = !role   || u.role === role;
    return matchSearch && matchRole;
  });

  currentPage = 1;
  renderTable();
}

/* =========================================================
   ROLES TABLE
   ========================================================= */
function renderRoleTable() {
  const body = document.getElementById('roleTableBody');
  if (!body) return;
  body.innerHTML = ROLES.map(r => `
    <tr>
      <td>${roleBadge(r.name)}</td>
      <td style="font-weight:700;color:var(--color-text)">${r.users}</td>
      <td style="font-weight:700;color:var(--color-text)">${r.perms}</td>
      <td style="font-size:0.78rem;color:var(--color-text-muted)">${escHtml(r.desc)}</td>
      <td>
        <button class="row-btn row-btn--primary" onclick="editRole('${escHtml(r.name)}')">Edit</button>
      </td>
    </tr>
  `).join('');
}

/* =========================================================
   ACTIVE SESSIONS
   ========================================================= */
function renderSessions() {
  const container = document.getElementById('activeSessionsList');
  if (!container) return;
  container.innerHTML = SESSIONS.map(s => `
    <div style="display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid rgba(30,42,68,0.5)">
      <div class="user-cell__avatar" style="width:32px;height:32px;font-size:0.7rem">${escHtml(s.initials)}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:0.82rem;font-weight:600;color:var(--color-text)">${escHtml(s.name)}</div>
        <div style="font-size:0.7rem;color:var(--color-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(s.device)}</div>
        <div style="font-size:0.7rem;color:var(--color-text-muted)">${escHtml(s.location)} · ${escHtml(s.since)}</div>
      </div>
      <button class="row-btn row-btn--danger" onclick="terminateSession('${escHtml(s.name)}')">Akhiri</button>
    </div>
  `).join('');
}

/* =========================================================
   MODAL
   ========================================================= */
function openInviteModal() {
  document.getElementById('modalInviteUser')?.classList.add('open');
}
function closeInviteModal() {
  document.getElementById('modalInviteUser')?.classList.remove('open');
  document.getElementById('inviteEmail').value = '';
  document.getElementById('inviteName').value = '';
  document.getElementById('inviteMessage').value = '';
}

function handleInviteUser() {
  const email = document.getElementById('inviteEmail')?.value.trim();
  const name  = document.getElementById('inviteName')?.value.trim();
  const role  = document.getElementById('inviteRole')?.value || 'Viewer';
  if (!email || !name) { showToast('Email dan nama wajib diisi', 'warning'); return; }
  if (!email.includes('@')) { showToast('Format email tidak valid', 'warning'); return; }

  showToast(`Undangan dikirim ke ${escHtml(email)}`, 'success');
  closeInviteModal();
}

/* =========================================================
   ACTION HANDLERS
   ========================================================= */
function editUser(email)   { showToast(`Membuka editor untuk ${escHtml(email)}`, 'info'); }
function editRole(name)    { showToast(`Mengedit hak akses role ${escHtml(name)}`, 'info'); }
function revokeUser(email, name) {
  if (confirm(`Cabut akses untuk ${name}?`)) {
    showToast(`Akses ${escHtml(name)} telah dicabut`, 'success');
  }
}
function terminateSession(name) {
  showToast(`Sesi ${escHtml(name)} berhasil diakhiri`, 'success');
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  renderStats();
  renderTable();
  renderRoleTable();
  renderSessions();

  document.getElementById('userSearch')?.addEventListener('input', applyFilters);
  document.getElementById('filterRole')?.addEventListener('change', applyFilters);

  document.getElementById('userPgPrev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
  document.getElementById('userPgNext')?.addEventListener('click', () => {
    const max = Math.ceil(filteredUsers.length / PAGE_SIZE);
    if (currentPage < max) { currentPage++; renderTable(); }
  });

  document.getElementById('inviteUserBtn')?.addEventListener('click', openInviteModal);
  document.getElementById('closeInviteUser')?.addEventListener('click', closeInviteModal);
  document.getElementById('cancelInviteUser')?.addEventListener('click', closeInviteModal);
  document.getElementById('confirmInviteUser')?.addEventListener('click', handleInviteUser);
  document.getElementById('exportIAMBtn')?.addEventListener('click', () => showToast('Mengekspor data IAM...', 'info'));
  document.getElementById('addRoleBtn')?.addEventListener('click', () => showToast('Fitur tambah role tersedia di Enterprise plan', 'info'));
}

document.addEventListener('DOMContentLoaded', init);

/* Credit: lautandigital.id */
