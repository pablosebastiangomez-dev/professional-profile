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
        contactStatus.textContent = '';
        contactStatus.appendChild(
          document.createTextNode('No se pudo enviar el formulario en este momento. Podés escribir directo a ')
        );
        const mailLink = document.createElement('a');
        mailLink.href = mailtoHref;
        mailLink.textContent = 'pablo@e4c.education';
        contactStatus.appendChild(mailLink);
        contactStatus.appendChild(document.createTextNode('.'));
      } finally {
        contactSubmit.disabled = false;
      }
    });
  }

  // --- Reveals suaves con IntersectionObserver (once: true) ---
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = document.querySelectorAll('.reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length) {
    document.documentElement.classList.add('js-reveal-ready');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // --- Canvas minimalista de matriz de puntos ---
  const canvas = document.getElementById('dot-matrix-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      let rafId = null;
      let inViewport = true;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, Math.floor(rect.width));
        height = Math.max(1, Math.floor(rect.height));
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const drawFrame = (timeMs) => {
        ctx.clearRect(0, 0, width, height);
        const spacingX = width < 600 ? 18 : 22;
        const spacingY = 12;
        const cols = Math.floor(width / spacingX);
        const rows = Math.max(1, Math.min(2, Math.floor((height - 8) / spacingY)));
        const offsetX = (width - (cols - 1) * spacingX) / 2;
        const offsetY = (height - (rows - 1) * spacingY) / 2;
        const t = timeMs * 0.0011;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = offsetX + c * spacingX;
            const y = offsetY + r * spacingY;
            const wave = Math.sin(c * 0.28 - t + r * 0.65) * 0.5 + 0.5;
            const pulse = Math.pow(wave, 2.4);
            const radius = 1.05 + pulse * 0.95;

            if (pulse > 0.52) {
              ctx.fillStyle = `rgba(165, 184, 131, ${0.26 + pulse * 0.56})`;
            } else {
              ctx.fillStyle = `rgba(148, 163, 184, ${0.14 + pulse * 0.24})`;
            }

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      };

      const stopLoop = () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      const tick = (now) => {
        if (document.hidden || !inViewport) {
          rafId = null;
          return;
        }
        drawFrame(now);
        rafId = requestAnimationFrame(tick);
      };

      const startLoop = () => {
        if (prefersReducedMotion || document.hidden || !inViewport || rafId !== null) return;
        rafId = requestAnimationFrame(tick);
      };

      resize();
      drawFrame(0);

      if (!prefersReducedMotion) {
        if ('IntersectionObserver' in window) {
          const canvasObserver = new IntersectionObserver(
            (entries) => {
              inViewport = entries[0]?.isIntersecting ?? true;
              if (inViewport) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 }
          );
          canvasObserver.observe(canvas);
        }

        document.addEventListener('visibilitychange', () => {
          if (document.hidden) stopLoop();
          else startLoop();
        });

        window.addEventListener('resize', () => {
          resize();
          drawFrame(performance.now());
        }, { passive: true });

        startLoop();
      } else {
        window.addEventListener('resize', () => {
          resize();
          drawFrame(0);
        }, { passive: true });
      }
    }
  }
});
