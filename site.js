/* Shared EdgeLit Studio site shell: header, responsive navigation and footer. */
(() => {
  const HEADER = `
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="/" aria-label="EdgeLit Studio home">EdgeLit Studio</a>
        <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="primary-nav">
          <span></span><span></span><span></span>
        </button>
        <nav class="primary-nav" id="primary-nav" aria-label="Main navigation">
          <a class="nav-link" href="/#products" data-nav-page="products">Products</a>
          <a class="nav-link" href="./about.html" data-nav-page="about">About</a>
          <a class="button button-small nav-contact" href="./contact.html" data-nav-page="contact">Contact</a>
        </nav>
      </div>
    </header>`;

  const FOOTER = `
    <footer class="site-footer">
      <div class="container footer-top">
        <nav class="footer-links" aria-label="Footer navigation">
          <a href="./about.html">About</a>
          <a href="/#products">Products</a>
          <a href="./terms.html">Terms of Use</a>
          <a href="./privacy.html">Privacy Policy</a>
          <a href="./contact.html">Contact</a>
        </nav>
        <div class="footer-meta">
          <span class="footer-copy">© <span data-year>2026</span> EdgeLit Studio</span>
          <span class="footer-credit">Website developed by <strong>BlackOpsCode</strong></span>
        </div>
      </div>
      <a class="footer-wordmark" href="/" aria-label="EdgeLit Studio home">EdgeLit <span class="footer-wordmark-studio">Studio</span></a>
    </footer>`;

  function injectShell() {
    if (document.querySelector('.site-header') || document.querySelector('.site-footer')) return;

    const main = document.querySelector('main');
    if (!main) return;

    const skipLink = document.querySelector('.skip-link');
    if (skipLink) skipLink.insertAdjacentHTML('afterend', HEADER);
    else main.insertAdjacentHTML('beforebegin', HEADER);
    main.insertAdjacentHTML('afterend', FOOTER);
  }

  function setCurrentNavigation() {
    const path = window.location.pathname.toLowerCase();
    const current = path.endsWith('/about.html') ? 'about'
      : path.endsWith('/contact.html') ? 'contact'
      : path.endsWith('/terms.html') ? 'terms'
      : path.endsWith('/privacy.html') ? 'privacy'
      : '';

    if (current === 'about' || current === 'contact') {
      document.querySelector(`[data-nav-page="${current}"]`)?.setAttribute('aria-current', 'page');
    }
  }

  function setupNavigation() {
    const toggle = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.primary-nav');
    const header = document.querySelector('.site-header');
    if (!toggle || !navigation || !header) return;

    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      navigation.classList.remove('is-open');
    };

    toggle.addEventListener('click', () => {
      const opening = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(opening));
      toggle.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
      navigation.classList.toggle('is-open', opening);
      if (opening) header.classList.remove('is-hidden');
    });

    navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (!navigation.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 680) closeMenu();
    }, { passive: true });
  }

  function setupSmartHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    let previousY = Math.max(0, window.scrollY || 0);
    let ticking = false;
    const threshold = 7;
    const topReset = 36;

    const update = () => {
      const currentY = Math.max(0, window.scrollY || 0);
      const delta = currentY - previousY;
      const menuOpen = document.querySelector('.primary-nav')?.classList.contains('is-open');

      if (currentY <= topReset || menuOpen || header.matches(':focus-within')) {
        header.classList.remove('is-hidden');
      } else if (delta > threshold && currentY > 110) {
        header.classList.add('is-hidden');
      } else if (delta < -threshold) {
        header.classList.remove('is-hidden');
      }

      previousY = currentY;
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    header.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover)').matches) header.classList.remove('is-hidden');
    });
  }

  function setCurrentYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach((element) => { element.textContent = year; });
  }

  function init() {
    injectShell();
    setCurrentNavigation();
    setupNavigation();
    setupSmartHeader();
    setCurrentYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
