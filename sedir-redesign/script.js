/**
 * SEDIR, s. r. o. — Interactive Controls, Theme Persistence, Portfolio Filter & Neon Telemetry
 */
(function () {
  const THEME_KEY = 'sedir_theme';
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');

  // 1. Theme Initialization & Persistence
  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.textContent = theme === 'light' ? '🌙' : '☀️';
      themeBtn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const initialTheme = savedTheme || (prefersLight ? 'light' : 'dark');
  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = htmlEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  // 2. Mobile Navigation Toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // 3. Portfolio Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        projectCards.forEach(card => {
          const cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }

  // 4. Inquiry Form Handling
  const contactForm = document.getElementById('sedir-contact-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.querySelector('[name="name"]')?.value.trim();
      const email = contactForm.querySelector('[name="email"]')?.value.trim();
      if (!name || !email) return;

      const msg = contactForm.getAttribute('data-success-msg') ||
        'Ďakujeme za dopyt! Náš tím SEDIR, s. r. o. vás bude čoskoro kontaktovať.';
      formStatus.textContent = msg;
      formStatus.className = 'form-status success';
      contactForm.reset();
    });
  }

  // 5. Neon DB Serverless Telemetry (page_access_logs)
  async function sendNeonTelemetry() {
    if (!window.NEON_CONFIG || !window.NEON_CONFIG.DATABASE_URL) return;
    try {
      const connStr = window.NEON_CONFIG.DATABASE_URL;
      const parsed = new URL(connStr);
      const endpointUrl = `https://${parsed.hostname}/sql`;

      const lang = document.documentElement.lang || 'sk';
      const theme = htmlEl.getAttribute('data-theme') || 'dark';
      const domainUrl = window.location.href;
      const referrer = document.referrer || '';
      const ua = navigator.userAgent || '';
      const resolution = `${window.screen.width}x${window.screen.height}`;

      const esc = (s) => String(s).replace(/'/g, "''");
      const query = `
        INSERT INTO page_access_logs (access_time, ip_address, domain_url, user_agent, referrer, language, theme, screen_resolution)
        VALUES (NOW(), 'client-browser', '${esc(domainUrl)}', '${esc(ua)}', '${esc(referrer)}', '${esc(lang)}', '${esc(theme)}', '${esc(resolution)}');
      `;

      await fetch(endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Neon-Connection-String': connStr
        },
        body: JSON.stringify({ query })
      });
    } catch (err) {
      // Silent fallback in browser
    }
  }

  if (document.readyState === 'complete') {
    sendNeonTelemetry();
  } else {
    window.addEventListener('load', sendNeonTelemetry);
  }
})();
