/* ============================================
   Anish Gaddam — Portfolio
   Vanilla JS interactions
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme Toggle (light / dark) ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    const isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#0B1120' : '#0F172A');
  }

  let savedTheme = null;
  try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ---------- Scroll Progress ---------- */
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = percent + '%';
  }

  /* ---------- Navbar scroll state + active link ---------- */
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main .section, header.hero, .cta-section');
  const backToTop = document.getElementById('backToTop');

  function updateNavOnScroll() {
    if (window.scrollY > 30) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');

    if (window.scrollY > 500) backToTop.classList.add('show');
    else backToTop.classList.remove('show');

    let current = 'home';
    sections.forEach(sec => {
      if (!sec.id) return;
      const top = sec.offsetTop - 140;
      if (window.scrollY >= top) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }

  window.addEventListener('scroll', () => {
    updateScrollProgress();
    updateNavOnScroll();
  }, { passive: true });

  updateScrollProgress();
  updateNavOnScroll();

  /* ---------- Mobile Nav Toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinksEl = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    const open = navLinksEl.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinksEl.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navLinksEl.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Back to top ---------- */
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Role Cycler (Hero) ---------- */
  const roleCycleEl = document.getElementById('roleCycle');
  const roles = ['AI Engineer', 'Machine Learning Developer', 'Python Developer', 'Problem Solver'];
  let roleIndex = 0;

  function cycleRoles() {
    roleIndex = (roleIndex + 1) % roles.length;
    roleCycleEl.style.opacity = '0';
    setTimeout(() => {
      roleCycleEl.textContent = roles[roleIndex];
      roleCycleEl.style.opacity = '1';
    }, 280);
  }
  roleCycleEl.style.transition = 'opacity 0.28s ease';
  if (!prefersReducedMotion) {
    setInterval(cycleRoles, 2600);
  }

  /* ---------- Scroll Reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('in-view'), i * 60);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- Project Expandable Details ---------- */
  document.querySelectorAll('.project-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const panel = document.getElementById(targetId);
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      if (isOpen) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
        requestAnimationFrame(() => {
          panel.style.maxHeight = '0px';
          panel.style.opacity = '0';
        });
        btn.setAttribute('aria-expanded', 'false');
        btn.childNodes[0].textContent = 'Details ';
        setTimeout(() => { panel.hidden = true; }, 320);
      } else {
        panel.hidden = false;
        panel.style.maxHeight = '0px';
        panel.style.opacity = '0';
        panel.style.overflow = 'hidden';
        panel.style.transition = 'max-height 0.4s var(--ease, ease), opacity 0.4s ease';
        requestAnimationFrame(() => {
          panel.style.maxHeight = panel.scrollHeight + 'px';
          panel.style.opacity = '1';
        });
        btn.setAttribute('aria-expanded', 'true');
        btn.childNodes[0].textContent = 'Hide ';
        setTimeout(() => { panel.style.maxHeight = 'none'; }, 420);
      }
    });
  });

  /* ---------- Ripple Effect on Buttons ---------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      if (btn.hasAttribute('disabled')) return;
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------- Contact Form Validation ---------- */
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  function setError(fieldId, message) {
    const row = document.getElementById(fieldId).closest('.form-row');
    const errEl = document.getElementById('err-' + fieldId.replace('f', '').toLowerCase());
    if (message) {
      row.classList.add('has-error');
      if (errEl) errEl.textContent = message;
    } else {
      row.classList.remove('has-error');
      if (errEl) errEl.textContent = '';
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    formStatus.textContent = '';
    formStatus.className = 'form-status';

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    let valid = true;

    if (!name) { setError('fName', 'Please enter your name.'); valid = false; }
    else setError('fName', '');

    if (!email) { setError('fEmail', 'Please enter your email.'); valid = false; }
    else if (!isValidEmail(email)) { setError('fEmail', 'Please enter a valid email address.'); valid = false; }
    else setError('fEmail', '');

    if (!subject) { setError('fSubject', 'Please enter a subject.'); valid = false; }
    else setError('fSubject', '');

    if (!message) { setError('fMessage', 'Please write a message.'); valid = false; }
    else if (message.length < 10) { setError('fMessage', 'Message should be at least 10 characters.'); valid = false; }
    else setError('fMessage', '');

    if (!valid) {
      formStatus.textContent = 'Please fix the errors above and try again.';
      formStatus.classList.add('error');
      return;
    }

    /* No backend wired up yet — this is where an API call would go.
       Example:
       fetch('/api/contact', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ name, email, subject, message })
       });
    */

    formStatus.textContent = 'Thanks — your message has been noted. I\'ll get back to you soon.';
    formStatus.classList.add('success');
    form.reset();
  });

  /* Clear individual field errors as the user types */
  ['fName', 'fEmail', 'fSubject', 'fMessage'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => setError(id, ''));
  });

});
