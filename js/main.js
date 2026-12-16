/* =============================================
   EAYLF — Main JavaScript
   ============================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* PAGE LOADER */
  const loader = document.querySelector('.page-loader');
  if (loader) {
    setTimeout(() => loader.classList.add('hide'), 1300);
    setTimeout(() => loader.remove(), 1900);
  }

  /* NAVBAR SCROLL */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 56);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ACTIVE LINK */
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });

  /* MOBILE MENU */
  const toggle   = document.querySelector('.nav-toggle');
  const mob      = document.querySelector('.mobile-menu');
  const overlay  = document.querySelector('.mobile-menu-overlay');
  const closeBtn = document.querySelector('.mobile-menu-close');
  const open  = () => { mob?.classList.add('open'); overlay?.classList.add('show'); toggle?.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const close = () => { mob?.classList.remove('open'); overlay?.classList.remove('show'); toggle?.classList.remove('open'); document.body.style.overflow = ''; };
  toggle?.addEventListener('click', () => mob?.classList.contains('open') ? close() : open());
  closeBtn?.addEventListener('click', close);
  overlay?.addEventListener('click', close);
  document.querySelectorAll('.mobile-nav-link').forEach(l => l.addEventListener('click', close));

  /* SCROLL REVEAL */
  const revEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (revEls.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revEls.forEach(el => obs.observe(el));
  }

  /* COUNTER */
  document.querySelectorAll('[data-count]').forEach(el => {
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      obs.unobserve(el);
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const dur = 1800;
      const step = target / (dur / 16);
      let cur = 0;
      const t = setInterval(() => {
        cur = Math.min(cur + step, target);
        el.textContent = (el.dataset.plain ? String(Math.floor(cur)) : Math.floor(cur).toLocaleString()) + suffix;
        if (cur >= target) clearInterval(t);
      }, 16);
    }, { threshold: 0.5 });
    obs.observe(el);
  });

  /* BACK TO TOP */
  const btt = document.querySelector('.back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => btt.classList.toggle('show', window.scrollY > 500), { passive: true });
    btt.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* GENERIC TABS */
  function initTabs(btnSel, panelSel) {
    const btns   = [...document.querySelectorAll(btnSel)];
    const panels = [...document.querySelectorAll(panelSel)];
    if (!btns.length) return;
    btns.forEach((btn, i) => btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      panels[i]?.classList.add('active');
    }));
  }
  initTabs('.tab-btn', '.program-panel');
  initTabs('.involve-tab', '.involve-panel');

  /* OPPORTUNITY FILTER */
  const fBtns  = document.querySelectorAll('.filter-btn');
  const fCards = document.querySelectorAll('.opp-card');
  if (fBtns.length && fCards.length) {
    fBtns.forEach(btn => btn.addEventListener('click', () => {
      fBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      fCards.forEach(c => {
        c.style.display = (f === 'all' || c.dataset.category === f) ? '' : 'none';
      });
    }));
  }

  /* NEWS FILTER */
  const nFBtns = document.querySelectorAll('.news-filter-btn');
  const nCards = document.querySelectorAll('.news-card-filterable');
  if (nFBtns.length && nCards.length) {
    nFBtns.forEach(btn => btn.addEventListener('click', () => {
      nFBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      nCards.forEach(c => { c.style.display = (f === 'all' || c.dataset.category === f) ? '' : 'none'; });
    }));
  }

  /* FORM VALIDATION */
  document.querySelectorAll('form[data-validate]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('[required]').forEach(field => {
        const errEl = field.closest('.form-group')?.querySelector('.form-err');
        const empty = !field.value.trim();
        const badEmail = field.type === 'email' && field.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        if (empty || badEmail) {
          field.classList.add('error');
          if (errEl) { errEl.textContent = badEmail ? 'Please enter a valid email address.' : (errEl.dataset.msg || 'This field is required.'); errEl.classList.add('show'); }
          valid = false;
        } else {
          field.classList.remove('error');
          errEl?.classList.remove('show');
        }
      });
      if (valid) {
        const btn = form.querySelector('[type="submit"]');
        if (btn) { btn.textContent = 'Sent Successfully'; btn.disabled = true; btn.style.opacity = '.75'; }
        showToast('Your message was sent! We will be in touch shortly.', 'success');
        setTimeout(() => { form.reset(); if (btn) { btn.textContent = btn.dataset.label || 'Submit'; btn.disabled = false; btn.style.opacity = ''; } }, 4500);
      }
    });
    form.querySelectorAll('[required]').forEach(field => {
      field.addEventListener('input', () => {
        if (field.value.trim()) { field.classList.remove('error'); field.closest('.form-group')?.querySelector('.form-err')?.classList.remove('show'); }
      });
    });
  });

  /* TOAST */
  function showToast(msg, type = 'info') {
    const t = document.createElement('div');
    t.className = `toast`;
    t.innerHTML = `<span class="toast-icon">&#10003;</span><span>${msg}</span><button class="toast-close">&#10005;</button>`;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    t.querySelector('.toast-close').addEventListener('click', () => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); });
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 5500);
  }

  /* HASH-BASED TAB ON GET INVOLVED */
  const hash = window.location.hash;
  if (hash === '#partner') document.querySelectorAll('.involve-tab')[2]?.click();
  else if (hash === '#volunteer' || hash === '#mentor') document.querySelectorAll('.involve-tab')[1]?.click();

  /* SUBTLE TILT on cards (desktop only) */
  if (window.innerWidth > 900) {
    document.querySelectorAll('.pillar-card, .opp-card, .news-card, .team-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r  = card.getBoundingClientRect();
        const x  = (e.clientX - r.left) / r.width  - 0.5;
        const y  = (e.clientY - r.top)  / r.height - 0.5;
        card.style.transform = `perspective(1200px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

});

/* INLINE FADE-IN keyframe */
const s = document.createElement('style');
s.textContent = '@keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }';
document.head.appendChild(s);
