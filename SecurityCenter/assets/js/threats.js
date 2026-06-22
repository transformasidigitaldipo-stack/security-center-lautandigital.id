/**
 * SecurityCenter — Threats Page JS
 * Author / Credit: lautandigital.id
 */
'use strict';

/* KPI counters */
document.querySelectorAll('[data-count]').forEach(el => {
  const t = parseFloat(el.dataset.count), step = 16, steps = Math.ceil(1400/step);
  let c = 0; const inc = t/steps;
  const obs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; obs.unobserve(el);
    const tm = setInterval(() => { c += inc; if (c >= t) { c = t; clearInterval(tm); } el.textContent = Math.floor(c).toLocaleString('id-ID'); }, step);
  }, { threshold: 0.5 }); obs.observe(el);
});

/* Threat data */
const threats = [
  { severity:'critical', type:'Brute Force SSH',      ip:'185.234.218.99',   target:'prod-server-01',  country:'Russia',        time:'2 mnt lalu',   status:'active'  },
  { severity:'high',     type:'SQL Injection',         ip:'91.108.4.200',     target:'/api/v2/users',   country:'Netherlands',   time:'15 mnt lalu',  status:'review'  },
  { severity:'medium',   type:'Port Scan',             ip:'178.62.248.70',    target:'10.0.0.0/24',     country:'Germany',       time:'32 mnt lalu',  status:'blocked' },
  { severity:'critical', type:'Ransomware Signature',  ip:'192.168.1.50',     target:'WORKSTATION-07',  country:'Indonesia',     time:'1 jam lalu',   status:'active'  },
  { severity:'high',     type:'DDoS SYN Flood',        ip:'104.21.34.50',     target:'api.company.id',  country:'USA',           time:'2 jam lalu',   status:'blocked' },
  { severity:'low',      type:'Dir Traversal',         ip:'45.55.68.22',      target:'/var/www/html',   country:'Brazil',        time:'3 jam lalu',   status:'blocked' },
  { severity:'medium',   type:'XSS Attempt',           ip:'77.88.21.9',       target:'/search?q=',      country:'Russia',        time:'4 jam lalu',   status:'blocked' },
  { severity:'high',     type:'Privilege Escalation',  ip:'10.0.0.14',        target:'root@db-01',      country:'Indonesia',     time:'5 jam lalu',   status:'review'  },
  { severity:'critical', type:'Data Exfiltration',     ip:'198.51.100.23',    target:'db-prod-01:5432', country:'China',         time:'6 jam lalu',   status:'active'  },
  { severity:'medium',   type:'CSRF Token Missing',    ip:'203.0.113.55',     target:'/api/transfer',   country:'Vietnam',       time:'7 jam lalu',   status:'review'  },
  { severity:'low',      type:'SSL Weak Cipher',       ip:'api.legacy.co.id', target:'TLS 1.0 endpoint','country':'Indonesia',   time:'8 jam lalu',   status:'review'  },
  { severity:'high',     type:'Command Injection',     ip:'185.100.87.30',    target:'/exec?cmd=',      country:'Ukraine',       time:'9 jam lalu',   status:'blocked' },
];

let page = 1, filterSev = '', filterSt = '', filterQ = '';
const RPP = 8;

function filteredThreats() {
  return threats.filter(t =>
    (!filterSev || t.severity === filterSev) &&
    (!filterSt  || t.status   === filterSt)  &&
    (!filterQ   || [t.type,t.ip,t.target].some(v => v.toLowerCase().includes(filterQ)))
  );
}

