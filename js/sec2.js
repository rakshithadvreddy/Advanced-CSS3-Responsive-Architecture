/* ==========================================================================
   SCRIPT.JS — interactivity for the portfolio
   Sections:
     1. Theme toggle (persisted to localStorage)
     2. Mobile hamburger menu
     3. Smooth scroll + active nav link highlighting
     4. Scroll-to-top button
     5. Skill bar / reveal animations on scroll (IntersectionObserver)
     6. Contact form validation
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. THEME TOGGLE ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const THEME_KEY = 'portfolio-theme';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }

  // Load saved preference, or fall back to the user's OS setting
  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  /* ---------- 2. MOBILE HAMBURGER MENU ---------- */
  const hamburger = document.getElementById('hamburger');
  const mainNav = document.getElementById('main-nav');

  function closeMenu() {
    mainNav.classList.remove('is-open');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
  }

  function toggleMenu() {
    const isOpen = mainNav.classList.toggle('is-open');
    hamburger.classList.toggle('is-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  hamburger.addEventListener('click', toggleMenu);

  // Close the mobile menu whenever a nav link is chosen
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape for keyboard users
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  /* ---------- 3. ACTIVE NAV HIGHLIGHTING ON SCROLL ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active-link', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

  sections.forEach(section => navObserver.observe(section));

  /* ---------- 4. SCROLL-TO-TOP BUTTON ---------- */
  const scrollTopBtn = document.getElementById('scroll-top');

  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('is-visible', window.scrollY > 480);
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 5. SCROLL-REVEAL + SKILL BAR ANIMATION ---------- */
  // Mark elements to animate in as they enter the viewport
  const revealTargets = document.querySelectorAll(
    '.about-grid, .skills-grid, .project-card, .timeline-item, .contact-grid > *'
  );
  revealTargets.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach(el => revealObserver.observe(el));

  // Skill bars fill once the skills grid scrolls into view
  const skillsGrid = document.querySelector('.skills-grid');
  if (skillsGrid) {
    const skillObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    skillObserver.observe(skillsGrid);
  }

  /* ---------- 6. CONTACT FORM VALIDATION ---------- */
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  const validators = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name (at least 2 characters).',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Please enter a valid email address.',
    subject: (v) => v.trim().length >= 3 || 'Please enter a subject (at least 3 characters).',
    message: (v) => v.trim().length >= 10 || 'Your message should be at least 10 characters.'
  };

  function validateField(field) {
    const row = field.closest('.form-row');
    const errorEl = row.querySelector('.form-error');
    const result = validators[field.name](field.value);

    if (result === true) {
      row.classList.remove('has-error');
      errorEl.textContent = '';
      return true;
    } else {
      row.classList.add('has-error');
      errorEl.textContent = result;
      return false;
    }
  }

  // Validate on blur for immediate, non-intrusive feedback
  Object.keys(validators).forEach(name => {
    const field = form.elements[name];
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.closest('.form-row').classList.contains('has-error')) validateField(field);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = Object.keys(validators).map(name => form.elements[name]);
    const allValid = fields.map(validateField).every(Boolean);

    if (!allValid) {
      formStatus.style.color = 'var(--color-danger)';
      formStatus.textContent = 'Please fix the highlighted fields above.';
      return;
    }

    // No backend is wired up here — this simulates a successful send.
    formStatus.style.color = 'var(--color-accent-2)';
    formStatus.textContent = `Thanks! Your message has been queued to send — I'll reply soon.`;
    form.reset();
  });

});