/**
 * SecurityCenter — Main JavaScript
 * Micro SaaS Template: Security Center
 * Author / Credit: lautandigital.id
 * Version: 1.0.0
 */

'use strict';

/* =========================================================
   NAVBAR — scroll effect & burger menu
   ========================================================= */
const navbar    = document.getElementById('navbar');
const burgerBtn = document.getElementById('burgerBtn');
const navLinks  = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

burgerBtn?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const isOpen = navLinks.classList.contains('open');
  burgerBtn.setAttribute('aria-expanded', isOpen);

  const spans = burgerBtn.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.cssText = 'transform: translateY(7px) rotate(45deg)';
    spans[1].style.cssText = 'opacity: 0';
    spans[2].style.cssText = 'transform: translateY(-7px) rotate(-45deg)';
  } else {
    spans.forEach(s => s.removeAttribute('style'));
  }
});

document.querySelectorAll('.navbar__links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    burgerBtn.querySelectorAll('span').forEach(s => s.removeAttribute('style'));
  });
});

/* =========================================================
   COUNTER ANIMATION — hero stats
   ========================================================= */
function animateCounter(el) {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const step = 16;
  const steps = Math.ceil(duration / step);
  let current = 0;

  const isDecimal = target % 1 !== 0;
  const increment = target / steps;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = isDecimal
      ? current.toFixed(1) + suffix
      : Math.floor(current).toLocaleString('id-ID') + suffix;
  }, step);
}

const counterEls = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counterEls.forEach(el => counterObserver.observe(el));

/* =========================================================
   SCROLL REVEAL — section animations
   ========================================================= */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

function registerReveal() {
  const selectors = [
    '.feature-card',
    '.pricing-card',
    '.mock-dashboard',
    '.trust-bar',
    '.cta-final__inner',
    '.section__header',
  ];

  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      if (i > 0) el.classList.add(`reveal-delay-${Math.min(i, 5)}`);
      revealObserver.observe(el);
    });
  });
}

registerReveal();

/* =========================================================
   FAQ ACCORDION
   ========================================================= */
document.querySelectorAll('.faq-item__question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item      = btn.closest('.faq-item');
    const isOpen    = item.classList.contains('open');

    document.querySelectorAll('.faq-item.open').forEach(openItem => {
      openItem.classList.remove('open');
      openItem.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
    });

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

/* =========================================================
   PRICING TOGGLE — monthly / yearly
   ========================================================= */
const billingToggle = document.getElementById('billingToggle');
const priceAmounts  = document.querySelectorAll('.price-amount');

function formatRupiah(num) {
  return Number(num).toLocaleString('id-ID');
}

billingToggle?.addEventListener('change', () => {
  const isYearly = billingToggle.checked;
  priceAmounts.forEach(el => {
    const val = isYearly ? el.dataset.yearly : el.dataset.monthly;
    if (val) el.textContent = formatRupiah(val);
  });
});

/* =========================================================
   SMOOTH ACTIVE NAV HIGHLIGHT on scroll
   ========================================================= */
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.navbar__links a[href^="#"]');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navAnchors.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(sec => sectionObserver.observe(sec));

/* =========================================================
   MOCK DASHBOARD — live alert ticker
   ========================================================= */
const alertMessages = [
  { level: 'critical', text: 'Brute force attempt — SSH port 22 — IP 45.33.xx.xx' },
  { level: 'high',     text: 'SQL Injection attempt — /api/users endpoint' },
  { level: 'medium',   text: 'Unusual login location — user@company.id — Tokyo, JP' },
  { level: 'high',     text: 'Exposed S3 bucket detected — s3://backup-dev-2024' },
  { level: 'critical', text: 'Ransomware signature matched — endpoint: WORKSTATION-07' },
  { level: 'medium',   text: 'Weak SSL cipher negotiated — TLS 1.0 — api.legacy.com' },
  { level: 'high',     text: 'Privilege escalation attempt — user: devops-bot' },
];

let alertIndex = 0;
const alertContainer = document.querySelector('.mock-alerts');

function rotateMockAlert() {
  if (!alertContainer) return;

  const alerts = alertContainer.querySelectorAll('.mock-alert');
  if (!alerts.length) return;

  alertIndex = (alertIndex + 1) % alertMessages.length;
  const msg = alertMessages[alertIndex];

  const target = alerts[alertIndex % alerts.length];
  target.className = `mock-alert mock-alert--${msg.level}`;

  const levelMap = { critical: 'CRITICAL', high: 'HIGH', medium: 'MEDIUM' };
  const badge = target.querySelector('.mock-alert__badge') || document.createElement('span');
  badge.className = 'mock-alert__badge';
  badge.textContent = levelMap[msg.level] || 'INFO';

  if (!target.contains(badge)) target.prepend(badge);
  target.childNodes[target.childNodes.length - 1].textContent = ` ${msg.text}`;
  target.style.animation = 'none';
  void target.offsetWidth;
  target.style.animation = 'fadeInAlert 0.4s ease';
}

setInterval(rotateMockAlert, 3000);

/* =========================================================
   KEYFRAME — fade in alert (injected via JS)
   ========================================================= */
const alertStyle = document.createElement('style');
alertStyle.textContent = `
  @keyframes fadeInAlert {
    from { opacity: 0; transform: translateX(-8px); }
    to   { opacity: 1; transform: translateX(0); }
  }
`;
document.head.appendChild(alertStyle);

/* =========================================================
   MOCK BARS — animate on entry
   ========================================================= */
const mockChart = document.querySelector('.mock-bars');
if (mockChart) {
  const barObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      mockChart.querySelectorAll('.mock-bar').forEach((bar, i) => {
        const targetH = bar.style.getPropertyValue('--h');
        bar.style.setProperty('--h', '0%');
        setTimeout(() => {
          bar.style.transition = 'height 0.6s ease';
          bar.style.setProperty('--h', targetH);
        }, i * 80);
      });
      barObserver.unobserve(mockChart);
    }
  }, { threshold: 0.5 });

  barObserver.observe(mockChart);
}

/* =========================================================
   UTILITY — throttle
   ========================================================= */
function throttle(fn, delay) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= delay) { last = now; fn.apply(this, args); }
  };
}

/* =========================================================
   lautandigital.id — SecurityCenter Template v1.0.0
   ========================================================= */
