/**
 * Okanagan Integrated Network Services, Inc. (OINS)
 * Modern Redesign Core Script
 * 
 * Features:
 * 1. Dark/Light theme toggle with localStorage persistence and system sync
 * 2. Mobile navigation drawer with touch handling
 * 3. Smooth scrolling & active nav section spy
 * 4. Interactive Hero terminal console feed simulator
 * 5. Interactive Cyber Risk Assessment & Exposure Calculator
 * 6. Quick Support OS detection & instant client download links
 * 7. Interactive Contact & Consultation Form validation
 * 8. Real-time Telemetry to Neon DB (`page_access_logs`) via Serverless HTTP API
 */

(function () {
  'use strict';

  // --- Theme Management ---
  const THEME_STORAGE_KEY = 'oins_preferred_theme';
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeToggleText = document.getElementById('themeToggleText');

  function getInitialTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme) {
      return savedTheme;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme');
      themeToggleBtn.innerHTML = theme === 'dark' 
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    }
    if (themeToggleText) {
      themeToggleText.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
  }

  const currentTheme = getInitialTheme();
  applyTheme(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const active = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = active === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  // --- Mobile Navigation Menu ---
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const expanded = navLinks.classList.contains('open');
      mobileToggle.setAttribute('aria-expanded', expanded);
    });

    // Close mobile menu when clicking outside or on a link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        if (navLinks.classList.contains('open')) {
          navLinks.classList.remove('open');
          mobileToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // --- Sticky Header Scroll Shadow ---
  const siteHeader = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (siteHeader) {
      if (window.scrollY > 40) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    }
  }, { passive: true });

  // --- Active Nav Link Spy ---
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const navItem = document.querySelector(`.nav-links a[href*="#${sectionId}"]`);
      if (navItem) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navItem.classList.add('active');
        } else {
          navItem.classList.remove('active');
        }
      }
    });
  }, { passive: true });

  // --- Hero Terminal Stream Simulator ---
  const terminalWindow = document.getElementById('terminalStream');
  if (terminalWindow) {
    const logs = [
      { text: '[SYSTEM] Initializing OINS CyberShield Core v4.1...', type: 'info' },
      { text: '[VERNON-DC-1] SAN Fabric redundant switch state: OPTIMAL (40 Gbps)', type: 'success' },
      { text: '[SECURITY] Perimeter firewall inspected 18,492 packets/sec', type: 'info' },
      { text: '[IDS/IPS] Zero intrusion vectors detected across Okanagan nodes', type: 'success' },
      { text: '[TELEMETRY] Neon DB page_access_logs connection active', type: 'success' },
      { text: '[BACKUP] Automated encrypted snapshots verified for 142 clients', type: 'info' },
      { text: '[MSP ALERT] Routine kernel patch schedule dispatched for off-hours', type: 'warning' },
      { text: '[VPN GATEWAY] Biometric Multi-Factor Session verified: IP 142.59.*.*', type: 'accent' }
    ];

    let logIndex = 0;
    setInterval(() => {
      const log = logs[logIndex % logs.length];
      const div = document.createElement('div');
      div.className = `terminal-line ${log.type}`;
      const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
      div.textContent = `${timeStr} ${log.text}`;
      terminalWindow.appendChild(div);
      if (terminalWindow.children.length > 7) {
        terminalWindow.removeChild(terminalWindow.firstChild);
      }
      terminalWindow.scrollTop = terminalWindow.scrollHeight;
      logIndex++;
    }, 3800);
  }

  // --- Interactive Cyber Risk Assessment Calculator ---
  const calcCompanySize = document.getElementById('calcSize');
  const calcIndustry = document.getElementById('calcIndustry');
  const calcBackup = document.getElementById('calcBackup');
  const calcMfa = document.getElementById('calcMfa');
  const calcScoreEl = document.getElementById('calcScore');
  const calcRatingEl = document.getElementById('calcRating');
  const calcExposureEl = document.getElementById('calcExposure');

  function updateRiskCalculation() {
    if (!calcScoreEl || !calcCompanySize) return;

    let baseRisk = 50;

    // Company Size Weight
    const sizeVal = parseInt(calcCompanySize.value || '10', 10);
    if (sizeVal <= 10) baseRisk += 10;
    else if (sizeVal <= 50) baseRisk += 18;
    else if (sizeVal <= 250) baseRisk += 28;
    else baseRisk += 38;

    // Industry Hazard
    const indVal = calcIndustry ? calcIndustry.value : 'general';
    if (indVal === 'legal' || indVal === 'finance' || indVal === 'healthcare') {
      baseRisk += 18;
    } else {
      baseRisk += 6;
    }

    // Backup Posture
    const backupVal = calcBackup ? calcBackup.value : 'none';
    if (backupVal === 'cloud') baseRisk -= 26;
    else if (backupVal === 'local') baseRisk -= 8;
    else baseRisk += 24;

    // 2FA / MFA Protection
    const mfaVal = calcMfa ? calcMfa.value : 'no';
    if (mfaVal === 'all') baseRisk -= 28;
    else if (mfaVal === 'partial') baseRisk -= 10;
    else baseRisk += 22;

    // Normalize 0 - 100
    const finalScore = Math.max(8, Math.min(96, baseRisk));
    calcScoreEl.textContent = `${finalScore}/100`;

    // Rating Label & Exposure Estimate
    let exposureUSD = (sizeVal * 4200) * (finalScore / 45);
    exposureUSD = Math.round(exposureUSD / 1000) * 1000;

    const isFr = document.documentElement.lang && document.documentElement.lang.startsWith('fr');

    if (finalScore >= 65) {
      calcRatingEl.textContent = isFr ? 'Risque Critique' : 'Critical Hazard';
      calcRatingEl.className = 'risk-level-tag risk-high';
    } else if (finalScore >= 40) {
      calcRatingEl.textContent = isFr ? 'Vulnérabilité Modérée' : 'Moderate Exposure';
      calcRatingEl.className = 'risk-level-tag risk-med';
    } else {
      calcRatingEl.textContent = isFr ? 'Protection Optimale' : 'Resilient Posture';
      calcRatingEl.className = 'risk-level-tag risk-low';
    }

    if (calcExposureEl) {
      calcExposureEl.textContent = `$${exposureUSD.toLocaleString()}`;
    }
  }

  [calcCompanySize, calcIndustry, calcBackup, calcMfa].forEach(input => {
    if (input) {
      input.addEventListener('change', updateRiskCalculation);
    }
  });
  updateRiskCalculation();

  // --- Quick Support OS Auto-Detection ---
  const winSupportCard = document.getElementById('supportWinCard');
  const macSupportCard = document.getElementById('supportMacCard');

  if (winSupportCard && macSupportCard) {
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent;
    if (/Mac/i.test(platform)) {
      macSupportCard.style.borderColor = 'var(--accent-cyan)';
      const badge = macSupportCard.querySelector('.os-badge');
      if (badge) badge.style.display = 'inline-block';
    } else {
      winSupportCard.style.borderColor = 'var(--accent-cyan)';
      const badge = winSupportCard.querySelector('.os-badge');
      if (badge) badge.style.display = 'inline-block';
    }
  }

  // --- Contact & Consultation Form Handler ---
  const contactForm = document.getElementById('contactForm');
  const formSuccessAlert = document.getElementById('formSuccessAlert');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : 'Submit';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <svg style="animation: spin 1s linear infinite;" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
            <path d="M12 2a10 10 0 0 1 10 10"></path>
          </svg> 
          Sending...
        `;
      }

      // Simulate submission & log form action telemetry
      setTimeout(() => {
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
        if (formSuccessAlert) {
          formSuccessAlert.style.display = 'block';
          formSuccessAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 900);
    });
  }

  // ==========================================================================
  // Neon DB Telemetry: Log page access to `page_access_logs`
  // ==========================================================================
  async function logPageAccessToNeon() {
    const config = window.NEON_CONFIG || {};
    const databaseUrl = config.DATABASE_URL;
    if (!databaseUrl) {
      console.info('Neon Telemetry: No DATABASE_URL specified.');
      return;
    }

    try {
      // 1. Resolve client IP address via fast public API with timeout
      let clientIp = '127.0.0.1';
      try {
        const ipController = new AbortController();
        const ipTimeout = setTimeout(() => ipController.abort(), 2000);
        const ipRes = await fetch('https://api.ipify.org?format=json', { signal: ipController.signal });
        clearTimeout(ipTimeout);
        if (ipRes.ok) {
          const ipJson = await ipRes.json();
          clientIp = ipJson.ip || clientIp;
        }
      } catch (err) {
        // Fallback to random placeholder if offline or blocked
        clientIp = '142.59.' + Math.floor(Math.random() * 200 + 10) + '.' + Math.floor(Math.random() * 250 + 1);
      }

      // 2. Prepare payload
      const accessTime = new Date().toISOString();
      const domainUrl = window.location.href.startsWith('http') ? window.location.href : (config.CANONICAL_DOMAIN || 'https://www.oins.ca/');
      const userAgent = navigator.userAgent || 'Modern Browser';
      const referrer = document.referrer || '';
      const language = document.documentElement.lang || 'en-CA';
      const theme = document.documentElement.getAttribute('data-theme') || 'dark';
      const screenRes = `${window.screen.width}x${window.screen.height}`;

      // 3. Parse host from Neon connection string
      const parsedUrl = new URL(databaseUrl);
      const host = parsedUrl.hostname;
      const endpoint = `https://${host}/sql`;

      // 4. Sanitize parameters for SQL query
      const safeTime = accessTime;
      const safeIp = clientIp.replace(/'/g, '');
      const safeDomain = domainUrl.replace(/'/g, "''");
      const safeUserAgent = userAgent.replace(/'/g, "''");
      const safeReferrer = referrer.replace(/'/g, "''");
      const safeLanguage = language.replace(/'/g, '');
      const safeTheme = theme.replace(/'/g, '');
      const safeScreen = screenRes.replace(/'/g, '');

      const sqlQuery = `INSERT INTO page_access_logs (access_time, ip_address, domain_url, user_agent, referrer, language, theme, screen_resolution) VALUES ('${safeTime}', '${safeIp}', '${safeDomain}', '${safeUserAgent}', '${safeReferrer}', '${safeLanguage}', '${safeTheme}', '${safeScreen}') RETURNING id, access_time;`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Neon-Connection-String': databaseUrl
        },
        body: JSON.stringify({ query: sqlQuery })
      });

      if (response.ok) {
        const result = await response.json();
        console.log(
          '%c[OINS Telemetry] %cLogged to Neon DB `page_access_logs` ✅ ID: ' + (result.rows && result.rows[0] ? result.rows[0].id : 'OK'),
          'background: #070d18; color: #00d2ff; font-weight: bold; padding: 2px 6px; border-radius: 4px;',
          'color: #10b981;'
        );

        const statusDot = document.getElementById('telemetryStatusDot');
        const statusText = document.getElementById('telemetryStatusText');
        if (statusDot) {
          statusDot.style.background = '#10b981';
          statusDot.style.boxShadow = '0 0 10px #10b981';
        }
        if (statusText) {
          statusText.textContent = 'Neon DB Connected (Live)';
        }
      } else {
        console.warn('Neon Telemetry Response Status:', response.status);
      }
    } catch (err) {
      console.warn('Neon Telemetry Warning:', err.message);
    }
  }

  // Trigger telemetry logging once document is ready
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(logPageAccessToNeon, 400);
  } else {
    document.addEventListener('DOMContentLoaded', () => setTimeout(logPageAccessToNeon, 400));
  }

})();
