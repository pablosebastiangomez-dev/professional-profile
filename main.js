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
    link.addEventListener('click', () => {
      closeMobileNav();
    });
  });

  // --- Botón volver arriba y sección activa en navbar ---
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

  // --- Tabs accesibles ---
  const tabContainers = document.querySelectorAll('.tab-container');

  tabContainers.forEach((container) => {
    const tabButtons = container.querySelectorAll('.tab-button');
    const tabContents = container.querySelectorAll('.tab-content');

    tabButtons.forEach((button) => {
      button.addEventListener('click', () => {
        tabButtons.forEach((btn) => {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        });
        tabContents.forEach((content) => content.classList.remove('active'));

        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');

        const targetTabId = button.dataset.tab;
        const targetTabContent = container.querySelector(`#${targetTabId}`);
        if (targetTabContent) {
          targetTabContent.classList.add('active');
        }
      });
    });
  });

  // --- Carrusel y Lightbox ---
  const carousels = document.querySelectorAll('.carousel-container');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');

  carousels.forEach((carousel) => {
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.carousel-dot');
    const prevBtn = carousel.querySelector('.carousel-prev');
    const nextBtn = carousel.querySelector('.carousel-next');
    let currentIndex = 0;

    if (!slides.length) return;

    const showSlide = (index) => {
      slides.forEach((slide) => slide.classList.remove('active'));
      dots.forEach((dot) => dot.classList.remove('active'));

      currentIndex = (index + slides.length) % slides.length;
      slides[currentIndex].classList.add('active');
      if (dots[currentIndex]) {
        dots[currentIndex].classList.add('active');
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => showSlide(idx));
    });

    const slideImages = carousel.querySelectorAll('.carousel-slide img');
    slideImages.forEach((img) => {
      img.addEventListener('click', () => {
        if (!lightboxModal || !lightboxImg) return;

        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || 'Presentación ampliada';

        const captionContainer = img.nextElementSibling;
        if (captionContainer && lightboxCaption) {
          const h5 = captionContainer.querySelector('h5');
          const p = captionContainer.querySelector('p');
          lightboxCaption.innerHTML = '';

          if (h5) {
            const titleEl = document.createElement('h5');
            titleEl.textContent = h5.textContent;
            lightboxCaption.appendChild(titleEl);
          }
          if (p) {
            const descEl = document.createElement('p');
            descEl.textContent = p.textContent;
            lightboxCaption.appendChild(descEl);
          }
        } else if (lightboxCaption) {
          lightboxCaption.innerHTML = '';
        }

        lightboxModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });
  });

  if (lightboxModal) {
    const closeLightbox = () => {
      lightboxModal.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', closeLightbox);
    }

    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  // --- Herramientas de mercado ---
  fetchFearAndGreedIndex();
  setInterval(fetchFearAndGreedIndex, 3600000);

  fetchConverterData();
  setInterval(fetchConverterData, 300000);

  const amountInput = document.getElementById('convert-amount');
  const fromSelect = document.getElementById('convert-from');
  const toSelect = document.getElementById('convert-to');
  const swapBtn = document.getElementById('swap-currencies');

  if (amountInput) amountInput.addEventListener('input', performConversion);
  if (fromSelect) fromSelect.addEventListener('change', performConversion);
  if (toSelect) toSelect.addEventListener('change', performConversion);

  if (swapBtn && fromSelect && toSelect) {
    swapBtn.addEventListener('click', () => {
      const currentFrom = fromSelect.value;
      fromSelect.value = toSelect.value;
      toSelect.value = currentFrom;
      performConversion();
    });
  }
});

let allCryptoPrices = {};

// === FEAR & GREED INDEX ===
async function fetchFearAndGreedIndex() {
  const fngValueElem = document.getElementById('fng-value');
  const fngClassificationElem = document.getElementById('fng-classification');
  const fngGaugeCanvas = document.getElementById('fng-gauge');

  if (!fngValueElem || !fngClassificationElem || !fngGaugeCanvas) return;

  try {
    const response = await fetch('https://api.alternative.me/fng/');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const fngData = data.data[0];

    const value = parseInt(fngData.value, 10);
    fngValueElem.textContent = `Valor: ${value}`;
    fngClassificationElem.textContent = `Clasificación: ${fngData.value_classification}`;
    drawGauge(fngGaugeCanvas, value);
  } catch (error) {
    console.error('Error loading Fear & Greed Index:', error);
    fngValueElem.textContent = 'No se pudo cargar el índice.';
    fngClassificationElem.textContent = '';
  }
}

