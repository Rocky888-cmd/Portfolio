(function () {
  'use strict';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menuToggle');
  var nav = document.getElementById('nav');
  function closeMenu() {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Highlight current section in the menu ---------- */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { obs.observe(s); });
  }

  /* ---------- Typing effect for professional titles ---------- */
  var typed = document.getElementById('typed');
  var roles = (typed.getAttribute('data-roles') || '').split('|').filter(Boolean);
  if (reduceMotion) {
    typed.textContent = roles[0] || '';
  } else if (roles.length < 2) {
    var once = roles[0] || '', n = 0;
    (function typeOnce() {
      typed.textContent = once.slice(0, n++);
      if (n <= once.length) setTimeout(typeOnce, 90);
    })();
  } else {
    var r = 0, c = 0, deleting = false;
    (function tick() {
      var word = roles[r];
      typed.textContent = word.slice(0, c);
      var delay = deleting ? 40 : 85;
      if (!deleting && c === word.length) { deleting = true; delay = 1500; }
      else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
      else { c += deleting ? -1 : 1; }
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Skills accordion ---------- */
  document.querySelectorAll('.skill-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      document.getElementById(btn.getAttribute('aria-controls')).hidden = open;
    });
  });

  /* ---------- Project details dialog ---------- */
  var dlg = document.getElementById('workDialog');
  document.querySelectorAll('.open-work').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var d = btn.closest('.work').dataset;
      document.getElementById('dTitle').textContent = d.title;
      document.getElementById('dMeta').textContent = d.year + ' · ' + d.tools;
      document.getElementById('dDesc').textContent = d.desc;
      document.getElementById('dRole').textContent = d.role;
      var wrap = document.getElementById('dLinkWrap');
      if (d.link) { document.getElementById('dLink').href = d.link; wrap.hidden = false; }
      else { wrap.hidden = true; }
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    });
  });
  document.getElementById('closeDialog').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- Missing images: show a friendly placeholder ---------- */
  document.querySelectorAll('img').forEach(function (img) {
    function fallback() {
      var holder = document.createElement('div');
      if (img.closest('.portrait')) {
        holder.className = 'initials';
        holder.textContent = img.getAttribute('data-initials') || '';
        holder.setAttribute('role', 'img');
        holder.setAttribute('aria-label', img.alt);
      } else {
        holder.className = 'ph';
        holder.textContent = img.getAttribute('data-initials') || '';
      }
      img.replaceWith(holder);
    }
    if (img.complete && img.naturalWidth === 0) fallback();
    else img.addEventListener('error', fallback, { once: true });
  });

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    ['cName', 'cEmail', 'cMsg'].forEach(function (id) {
      var f = document.getElementById(id);
      var bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.setAttribute('aria-invalid', String(bad));
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = 'Please fill in your name, a valid email, and a message.'; return; }
    var body = form.message.value + '\n\nFrom: ' + form.name.value + ' (' + form.email.value + ')';
    window.location.href = 'mailto:' + form.dataset.to +
      '?subject=' + encodeURIComponent('Message from ' + form.name.value) +
      '&body=' + encodeURIComponent(body);
    note.textContent = 'Opening your email app. Press send there to finish.';
  });

  /* ---------- Scroll reveal ---------- */
  var items = document.querySelectorAll('.section h2, .about-grid > *, .skill, .work, .contact-grid > *, .lead');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 3) * 90 + 'ms';
      io.observe(el);
    });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
