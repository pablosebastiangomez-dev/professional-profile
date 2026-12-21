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

  // --- Formulario de contacto con contingencia mailto ---
  const contactForm = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');
  const contactSubmit = document.getElementById('contact-submit');

  if (contactForm && contactStatus && contactSubmit) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      contactStatus.classList.remove('is-error');
      contactStatus.textContent = 'Enviando mensaje...';
      contactSubmit.disabled = true;

      const formData = new FormData(contactForm);
      const name = String(formData.get('name') || '').trim();
      const message = String(formData.get('message') || '').trim();
      const mailtoHref = `mailto:pablo@e4c.education?subject=${encodeURIComponent(`Contacto desde portfolio — ${name || 'Consulta'}`)}&body=${encodeURIComponent(message)}`;

      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' }
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        contactForm.reset();
        contactStatus.textContent = 'Mensaje enviado. Te respondo a la brevedad.';
      } catch {
        contactStatus.classList.add('is-error');
        contactStatus.innerHTML = `No se pudo enviar el formulario en este momento. Podés escribir directo a <a href="${mailtoHref}">pablo@e4c.education</a>.`;
      } finally {
        contactSubmit.disabled = false;
      }
    });
  }
});
