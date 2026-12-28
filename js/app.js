/* ═══════════════════════════════════════════════════════════
   NICOZ — APP.JS
   Works on every page: each block guards against its own
   markup being missing, so the legal pages reuse this file
   and the home alike.
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const t = (en, it) => (window.NicozI18N ? window.NicozI18N.t(en, it) : en);

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE    = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof gsap !== 'undefined';

  /* ── NAV: scrolled state + mobile panel ───────────────── */
  const nav = $('#nav');
  if (nav) {
    const setNav = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', setNav, { passive: true });
    setNav();
  }

  const toggle = $('#nav-toggle');
  const panel  = $('#nav-panel');
  if (toggle && panel) {
    const setMenu = open => {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? t('Close menu', 'Chiudi menu') : t('Open menu', 'Apri menu'));
      panel.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    $$('a', panel).forEach(a => a.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false);
    });
  }

  /* ── MAGNETIC BUTTONS ──────────────────────────────────── */
  if (hasGSAP && FINE && !REDUCED) {
    $$('[data-magnetic]').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        gsap.to(btn, {
          x: (e.clientX - r.left - r.width  / 2) * 0.25,
          y: (e.clientY - r.top  - r.height / 2) * 0.3,
          duration: 0.35, ease: 'power2.out'
        });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      });
    });
  }

  /* ═════════════════════════════════════════════════════════
     COOKIE CONSENT — banner, preferences modal, storage
     ═════════════════════════════════════════════════════════ */
  const KEY = 'nicoz-consent-v1';

  const banner  = $('#consent');
  const modal   = $('#consent-modal');
  const toggles = $$('[data-consent-key]');

  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); }
    catch { return null; }
  };
  const write = value => {
    try { localStorage.setItem(KEY, JSON.stringify(value)); } catch { /* private mode */ }
  };

  const state = read() || { essential: true, experience: false, analytics: false };

  const syncToggles = () => {
    toggles.forEach(t => { t.checked = !!state[t.dataset.consentKey]; });
  };

  const closeBanner = () => banner && banner.classList.remove('show');
  const closeModal  = () => {
    if (!modal) return;
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  const openModal = () => {
    if (!modal) return;
    syncToggles();
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const close = modal.querySelector('[data-close-modal]');
    if (close) close.focus();
  };

  const save = next => {
    write({ ...next, essential: true, ts: Date.now() });
    Object.assign(state, next);
    closeBanner();
    closeModal();
    refresh();
  };

  if (banner && !read()) {
    setTimeout(() => banner.classList.add('show'), REDUCED ? 300 : 2200);
  }
  syncToggles();

  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-open-consent]');
    if (opener) { e.preventDefault(); openModal(); return; }

    const closer = e.target.closest('[data-close-modal]');
    if (closer) { closeModal(); return; }

    const action = e.target.closest('[data-consent]');
    if (!action) return;

    const kind = action.dataset.consent;
    if (kind === 'all') {
      save({ experience: true, analytics: true });
    } else if (kind === 'essential') {
      save({ experience: false, analytics: false });
    } else if (kind === 'save') {
      const next = {};
      toggles.forEach(t => { next[t.dataset.consentKey] = t.checked; });
      save(next);
    }
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && modal.classList.contains('show')) closeModal();
  });

  /* ── OPTIONAL: status line + clear button on cookie.html ── */
  const status = $('#consent-status');
  const clearBtn = $('#consent-clear');

  const describe = () => {
    if (!status) return;
    const stored = read();
    if (!stored) {
      status.textContent = t('No choice saved: no optional category is active.',
                             'Nessuna scelta salvata: nessuna categoria facoltativa è attiva.');
      return;
    }
    const names = { experience: t('Experience', 'Esperienza'), analytics: t('Analytics', 'Analisi') };
    const on = Object.keys(names).filter(k => stored[k]).map(k => names[k]);
    status.textContent = on.length
      ? t('Saved on this device. Active: ', 'Salvato su questo dispositivo. Attivi: ') + on.join(', ') + '.'
      : t('Saved on this device. Necessary categories only.',
          'Salvato su questo dispositivo. Solo categorie necessarie.');
  };

  const refresh = () => { syncToggles(); describe(); };

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      try { localStorage.removeItem(KEY); } catch { /* ignore */ }
      state.essential = true;
      state.experience = false;
      state.analytics = false;
      refresh();
      if (banner) banner.classList.add('show');
    });
  }

  refresh();
  window.addEventListener('nicoz:lang', describe);

});
