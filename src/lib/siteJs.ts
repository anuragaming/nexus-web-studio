/**
 * Tiny progressive-enhancement runtime shipped with every exported site.
 * Handles the mobile menu, scroll reveals and contact form submissions.
 * Listeners are delegated from `document` so re-rendered headers, blocks and
 * forms inside the studio canvas keep working without rebinding.
 */
export const SITE_JS = `(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  root.classList.add('nx-js');

  function asElement(target) {
    if (!target) return null;
    return target.nodeType === 1 ? target : target.parentElement || null;
  }
  function closest(target, selector) {
    var el = asElement(target);
    return el && el.closest ? el.closest(selector) : null;
  }

  /* ---------- Mobile navigation ---------- */
  function setNav(open) {
    var header = doc.querySelector('.nx-header');
    if (!header) return;
    var toggle = header.querySelector('.nx-nav-toggle');
    if (!toggle) return;
    header.classList.toggle('nx-nav-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }
  doc.addEventListener('click', function (event) {
    var header = doc.querySelector('.nx-header');
    if (!header) return;
    var target = asElement(event.target);
    if (!target) return;
    var toggle = closest(target, '.nx-nav-toggle');
    if (toggle && header.contains(toggle)) {
      setNav(!header.classList.contains('nx-nav-open'));
      return;
    }
    if (!header.contains(target)) {
      if (header.classList.contains('nx-nav-open')) setNav(false);
      return;
    }
    var link = closest(target, '.nx-nav a');
    if (link && header.classList.contains('nx-nav-open')) setNav(false);
  });
  doc.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    var header = doc.querySelector('.nx-header');
    if (header && header.classList.contains('nx-nav-open')) {
      setNav(false);
      var toggle = header.querySelector('.nx-nav-toggle');
      if (toggle) toggle.focus();
    }
  });

  /* ---------- Reveal on scroll ---------- */
  var revealObserver = null;
  function initReveals() {
    var reveals = Array.prototype.slice.call(doc.querySelectorAll('.nx-reveal:not(.nx-in)'));
    if (!reveals.length) return;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('nx-in'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('nx-in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    }
    reveals.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < (window.innerHeight || 800) * 0.96) el.classList.add('nx-in');
      else revealObserver.observe(el);
    });
  }
  initReveals();
  window.addEventListener('load', initReveals);
  window.__nxInitReveal = initReveals;

  /* ---------- Contact forms ---------- */
  doc.addEventListener('submit', function (event) {
    var form = closest(event.target, 'form[data-nx-form]');
    if (!form) return;
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var status = form.querySelector('[data-nx-status]');
    var button = form.querySelector('button[type="submit"]');
    var originalLabel = button ? button.textContent : '';
    var setStatus = function (message, state) {
      if (!status) return;
      status.textContent = message;
      status.setAttribute('data-state', state || '');
    };
    var data = new FormData(form);
    var name = String(data.get('name') || '').trim();
    var email = String(data.get('email') || '').trim();
    var message = String(data.get('message') || '').trim();
    var endpoint = (form.getAttribute('data-endpoint') || '').trim();
    var to = (form.getAttribute('data-email') || '').trim();
    if (endpoint) {
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }
      setStatus('Sending your message…', '');
      fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (response) {
          if (!response.ok) throw new Error('Request failed');
          form.reset();
          setStatus('Thanks, ' + (name || 'friend') + '! Your message is on its way.', 'success');
        })
        .catch(function () {
          setStatus('Something went wrong. Please try again or email us directly.', 'error');
        })
        .finally(function () {
          if (button) { button.disabled = false; button.textContent = originalLabel; }
        });
      return;
    }
    if (!to) {
      setStatus('This form is not connected yet. Add an email address or endpoint in the studio.', 'error');
      return;
    }
    var subject = encodeURIComponent('Website enquiry from ' + (name || 'a visitor'));
    var body = encodeURIComponent('Name: ' + name + '\\nEmail: ' + email + '\\n\\n' + message);
    window.location.href = 'mailto:' + to + '?subject=' + subject + '&body=' + body;
    setStatus('Opening your email app to finish sending…', 'success');
  });
})();`;