function renderTable() {
  const data = filteredThreats();
  const pages = Math.ceil(data.length / RPP) || 1;
  page = Math.min(page, pages);
  const slice = data.slice((page-1)*RPP, page*RPP);
  document.getElementById('threatCount').textContent = `Menampilkan ${data.length} ancaman`;
  document.getElementById('threatTableBody').innerHTML = slice.map(t => `
    <tr>
      <td><input type="checkbox" /></td>
      <td><span class="severity-badge severity-badge--${t.severity}">${t.severity.toUpperCase()}</span></td>
      <td>${escHtml(t.type)}</td>
      <td style="font-family:var(--font-mono);font-size:0.75rem">${escHtml(t.ip)}</td>
      <td style="font-size:0.8rem;color:var(--color-text-muted)">${escHtml(t.target)}</td>
      <td style="font-size:0.78rem">${escHtml(t.country)}</td>
      <td style="font-size:0.78rem;white-space:nowrap">${escHtml(t.time)}</td>
      <td><span class="status-pill status-pill--${t.status}">${{active:'Aktif',blocked:'Diblokir',review:'Review'}[t.status]}</span></td>
      <td><div class="row-actions"><button class="row-btn row-btn--danger">Blokir</button><button class="row-btn">Detail</button></div></td>
    </tr>
  `).join('');

  document.getElementById('threatPgInfo').textContent = `${(page-1)*RPP+1}–${Math.min(page*RPP,data.length)} dari ${data.length}`;
  document.getElementById('tPgPrev').disabled = page <= 1;
  document.getElementById('tPgNext').disabled = page >= pages;
  const nums = document.getElementById('tPgNumbers'); nums.innerHTML = '';
  for (let p=1; p<=pages; p++) { const b=document.createElement('button'); b.className='pg-btn'+(p===page?' pg-btn--active':''); b.textContent=p; b.onclick=()=>{page=p;renderTable();}; nums.appendChild(b); }
}

renderTable();
document.getElementById('tPgPrev').onclick = () => { page--; renderTable(); };
document.getElementById('tPgNext').onclick = () => { page++; renderTable(); };
document.getElementById('threatSearch').oninput = function() { filterQ = this.value.toLowerCase(); page=1; renderTable(); };
document.getElementById('severityFilter').onchange = function() { filterSev = this.value; page=1; renderTable(); };
document.getElementById('statusFilter').onchange   = function() { filterSt  = this.value; page=1; renderTable(); };
document.getElementById('checkAll')?.addEventListener('change', function() { document.querySelectorAll('#threatTableBody input[type=checkbox]').forEach(cb => cb.checked = this.checked); });

/* Top Countries */
const countries = [
  { name:'Russia',      count:187, pct:100, flag:'🇷🇺' },
  { name:'China',       count:143, pct:76,  flag:'🇨🇳' },
  { name:'USA',         count:98,  pct:52,  flag:'🇺🇸' },
  { name:'Netherlands', count:87,  pct:47,  flag:'🇳🇱' },
  { name:'Germany',     count:63,  pct:34,  flag:'🇩🇪' },
  { name:'Ukraine',     count:58,  pct:31,  flag:'🇺🇦' },
  { name:'Brazil',      count:41,  pct:22,  flag:'🇧🇷' },
];
const el = document.getElementById('topCountriesList');
el.innerHTML = countries.map(c => `
  <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(30,42,68,0.5)">
    <span style="font-size:1.2rem">${c.flag}</span>
    <div style="flex:1">
      <div style="font-size:0.82rem;font-weight:600;color:var(--color-text);margin-bottom:4px">${c.name}</div>
      <div style="height:5px;background:var(--color-border);border-radius:999px;overflow:hidden">
        <div style="height:100%;width:${c.pct}%;background:var(--color-danger);border-radius:999px"></div>
      </div>
    </div>
    <span style="font-size:0.82rem;font-weight:700;color:var(--color-text);min-width:32px;text-align:right">${c.count}</span>
  </div>
`).join('');

/* Attack type distribution */
const atypes = [
  { label:'Brute Force',   count:412, color:'#ef4444' },
  { label:'SQL Injection', count:287, color:'#f59e0b' },
  { label:'Port Scan',     count:241, color:'#3b82f6' },
  { label:'DDoS',          count:198, color:'#8b5cf6' },
  { label:'XSS',           count:146, color:'#06b6d4' },
];
const max = Math.max(...atypes.map(a=>a.count));
document.getElementById('attackTypeList').innerHTML = atypes.map(a => `
  <div style="margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:5px">
      <span style="color:var(--color-text-subtle)">${a.label}</span>
      <span style="color:var(--color-text);font-weight:700">${a.count}</span>
    </div>
    <div style="height:6px;background:var(--color-border);border-radius:999px;overflow:hidden">
      <div style="height:100%;width:${(a.count/max*100).toFixed(1)}%;background:${a.color};border-radius:999px;transition:width 1s ease"></div>
    </div>
  </div>
`).join('');

