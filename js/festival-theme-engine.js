(function () {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  // Festival calendar (activates 3-4 days before each festival)
  const festivals = [
    { name: 'Christmas', match: () => month === 12 && day >= 21 && day <= 26, gold: '#b91c1c', goldHover: '#991b1b', bg: '#fefcfc', tag: 'Christmas Special: 15% Off + Free 3D Design' },
    { name: 'New Year', match: () => (month === 12 && day >= 28) || (month === 1 && day <= 3), gold: '#d4af37', goldHover: '#b8862d', bg: '#fafaf9', tag: 'New Year 2027: Book Your Trade Show Stall' },
    { name: 'Makar Sankranti', match: () => month === 1 && day >= 10 && day <= 15, gold: '#ea580c', goldHover: '#c2410c', bg: '#fffaf5', tag: 'Makar Sankranti Wishes from BoothLoom' },
    { name: 'Republic Day', match: () => month === 1 && day >= 22 && day <= 26, gold: '#ea580c', goldHover: '#15803d', bg: '#fafaf9', tag: 'Happy Republic Day • Made in India, Built for the World' },
    { name: 'Holi', match: () => month === 3 && day >= 1 && day <= 28, gold: '#db2777', goldHover: '#be185d', bg: '#fdfaff', tag: 'Festival of Colors • Vibrant Exhibition Designs' },
    { name: 'Independence Day', match: () => month === 8 && day >= 11 && day <= 15, gold: '#ea580c', goldHover: '#15803d', bg: '#fafaf9', tag: 'Happy Independence Day • BoothLoom India' },
    { name: 'Diwali', match: () => (month === 10 && day >= 15) || (month === 11 && day <= 15), gold: '#d97706', goldHover: '#b45309', bg: '#fffdf7', tag: 'Happy Diwali • Illuminate Your Brand at Every Expo' }
  ];

  // Curated luxury palettes that rotate on every page load when no festival is active
  const luxuryPalettes = [
    { gold: '#b8862d', goldHover: '#9a6f22', bg: '#fafaf9' }, // Champagne Gold
    { gold: '#0f766e', goldHover: '#115e59', bg: '#f8fafc' }, // Emerald Slate
    { gold: '#1d4ed8', goldHover: '#1e40af', bg: '#f8fafc' }, // Royal Cobalt
    { gold: '#9333ea', goldHover: '#7e22ce', bg: '#faf9fc' }  // Imperial Amethyst
  ];

  const activeFestival = festivals.find(f => f.match());
  const chosen = activeFestival || luxuryPalettes[Math.floor(Math.random() * luxuryPalettes.length)];

  const root = document.documentElement;
  root.style.setProperty('--gold', chosen.gold);
  root.style.setProperty('--gold-hover', chosen.goldHover);
  root.style.setProperty('--bg-gallery', chosen.bg);

  if (activeFestival) {
    const heroBadge = document.querySelector('.hero-badge');
    if (heroBadge) heroBadge.textContent = activeFestival.tag;
  }
})();
