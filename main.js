/**
 * Atelier Racines — main.js (version corrigée)
 * ─────────────────────────────────────────────────────────────────
 * Modules
 *  1. Analytics fictif
 *  2. ★ Menu burger / drawer latéral
 *  3. CTA Hero → scroll
 *  4. Formulaire contact → toast
 *  5. Galerie → tracking hover
 *  6. Logos partenaires → tracking hover
 *  7. IntersectionObserver → suivi scroll
 */

'use strict';


/* ════════════════════════════════════════════════════════════
   1. ANALYTICS FICTIF
════════════════════════════════════════════════════════════ */
const Analytics = (() => {
  const SESSION_ID = 'AR-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  const START      = Date.now();
  const events     = [];

  function log(name, payload = {}) {
    const entry = {
      event: name,
      session: SESSION_ID,
      timestamp: new Date().toISOString(),
      elapsed_ms: Date.now() - START,
      page: window.location.pathname,
      ...payload,
    };
    events.push(entry);
    console.groupCollapsed('%c[Analytics]%c ' + name,
      'color:#708238;font-weight:700;', 'color:#1E293B;');
    console.table(entry);
    console.groupEnd();
    return entry;
  }

  function getSummary() {
    return {
      session: SESSION_ID,
      total: events.length,
      contact_submits: events.filter(e => e.event === 'contact_submit').length,
      cta_clicks: events.filter(e => e.event === 'cta_click').length,
      events,
    };
  }

  return { log, getSummary };
})();


/* ════════════════════════════════════════════════════════════
   2. ★ MENU BURGER / DRAWER LATÉRAL
   Stratégie :
   - Les éléments #burger-btn, #nav-drawer, #nav-overlay,
     #drawer-close sont déjà dans le HTML.
   - Ce module gère uniquement les classes CSS :
       .is-open  (drawer + bouton burger)
       .is-visible (overlay)
   - Toutes les animations sont dans style.css.
════════════════════════════════════════════════════════════ */
function initMobileNav() {
  const burger   = document.getElementById('burger-btn');
  const drawer   = document.getElementById('nav-drawer');
  const overlay  = document.getElementById('nav-overlay');
  const closeBtn = document.getElementById('drawer-close');

  if (!burger || !drawer || !overlay) return;

  let isOpen = false;

  function openDrawer() {
    isOpen = true;
    drawer.classList.add('is-open');
    overlay.classList.add('is-visible');
    burger.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';  /* bloque le scroll sous le drawer */
    Analytics.log('nav_open');
  }

  function closeDrawer() {
    isOpen = false;
    drawer.classList.remove('is-open');
    overlay.classList.remove('is-visible');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  /* Ouverture */
  burger.addEventListener('click', () => isOpen ? closeDrawer() : openDrawer());

  /* Fermeture : overlay, bouton X, touche Escape */
  overlay.addEventListener('click', closeDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) closeDrawer();
  });

  /* Fermeture au clic sur un lien du drawer */
  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
      Analytics.log('nav_link_click', { href: link.getAttribute('href') });
    });
  });

  /* Auto-fermeture si on passe en desktop */
  window.matchMedia('(min-width: 768px)').addEventListener('change', e => {
    if (e.matches && isOpen) closeDrawer();
  });
}


/* ════════════════════════════════════════════════════════════
   3. CTA HERO — scroll doux + analytics
════════════════════════════════════════════════════════════ */
function trackClick(id) {
  Analytics.log('cta_click', { element_id: id });
  const target = document.querySelector('#about');
  if (target) target.scrollIntoView({ behavior: 'smooth' });
}


/* ════════════════════════════════════════════════════════════
   4. FORMULAIRE — toast de confirmation
════════════════════════════════════════════════════════════ */
let submitCount = 0;

function handleFormSubmit(e) {
  e.preventDefault();
  submitCount++;

  Analytics.log('contact_submit', {
    sujet: document.getElementById('sujet')?.value || 'N/A',
    submit_index: submitCount,
  });

  const counter = document.getElementById('analytics-counter');
  if (counter) counter.textContent = submitCount + ' envoi(s) suivi(s)';

  const toast = document.getElementById('toast');
  if (toast) {
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  e.target.reset();
  console.log('%c[Analytics] Session', 'color:#C57B57;font-weight:700;', Analytics.getSummary());
}


/* ════════════════════════════════════════════════════════════
   5. GALERIE — hover tracking
════════════════════════════════════════════════════════════ */
function initGalleryTracking() {
  const tracked = new Set();
  document.querySelectorAll('.gallery-item').forEach((item, i) => {
    item.addEventListener('mouseenter', () => {
      if (tracked.has(i)) return;
      tracked.add(i);
      Analytics.log('gallery_hover', {
        item_index: i,
        caption: item.querySelector('.gallery-item__caption')?.textContent.trim() || 'N/A',
      });
    });
  });
}


/* ════════════════════════════════════════════════════════════
   6. LOGOS — hover tracking
════════════════════════════════════════════════════════════ */
function initLogoTracking() {
  document.querySelectorAll('.logo-item').forEach(logo => {
    logo.addEventListener('mouseenter', () => {
      Analytics.log('logo_hover', {
        partner: logo.querySelector('.logo-item__name')?.textContent.trim() || 'inconnu',
      });
    });
  });
}


/* ════════════════════════════════════════════════════════════
   7. INTERSECTIONOBSERVER — suivi scroll sections
════════════════════════════════════════════════════════════ */
function initSectionObserver() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting)
        Analytics.log('section_view', { section: e.target.id });
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('section[id]').forEach(s => observer.observe(s));
}


/* ════════════════════════════════════════════════════════════
   INIT — DOMContentLoaded
════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  Analytics.log('page_view', {
    referrer: document.referrer || 'direct',
    viewport_w: window.innerWidth,
    is_mobile: window.innerWidth < 768,
  });

  initMobileNav();
  initGalleryTracking();
  initLogoTracking();
  initSectionObserver();

  console.log('%c🌿 Atelier Racines — JS chargé ✓', 'color:#708238;font-weight:700;font-size:12px;');
});
