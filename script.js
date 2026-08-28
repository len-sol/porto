(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------------------
     Footer year
  ----------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* -----------------------------------------------------
     Terminal typewriter
     Queries typed against Ignatius's own profile — the
     hero's signature element.
  ----------------------------------------------------- */
  const terminalLines = [
    { prompt: 'whoami', output: 'Ignatius Valentino Kurniawan, S.Kom' },
    { prompt: 'SELECT role FROM career;', output: 'Database Administrator' },
    { prompt: 'SELECT focus FROM career;', output: 'Quality Assurance · Data Analysis · Blockchain Dev' },
    { prompt: 'SELECT status;', output: 'Fresh Graduate, Cum Laude — open to opportunities' }
  ];

  const terminalBody = document.getElementById('terminalBody');

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function typeInto(el, text, speed) {
    for (let i = 0; i < text.length; i++) {
      el.textContent += text[i];
      // eslint-disable-next-line no-await-in-loop
      await sleep(speed);
    }
  }

  async function runTerminal() {
    if (!terminalBody) return;

    if (prefersReducedMotion) {
      terminalBody.innerHTML = terminalLines
        .map(
          (line) => `
          <div class="term-line">
            <span class="term-line__prompt">${line.prompt}</span>
            <span class="term-line__output">${line.output}</span>
          </div>`
        )
        .join('');
      return;
    }

    for (const line of terminalLines) {
      const wrap = document.createElement('div');
      wrap.className = 'term-line';

      const promptEl = document.createElement('span');
      promptEl.className = 'term-line__prompt';
      wrap.appendChild(promptEl);

      const outputEl = document.createElement('span');
      outputEl.className = 'term-line__output';
      wrap.appendChild(outputEl);

      terminalBody.appendChild(wrap);

      // eslint-disable-next-line no-await-in-loop
      await typeInto(promptEl, line.prompt, 28);
      // eslint-disable-next-line no-await-in-loop
      await sleep(180);
      // eslint-disable-next-line no-await-in-loop
      await typeInto(outputEl, line.output, 14);
      // eslint-disable-next-line no-await-in-loop
      await sleep(320);
    }

    const cursor = document.createElement('span');
    cursor.className = 'term-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    terminalBody.appendChild(cursor);
  }

  runTerminal();

  /* -----------------------------------------------------
     Scroll reveal
  ----------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* -----------------------------------------------------
     Header elevation on scroll (single rAF-batched listener)
  ----------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  let ticking = false;

  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateHeader();

  /* -----------------------------------------------------
     Mobile nav toggle
  ----------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  function closeNav() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('.nav__link').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* -----------------------------------------------------
     Active nav link highlighting
  ----------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = `#${entry.target.id}`;
          const link = navLinks.find((l) => l.getAttribute('href') === id);
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach((l) => l.classList.remove('is-active'));
            link.classList.add('is-active');
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

  /* -----------------------------------------------------
     Copy to clipboard (email / phone tiles)
  ----------------------------------------------------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 1800);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    document.body.removeChild(helper);
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-label') || 'Value';
      try {
        await copyText(value);
        showToast(`${label} copied`);
      } catch (err) {
        showToast(`Copy failed — ${value}`);
      }
    });
  });
})();