function drawGauge(canvas, value) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const centerX = canvas.width / 2;
  const centerY = canvas.height - 25;
  const radius = Math.min(centerX, centerY) - 20;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createLinearGradient(centerX - radius, centerY, centerX + radius, centerY);
  gradient.addColorStop(0, '#EF4444');
  gradient.addColorStop(0.5, '#F59E0B');
  gradient.addColorStop(1, '#10B981');

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, Math.PI, 0, false);
  ctx.lineWidth = 20;
  ctx.strokeStyle = gradient;
  ctx.stroke();

  ctx.fillStyle = '#F1F5F9';
  ctx.font = '12px Plus Jakarta Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('0', centerX - radius, centerY + 20);
  ctx.fillText('50', centerX, centerY - radius - 15);
  ctx.fillText('100', centerX + radius, centerY + 20);

  const pointerAngle = Math.PI - (value / 100) * Math.PI;
  const pointerX = centerX + radius * Math.cos(pointerAngle);
  const pointerY = centerY + radius * Math.sin(pointerAngle) * -1;

  ctx.beginPath();
  ctx.moveTo(centerX, centerY);
  ctx.lineTo(pointerX, pointerY);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#F1F5F9';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(centerX, centerY, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#F1F5F9';
  ctx.fill();
}

// === CONVERSOR MULTIDIVISA ===
async function fetchConverterData() {
  const selectFrom = document.getElementById('convert-from');
  const selectTo = document.getElementById('convert-to');
  const converterCard = document.getElementById('converter');

  if (!selectFrom || !selectTo) return;

  const apiUrl = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false';

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const coins = await response.json();

    populateConverterOptions(coins, selectFrom, selectTo, false);

    const oldNote = document.getElementById('converter-note');
    if (oldNote) oldNote.remove();
  } catch (error) {
    console.error('Error loading converter data, using fallback:', error);

    const fallbackCoins = [
      { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', current_price: 60000 },
      { id: 'ethereum', name: 'Ethereum', symbol: 'eth', current_price: 3300 },
      { id: 'stellar', name: 'Stellar', symbol: 'xlm', current_price: 0.12 },
      { id: 'usd-coin', name: 'USDC', symbol: 'usdc', current_price: 1.0 },
      { id: 'solana', name: 'Solana', symbol: 'sol', current_price: 140 },
      { id: 'chainlink', name: 'Chainlink', symbol: 'link', current_price: 14.0 }
    ];

    populateConverterOptions(fallbackCoins, selectFrom, selectTo, true);

    if (converterCard && !document.getElementById('converter-note')) {
      const note = document.createElement('p');
      note.id = 'converter-note';
      note.className = 'converter-note';
      note.textContent = '* Precios de referencia aproximados (modo offline/fallback).';
      converterCard.appendChild(note);
    }
  }
}

function populateConverterOptions(coins, selectFrom, selectTo, isFallback) {
  allCryptoPrices = { usd: 1 };
  selectFrom.innerHTML = '<option value="usd">USD</option>';
  selectTo.innerHTML = '<option value="usd">USD</option>';

  const suffix = isFallback ? ' *' : '';

  coins.forEach((coin) => {
    allCryptoPrices[coin.id] = coin.current_price;
    const option = document.createElement('option');
    option.value = coin.id;
    option.textContent = `${coin.name} (${coin.symbol.toUpperCase()})${suffix}`;
    selectFrom.appendChild(option.cloneNode(true));
    selectTo.appendChild(option);
  });

  selectFrom.value = allCryptoPrices.stellar ? 'stellar' : 'bitcoin';
  selectTo.value = 'usd';
  performConversion();
}

function performConversion() {
  const amountEl = document.getElementById('convert-amount');
  const fromEl = document.getElementById('convert-from');
  const toEl = document.getElementById('convert-to');
  const resultElem = document.getElementById('conversion-result');

  if (!amountEl || !fromEl || !toEl || !resultElem) return;

  const amount = parseFloat(amountEl.value);
  const fromCurrency = fromEl.value;
  const toCurrency = toEl.value;

  if (Number.isNaN(amount) || amount <= 0) {
    resultElem.textContent = 'Ingresá un monto mayor a 0.';
    return;
  }

  const fromPrice = allCryptoPrices[fromCurrency];
  const toPrice = allCryptoPrices[toCurrency];

  if (!fromPrice || !toPrice) {
    resultElem.textContent = 'Precios no disponibles.';
    return;
  }

  const convertedValue = (amount * fromPrice) / toPrice;
  resultElem.textContent = `${amount.toLocaleString('es-AR')} ${fromCurrency.toUpperCase()} = ${convertedValue.toLocaleString('es-AR', { maximumFractionDigits: 6 })} ${toCurrency.toUpperCase()}`;
}
