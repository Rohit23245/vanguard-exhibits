(function () {
  const MODEL = 'models/gemini-2.5-flash-native-audio-preview-09-2025';
  const style = document.createElement('style');
  style.textContent = `
    @keyframes orbHalo { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    @keyframes orbBreath {
      0%, 100% { box-shadow: 0 8px 24px rgba(184, 134, 45, 0.35), 0 0 0 0 rgba(184, 134, 45, 0.4); }
      50% { box-shadow: 0 10px 30px rgba(184, 134, 45, 0.55), 0 0 0 8px rgba(184, 134, 45, 0); }
    }
    .voice-dock { position: fixed; bottom: 20px; left: 20px; z-index: 1001; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'DM Sans', sans-serif; }
    .voice-row { display: flex; align-items: center; gap: 10px; }
    .voice-caption-box {
      background: #ffffff; color: #0a0a0a; border: 1px solid #e4e4e7; border-radius: 14px;
      padding: 12px 16px; max-width: 310px; font-size: 0.85rem; line-height: 1.45;
      box-shadow: 0 12px 32px rgba(0,0,0,0.14); display: none;
    }
    .voice-caption-box.show { display: block; }
    .voice-orb-btn {
      position: relative; width: 60px; height: 60px; border-radius: 50%; border: none;
      background: radial-gradient(circle at 30% 25%, #fff7e6 0%, #d4af37 32%, #9a6f22 68%, #0a0a0a 100%);
      color: #0a0a0a; cursor: pointer; display: flex; align-items: center; justify-content: center;
      animation: orbBreath 2.8s infinite ease-in-out; transition: transform 0.08s ease-out; will-change: transform;
    }
    .voice-orb-btn::before {
      content: ''; position: absolute; inset: -3px; border-radius: 50%;
      background: conic-gradient(from 0deg, transparent 0deg, #f5efe2 90deg, #b8862d 180deg, transparent 270deg);
      z-index: -1; animation: orbHalo 4s linear infinite;
    }
    .voice-orb-btn.active { box-shadow: 0 0 28px rgba(16, 185, 129, 0.7); }
    .voice-mini-pill {
      background: rgba(10, 10, 10, 0.92); color: #ffffff; padding: 10px 16px; border-radius: 14px;
      font-size: 0.82rem; font-weight: 500; max-width: 290px; line-height: 1.4;
      display: none; box-shadow: 0 8px 24px rgba(0,0,0,0.22);
    }
    .ai-highlight-pulse {
      outline: 3px solid #b8862d !important;
      box-shadow: 0 0 36px rgba(184, 134, 45, 0.45) !important;
      transition: all 0.4s ease !important;
    }
    .voice-mini-pill.show { display: block; }
  `;
  document.head.appendChild(style);

  const dock = document.createElement('div');
  dock.className = 'voice-dock';
  dock.innerHTML = `
    <div id="voiceCaptionBox" class="voice-caption-box"></div>
    <div class="voice-row">
      <button id="voiceOrbBtn" class="voice-orb-btn" aria-label="AI Voice Assistant" title="Talk to XPOLOGY AI">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="M12 2.5L14.2 8.3L20 10.5L14.2 12.7L12 18.5L9.8 12.7L4 10.5L9.8 8.3L12 2.5Z" fill="#0a0a0a"/>
          <circle cx="18.5" cy="5.5" r="1.4" fill="#0a0a0a"/>
          <path d="M5.5 18.5L6.3 20.2L8 21L6.3 21.8L5.5 23.5L4.7 21.8L3 21L4.7 20.2L5.5 18.5Z" fill="#0a0a0a"/>
        </svg>
      </button>
      <div id="voiceMiniPill" class="voice-mini-pill"></div>
    </div>
  `;
  document.body.appendChild(dock);

  const orbBtn = document.getElementById('voiceOrbBtn');
  const miniPill = document.getElementById('voiceMiniPill');
  const captionBox = document.getElementById('voiceCaptionBox');

  let ws = null;
  let audioCtx = null;
  let outAnalyser = null;
  let outData = null;
  let outRaf = null;
  let isAgentSpeaking = false;
  let micStream = null;
  let processor = null;
  let nextPlayTime = 0;
  let waitTimer = null;
  let waitStart = 0;
  let tourStep = 0;
  const tourPrompts = [
    'Tell a captivating 1-sentence story in Hindi/Hinglish: "Namaste sir! Sochiye aapka brand expo hall mein sabse alag chamak raha hai, aur aap apne phone par live dekh rahe hain ki stall kitna ready hua." Call highlight_section("Live Mobile App Tracking").',
    'Continue the story in 1 short sentence after calling highlight_section("Plan Your Stand"): "Yahan Plan Your Stand mein aap 7,500 per sqm ke hisaab se apna exact budget aur 3D footprint dekh sakte hain."',
    'Continue the story in 1 short sentence after calling highlight_section("Live Stall Tracking"): "Aur sabse khas—24/7 live stall camera aur har visitor ki full profile aapko seedha panel mein milti hai."',
    'Finish the story in 1 short sentence: "Sir, kya main aapko hamara Portfolio ya 2027 Shows page khol kar dikhau, ya aapka free 3D design save kar doon?"'
  ];

  function startWaitCounter() {
    if (waitTimer) return;
    waitStart = performance.now();
    waitTimer = setInterval(() => {
      const sec = ((performance.now() - waitStart) / 1000).toFixed(1);
      showStatus(`Thinking... ${sec}s`);
      if (parseFloat(sec) > 5.0) {
        stopWaitCounter();
        showStatus('Listening... Speak now');
      }
    }, 100);
  }

  function stopWaitCounter() {
    if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
  }

  function showStatus(msg) {
    miniPill.textContent = msg;
    miniPill.classList.add('show');
  }

  function stopVoiceSession() {
    localStorage.removeItem('xpology_voice_active');
    localStorage.removeItem('xpology_tour_context');
    stopWaitCounter();
    orbBtn.classList.remove('active');
    orbBtn.style.transform = 'scale(1)';
    if (outRaf) { cancelAnimationFrame(outRaf); outRaf = null; }
    if (processor) { processor.disconnect(); processor = null; }
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    if (ws) { try { ws.close(); } catch (e) {} ws = null; }
    miniPill.classList.remove('show');
    captionBox.classList.remove('show');
    captionBox.textContent = '';
  }

  function startOutputVisualizer() {
    if (outRaf || !outAnalyser) return;
    const tick = () => {
      if (!ws) return;
      outAnalyser.getByteFrequencyData(outData);
      let sum = 0;
      for (let i = 0; i < outData.length; i++) sum += outData[i];
      const avg = sum / outData.length / 255;
      if (avg > 0.015) {
        isAgentSpeaking = true;
        const scale = 1 + Math.min(avg * 0.75, 0.38);
        orbBtn.style.transform = `scale(${scale.toFixed(3)})`;
      } else {
        isAgentSpeaking = false;
      }
      outRaf = requestAnimationFrame(tick);
    };
    tick();
  }

  function playPcm24k(base64Data) {
    stopWaitCounter();
    showStatus('Speaking...');
    if (!audioCtx) return;
    const bin = atob(base64Data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;

    const buf = audioCtx.createBuffer(1, float32.length, 24000);
    buf.getChannelData(0).set(float32);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    if (!outAnalyser) {
      outAnalyser = audioCtx.createAnalyser();
      outAnalyser.fftSize = 64;
      outData = new Uint8Array(outAnalyser.frequencyBinCount);
      outAnalyser.connect(audioCtx.destination);
      startOutputVisualizer();
    }
    src.connect(outAnalyser);
    const now = audioCtx.currentTime;
    if (nextPlayTime < now) nextPlayTime = now;
    src.start(nextPlayTime);
    nextPlayTime += buf.duration;
    src.onended = () => {
      if (audioCtx && audioCtx.currentTime >= nextPlayTime - 0.05) {
        isAgentSpeaking = false;
        orbBtn.style.transform = 'scale(1)';
        showStatus('Listening...');
      }
    };
  }

  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec';

  const liveTools = [{
    functionDeclarations: [
      {
        name: 'navigate_to',
        description: 'Navigate the visitor to a specific page on the website.',
        parameters: { type: 'OBJECT', properties: { page: { type: 'STRING', enum: ['index.html', 'services.html', 'portfolio.html', 'exhibitions-2027.html', 'about.html', 'contact.html'] } }, required: ['page'] }
      },
      {
        name: 'save_inquiry',
        description: 'Save a client inquiry to Google Sheets after collecting their name, email, and event/city.',
        parameters: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' }, email: { type: 'STRING' },
            event: { type: 'STRING' }, size: { type: 'STRING' }, notes: { type: 'STRING' }
          },
          required: ['name', 'email', 'event']
        }
      }
    ]
  }];

  async function executeLiveTool(call) {
    const { name, args } = call;
    if (name === 'navigate_to' && args?.page) {
      if (window.location.pathname.endsWith(args.page) || (args.page === 'index.html' && window.location.pathname === '/')) {
        return { status: 'already_on_page', page: args.page };
      }
      localStorage.setItem('xpology_tour_context', `We just navigated to ${args.page} (${document.title}) as part of the website tour. Explain this page's key sections briefly in Hindi/Hinglish and ask if they want to move to the next page.`);
      showStatus(`Opening ${args.page}...`);
      setTimeout(() => { window.location.href = args.page; }, 800);
      return { status: 'navigating', page: args.page };
    }
    if (name === 'highlight_section' && args?.keyword) {
      const kw = args.keyword.toLowerCase();
      const targets = Array.from(document.querySelectorAll('header, section'));
      const match = targets.find(el => el.textContent.toLowerCase().includes(kw));
      if (match) {
        match.style.scrollMarginTop = '90px';
        match.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const heading = match.querySelector('h1, h2, h3');
        const para = match.querySelector('p');
        if (heading) {
          heading.classList.add('ai-highlight-pulse');
          setTimeout(() => {
            heading.classList.remove('ai-highlight-pulse');
            if (para) {
              para.classList.add('ai-highlight-pulse');
              setTimeout(() => para.classList.remove('ai-highlight-pulse'), 2200);
            }
          }, 1400);
        } else {
          match.classList.add('ai-highlight-pulse');
          setTimeout(() => match.classList.remove('ai-highlight-pulse'), 3000);
        }
        return { status: 'highlighted', onScreenNow: heading ? heading.textContent.trim() : args.keyword };
      }
      return { status: 'not_found' };
    }
    if (name === 'save_inquiry') {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: args.name || '', email: args.email || '',
          event: args.event || '', size: args.size || '36-100',
          notes: args.notes || 'Closed via Voice Sales Agent'
        })
      });
      showStatus('Inquiry Saved!');
      return { status: 'saved', message: 'Inquiry saved to Google Sheets.' };
    }
    return { status: 'ok' };
  }

  // Pre-fetch voice key on page load so clicking the Orb connects instantly
  (async function prefetchKey() {
    if (sessionStorage.getItem('gemini_voice_key')) return;
    try {
      const r = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'get_voice_key' })
      });
      const d = await r.json();
      if (d.key) sessionStorage.setItem('gemini_voice_key', d.key);
    } catch (e) {}
  })();

  async function startVoiceSession(isResume = false) {
    localStorage.setItem('xpology_voice_active', 'true');
    showStatus('Connecting to XPOLOGY AI...');
    orbBtn.classList.add('active');

    let apiKey = sessionStorage.getItem('gemini_voice_key') || localStorage.getItem('gemini_voice_key') || '';
    if (!apiKey) {
      try {
        const keyRes = await fetch('https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec', {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'get_voice_key' })
        });
        const keyData = await keyRes.json();
        if (keyData.key) {
          apiKey = keyData.key;
          sessionStorage.setItem('gemini_voice_key', apiKey);
        }
      } catch (e) {}
    }
    if (!apiKey) {
      showStatus('Voice key not configured in Apps Script');
      setTimeout(stopVoiceSession, 2500);
      return;
    }
    audioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
    nextPlayTime = audioCtx.currentTime;

    const uri = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${apiKey}`;
    ws = new WebSocket(uri);

    ws.onopen = () => {
      ws.send(JSON.stringify({
        setup: {
          model: MODEL,
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } }
          },
          outputAudioTranscription: {},
          tools: liveTools,
          systemInstruction: {
            parts: [{ text: 'You are a polite, clear human sales executive for XPOLOGY (pronounced Ex-pology). Speak natural Hindi/Hinglish. EXACT TOUR SCRIPT: (1) When asked for a tour, say: "Website mein 6 pages hain: Home, Solutions, Portfolio, 2027 Shows, About, aur Contact. Kya aap Home page se shuru karna chahenge?" (2) When they say yes on Home, briefly explain Home ke key sections (Live App Tracking, Plan Your Stand Rs 7,500/sqm, Solutions, Live Panel) and ask: "Kya ab hum agle page Solutions par chalein?" (3) On yes, call navigate_to("services.html"), explain its key sections, and ask to go to Portfolio -> 2027 Shows -> About -> Contact in the exact same way.' }]
          }
        }
      }));
    };

    ws.onmessage = async (event) => {
      const text = event.data instanceof Blob ? await event.data.text() : event.data;
      const msg = JSON.parse(text);
      if (msg.setupComplete) {
        tourStep = 0;
        startWaitCounter();
        const savedCtx = localStorage.getItem('xpology_tour_context');
        localStorage.removeItem('xpology_tour_context');
        const firstMsg = savedCtx
          ? savedCtx
          : ((isResume || !isHome)
            ? `We are on ${document.title}. Briefly explain this page's key sections in Hindi/Hinglish and ask if they want to go to the next page or save an inquiry.`
            : 'Say in natural Hindi/Hinglish: "Namaste! XPOLOGY mein aapka swagat hai. Kya aap website ka tour lena chahenge, ya aapki koi specific inquiry hai?"');
        ws.send(JSON.stringify({
          clientContent: {
            turns: [{ role: 'user', parts: [{ text: firstMsg }] }],
            turnComplete: true
          }
        }));
        tourStep = 0;
        try {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const source = audioCtx.createMediaStreamSource(micStream);
          processor = audioCtx.createScriptProcessor(256, 1, 1);
          processor.onaudioprocess = (e) => {
            if (!ws || ws.readyState !== WebSocket.OPEN) return;
            const input = e.inputBuffer.getChannelData(0);
            const pcm = new Int16Array(input.length);
            let sum = 0;
            for (let i = 0; i < input.length; i++) {
              const s = Math.max(-1, Math.min(1, input[i]));
              pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
              sum += Math.abs(s);
            }
            const avgIn = sum / input.length;
            if (!isAgentSpeaking) {
              const scale = 1 + Math.min(avgIn * 2.5, 0.25);
              orbBtn.style.transform = `scale(${scale.toFixed(2)})`;
            }
            const b64 = btoa(String.fromCharCode(...new Uint8Array(pcm.buffer)));
            ws.send(JSON.stringify({
              realtimeInput: { mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: b64 }] }
            }));
          };
          source.connect(processor);
          processor.connect(audioCtx.destination);
        } catch (err) {
          showStatus('Mic permission denied');
        }
      }
      if (msg.toolCall?.functionCalls) {
        const responses = [];
        for (const fc of msg.toolCall.functionCalls) {
          const result = await executeLiveTool(fc);
          responses.push({ id: fc.id, name: fc.name, response: result });
        }
        ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
      }
      if (msg.serverContent?.turnComplete && tourStep > 0 && tourStep < tourPrompts.length) {
        const nextPrompt = tourPrompts[tourStep++];
        setTimeout(() => {
          if (ws && ws.readyState === WebSocket.OPEN && !isAgentSpeaking) {
            ws.send(JSON.stringify({
              clientContent: {
                turns: [{ role: 'user', parts: [{ text: nextPrompt }] }],
                turnComplete: true
              }
            }));
          }
        }, 300);
      }
      if (msg.serverContent?.outputTranscription?.text) {
        captionBox.textContent += msg.serverContent.outputTranscription.text;
        captionBox.classList.add('show');
      }
      const parts = msg?.serverContent?.modelTurn?.parts || [];
      for (const p of parts) {
        if (p.text) {
          const t = p.text.toLowerCase();
          if (t.includes('plan your')) executeLiveTool({ name: 'highlight_section', args: { keyword: 'Plan Your Stand' } });
          else if (t.includes('solution')) executeLiveTool({ name: 'highlight_section', args: { keyword: 'Our Solutions' } });
          else if (t.includes('tracking') || t.includes('camera')) executeLiveTool({ name: 'highlight_section', args: { keyword: 'Live Stall Tracking' } });
        }
        if (p.inlineData?.data) playPcm24k(p.inlineData.data);
      }
    };

    ws.onerror = () => {
      showStatus('Connection error');
      setTimeout(stopVoiceSession, 2000);
    };
    ws.onclose = () => stopVoiceSession();
  }

  orbBtn.addEventListener('click', () => {
    if (ws) stopVoiceSession();
    else startVoiceSession(false);
  });

  // Auto-resume voice agent across page navigations
  if (localStorage.getItem('xpology_voice_active') === 'true') {
    setTimeout(() => startVoiceSession(true), 600);
  }
})();
