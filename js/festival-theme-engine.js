(function () {
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec';
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  function getFestivalContext() {
    if (month === 12 && day >= 21 && day <= 26) return 'Christmas (Dec 25)';
    if ((month === 12 && day >= 28) || (month === 1 && day <= 3)) return 'New Year 2027';
    if (month === 1 && day >= 10 && day <= 15) return 'Makar Sankranti';
    if (month === 1 && day >= 22 && day <= 26) return 'Republic Day';
    if (month === 3) return 'Holi';
    if (month === 8 && day >= 11 && day <= 15) return 'Independence Day';
    if (month === 10 || month === 11) return 'Diwali';
    return 'International Luxury Exhibition';
  }

  // Curated luxury fallback presets (guarantees visible change on EVERY reload & Private Window)
  const presets = [
    {
      gold: '#b8862d', goldHover: '#9a6f22', bgGallery: '#fafaf9', textPrimary: '#0a0a0a',
      headingFont: "'Cormorant Garamond', Georgia, serif",
      heroBadge: 'Christmas Exclusive • 15% Off',
      heroHeadline: 'Exhibition Stalls That Attract Visitors & Win Business.',
      flipHero: false,
      particleStyle: 'snow', particleColor: 'rgba(184, 134, 45, 0.45)',
      keyframesCss: '@keyframes hIn{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}} .hero-grid>div:first-child{animation:hIn .8s ease both} .hero-image-wrap{animation:hIn 1s .15s ease both}'
    },
    {
      gold: '#1b4332', goldHover: '#081c15', bgGallery: '#f4f7f5', textPrimary: '#0b1912',
      headingFont: "'Plus Jakarta Sans', sans-serif",
      heroBadge: 'Festive Edition • Free 3D Design',
      heroHeadline: 'Architectural Booths Built for Maximum Impact.',
      flipHero: true,
      particleStyle: 'stars', particleColor: 'rgba(27, 67, 50, 0.4)',
      keyframesCss: '@keyframes gL{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:translateX(0)}} @keyframes gR{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:translateX(0)}} .hero-grid>div:first-child{animation:gL .8s ease both} .hero-image-wrap{animation:gR .9s .1s ease both}'
    },
    {
      gold: '#1e3a5f', goldHover: '#102542', bgGallery: '#f4f7fb', textPrimary: '#0f172a',
      headingFont: "'Cormorant Garamond', Georgia, serif",
      heroBadge: 'Smart Stall Engineering',
      heroHeadline: 'Command Every Trade Show With Precision Design.',
      flipHero: false,
      particleStyle: 'confetti', particleColor: 'rgba(30, 58, 95, 0.35)',
      keyframesCss: '@keyframes bIn{from{opacity:0;filter:blur(6px);transform:scale(.97)}to{opacity:1;filter:blur(0);transform:scale(1)}} .hero-grid>div:first-child{animation:bIn .85s ease both} .hero-image-wrap{animation:bIn 1s .15s ease both}'
    },
    {
      gold: '#7c2d12', goldHover: '#431407', bgGallery: '#fcf8f5', textPrimary: '#1c100b',
      headingFont: "'Plus Jakarta Sans', sans-serif",
      heroBadge: '45+ Countries • Local Execution',
      heroHeadline: 'Spaces That Turn Footfall Into Qualified Leads.',
      flipHero: true,
      particleStyle: 'embers', particleColor: 'rgba(184, 134, 45, 0.5)',
      keyframesCss: '@keyframes fIn{from{opacity:0;transform:translateY(-18px)}to{opacity:1;transform:translateY(0)}} .hero-grid>div:first-child{animation:fIn .8s ease both} .hero-image-wrap{animation:fIn .95s .1s ease both}'
    }
  ];

  function applyDesign(design) {
    if (!design || typeof design !== 'object') return;
    const isHex = (c) => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c.trim());
    const root = document.documentElement;

    if (isHex(design.gold)) root.style.setProperty('--gold', design.gold.trim());
    if (isHex(design.goldHover)) root.style.setProperty('--gold-hover', design.goldHover.trim());
    if (isHex(design.bgGallery)) root.style.setProperty('--bg-gallery', design.bgGallery.trim());
    if (isHex(design.textPrimary)) root.style.setProperty('--text-primary', design.textPrimary.trim());

    if (typeof design.headingFont === 'string') {
      document.querySelectorAll('h1, h2, h3').forEach(el => { el.style.fontFamily = design.headingFont; });
    }
    if (typeof design.cardRadius === 'string' && /^\d{1,2}px$/.test(design.cardRadius.trim())) {
      root.style.setProperty('--radius-md', design.cardRadius.trim());
    }
    if (typeof design.customCss === 'string' && !/script|expression|url\(/i.test(design.customCss)) {
      const cStyle = document.createElement('style');
      cStyle.textContent = design.customCss.slice(0, 1400);
      document.head.appendChild(cStyle);
    }
    if (typeof design.creativeJs === 'string' && !/fetch|XMLHttpRequest|cookie|localStorage|sessionStorage|eval|Function|innerHTML|outerHTML|document\.write/i.test(design.creativeJs)) {
      try {
        new Function(design.creativeJs.slice(0, 1800))();
      } catch (e) {}
    }

    if (typeof design.keyframesCss === 'string' && !/script|expression|url\(/i.test(design.keyframesCss)) {
      const style = document.createElement('style');
      style.textContent = design.keyframesCss.slice(0, 1200);
      document.head.appendChild(style);
    }

    if (typeof design.particleStyle === 'string') {
      startParticles(design.particleStyle, design.particleColor || 'rgba(184, 134, 45, 0.45)');
    }
  }

  let particleRaf = null;
  function startParticles(styleType, color) {
    let canvas = document.getElementById('ambientParticleCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'ambientParticleCanvas';
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1500;';
      document.body.appendChild(canvas);
    }
    if (particleRaf) cancelAnimationFrame(particleRaf);
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const items = Array.from({ length: 34 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 3 + 1.5, d: Math.random() * 0.9 + 0.35
    }));
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const confettiPalette = ['#b8862d', '#b91c1c', '#15803d', '#1e3a5f'];
      items.forEach((p, idx) => {
        ctx.fillStyle = styleType === 'confetti' ? confettiPalette[idx % confettiPalette.length] : color;
        ctx.beginPath();
        if (styleType === 'confetti') {
          ctx.fillRect(p.x, p.y, p.r * 2.6, p.r * 1.2);
        } else if (styleType === 'stars') {
          ctx.moveTo(p.x, p.y - p.r * 1.6);
          ctx.lineTo(p.x + p.r * 0.5, p.y - p.r * 0.5);
          ctx.lineTo(p.x + p.r * 1.6, p.y);
          ctx.lineTo(p.x + p.r * 0.5, p.y + p.r * 0.5);
          ctx.lineTo(p.x, p.y + p.r * 1.6);
          ctx.lineTo(p.x - p.r * 0.5, p.y + p.r * 0.5);
          ctx.lineTo(p.x - p.r * 1.6, p.y);
          ctx.lineTo(p.x - p.r * 0.5, p.y - p.r * 0.5);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        p.y += styleType === 'embers' ? -p.d : p.d;
        p.x += Math.sin(p.y * 0.015) * 0.4;
        if (p.y > h) { p.y = -6; p.x = Math.random() * w; }
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
      });
      particleRaf = requestAnimationFrame(draw);
    }
    draw();
  }

  // 1. Immediately apply a procedurally varied luxury look + animation on every load
  let idx = Math.floor(Math.random() * presets.length);
  try {
    const last = parseInt(localStorage.getItem('XPOLOGY_look_idx') || '-1', 10);
    if (last >= 0) idx = (last + 1) % presets.length;
    localStorage.setItem('XPOLOGY_look_idx', String(idx));
  } catch (e) {}

  const chosen = Object.assign({}, presets[idx]);
  const particleTypes = ['snow', 'stars', 'confetti', 'embers'];
  chosen.particleStyle = particleTypes[Math.floor(Math.random() * particleTypes.length)];
  const dur = (0.65 + Math.random() * 0.5).toFixed(2);
  const dynamicAnims = [
    `@keyframes dynA{from{opacity:0;transform:perspective(800px) rotateX(8deg) translateY(24px)}to{opacity:1;transform:perspective(800px) rotateX(0) translateY(0)}} .hero-grid>div:first-child,.hero-image-wrap{animation:dynA ${dur}s cubic-bezier(.16,1,.3,1) both}`,
    `@keyframes dynB{from{opacity:0;clip-path:inset(0 100% 0 0)}to{opacity:1;clip-path:inset(0 0 0 0)}} .hero-grid>div:first-child,.hero-image-wrap{animation:dynB ${dur}s cubic-bezier(.16,1,.3,1) both}`,
    `@keyframes dynC{from{opacity:0;transform:scale(0.92) translateY(20px)}to{opacity:1;transform:scale(1) translateY(0)}} .hero-grid>div:first-child,.hero-image-wrap{animation:dynC ${dur}s cubic-bezier(.34,1.56,.64,1) both}`,
    `@keyframes dynD{from{opacity:0;filter:blur(10px);transform:translateX(-24px)}to{opacity:1;filter:blur(0);transform:translateX(0)}} .hero-grid>div:first-child,.hero-image-wrap{animation:dynD ${dur}s ease-out both}`
  ];
  chosen.keyframesCss = dynamicAnims[Math.floor(Math.random() * dynamicAnims.length)];
  applyDesign(chosen);

  // 2. Also call live LLM to upgrade with AI-generated theme if available
  (async function () {
    try {
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'gemini',
          tools: [{ googleSearch: {} }],
          prompt: `Date: ${now.toDateString()}, Seed: ${Math.random().toString(36).slice(2, 8)}, Event: ${getFestivalContext()}. Research current trending 2026-2027 luxury web design on Google, then invent a COMPLETELY NEW creative visual activity (NOT just snowfall—e.g. a golden cursor trail, 3D card tilt on mousemove, top scroll progress bar, aurora gradient wave, or constellation canvas). Return ONLY raw JSON with keys: gold, goldHover, bgGallery (#ffffff/#fafaf9/#f8fafc), textPrimary (#0a0a0a/#0f172a), headingFont, cardRadius, particleStyle ("snow"|"stars"|"confetti"|"embers"), particleColor, keyframesCss, customCss, creativeJs (safe self-contained JS under 1500 chars creating a unique visual/interactive effect).`,
          systemPrompt: 'You are an avant-garde luxury web designer with Google Search access. Output ONLY raw JSON.'
        })
      });
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) applyDesign(JSON.parse(jsonMatch[0]));
    } catch (e) {}
  })();
})();
