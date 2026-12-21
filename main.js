document.addEventListener('DOMContentLoaded', () => {
  // --- Navegación móvil ---
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = document.querySelectorAll('.primary-nav a');

  const closeMobileNav = () => {
    if (!primaryNav || !navToggle) return;
    primaryNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMobileNav);
  });

  // --- Botón volver arriba y sección activa ---
  const sections = document.querySelectorAll('main section[id]');
  const backToTopButton = document.getElementById('back-to-top');

  const updateScrollState = () => {
    if (backToTopButton) {
      backToTopButton.classList.toggle('visible', window.scrollY > 360);
    }

    let currentSectionId = '';
    const scrollPos = window.scrollY + 140;

    sections.forEach((section) => {
      if (scrollPos >= section.offsetTop) {
        currentSectionId = section.getAttribute('id') || '';
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentSectionId}`);
    });
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  if (backToTopButton) {
    backToTopButton.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Fallback elegante para foto de perfil si falla la carga ---
  const profilePhoto = document.getElementById('profile-photo');
  const portraitFallback = document.getElementById('portrait-fallback');

  if (profilePhoto && portraitFallback) {
    const showFallback = () => {
      profilePhoto.hidden = true;
      portraitFallback.hidden = false;
    };

    profilePhoto.addEventListener('error', showFallback);
    if (profilePhoto.complete && profilePhoto.naturalWidth === 0) {
      showFallback();
    }
  }
});
