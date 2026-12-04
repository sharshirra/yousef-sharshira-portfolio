/* Portfolio interactions — vanilla JS, no build step. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const themeButton = $('.theme-toggle');
  const themeMeta = $('meta[name="theme-color"]');
  // localStorage can be unavailable in restrictive browsers / file contexts.
  function getSavedTheme() { try { return localStorage.getItem('ys-theme'); } catch { return null; } }
  function applyTheme(theme, persist = true) {
    const dark = theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    $('.theme-label').textContent = dark ? 'LIGHT' : 'DARK';
    $('.theme-icon').textContent = dark ? '☀' : '◐';
    themeMeta.content = dark ? '#1A0B2E' : '#FBF7FD';
    if (persist) { try { localStorage.setItem('ys-theme', root.dataset.theme); } catch {} }
  }
  applyTheme(getSavedTheme() === 'dark' ? 'dark' : 'light', false);
  themeButton.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  // Responsive navigation, Escape to dismiss, and section indicators.
  const nav = $('#navigation');
  const menu = $('.menu-toggle');
  function setMenu(open, returnFocus = false) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (returnFocus) menu.focus();
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') setMenu(false, true); });
  document.addEventListener('click', (event) => { if (!event.target.closest('.site-header')) setMenu(false); });
  window.matchMedia('(max-width:1000px)').addEventListener('change', () => setMenu(false));
  const navLinks = $$('#navigation a');
  const sections = navLinks.map(link => $(link.hash)).filter(Boolean);
  const topButton = $('.back-top');
  function updateScroll() {
    const offset = $('.site-header').offsetHeight + 90;
    let current = sections[0];
    for (const section of sections) { if (section.getBoundingClientRect().top <= offset) current = section; }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections.at(-1);
    navLinks.forEach(link => { const active = link.hash === `#${current.id}`; link.classList.toggle('active', active); if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
    topButton.hidden = window.scrollY < 600;
  }
  let scrollScheduled = false;
  window.addEventListener('scroll', () => { if (!scrollScheduled) { scrollScheduled = true; requestAnimationFrame(() => { updateScroll(); scrollScheduled = false; }); } }, { passive: true });
  window.addEventListener('resize', updateScroll);
  topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' }));
  updateScroll();

  // Reveal progressively: all content is readable without JS or in reduced-motion mode.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    // Reveal cards individually as they enter the viewport, rather than hiding a whole long grid.
    $$('.cert-grid, .skill-grid, .service-list, .pricing-grid').forEach(group => {
      group.classList.remove('reveal');
      [...group.children].forEach((item, index) => {
        item.classList.add('reveal');
        item.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 55}ms`);
      });
    });
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.08 });
    root.classList.add('js');
    $$('.reveal').forEach(el => observer.observe(el));
    reducedMotion.addEventListener('change', event => {
      if (event.matches) {
        observer.disconnect();
        $$('.reveal').forEach(el => el.classList.add('visible'));
      }
    });
  }
  function animateCount(el) {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const prefix = el.dataset.prefix || '';
    const format = n => prefix + String(n).padStart(2, '0');
    if (reducedMotion.matches) { el.textContent = format(target); return; }
    let start;
    function frame(time) {
      start ??= time;
      const progress = Math.min((time - start) / 850, 1);
      el.textContent = format(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { animateCount(entry.target); counterObserver.unobserve(entry.target); } }), { threshold: .25 });
    $$('.stat-number').forEach(el => counterObserver.observe(el));
  } else $$('.stat-number').forEach(animateCount);

  // EDIT: replace pending href values with actual Behance URLs / CV PDF,
  // then remove data-pending. For external links add target and rel as appropriate.
  const notice = $('#notice');
  let noticeTimer;
  function showNotice(message) {
    $('#notice-text').textContent = message;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 7000);
  }
  $('button', notice).addEventListener('click', () => { notice.hidden = true; clearTimeout(noticeTimer); });
  $$('[data-pending]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    showNotice(`${link.dataset.pending} is not published here yet. Please contact me for details.`);
  }));
  // Service / pricing CTAs prefill the inquiry instead of pretending to book a service.
  const form = $('#contact-form');
  $$('[data-service]').forEach(link => link.addEventListener('click', () => { $('#service').value = link.dataset.service; }));
  $$('[data-plan]').forEach(link => link.addEventListener('click', () => {
    const message = $('#message');
    if (!message.value.trim() || /^I'm interested in the (Starter|Standard|Premium) plan\.\s*$/.test(message.value)) message.value = `I'm interested in the ${link.dataset.plan} plan.\n`;
    if (link.dataset.budget) $('#budget').value = link.dataset.budget;
  }));
  // Front-end-only form: opens a local email draft. For direct submissions,
  // replace this handler with an actual Formspree/EmailJS integration.
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const name = String(fields.get('name')).trim();
    const message = String(fields.get('message')).trim();
    if (!name || !message) { showNotice('Please enter your name and a message.'); return; }
    const subject = `Portfolio inquiry — ${fields.get('service')}`;
    const body = `Name: ${name}\nEmail: ${fields.get('email')}\nService: ${fields.get('service')}\nBudget: ${fields.get('budget') || 'Not specified'}\n\n${message}`;
    const status = $('#form-status');
    status.textContent = 'Your email draft is ready to open. If no email app opens, contact me directly using the email or WhatsApp link.';
    status.hidden = false;
    window.location.href = `mailto:sharsheraw@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  $('#year').textContent = new Date().getFullYear();
})();
