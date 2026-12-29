(function () {
  return; // Temporarily paused per user request
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec';
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  function getFestivalContext() {
    if (month === 12 && day >= 21 && day <= 26) return 'Christmas (Dec 25) — MUST feel unmistakably like Christmas: render animated swinging red/gold jingle bells, pine garland, or Santa sleigh SVG in creativeHtml + warm crimson/pine/gold accents.';
    if ((month === 12 && day >= 28) || (month === 1 && day <= 3)) return 'New Year 2027 — MUST feel like New Year: render animated 2027 golden fireworks/confetti & celebration sparkles in creativeHtml.';
    if (month === 1 && day >= 10 && day <= 15) return 'Makar Sankranti — render colorful flying kites SVG & warm harvest gold accents.';
    if (month === 1 && day >= 22 && day <= 26) return 'Republic Day (India) — render tasteful saffron, white & green tricolor ribbon/chakra accents.';
    if (month === 3) return 'Holi — render vibrant pastel color splashes & festive spring accents.';
    if (month === 8 && day >= 11 && day <= 15) return 'Independence Day (India) — render tricolor celebration ribbon & pride accents.';
    if (month === 10 || month === 11) return 'Diwali — MUST feel like Diwali: render glowing golden diyas & warm festive rangoli/light accents in creativeHtml.';
    return 'International Luxury Exhibition — clean architectural UI effects.';
  }

  // Curated luxury fallback presets (guarantees visible change on EVERY reload & Private Window)
  const presets = [
    {
      gold: '#b8862d', goldHover: '#9a6f22', bgGallery: '#fafaf9', textPrimary: '#0a0a0a',
      headingFont: "'Cormorant Garamond', Georgia, serif",
      heroBadge: 'Christmas Exclusive • 15% Off',
      heroHeadline: 'Exhibition Stalls That Attract Visitors & Win Business.',
      flipHero: false,
      creativeEffect: 'scrollBar',
      keyframesCss: '@keyframes hIn{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}} .hero-grid>div:first-child{animation:hIn .8s ease both} .hero-image-wrap{animation:hIn 1s .15s ease both}'
    },
    {
      gold: '#1b4332', goldHover: '#081c15', bgGallery: '#f4f7f5', textPrimary: '#0b1912',
      headingFont: "'Plus Jakarta Sans', sans-serif",
      heroBadge: 'Festive Edition • Free 3D Design',
      heroHeadline: 'Architectural Booths Built for Maximum Impact.',
      flipHero: true,
      creativeEffect: 'cardTilt',
      keyframesCss: '@keyframes gL{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:translateX(0)}} @keyframes gR{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:translateX(0)}} .hero-grid>div:first-child{animation:gL .8s ease both} .hero-image-wrap{animation:gR .9s .1s ease both}'
    },
    {
      gold: '#1e3a5f', goldHover: '#102542', bgGallery: '#f4f7fb', textPrimary: '#0f172a',
      headingFont: "'Cormorant Garamond', Georgia, serif",
      heroBadge: 'Smart Stall Engineering',
      heroHeadline: 'Command Every Trade Show With Precision Design.',
      flipHero: false,
      creativeEffect: 'cursorGlow',
      keyframesCss: '@keyframes bIn{from{opacity:0;filter:blur(6px);transform:scale(.97)}to{opacity:1;filter:blur(0);transform:scale(1)}} .hero-grid>div:first-child{animation:bIn .85s ease both} .hero-image-wrap{animation:bIn 1s .15s ease both}'
    },
    {
      gold: '#7c2d12', goldHover: '#431407', bgGallery: '#fcf8f5', textPrimary: '#1c100b',
      headingFont: "'Plus Jakarta Sans', sans-serif",
      heroBadge: '45+ Countries • Local Execution',
      heroHeadline: 'Spaces That Turn Footfall Into Qualified Leads.',
      flipHero: true,
      creativeEffect: 'auroraWave',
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
    // Gatekeeper: block dark backgrounds on light-text containers (.hero, body, .card, .navbar, .footer) without breaking .btn-primary
    if (typeof design.customCss === 'string' && !/script|expression|url\(/i.test(design.customCss)) {
      const safeCss = design.customCss
        .replace(/(\.hero|body|\.card|\.navbar|\.footer)[^{]*\{[^}]*\}/gi, m =>
          m.replace(/background(-color)?\s*:\s*#[0-5][0-9a-fA-F]{2,5}/gi, 'background-color: #fafaf9')
        )
        .replace(/(\.navbar)[^{]*\{[^}]*\}/gi, m =>
          m.replace(/(padding|height|min-height|width)\s*:[^;]+;?/gi, '')
        )
        .slice(0, 1400);
      const cStyle = document.createElement('style');
      cStyle.textContent = safeCss;
      document.head.appendChild(cStyle);
    }
    if (typeof design.creativeHtml === 'string' && !/<script|on\w+=/i.test(design.creativeHtml)) {
      let festWrap = document.getElementById('aiCreativeStage');
      if (!festWrap) {
        festWrap = document.createElement('div');
        festWrap.id = 'aiCreativeStage';
        festWrap.style.cssText = 'position:fixed;top:80px;right:20px;max-width:220px;pointer-events:none;z-index:950;overflow:hidden;';
        document.body.appendChild(festWrap);
      }
      festWrap.innerHTML = design.creativeHtml.slice(0, 2500);
    }
    if (typeof design.popupCss === 'string' && !/script|expression|url\(/i.test(design.popupCss)) {
      const pStyle = document.createElement('style');
      pStyle.textContent = design.popupCss.slice(0, 1000);
      document.head.appendChild(pStyle);
    }
    if (typeof design.creativeJs === 'string' && !/fetch|XMLHttpRequest|cookie|localStorage|sessionStorage|eval|Function|innerHTML|outerHTML|document\.write/i.test(design.creativeJs)) {
      try {
        new Function(design.creativeJs.slice(0, 2400))();
      } catch (e) {}
    }
    if (Array.isArray(design.sectionRewrites)) {
      const headers = document.querySelectorAll('.section-header');
      design.sectionRewrites.forEach((rw, i) => {
        if (!headers[i]) return;
        const h2 = headers[i].querySelector('h2');
        const p = headers[i].querySelector('p');
        if (h2 && typeof rw.h2 === 'string') h2.textContent = rw.h2.slice(0, 80);
        if (p && typeof rw.p === 'string') p.textContent = rw.p.slice(0, 180);
      });
    }

    if (typeof design.keyframesCss === 'string' && !/script|expression|url\(/i.test(design.keyframesCss)) {
      const style = document.createElement('style');
      style.textContent = design.keyframesCss.slice(0, 1200);
      document.head.appendChild(style);
    }

    if (typeof design.creativeEffect === 'string') {
      runCreativeEffect(design.creativeEffect);
    }
  }

  function runCreativeEffect(effect) {
    if (effect === 'scrollBar') {
      const bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;width:0%;background:var(--gold);z-index:9999;transition:width 0.1s;';
      document.body.appendChild(bar);
      window.addEventListener('scroll', () => {
        const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
      });
    } else if (effect === 'cardTilt') {
      document.querySelectorAll('.card, .portfolio-card').forEach(card => {
        card.addEventListener('mousemove', e => {
          const r = card.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width - 0.5) * 8;
          const y = ((e.clientY - r.top) / r.height - 0.5) * -8;
          card.style.transform = `perspective(700px) rotateX(${y}deg) rotateY(${x}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
      });
    } else if (effect === 'cursorGlow') {
      const glow = document.createElement('div');
      glow.style.cssText = 'position:fixed;width:260px;height:260px;border-radius:50%;pointer-events:none;z-index:1400;background:radial-gradient(circle,rgba(184,134,45,0.12) 0%,transparent 70%);transform:translate(-50%,-50%);transition:left 0.08s,top 0.08s;';
      document.body.appendChild(glow);
      window.addEventListener('mousemove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
    } else if (effect === 'auroraWave') {
      const st = document.createElement('style');
      st.textContent = '@keyframes auroraShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}} .hero{background-size:200% 200%;animation:auroraShift 8s ease infinite;}';
      document.head.appendChild(st);
    }
  }

  // 1. Immediately apply a procedurally varied luxury look + animation on every load
  let idx = Math.floor(Math.random() * presets.length);
  try {
    const last = parseInt(localStorage.getItem('XPOLOGY_look_idx') || '-1', 10);
    if (last >= 0) idx = (last + 1) % presets.length;
    localStorage.setItem('XPOLOGY_look_idx', String(idx));
  } catch (e) {}

  const chosen = Object.assign({}, presets[idx]);
  const dur = (0.65 + Math.random() * 0.5).toFixed(2);
  const dynamicAnims = [
    `@keyframes dynA{from{opacity:0;transform:perspective(800px) rotateX(8deg) translateY(24px)}to{opacity:1;transform:perspective(800px) rotateX(0) translateY(0)}} .hero-grid>div:first-child,.hero-image-wrap{animation:dynA ${dur}s cubic-bezier(.16,1,.3,1) both}`,
    `@keyframes dynB{from{opacity:0;clip-path:inset(0 100% 0 0)}to{opacity:1;clip-path:inset(0 0 0 0)}} .hero-grid>div:first-child,.hero-image-wrap{animation:dynB ${dur}s cubic-bezier(.16,1,.3,1) both}`,
    `@keyframes dynC{from{opacity:0;transform:scale(0.92) translateY(20px)}to{opacity:1;transform:scale(1) translateY(0)}} .hero-grid>div:first-child,.hero-image-wrap{animation:dynC ${dur}s cubic-bezier(.34,1.56,.64,1) both}`,
    `@keyframes dynD{from{opacity:0;filter:blur(10px);transform:translateX(-24px)}to{opacity:1;filter:blur(0);transform:translateX(0)}} .hero-grid>div:first-child,.hero-image-wrap{animation:dynD ${dur}s ease-out both}`
  ];
  chosen.keyframesCss = dynamicAnims[Math.floor(Math.random() * dynamicAnims.length)];
  // Live LLM Architect (gemini-3.1-flash-lite via Google Apps Script) on every page reload
  (async function () {
    try {
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'gemini',
          systemPrompt: 'You are an infinitely creative senior international web architect for XPOLOGY Exhibitions. Output ONLY raw JSON.',
          prompt: `Date: ${now.toDateString()}, Seed: ${Math.random().toString(36).slice(2, 9)}, Active Event/Festival: ${getFestivalContext()}.
STRICT CONTRAST RULE: All backgrounds (.hero, body, .card, .navbar, .footer) MUST remain LIGHT (#ffffff, #fafaf9, #f8fafc) because text is dark (#0a0a0a). NEVER use dark backgrounds.
MANDATORY CREATIVE MISSION:
1. In customCss: Visibly redesign the Header (.navbar) and Footer (.footer) + .card + .btn-primary on every reload.
2. In creativeJs: You MUST inject a VISIBLE, animated creative DOM/SVG element on the page matching the active festival (e.g. for Christmas: a festive ribbon/garland along the navbar, swinging jingle bells, or a small Santa sleigh gliding across the screen; for normal days: an interactive kinetic architectural element). Make it unmistakable!
Return ONLY raw JSON with keys: gold, goldHover, bgGallery (#ffffff/#fafaf9/#f8fafc), textPrimary (#0a0a0a/#0f172a), headingFont, cardRadius, customCss (keep .btn-primary dark with #ffffff text!), popupCss, keyframesCss, creativeHtml (safe animated SVG/HTML festive or architectural elements placed in a fixed overlay, NO <script>), creativeJs (safe DOM/Canvas JS under 2000 chars), sectionRewrites (array of {h2, p} for first 3 sections).`
        })
      });
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) applyDesign(JSON.parse(jsonMatch[0]));
    } catch (e) {}
  })();
})();
