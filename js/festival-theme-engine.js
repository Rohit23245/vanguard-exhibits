(function () {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  // Festival calendar (activates 3-4 days before each festival)
  const festivals = [
    {
      name: 'Christmas',
      match: () => month === 12 && day >= 21 && day <= 26,
      tag: 'Christmas Special: 15% Off + Free 3D Design',
      themes: [
        { gold: '#b91c1c', goldHover: '#991b1b', bg: '#fefcfc' }, // Crimson & Ivory
        { gold: '#15803d', goldHover: '#166534', bg: '#f7fcf9' }, // Pine Emerald & Snow
        { gold: '#b8862d', goldHover: '#9a6f22', bg: '#fafaf9' }, // Champagne Gold & Alabaster
        { gold: '#1e3a8a', goldHover: '#172554', bg: '#f8faff' }  // Winter Frost & Sapphire
      ]
    },
    {
      name: 'New Year',
      match: () => (month === 12 && day >= 28) || (month === 1 && day <= 3),
      tag: 'New Year 2027: Book Your Trade Show Stall',
      themes: [
        { gold: '#d4af37', goldHover: '#b8862d', bg: '#fafaf9' },
        { gold: '#7c3aed', goldHover: '#5b21b6', bg: '#faf8ff' }
      ]
    },
    { name: 'Makar Sankranti', match: () => month === 1 && day >= 10 && day <= 15, tag: 'Makar Sankranti Wishes from BoothLoom', themes: [{ gold: '#ea580c', goldHover: '#c2410c', bg: '#fffaf5' }] },
    { name: 'Republic Day', match: () => month === 1 && day >= 22 && day <= 26, tag: 'Happy Republic Day • Made in India, Built for the World', themes: [{ gold: '#ea580c', goldHover: '#15803d', bg: '#fafaf9' }] },
    { name: 'Holi', match: () => month === 3 && day >= 1 && day <= 28, tag: 'Festival of Colors • Vibrant Exhibition Designs', themes: [{ gold: '#db2777', goldHover: '#be185d', bg: '#fdfaff' }, { gold: '#7c3aed', goldHover: '#6d28d9', bg: '#faf8ff' }] },
    { name: 'Independence Day', match: () => month === 8 && day >= 11 && day <= 15, tag: 'Happy Independence Day • BoothLoom India', themes: [{ gold: '#ea580c', goldHover: '#15803d', bg: '#fafaf9' }] },
    { name: 'Diwali', match: () => (month === 10 && day >= 15) || (month === 11 && day <= 15), tag: 'Happy Diwali • Illuminate Your Brand at Every Expo', themes: [{ gold: '#d97706', goldHover: '#b45309', bg: '#fffdf7' }] }
  ];

  const luxuryPalettes = [
    { gold: '#b8862d', goldHover: '#9a6f22', bg: '#fafaf9' },
    { gold: '#0f766e', goldHover: '#115e59', bg: '#f8fafc' },
    { gold: '#1d4ed8', goldHover: '#1e40af', bg: '#f8fafc' },
    { gold: '#9333ea', goldHover: '#7e22ce', bg: '#faf9fc' }
  ];

  const activeFestival = festivals.find(f => f.match());
  const pool = activeFestival ? activeFestival.themes : luxuryPalettes;

  // Cycle index on every page refresh so it never repeats the same look twice in a row
  const lastIdx = parseInt(localStorage.getItem('boothloom_theme_idx') || '-1', 10);
  const nextIdx = (lastIdx + 1) % pool.length;
  localStorage.setItem('boothloom_theme_idx', String(nextIdx));

  const chosen = pool[nextIdx];
  const root = document.documentElement;
  root.style.setProperty('--gold', chosen.gold);
  root.style.setProperty('--gold-hover', chosen.goldHover);
  root.style.setProperty('--bg-gallery', chosen.bg);

  if (activeFestival) {
    const heroBadge = document.querySelector('.hero-badge');
    if (heroBadge) heroBadge.textContent = activeFestival.tag;
  }
})();
