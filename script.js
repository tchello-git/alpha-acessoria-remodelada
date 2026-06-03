/* ═══════════════════════════════════════════
   ALPHA ASSESSORIA — script.js
   Scroll reveals · Counters · Nav · Form · Clock
═══════════════════════════════════════════ */

'use strict';

// ── Utility ─────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

// ── Nav scroll behaviour ─────────────────────────
(function initNav() {
  const nav = $('#nav');
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  let menuOpen = false;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('open', menuOpen);
  });

  // Close on link click
  $$('a', mobileMenu).forEach(a => {
    a.addEventListener('click', () => {
      menuOpen = false;
      mobileMenu.classList.remove('open');
    });
  });
})();

// ── Sticky CTA visibility ──────────────────────
(function initStickyCta() {
  const cta = $('#stickyCta');
  const hero = $('#hero');

  const obs = new IntersectionObserver(([entry]) => {
    cta.classList.toggle('visible', !entry.isIntersecting);
  }, { threshold: 0.1 });

  if (hero) obs.observe(hero);
})();

// ── Scroll reveal ──────────────────────────────
(function initReveal() {
  const targets = $$('[data-reveal]');
  if (!targets.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  targets.forEach(el => obs.observe(el));
})();

// ── Animated counters ─────────────────────────
(function initCounters() {
  const counters = $$('.counter');
  if (!counters.length) return;

  const easeOut = t => 1 - Math.pow(1 - t, 3);

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = clamp(elapsed / duration, 0, 1);
      const value = Math.round(easeOut(progress) * target);
      el.textContent = value.toLocaleString('pt-BR');
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => obs.observe(el));
})();

// ── Live clock (team card) ─────────────────────
(function initClock() {
  const el = $('#liveTime');
  if (!el) return;

  const update = () => {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    el.textContent = `${h}:${m}`;
  };
  update();
  setInterval(update, 30000);
})();

// ── Form validation & submission ──────────────
(function initForm() {
  const form = $('#alphaForm');
  if (!form) return;

  const submitBtn = $('#submitBtn');
  const btnText = $('#btnText');
  const btnLoader = $('#btnLoader');
  const successEl = $('#formSuccess');

  const rules = {
    nome: { required: true, min: 3, msg: 'Informe seu nome completo.' },
    email: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      msg: 'Informe um e-mail válido.'
    },
    telefone: {
      required: true,
      pattern: /^[\d\s\(\)\-\+]{10,}$/,
      msg: 'Informe um WhatsApp válido.'
    },
  };

  const showError = (fieldId, msg) => {
    const errEl = $(`#${fieldId}Error`);
    const input = form.elements[fieldId];
    if (errEl) errEl.textContent = msg;
    if (input) input.style.borderColor = 'var(--red)';
  };

  const clearError = (fieldId) => {
    const errEl = $(`#${fieldId}Error`);
    const input = form.elements[fieldId];
    if (errEl) errEl.textContent = '';
    if (input) input.style.borderColor = '';
  };

  // Live validation
  Object.keys(rules).forEach(fieldId => {
    const input = form.elements[fieldId];
    if (!input) return;
    input.addEventListener('blur', () => {
      const val = input.value.trim();
      const rule = rules[fieldId];
      if (rule.required && !val) { showError(fieldId, rule.msg); return; }
      if (rule.pattern && !rule.pattern.test(val)) { showError(fieldId, rule.msg); return; }
      if (rule.min && val.length < rule.min) { showError(fieldId, rule.msg); return; }
      clearError(fieldId);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all
    let valid = true;
    Object.keys(rules).forEach(fieldId => {
      const input = form.elements[fieldId];
      if (!input) return;
      const val = input.value.trim();
      const rule = rules[fieldId];
      if (rule.required && !val) { showError(fieldId, rule.msg); valid = false; return; }
      if (rule.pattern && !rule.pattern.test(val)) { showError(fieldId, rule.msg); valid = false; return; }
      clearError(fieldId);
    });

    if (!valid) return;

    // Loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'flex';

    // Simulate API call (replace with real endpoint)
    await new Promise(r => setTimeout(r, 1800));

    // Success state
    form.style.display = 'none';
    successEl.style.display = 'flex';
    successEl.style.flexDirection = 'column';

    // Scroll to success
    successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();

// ── Smooth anchor scroll (fallback for older browsers) ────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ── Ripple effect on gold buttons ─────────────
document.querySelectorAll('.btn--gold').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const rect = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height) * 2;
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,.3);
      width: ${size}px;
      height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top: ${e.clientY - rect.top - size / 2}px;
      transform: scale(0);
      animation: ripple .6s ease-out forwards;
      pointer-events: none;
    `;
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

// Inject ripple keyframe once
const style = document.createElement('style');
style.textContent = '@keyframes ripple { to { transform: scale(1); opacity: 0; } }';
document.head.appendChild(style);

// ── Parallax glow on hero ──────────────────────
(function initParallaxGlow() {
  const glow1 = $('.hero__glow--1');
  const glow2 = $('.hero__glow--2');
  if (!glow1 || !glow2) return;

  let raf;
  document.addEventListener('mousemove', (e) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      glow1.style.transform = `translate(${(x - .5) * -30}px, ${(y - .5) * -20}px)`;
      glow2.style.transform = `translate(${(x - .5) * 20}px, ${(y - .5) * 15}px)`;
    });
  });
})();

// ── ContainerScroll — 21st.dev faithful port ──
(function initContainerScroll() {
  const section  = document.querySelector('.cs-section');
  const header   = document.getElementById('csHeader');
  const cardWrap = document.getElementById('csCard')?.parentElement;
  if (!section || !header || !cardWrap) return;

  const isMobile = () => window.innerWidth <= 768;
  const getScaleRange = () => isMobile() ? [0.7, 0.9] : [1.05, 1];
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);

  let ticking = false;

  const update = () => {
    const rect     = section.getBoundingClientRect();
    const sectionH = section.offsetHeight;
    const viewH    = window.innerHeight;

    const totalScrollable = sectionH - viewH;
    const scrolled = -rect.top;
    const raw = scrolled / totalScrollable;

    // Animação completa nos primeiros 50% do scroll
    const ANIM_END = 0.50;
    const progress = ease(clamp(raw / ANIM_END, 0, 1));

    // Card: rotateX 20→0, scale 1.05→1
    const [scaleFrom, scaleTo] = getScaleRange();
    const rotateX = lerp(20, 0, progress);
    const scale   = lerp(scaleFrom, scaleTo, progress);
    cardWrap.style.transform = `rotateX(${rotateX}deg) scale(${scale})`;

    // Header: sobe apenas 60px (antes era -100px — exagerado, sumia a section-tag)
    const translateY = lerp(0, -60, progress);
    header.style.transform = `translateY(${translateY}px)`;

    // Fade out suave nos últimos 18% do buffer
    const fadeStart = 0.82;
    const fadeRaw = (raw - fadeStart) / (1 - fadeStart);
    const opacity = 1 - clamp(fadeRaw, 0, 1);
    document.querySelector('.cs-sticky').style.opacity = String(opacity);

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });

  window.addEventListener('resize', update, { passive: true });
  update();
})();
