/* =========================================================
   پویا تدبیر کارآمد — Interactions
   Vanilla JS: menu, tabs, scroll, reveal, counters, forms
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Icons: fall back to inline SVG if the Material font never loads ---------- */
(function icons() {
  const glyphs = [
    ...$$('.material-symbols-outlined'),
    ...$$('[class*="material-symbols"]')
  ];
  if (!glyphs.length) return;
  // If the Material Symbols font is available, the <span> text already renders as a glyph — do nothing.
  setTimeout(() => {
    if (typeof document.fonts !== 'undefined' &&
        [...document.fonts].some(f => /material symbols/i.test(f.family))) return;
    // Replace with a neutral inline SVG so layout stays intact.
    glyphs.forEach(el => {
      if (el.dataset.iconized) return;
      el.dataset.iconized = '1';
      el.textContent = '';
      el.setAttribute('role', 'img');
      el.innerHTML = '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg>';
    });
  }, 1500);
})();

/* ---------- Mobile menu ---------- */
(function menu() {
  const btn = $('#mobileToggle');
  const panel = $('#navMenu');
  if (!btn || !panel) return;
  btn.addEventListener('click', () => {
    const open = panel.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });
  // close when a link is clicked
  $$('#navMenu a').forEach(a => a.addEventListener('click', () => {
    panel.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false');
  }));
})();

/* ---------- Header shadow on scroll + to-top ---------- */
(function header() {
  const header = $('#siteHeader');
  const toTop = $('#to-top');
  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
    if (toTop) toTop.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ---------- Contact quick menu (header dropdown) ---------- */
(function contactMenu() {
  const root = $('#contactMenu');
  const trigger = $('#contactMenuTrigger');
  if (!root || !trigger) return;
  const setOpen = open => {
    root.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
  };
  trigger.addEventListener('click', e => {
    e.stopPropagation();
    setOpen(!root.classList.contains('is-open'));
  });
  document.addEventListener('click', e => { if (!root.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('scroll', () => { if (root.classList.contains('is-open')) setOpen(false); }, { passive: true });
  window.addEventListener('resize', () => setOpen(false));
  $$('.contact-menu__item', root).forEach(a => a.addEventListener('click', () => setOpen(false)));
})();

/* ---------- Hide floating widgets while the footer is visible ---------- */
(function footerWidgets() {
  const footer = $('.site-footer');
  const widgets = $$('.floating-dock, .floating-currency');
  if (!footer || !widgets.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => widgets.forEach(w => w.classList.toggle('is-hidden', e.isIntersecting)));
  }, { threshold: 0.04 });
  io.observe(footer);
})();

/* ---------- Dropdowns (touch / mobile) ---------- */
(function dropdowns() {
  const items = $$('.nav-item.has-dropdown');
  items.forEach(item => {
    const trigger = item.querySelector('.nav-link');
    trigger?.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        items.forEach(other => { if (other !== item) other.classList.remove('is-open'); });
        item.classList.toggle('is-open');
      }
    });
  });
})();

/* ---------- Search drawer ---------- */
(function search() {
  const trigger = $('#searchTrigger');
  const drawer = $('#searchDrawer');
  const close = $('#searchClose');
  if (!trigger || !drawer) return;
  trigger.addEventListener('click', () => {
    const open = drawer.classList.toggle('is-open');
    if (open) drawer.querySelector('input')?.focus();
  });
  close?.addEventListener('click', () => drawer.classList.remove('is-open'));
  drawer.addEventListener('click', e => { if (e.target === drawer) drawer.classList.remove('is-open'); });
})();

/* ---------- Scroll-spy: highlight active nav link ---------- */
(function spy() {
  const links = $$('.nav-link');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const map = {};
  links.forEach(l => { const id = l.getAttribute('href')?.replace('#',''); if (id) map[id] = l; });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const link = map[e.target.id];
        if (link) link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(map).forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
})();

/* ---------- Reveal on scroll ---------- */
(function reveal() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('section .container').forEach(c => c.classList.add('reveal'));
  $$('section .container').forEach(c => io.observe(c));
})();

/* ---------- Counters (Persian numerals) ---------- */
(function counters() {
  const toFa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const els = $$('[data-count]');
  if (!els.length) return;
  const run = el => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const prefix = el.dataset.prefix || '';
    const dur = 1200; const start = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + toFa(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => { if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.5 });
  els.forEach(el => io.observe(el));
})();

/* ---------- Forms (contact) ---------- */
function wireForm(formId, noteSel) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const note = noteSel ? document.querySelector(noteSel) : null;
    let ok = true;
    $$('input[required], select[required], textarea[required]', form).forEach(f => {
      f.classList.remove('err');
      const bad = f.type === 'email' ? /\S+@\S+\.\S+/.test(f.value) ? false : true : !f.value.trim();
      if (bad) { f.classList.add('err'); ok = false; }
    });
    if (!ok) {
      if (note) { note.textContent = 'لطفاً فیلدهای الزامی را تکمیل کنید.'; note.classList.add('bad'); }
      return;
    }
    if (note) {
      note.classList.remove('bad');
      note.textContent = 'درخواست شما با موفقیت ثبت شد. تیم ما به‌زودی با شما تماس خواهد گرفت.';
    }
    form.reset();
  });
}
wireForm('contact-form', '#form-note');

/* ---------- Journal article reader ---------- */
(function articles() {
  const dialog = $('#article-reader');
  const content = $('#article-reader-content');
  const close = $('.article-reader-close', dialog || document);
  if (!dialog || !content || !close) return;
  let opener = null;
  $$('#news [data-article]').forEach(button => {
    button.addEventListener('click', () => {
      const template = document.getElementById(button.dataset.article);
      if (!template || dialog.open) return;
      content.replaceChildren(template.content.cloneNode(true));
      const title = $('h2', content);
      if (title) title.id = 'article-reader-title';
      opener = button;
      opener.focus({ preventScroll: true });
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    content.replaceChildren();
  });
})();

/* ---------- Smooth in-page anchor with sticky-header offset ---------- */
(function anchors() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length <= 1) return;
      const el = document.getElementById(id.replace('#', ''));
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', id);
      }
    });
  });
})();

/* ---------- Overlapping features bar: stagger reveal ---------- */
(function featuresReveal() {
  const items = $$('.feature-item');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        items.forEach((item, i) => setTimeout(() => item.classList.add('is-visible'), i * 90));
        obs.disconnect();
      }
    });
  }, { threshold: 0.15 });
  io.observe(items[0]);
})();
