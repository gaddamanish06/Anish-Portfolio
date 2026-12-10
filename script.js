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
  const navMenu = document.getElementById('navMenu');
  const mobileNav = window.matchMedia('(max-width: 860px)');

  function setMobileNav(expanded, restoreFocus = false) {
    const open = mobileNav.matches && expanded;
    if (!open && mobileNav.matches &&
        (restoreFocus || navMenu.contains(document.activeElement))) {
      navToggle.focus({ preventScroll: true });
    }
    navMenu.inert = mobileNav.matches && !open;
    navMenu.classList.toggle('open', open);
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    if (open) navMenu.querySelector('a').focus({ preventScroll: true });
  }

  function navIsOpen() {
    return navToggle.getAttribute('aria-expanded') === 'true';
  }

  setMobileNav(false);
  mobileNav.addEventListener('change', () => setMobileNav(false));
  navToggle.addEventListener('click', () => setMobileNav(!navIsOpen()));
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (!navIsOpen()) return;
      const destination = document.getElementById(link.dataset.section);
      if (destination && !destination.hasAttribute('tabindex')) {
        destination.tabIndex = -1;
        destination.addEventListener('blur', () => destination.removeAttribute('tabindex'), { once: true });
      }
      destination?.focus({ preventScroll: true });
      setMobileNav(false);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navIsOpen()) {
      event.preventDefault();
      setMobileNav(false, true);
    }
  });
  document.addEventListener('click', event => {
    if (navIsOpen() && !navMenu.contains(event.target) && !navToggle.contains(event.target)) {
      setMobileNav(false);
    }
  });

  /* ---------- Back to top ---------- */
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Role Cycler (Hero) ---------- */
  const roleCycleEl = document.getElementById('roleCycle');
  const roles = ['Python Developer', 'AI/ML Developer', 'Backend Developer', 'Full-Stack Developer'];
  let roleIndex = 0;

  function cycleRoles() {
    roleIndex = (roleIndex + 1) % roles.length;
    roleCycleEl.style.transform = 'translateY(-3px)';
    setTimeout(() => {
      roleCycleEl.textContent = roles[roleIndex];
      roleCycleEl.style.transform = 'translateY(0)';
    }, 280);
  }
  roleCycleEl.style.transition = 'transform 0.28s ease';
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
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    let animation;

    btn.addEventListener('click', () => {
      const nextOpen = btn.getAttribute('aria-expanded') !== 'true';
      const oldHeight = panel.getBoundingClientRect().height;
      const oldOpacity = panel.hidden ? 0 : Number(getComputedStyle(panel).opacity);
      animation?.cancel();

      if (!nextOpen && panel.contains(document.activeElement)) {
        btn.focus({ preventScroll: true });
      }
      btn.setAttribute('aria-expanded', String(nextOpen));
      btn.childNodes[0].textContent = nextOpen ? 'Hide ' : 'Details ';
      panel.inert = !nextOpen;
      if (nextOpen) panel.hidden = false;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !panel.animate) {
        panel.hidden = !nextOpen;
        return;
      }

      const frame = panel.animate([
        { height: oldHeight + 'px', opacity: oldOpacity, overflow: 'hidden' },
        { height: (nextOpen ? panel.getBoundingClientRect().height : 0) + 'px',
          opacity: nextOpen ? 1 : 0, overflow: 'hidden' }
      ], {
        duration: 320,
        easing: getComputedStyle(panel).getPropertyValue('--ease').trim() || 'ease',
        fill: 'forwards'
      });
      animation = frame;
      frame.onfinish = () => {
        if (animation !== frame) return;
        panel.hidden = !nextOpen;
        animation = undefined;
        frame.cancel();
      };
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

  /* ---------- Contact Form ---------- */
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton.querySelector('[data-submit-label]');
  const fields = ['fName', 'fEmail', 'fSubject', 'fMessage'].map(id => document.getElementById(id));
  const defaultSubmitLabel = submitLabel.textContent;
  let sending = false;
  form.noValidate = true;

  function setError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const row = field.closest('.form-row');
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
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

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    formStatus.textContent = '';
    formStatus.className = 'form-status';

    const [name, email, subject, message] = fields.map(field => field.value.trim());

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
      fields.find(field => field.getAttribute('aria-invalid') === 'true')?.focus();
      return;
    }

    if (form.elements.namedItem('botcheck').checked) {
      formStatus.textContent = 'The message was not sent. Please use the email link to contact me directly.';
      formStatus.classList.add('error');
      return;
    }

    const accessKey = form.elements.namedItem('access_key').value.trim();
    if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      formStatus.textContent = 'The form is not ready yet. Please use the email link to contact me directly.';
      formStatus.classList.add('error');
      return;
    }

    sending = true;
    submitButton.disabled = true;
    submitLabel.textContent = 'Sending…';
    formStatus.textContent = 'Sending your message…';
    fields.forEach(field => { field.readOnly = true; });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: accessKey, name, email, subject, message }),
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result?.success !== true) throw new Error('Unconfirmed submission');

      form.reset();
      formStatus.textContent = 'Thanks! Your message was sent.';
      formStatus.classList.add('success');
    } catch {
      formStatus.textContent = 'Could not confirm your message was sent. Your text is still here. Please use the email link or try again.';
      formStatus.classList.add('error');
    } finally {
      clearTimeout(timeout);
      fields.forEach(field => { field.readOnly = false; });
      submitLabel.textContent = defaultSubmitLabel;
      submitButton.disabled = false;
      sending = false;
    }
  });

  /* Clear individual field errors as the user types */
  fields.forEach(field => {
    field.addEventListener('input', () => setError(field.id, ''));
  });

});
