/**
 * MINIMINDS MAIN JAVASCRIPT
 * Global interactions: theme, RTL, drawer, sticky header, scroll reveals,
 * form validation, plus the two interactive homepage modules
 * (Paint Studio on index.html, Visit Planner on home2.html).
 */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Scroll Reveal
     Runs immediately (not on DOMContentLoaded) so nothing flashes in.
     ======================================================================== */
  function initReveals() {
    const items = document.querySelectorAll('.reveal:not([data-revealed])');
    if (!items.length) return;
    items.forEach((el) => el.setAttribute('data-revealed', ''));

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    items.forEach((el) => observer.observe(el));

    // Failsafe: never leave content permanently hidden.
    window.setTimeout(() => items.forEach((el) => el.classList.add('is-visible')), 2500);
  }

  initReveals();

  document.addEventListener('DOMContentLoaded', () => {
    initReveals(); // catch anything added after the first pass

    /* ======================================================================
       2. Theme Toggle (Light / Dark)
       ====================================================================== */
    const themeToggles = document.querySelectorAll('.theme-toggle');

    function updateThemeIcons(theme) {
      themeToggles.forEach((toggle) => {
        toggle.innerHTML = theme === 'dark' ? '<i class="ph ph-sun"></i>' : '<i class="ph ph-moon"></i>';
      });
    }

    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.setAttribute('data-theme', 'dark');
      updateThemeIcons('dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      updateThemeIcons('light');
    }

    themeToggles.forEach((toggle) => {
      toggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
          localStorage.setItem('theme', 'light');
          updateThemeIcons('light');
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          localStorage.setItem('theme', 'dark');
          updateThemeIcons('dark');
        }
      });
    });

    /* ======================================================================
       3. RTL Toggle
       ====================================================================== */
    const rtlToggles = document.querySelectorAll('.rtl-toggle');
    const root = document.documentElement;

    /* Everything anchored to an edge - the closed drawer above all - jumps to
       the opposite side when dir flips. Left to transition, the off-screen
       drawer visibly sweeps across the viewport, which reads as the hamburger
       menu flashing open. Transitions are suppressed for the frame in which
       the flip lands, then restored. */
    function setDirection(rtl) {
      root.classList.add('dir-switching');

      if (rtl) {
        root.setAttribute('dir', 'rtl');
        localStorage.setItem('rtl-mode', 'true');
      } else {
        root.removeAttribute('dir');
        localStorage.setItem('rtl-mode', 'false');
      }

      // Force the new layout to be committed while transitions are still off.
      void root.offsetWidth;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => root.classList.remove('dir-switching'));
      });
    }

    if (localStorage.getItem('rtl-mode') === 'true') {
      setDirection(true);
    }

    rtlToggles.forEach((toggle) => {
      toggle.addEventListener('click', () => {
        setDirection(root.getAttribute('dir') !== 'rtl');
      });
    });

    /* ======================================================================
       4. Mobile Drawer Navigation
       ====================================================================== */
    const hamburger = document.querySelector('.hamburger');
    const drawer = document.querySelector('.mobile-drawer');
    const drawerClose = document.querySelector('.drawer-close');
    const drawerOverlay = document.querySelector('.drawer-overlay');

    function openDrawer() {
      if (!drawer || !drawerOverlay) return;
      drawer.classList.add('open');
      drawerOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      if (!drawer || !drawerOverlay) return;
      drawer.classList.remove('open');
      drawerOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    if (hamburger) hamburger.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });

    /* ======================================================================
       5. Sticky Header
       ====================================================================== */
    const header = document.querySelector('.header');
    if (header) {
      const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    /* ======================================================================
       5b. Back to top
       Injected rather than repeated in every page's markup - it is chrome
       with no content of its own, and every page loads this file.
       ====================================================================== */
    const backToTop = document.createElement('button');
    backToTop.type = 'button';
    backToTop.className = 'back-to-top';
    backToTop.setAttribute('aria-label', 'Back to top');
    backToTop.title = 'Back to top';
    backToTop.innerHTML = '<i class="ph ph-arrow-up" aria-hidden="true"></i>';
    document.body.appendChild(backToTop);

    const onBackToTopScroll = () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 400);
    };
    onBackToTopScroll();
    window.addEventListener('scroll', onBackToTopScroll, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    /* ======================================================================
       6. Count-up stats (hero proof numbers)
       ====================================================================== */
    const counters = document.querySelectorAll('[data-count-to]');
    if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
      const countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            countObserver.unobserve(el);

            const target = parseFloat(el.dataset.countTo);
            const suffix = el.dataset.countSuffix || '';
            const decimals = (el.dataset.countTo.split('.')[1] || '').length;
            const duration = 1400;
            const start = performance.now();

            const step = (now) => {
              const p = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - p, 3);
              el.textContent = (target * eased).toFixed(decimals) + suffix;
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach((el) => countObserver.observe(el));
    }

    /* ======================================================================
       7. Client-Side Form Validation (Global)
       ====================================================================== */
    document.querySelectorAll('form.needs-validation').forEach((form) => {
      form.addEventListener('submit', (e) => {
        let isValid = true;
        const inputs = form.querySelectorAll('.form-control[required], input[type="checkbox"][required]');

        inputs.forEach((input) => {
          if (!input.value.trim() || (input.type === 'checkbox' && !input.checked)) {
            isValid = false;
            input.classList.add('is-invalid');
            input.classList.remove('is-valid');
          } else if (input.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(input.value)) {
              isValid = false;
              input.classList.add('is-invalid');
              input.classList.remove('is-valid');
            } else {
              input.classList.remove('is-invalid');
              input.classList.add('is-valid');
            }
          } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
          }
        });

        const pass = form.querySelector('input[name="password"]');
        const confirmPass = form.querySelector('input[name="confirm_password"]');
        if (pass && confirmPass && pass.value !== confirmPass.value) {
          isValid = false;
          confirmPass.classList.add('is-invalid');
          const scope = confirmPass.closest('.field') || confirmPass.parentElement;
          const err = scope.querySelector('.error-message');
          if (err) err.textContent = 'Passwords do not match';
        }

        if (!isValid) e.preventDefault();
      });

      form.querySelectorAll('.form-control, input[type="checkbox"]').forEach((input) => {
        input.addEventListener('input', () => {
          input.classList.remove('is-invalid', 'is-valid');
        });
      });
    });

    /* ======================================================================
       7b. Password Reveal Toggles (auth pages)
       ====================================================================== */
    document.querySelectorAll('[data-password-toggle]').forEach((toggle) => {
      const input = toggle.parentElement.querySelector('input');
      if (!input) return;

      toggle.addEventListener('click', () => {
        const shown = input.type === 'text';
        input.type = shown ? 'password' : 'text';
        toggle.innerHTML = shown ? '<i class="ph ph-eye"></i>' : '<i class="ph ph-eye-slash"></i>';
        toggle.setAttribute('aria-label', shown ? 'Show password' : 'Hide password');
        input.focus();
      });
    });

    /* ======================================================================
       8. Interactive Module: Paint Studio  (index.html)
       A real finger/mouse painting canvas using the taste-safe palette.
       ====================================================================== */
    initPaintStudio();

    /* ======================================================================
       9. Interactive Module: Visit Planner (home2.html)
       ====================================================================== */
    initVisitPlanner();
  });

  /* ------------------------------------------------------------------------
     Paint Studio
     ------------------------------------------------------------------------ */
  function initPaintStudio() {
    const wrap = document.querySelector('[data-studio]');
    if (!wrap) return;

    const canvas = wrap.querySelector('canvas');
    const hint = wrap.querySelector('.studio-hint');
    const root = canvas.closest('[data-studio]');
    const swatches = root.querySelectorAll('[data-color]');
    const brushes = root.querySelectorAll('[data-brush]');
    const sizeInput = root.querySelector('[data-size]');
    const sizeLabel = root.querySelector('[data-size-label]');
    const clearBtn = root.querySelector('[data-clear]');
    const saveBtn = root.querySelector('[data-save]');
    const strokeCount = root.querySelector('[data-strokes]');

    const ctx = canvas.getContext('2d');
    let color = swatches.length ? swatches[0].dataset.color : '#EE6B3B';
    let brush = 'ribbon';
    let size = sizeInput ? Number(sizeInput.value) : 26;
    let painting = false;
    let last = null;
    let strokes = 0;
    let dpr = 1;

    function sizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Preserve existing artwork across resizes.
      const snapshot = document.createElement('canvas');
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      if (canvas.width && canvas.height) snapshot.getContext('2d').drawImage(canvas, 0, 0);

      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (snapshot.width && snapshot.height) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(snapshot, 0, 0, snapshot.width, snapshot.height, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
    }

    function pos(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function hexToRgba(hex, alpha) {
      const v = hex.replace('#', '');
      const n = parseInt(v.length === 3 ? v.split('').map((c) => c + c).join('') : v, 16);
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
    }

    function drawRibbon(from, to) {
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }

    function drawSplatter(to) {
      const drops = 7;
      for (let i = 0; i < drops; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * size * 1.5;
        const r = Math.random() * (size / 3.2) + 1.5;
        ctx.globalAlpha = 0.25 + Math.random() * 0.55;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(to.x + Math.cos(angle) * dist, to.y + Math.sin(angle) * dist, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawGlow(to) {
      const r = size * 1.5;
      const grad = ctx.createRadialGradient(to.x, to.y, 0, to.x, to.y, r);
      grad.addColorStop(0, hexToRgba(color, 0.55));
      grad.addColorStop(1, hexToRgba(color, 0));
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(to.x, to.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawBubbles(to) {
      for (let i = 0; i < 3; i++) {
        const r = Math.random() * size * 0.6 + size * 0.2;
        const ox = (Math.random() - 0.5) * size;
        const oy = (Math.random() - 0.5) * size;
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(to.x + ox, to.y + oy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.14;
        ctx.fillStyle = color;
        ctx.fill();
      }
    }

    function paint(from, to) {
      if (brush === 'ribbon') drawRibbon(from || to, to);
      else if (brush === 'splatter') drawSplatter(to);
      else if (brush === 'glow') drawGlow(to);
      else drawBubbles(to);
      ctx.globalAlpha = 1;
    }

    function start(e) {
      painting = true;
      last = pos(e);
      strokes++;
      if (strokeCount) strokeCount.textContent = strokes;
      if (hint) hint.classList.add('is-hidden');
      canvas.setPointerCapture(e.pointerId);
      paint(null, last);
    }

    function move(e) {
      if (!painting) return;
      const p = pos(e);
      paint(last, p);
      last = p;
    }

    function end() {
      painting = false;
      last = null;
    }

    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', end);

    swatches.forEach((btn) => {
      btn.style.backgroundColor = btn.dataset.color;
      btn.addEventListener('click', () => {
        color = btn.dataset.color;
        swatches.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
    if (swatches.length) swatches[0].setAttribute('aria-pressed', 'true');

    brushes.forEach((btn) => {
      btn.addEventListener('click', () => {
        brush = btn.dataset.brush;
        brushes.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    if (sizeInput) {
      const syncSize = () => {
        size = Number(sizeInput.value);
        if (sizeLabel) sizeLabel.textContent = size + 'px';
      };
      sizeInput.addEventListener('input', syncSize);
      syncSize();
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
        strokes = 0;
        if (strokeCount) strokeCount.textContent = '0';
        if (hint) hint.classList.remove('is-hidden');
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        // Flatten onto the paper colour so the download is not transparent.
        const out = document.createElement('canvas');
        out.width = canvas.width;
        out.height = canvas.height;
        const octx = out.getContext('2d');
        octx.fillStyle = getComputedStyle(document.body).backgroundColor || '#FFFFFF';
        octx.fillRect(0, 0, out.width, out.height);
        octx.drawImage(canvas, 0, 0);

        const link = document.createElement('a');
        link.download = 'miniminds-masterpiece.png';
        link.href = out.toDataURL('image/png');
        link.click();
      });
    }

    sizeCanvas();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(sizeCanvas, 180);
    });
  }

  /* ------------------------------------------------------------------------
     Visit Planner
     ------------------------------------------------------------------------ */
  function initVisitPlanner() {
    const root = document.querySelector('[data-planner]');
    if (!root) return;

    const ageBtns = root.querySelectorAll('[data-age]');
    const zoneBtns = root.querySelectorAll('[data-zone]');
    const lengthBtns = root.querySelectorAll('[data-length]');
    const extraBtns = root.querySelectorAll('[data-extra]');

    const outAge = root.querySelector('[data-out-age]');
    const outZones = root.querySelector('[data-out-zones]');
    const outLength = root.querySelector('[data-out-length]');
    const outExtras = root.querySelector('[data-out-extras]');
    const outPrice = root.querySelector('[data-out-price]');
    const outMeter = root.querySelector('[data-out-meter]');
    const outMeterLabel = root.querySelector('[data-out-meter-label]');
    const outNote = root.querySelector('[data-out-note]');

    // Opening selections: whatever carries data-default, else the first option.
    const defaultAge = root.querySelector('[data-age][data-default]') || ageBtns[0];
    const defaultLength = root.querySelector('[data-length][data-default]') || lengthBtns[0];

    const state = {
      age: defaultAge ? defaultAge.dataset.age : '',
      ageLabel: defaultAge ? defaultAge.dataset.label : '',
      zones: new Map(),
      length: defaultLength ? Number(defaultLength.dataset.length) : 60,
      lengthMultiplier: defaultLength ? Number(defaultLength.dataset.multiplier) : 1,
      lengthLabel: defaultLength ? defaultLength.dataset.label : '',
      extras: new Map()
    };

    const BASE = 24;

    function setPressed(group, active) {
      group.forEach((b) => b.setAttribute('aria-pressed', String(b === active)));
    }

    function bumpPrice() {
      if (!outPrice) return;
      outPrice.classList.add('is-bumped');
      setTimeout(() => outPrice.classList.remove('is-bumped'), 240);
    }

    function render() {
      const zoneNames = [...state.zones.values()].map((z) => z.label);
      const extraNames = [...state.extras.values()].map((x) => x.label);

      const zoneCost = [...state.zones.values()].reduce((sum, z) => sum + z.price, 0);
      const extraCost = [...state.extras.values()].reduce((sum, x) => sum + x.price, 0);
      const total = Math.round((BASE + zoneCost) * state.lengthMultiplier + extraCost);

      // "Sensory load" is a gentle guide, not a score: more zones + more
      // time means a bigger day for a small nervous system.
      const load = Math.min(100, Math.round(state.zones.size * 22 + (state.length / 90) * 34));

      if (outAge) outAge.textContent = state.ageLabel || '—';
      if (outZones) outZones.textContent = zoneNames.length ? zoneNames.join(', ') : 'Pick at least one';
      if (outLength) outLength.textContent = state.lengthLabel;
      if (outExtras) outExtras.textContent = extraNames.length ? extraNames.join(', ') : 'None';
      if (outPrice) outPrice.textContent = '$' + total;
      if (outMeter) outMeter.style.width = load + '%';

      if (outMeterLabel) {
        outMeterLabel.textContent = load < 38 ? 'Gentle' : load < 70 ? 'Balanced' : 'Big adventure';
      }

      if (outNote) {
        let note;
        if (!state.zones.size) {
          note = 'Choose a zone or two and we will map out the perfect route through the playroom.';
        } else if (load >= 70) {
          note = 'That is a full sensory day. We will build in quiet-corner breaks and keep the lights low between zones.';
        } else if (state.age === '0-12m') {
          note = 'Perfect for the littlest visitors — we will set up floor mats and keep everything within easy reach.';
        } else {
          note = 'A lovely balance. Your facilitator will pace the session around your child on the day.';
        }
        outNote.textContent = note;
      }

      bumpPrice();
    }

    ageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.age = btn.dataset.age;
        state.ageLabel = btn.dataset.label;
        setPressed(ageBtns, btn);
        render();
      });
    });

    zoneBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.zone;
        if (state.zones.has(key)) {
          state.zones.delete(key);
          btn.setAttribute('aria-pressed', 'false');
        } else {
          state.zones.set(key, { label: btn.dataset.label, price: Number(btn.dataset.price) });
          btn.setAttribute('aria-pressed', 'true');
        }
        render();
      });
    });

    lengthBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.length = Number(btn.dataset.length);
        state.lengthMultiplier = Number(btn.dataset.multiplier);
        state.lengthLabel = btn.dataset.label;
        setPressed(lengthBtns, btn);
        render();
      });
    });

    extraBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.extra;
        if (state.extras.has(key)) {
          state.extras.delete(key);
          btn.setAttribute('aria-pressed', 'false');
        } else {
          state.extras.set(key, { label: btn.dataset.label, price: Number(btn.dataset.price) });
          btn.setAttribute('aria-pressed', 'true');
        }
        render();
      });
    });

    // Sensible opening state so the panel never looks empty.
    if (defaultAge) defaultAge.setAttribute('aria-pressed', 'true');
    if (defaultLength) defaultLength.setAttribute('aria-pressed', 'true');
    const defaultZone = root.querySelector('[data-zone][data-default]');
    if (defaultZone) {
      state.zones.set(defaultZone.dataset.zone, {
        label: defaultZone.dataset.label,
        price: Number(defaultZone.dataset.price)
      });
      defaultZone.setAttribute('aria-pressed', 'true');
    }

    render();
  }
})();