/* Blocked IPs */
const blockedIPs = [
  { ip:'185.234.218.99',  reason:'Brute Force',  source:'Auto',   since:'22 Jun 14:35', duration:'Permanen' },
  { ip:'91.108.4.200',    reason:'SQLi',         source:'Manual', since:'22 Jun 13:10', duration:'7 Hari'   },
  { ip:'178.62.248.70',   reason:'Port Scan',    source:'Auto',   since:'22 Jun 12:00', duration:'24 Jam'   },
  { ip:'104.21.34.50',    reason:'DDoS',         source:'Auto',   since:'22 Jun 10:20', duration:'Permanen' },
  { ip:'45.55.68.22',     reason:'Dir Traversal',source:'Manual', since:'22 Jun 09:00', duration:'7 Hari'   },
];
document.getElementById('blockedIPBody').innerHTML = blockedIPs.map(b => `
  <tr>
    <td style="font-family:var(--font-mono);font-size:0.78rem;color:var(--color-danger)">${escHtml(b.ip)}</td>
    <td><span class="severity-badge severity-badge--high">${escHtml(b.reason)}</span></td>
    <td style="font-size:0.78rem">${escHtml(b.source)}</td>
    <td style="font-size:0.75rem;color:var(--color-text-muted)">${escHtml(b.since)}</td>
    <td style="font-size:0.78rem">${escHtml(b.duration)}</td>
    <td><button class="row-btn row-btn--danger">Hapus</button></td>
  </tr>
`).join('');

/* Threat map canvas */
(function drawMap() {
  const canvas = document.getElementById('threatMapCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 700, H = 300;
  canvas.width = W; canvas.height = H;

  ctx.fillStyle = '#1e2a44'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(59,130,246,0.12)'; ctx.lineWidth = 0.5;
  for (let x=0; x<W; x+=40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y=0; y<H; y+=40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  const dots = [
    { x:0.72, y:0.28, color:'#ef4444', r:5 },
    { x:0.35, y:0.25, color:'#ef4444', r:4 },
    { x:0.45, y:0.32, color:'#f59e0b', r:6 },
    { x:0.62, y:0.42, color:'#3b82f6', r:3 },
    { x:0.28, y:0.55, color:'#f59e0b', r:4 },
    { x:0.55, y:0.60, color:'#3b82f6', r:3 },
    { x:0.80, y:0.38, color:'#ef4444', r:5 },
  ];

  dots.forEach(d => {
    const x = d.x * W, y = d.y * H;
    ctx.beginPath(); ctx.arc(x, y, d.r+4, 0, Math.PI*2);
    ctx.fillStyle = d.color + '22'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, d.r, 0, Math.PI*2);
    ctx.fillStyle = d.color; ctx.fill();
    ctx.beginPath(); ctx.moveTo(W/2*0.95, H*0.48); ctx.lineTo(x, y);
    ctx.strokeStyle = d.color + '44'; ctx.lineWidth = 1; ctx.stroke();
  });

  const targetX = W*0.95/2, targetY = H*0.48;
  ctx.beginPath(); ctx.arc(targetX, targetY, 8, 0, Math.PI*2);
  ctx.fillStyle = 'rgba(59,130,246,0.2)'; ctx.fill();
  ctx.beginPath(); ctx.arc(targetX, targetY, 4, 0, Math.PI*2);
  ctx.fillStyle = '#3b82f6'; ctx.fill();
  ctx.fillStyle = '#94a3b8'; ctx.font = '10px Inter'; ctx.textAlign = 'center';
  ctx.fillText('Target: Indonesia', targetX, targetY + 20);
})();

/* Modal Blokir IP */
document.getElementById('blockIpBtn')?.addEventListener('click', () => document.getElementById('modalBlockIP').classList.add('open'));
document.getElementById('addBlockBtn')?.addEventListener('click', () => document.getElementById('modalBlockIP').classList.add('open'));
document.querySelectorAll('[data-modal]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.modal).classList.remove('open')));
document.getElementById('confirmBlock')?.addEventListener('click', () => {
  const ip = document.getElementById('blockIpInput').value.trim();
  if (!ip) { showToast('Masukkan IP address yang valid', 'warning'); return; }
  document.getElementById('modalBlockIP').classList.remove('open');
  showToast(`IP ${escHtml(ip)} berhasil diblokir`, 'success');
  document.getElementById('blockIpInput').value = '';
});
document.getElementById('exportBtn')?.addEventListener('click', () => showToast('Mengekspor data ancaman...', 'info'));
