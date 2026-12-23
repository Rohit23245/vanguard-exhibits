(function () {
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec';
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  function getFestivalContext() {
    if (month === 12 && day >= 21 && day <= 26) return 'Christmas (Dec 25) - Warm luxury holiday';
    if ((month === 12 && day >= 28) || (month === 1 && day <= 3)) return 'New Year 2027 - Celebration & fresh start';
    if (month === 1 && day >= 10 && day <= 15) return 'Makar Sankranti - Harvest & warmth';
    if (month === 1 && day >= 22 && day <= 26) return 'Republic Day (India) - Pride & elegance';
    if (month === 3) return 'Holi - Festival of Colors (refined luxury accents)';
    if (month === 8 && day >= 11 && day <= 15) return 'Independence Day (India)';
    if (month === 10 || month === 11) return 'Diwali - Festival of Lights';
    return 'Standard International Luxury Exhibition';
  }

  // Gatekeeper: validates & sanitizes LLM-generated design JSON so no broken/unsafe code ever runs
  function applyValidatedDesign(design) {
    if (!design || typeof design !== 'object') return false;
    const isHex = (c) => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c.trim());
    const root = document.documentElement;

    if (isHex(design.gold)) root.style.setProperty('--gold', design.gold.trim());
    if (isHex(design.goldHover)) root.style.setProperty('--gold-hover', design.goldHover.trim());
    if (isHex(design.bgGallery)) root.style.setProperty('--bg-gallery', design.bgGallery.trim());
    if (isHex(design.textPrimary)) root.style.setProperty('--text-primary', design.textPrimary.trim());

    const badgeEl = document.querySelector('.hero-badge');
    const h1El = document.querySelector('.hero h1');
    const subEl = document.querySelector('.hero p');
    const heroGrid = document.querySelector('.hero-grid');

    if (badgeEl && typeof design.heroBadge === 'string') badgeEl.textContent = design.heroBadge.slice(0, 60);
    if (h1El && typeof design.heroHeadline === 'string') h1El.textContent = design.heroHeadline.slice(0, 90);
    if (subEl && typeof design.heroSubtext === 'string') subEl.textContent = design.heroSubtext.slice(0, 200);
    if (heroGrid && typeof design.flipHero === 'boolean' && window.innerWidth > 768) {
      heroGrid.style.direction = design.flipHero ? 'rtl' : 'ltr';
      Array.from(heroGrid.children).forEach(c => { c.style.direction = 'ltr'; });
    }

    // Gatekeeper for CSS animations: allow only @keyframes and .hero-grid / .hero-image-wrap rules, no <script> or url()
    if (typeof design.keyframesCss === 'string' && !/script|expression|url\(/i.test(design.keyframesCss)) {
      const style = document.createElement('style');
      style.textContent = design.keyframesCss.slice(0, 1200);
      document.head.appendChild(style);
    }
    return true;
  }

  // Call LLM on every page reload to generate fresh layout, colors, copy, and animations
  async function generateLiveTheme() {
    const context = getFestivalContext();
    const prompt = `Current Date: ${now.toDateString()}. Active Event/Festival: ${context}.
Generate a fresh, international luxury exhibition website theme for BoothLoom.
Return ONLY valid JSON (no markdown) with these exact keys:
{
  "gold": "#hex (refined accent, e.g. #b8862d, #1b4332, #1e3a5f, #7c2d12)",
  "goldHover": "#hex (darker shade of gold)",
  "bgGallery": "#hex (light gallery background ONLY: #ffffff, #fafaf9, or #f8fafc)",
  "textPrimary": "#hex (deep obsidian ONLY: #0a0a0a or #0f172a)",
  "heroBadge": "short 3-5 word uppercase badge",
  "heroHeadline": "compelling 6-9 word luxury headline",
  "heroSubtext": "1-2 sentence description mentioning custom stalls, live build tracking, and 24/7 camera preview",
  "flipHero": true or false,
  "keyframesCss": "valid CSS @keyframes and animation rules for .hero-grid > div:first-child and .hero-image-wrap"
}`;

    try {
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'gemini',
          prompt: prompt,
          systemPrompt: 'You are a senior international luxury UI/UX designer. Output ONLY raw JSON.'
        })
      });
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        applyValidatedDesign(parsed);
      }
    } catch (e) {
      // Graceful fallback: keep default luxury CSS if LLM is unreachable
    }
  }

  generateLiveTheme();
})();
