(function () {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const isChristmas = month === 12 && day >= 21 && day <= 26;
  const isNewYear = (month === 12 && day >= 28) || (month === 1 && day <= 3);

  // Curated, high-taste international architectural palettes (never harsh or clashing)
  const curatedLooks = [
    {
      gold: '#b8862d', goldHover: '#9a6f22', bg: '#fafaf9', text: '#0a0a0a',
      badge: isChristmas ? 'Christmas Exclusive • 15% Off' : 'End-to-End Exhibition Partner',
      h1: 'Exhibition Stalls That <span>Attract Visitors</span> &amp; Win Business.',
      sub: 'Celebrate your brand presence with bespoke exhibition architecture, live build tracking, and 24/7 stall camera preview.',
      flipHero: false
    },
    {
      gold: '#1b4332', goldHover: '#081c15', bg: '#f8faf8', text: '#0b1912',
      badge: isChristmas ? 'Festive Edition • Free 3D Design' : 'Global Turnkey Fabrication',
      h1: 'Architectural Booths Built for <span>Maximum Impact</span>.',
      sub: 'From 3D concept to show-floor handover—monitor every stage in real time with our live client dashboard.',
      flipHero: true
    },
    {
      gold: '#1e3a5f', goldHover: '#102542', bg: '#f8fafc', text: '#0f172a',
      badge: isNewYear ? 'New Year 2027 • Priority Booking' : 'Smart Stall Engineering',
      h1: 'Command Every Trade Show With <span>Precision Design</span>.',
      sub: 'In-house carpentry, fine-pitch LED integration, and a live visitor analytics panel built for enterprise brands.',
      flipHero: false
    },
    {
      gold: '#7c2d12', goldHover: '#431407', bg: '#fcfaf8', text: '#1c100b',
      badge: isChristmas ? 'Holiday Special • Book Before Dec 31' : '45+ Countries • Local Execution',
      h1: 'Spaces That Turn <span>Footfall Into</span> Qualified Leads.',
      sub: 'Experience stress-free global exhibiting with climate-controlled storage, local compliance, and 24/7 camera monitoring.',
      flipHero: true
    }
  ];

  const lastIdx = parseInt(localStorage.getItem('boothloom_look_idx') || '-1', 10);
  const nextIdx = (lastIdx + 1) % curatedLooks.length;
  localStorage.setItem('boothloom_look_idx', String(nextIdx));

  const look = curatedLooks[nextIdx];
  const root = document.documentElement;
  root.style.setProperty('--gold', look.gold);
  root.style.setProperty('--gold-hover', look.goldHover);
  root.style.setProperty('--bg-gallery', look.bg);
  root.style.setProperty('--text-primary', look.text);

  const badgeEl = document.querySelector('.hero-badge');
  const h1El = document.querySelector('.hero h1');
  const subEl = document.querySelector('.hero p');
  const heroGrid = document.querySelector('.hero-grid');

  if (badgeEl) badgeEl.textContent = look.badge;
  if (h1El) h1El.innerHTML = look.h1;
  if (subEl) subEl.textContent = look.sub;
  if (heroGrid && window.innerWidth > 768) {
    heroGrid.style.direction = look.flipHero ? 'rtl' : 'ltr';
    Array.from(heroGrid.children).forEach(c => { c.style.direction = 'ltr'; });
  }
})();
