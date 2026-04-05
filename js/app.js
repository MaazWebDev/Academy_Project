/* ═══════════════════════════════════════════
   Future Byte Academy — main.js
   Loaded with defer so it never blocks render
   ═══════════════════════════════════════════ */

'use strict';

/* ────────────────────────────────────────────
   HAMBURGER MENU
   ──────────────────────────────────────────── */
function toggleMenu() {
  document.getElementById('hamburger').classList.toggle('open');
  document.getElementById('mobileMenu').classList.toggle('open');
}
// Expose to inline onclick in HTML
window.toggleMenu = toggleMenu;

/* ────────────────────────────────────────────
   NAVBAR SCROLL SHADOW
   Passive + rAF-throttled — zero jank on scroll
   ──────────────────────────────────────────── */
(function initNavShadow() {
  const nav = document.querySelector('nav');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      nav.style.boxShadow = window.scrollY > 30
        ? '0 2px 40px rgba(0,245,255,.07)'
        : 'none';
      ticking = false;
    });
  }, { passive: true });
})();

/* ────────────────────────────────────────────
   SMOOTH SCROLL — anchor links
   ──────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ────────────────────────────────────────────
   CARD MOUSE-FOLLOW GLOW
   rAF-throttled: fires at most once per frame
   ──────────────────────────────────────────── */
document.querySelectorAll('.course-card').forEach(card => {
  let rafId = null;

  card.addEventListener('mousemove', e => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width  * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top)  / r.height * 100) + '%');
      rafId = null;
    });
  }, { passive: true });
});

/* ────────────────────────────────────────────
   SCROLL REVEAL
   IntersectionObserver — GPU-friendly, no scroll listener
   ──────────────────────────────────────────── */
(function initScrollReveal() {
  const revealTargets = document.querySelectorAll(
    '.course-card, .testi-card, .earning-card, .freelance-inner'
  );

  // Set initial hidden state via JS so elements show normally if JS fails
  revealTargets.forEach(el => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity .6s ease, transform .6s ease';
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0)';
        // Unobserve after reveal — no need to keep watching
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealTargets.forEach(el => observer.observe(el));
})();

/* ────────────────────────────────────────────
   ASK US MODAL
   ──────────────────────────────────────────── */

const modal    = document.getElementById('askModal');
const askForm  = document.getElementById('askForm');
const success  = document.getElementById('formSuccess');
const submitBtn  = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitSpinner = document.getElementById('submitSpinner');

function openModal() {
  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // prevent page scroll behind modal
}
window.openModal = openModal;

function closeModal() {
  modal.classList.remove('active');
  document.body.style.overflow = '';
  // Reset form to initial state after animation completes
  setTimeout(() => {
    askForm.reset();
    askForm.style.display  = '';
    success.style.display  = 'none';
    submitBtn.disabled     = false;
    submitText.style.display    = '';
    submitSpinner.style.display = 'none';
  }, 300);
}
window.closeModal = closeModal;

// Close when clicking the dark backdrop (not the box itself)
function handleOverlayClick(e) {
  if (e.target === modal) closeModal();
}
window.handleOverlayClick = handleOverlayClick;

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
});

/* Form submit → Formspree fetch */
async function handleSubmit(e) {
  e.preventDefault();

  // Show spinner, disable button
  submitText.style.display    = 'none';
  submitSpinner.style.display = 'flex';
  submitBtn.disabled = true;

  try {
    const res = await fetch(askForm.action, {
      method:  'POST',
      body:    new FormData(askForm),
      headers: { 'Accept': 'application/json' }
    });

    if (res.ok) {
      // Show success screen
      askForm.style.display = 'none';
      success.style.display = 'block';
    } else {
      // Formspree returned an error
      const data = await res.json();
      const msg  = data.errors?.map(err => err.message).join(', ') || 'Something went wrong.';
      alert('Error: ' + msg);
      resetSubmitBtn();
    }
  } catch {
    alert('Network error — please check your connection and try again.');
    resetSubmitBtn();
  }
}
window.handleSubmit = handleSubmit;

function resetSubmitBtn() {
  submitText.style.display    = '';
  submitSpinner.style.display = 'none';
  submitBtn.disabled = false;
}