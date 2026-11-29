/**
 * Max Voets Coffee Roasting Ltd. — Interactive Scripts & Neon DB Telemetry
 */

(function () {
  'use strict';

  // 1. Theme Management (Dark / Light)
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const THEME_KEY = 'voets_theme';

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  }

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    if (themeBtn) {
      themeBtn.textContent = theme === 'light' ? '🌙' : '☀️';
      themeBtn.setAttribute(
        'aria-label',
        theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'
      );
    }
  }

  applyTheme(getPreferredTheme());

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // 2. Mobile Navigation Toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // 3. Coffee Collection Filter Tabs
  const filterTabs = document.querySelectorAll('.filter-tab');
  const coffeeCards = document.querySelectorAll('.coffee-card');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter');
      filterTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      coffeeCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 4. Interactive Wholesale & Custom Roast Estimator
  const roastLineEl = document.getElementById('est-roast');
  const volumeEl = document.getElementById('est-volume');
  const grindEl = document.getElementById('est-grind');
  const equipEl = document.getElementById('est-equipment');
  const priceDisplay = document.getElementById('est-price-value');
  const breakdownDisplay = document.getElementById('est-breakdown');
  const isFr = (htmlEl.getAttribute('lang') || 'en').toLowerCase().startsWith('fr');

  const ROAST_RATES = {
    house: 13.5,
    single: 15.75,
    organic: 16.5,
    flavoured: 14.5,
    green: 9.75
  };

  function updateEstimate() {
    if (!roastLineEl || !volumeEl || !priceDisplay) return;

    const line = roastLineEl.value;
    const lbs = Math.max(5, parseInt(volumeEl.value, 10) || 25);
    const grind = grindEl ? grindEl.value : 'whole';
    const equip = equipEl ? equipEl.value : 'none';

    let rate = ROAST_RATES[line] || 14.0;
    if (lbs >= 100) rate *= 0.86;
    else if (lbs >= 50) rate *= 0.92;

    const grindFee = grind === 'private-label' ? 1.25 : 0;
    const weeklyBeans = (rate + grindFee) * lbs;

    let equipMonthly = 0;
    if (equip === 'brewer') equipMonthly = 95;
    if (equip === 'espresso') equipMonthly = 240;

    const monthlyTotal = Math.round(weeklyBeans * 4.33 + equipMonthly);
    priceDisplay.textContent = `$${monthlyTotal.toLocaleString()} CAD`;

    if (breakdownDisplay) {
      const rateStr = (rate + grindFee).toFixed(2);
      if (isFr) {
        breakdownDisplay.textContent = `${lbs} lb/sem. à ${rateStr} $/lb · Torréfié sur commande et expédié sous 24 h${
          equipMonthly > 0 ? ` + forfait équipement (${equipMonthly} $/mois)` : ''
        }`;
      } else {
        breakdownDisplay.textContent = `${lbs} lbs/week at $${rateStr}/lb · Roasted to order & shipped within 24 hrs${
          equipMonthly > 0 ? ` + equipment plan ($${equipMonthly}/mo)` : ''
        }`;
      }
    }
  }

  [roastLineEl, volumeEl, grindEl, equipEl].forEach((el) => {
    if (el) el.addEventListener('change', updateEstimate);
    if (el && el.type === 'number') el.addEventListener('input', updateEstimate);
  });
  updateEstimate();

  // 5. Quote / Contact Form Feedback
  const quoteForm = document.getElementById('quote-form');
  const formStatus = document.getElementById('form-status');
  if (quoteForm && formStatus) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formStatus.style.display = 'block';
      formStatus.textContent = isFr
        ? 'Merci ! Votre demande a été préparée. Pour un traitement immédiat, appelez notre torréfaction au (250) 549-2711 ou écrivez à info@voetscoffee.com.'
        : 'Thank you! Your wholesale & custom roast inquiry is ready. For immediate service, call our Vernon roastery at (250) 549-2711 or email info@voetscoffee.com.';
      quoteForm.reset();
      updateEstimate();
    });
  }

  // 6. Neon DB Client-Side Telemetry (page_access_logs)
  async function logPageAccessToNeon() {
    if (!window.NEON_CONFIG || !window.NEON_CONFIG.DATABASE_URL) return;
    const dbUrl = window.NEON_CONFIG.DATABASE_URL;

    let endpointHost = '';
    try {
      endpointHost = new URL(dbUrl).hostname;
    } catch (e) {
      return;
    }
    if (!endpointHost) return;

    let ipAddress = '0.0.0.0';
    try {
      const ipRes = await fetch('https://api.ipify.org?format=json');
      if (ipRes.ok) {
        const ipJson = await ipRes.json();
        if (ipJson && ipJson.ip) ipAddress = ipJson.ip;
      }
    } catch (e) {
      // Fallback if IP lookup is blocked
    }

    const accessTime = new Date().toISOString();
    const domainUrl = window.location.href;
    const userAgent = navigator.userAgent || 'Browser';
    const referrer = document.referrer || '';
    const language = htmlEl.getAttribute('lang') || navigator.language || 'en';
    const theme = htmlEl.getAttribute('data-theme') || 'dark';
    const screenRes = `${window.screen.width}x${window.screen.height}`;

    const esc = (v) => String(v).replace(/'/g, "''");
    const query = `INSERT INTO page_access_logs (access_time, ip_address, domain_url, user_agent, referrer, language, theme, screen_resolution) VALUES ('${esc(accessTime)}', '${esc(ipAddress)}', '${esc(domainUrl)}', '${esc(userAgent)}', '${esc(referrer)}', '${esc(language)}', '${esc(theme)}', '${esc(screenRes)}');`;

    try {
      await fetch(`https://${endpointHost}/sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Neon-Connection-String': dbUrl
        },
        body: JSON.stringify({ query }),
        keepalive: true
      });
    } catch (e) {
      // Silent fail on client telemetry
    }
  }

  if (document.readyState === 'complete') {
    logPageAccessToNeon();
  } else {
    window.addEventListener('load', logPageAccessToNeon);
  }
})();
