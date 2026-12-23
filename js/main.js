document.addEventListener('DOMContentLoaded', () => {
  // Sticky Navbar
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile Menu Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Smooth Scroll Reveal
  const revealTargets = document.querySelectorAll('.card, .portfolio-card, .process-step, .testimonial-card, .feature-split, .faq-item, .cta-banner');
  revealTargets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(el => observer.observe(el));

  // Portfolio Filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');
  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');

        portfolioCards.forEach(card => {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.style.display = 'block';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // Interactive Stand Planner & Price Calculator
  const sideBtns = document.querySelectorAll('.side-btn');
  const sizeSlider = document.getElementById('stallSizeSlider');
  const sizeLabel = document.getElementById('stallSizeLabel');
  const priceDisplay = document.getElementById('stallPriceDisplay');
  const waPlanBtn = document.getElementById('whatsappPlanBtn');
  const wallBack = document.getElementById('wallBack');
  const wallLeft = document.getElementById('wallLeft');
  const wallRight = document.getElementById('wallRight');

  if (sizeSlider && priceDisplay) {
    let openSides = 3;
    const ratePerSqm = 8500;

    function updatePlanner() {
      const sqm = parseInt(sizeSlider.value, 10);
      const dim = Math.round(Math.sqrt(sqm) * 10) / 10;
      const price = sqm * ratePerSqm;
      sizeLabel.textContent = `${dim} × ${dim} m, ${sqm} sqm`;
      priceDisplay.textContent = `₹${price.toLocaleString('en-IN')}`;

      if (wallBack) wallBack.style.display = openSides <= 3 ? 'block' : 'none';
      if (wallLeft) wallLeft.style.display = openSides <= 2 ? 'block' : 'none';
      if (wallRight) wallRight.style.display = openSides === 1 ? 'block' : 'none';

      if (waPlanBtn) {
        const msg = `Hi BoothLoom! I'm planning a ${sqm} sqm exhibition stall (${openSides} side${openSides > 1 ? 's' : ''} open). Estimated starting price: ₹${price.toLocaleString('en-IN')}. Please share a 3D design proposal.`;
        waPlanBtn.href = `https://wa.me/919198982231?text=${encodeURIComponent(msg)}`;
      }
    }

    sideBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sideBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        openSides = parseInt(btn.getAttribute('data-sides'), 10);
        updatePlanner();
      });
    });

    sizeSlider.addEventListener('input', updatePlanner);
    updatePlanner();
  }

  // Subtle Falling Snowflakes (Christmas & Winter Feel)
  const snowCanvas = document.createElement('canvas');
  snowCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1500;';
  document.body.appendChild(snowCanvas);
  const sCtx = snowCanvas.getContext('2d');
  let sw = (snowCanvas.width = window.innerWidth);
  let sh = (snowCanvas.height = window.innerHeight);
  window.addEventListener('resize', () => {
    sw = snowCanvas.width = window.innerWidth;
    sh = snowCanvas.height = window.innerHeight;
  });
  const flakes = Array.from({ length: 38 }, () => ({
    x: Math.random() * sw,
    y: Math.random() * sh,
    r: Math.random() * 2.5 + 1.2,
    d: Math.random() * 0.8 + 0.4
  }));
  function drawSnow() {
    sCtx.clearRect(0, 0, sw, sh);
    sCtx.fillStyle = 'rgba(212, 175, 105, 0.45)';
    sCtx.beginPath();
    flakes.forEach(f => {
      sCtx.moveTo(f.x, f.y);
      sCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      f.y += f.d;
      f.x += Math.sin(f.y * 0.015) * 0.35;
      if (f.y > sh) { f.y = -5; f.x = Math.random() * sw; }
    });
    sCtx.fill();
    requestAnimationFrame(drawSnow);
  }
  drawSnow();

  // Christmas Offer Pop-up (shows on every page load/refresh)
  const christmasModal = document.getElementById('christmasModal');
  const closeChristmasBtn = document.getElementById('closeChristmasBtn');
  const dismissChristmasBtn = document.getElementById('dismissChristmasBtn');

  if (christmasModal) {
    setTimeout(() => {
      christmasModal.classList.add('show');
    }, 1200);

    const closePromo = () => christmasModal.classList.remove('show');
    if (closeChristmasBtn) closeChristmasBtn.addEventListener('click', closePromo);
    if (dismissChristmasBtn) dismissChristmasBtn.addEventListener('click', closePromo);
    christmasModal.addEventListener('click', (e) => {
      if (e.target === christmasModal) closePromo();
    });
  }

  // Contact / Quote Form Handling (Google Sheets Integration + Pop-up Modal)
  const quoteForm = document.getElementById('quoteForm');
  const formSuccess = document.getElementById('formSuccess');
  const inquiryModal = document.getElementById('inquiryModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec';

  if (inquiryModal && closeModalBtn) {
    closeModalBtn.addEventListener('click', () => inquiryModal.classList.remove('show'));
    inquiryModal.addEventListener('click', (e) => {
      if (e.target === inquiryModal) inquiryModal.classList.remove('show');
    });
  }

  if (quoteForm && formSuccess) {
    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = quoteForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      const payload = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        event: document.getElementById('event').value.trim(),
        size: document.getElementById('size').value,
        notes: document.getElementById('notes').value.trim()
      };

      try {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        quoteForm.reset();
        if (inquiryModal) {
          inquiryModal.classList.add('show');
        } else {
          formSuccess.style.display = 'block';
        }
      } catch (err) {
        alert('Something went wrong. Please try again or reach us on WhatsApp.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }
});
