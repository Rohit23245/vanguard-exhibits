(function () {
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec';
  const isAdminPage = window.location.pathname.includes('admin.html');

  const style = document.createElement('style');
  style.textContent = `
    .voice-dock {
      position: fixed; bottom: 20px; left: 20px; z-index: 1001;
      display: flex; align-items: center; gap: 12px;
      font-family: 'DM Sans', sans-serif;
    }
    .voice-orb-btn {
      width: 56px; height: 56px; border-radius: 50%; border: 2px solid #b8862d;
      background: radial-gradient(circle at 35% 35%, #f5efe2, #b8862d 60%, #0a0a0a 100%);
      color: #0a0a0a; cursor: pointer; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 8px 24px rgba(10, 10, 10, 0.25);
      transition: transform 0.08s ease-out, box-shadow 0.15s ease;
      will-change: transform;
    }
    .voice-orb-btn.speaking {
      border-color: #10b981;
      box-shadow: 0 0 24px rgba(16, 185, 129, 0.55);
    }
    .voice-orb-btn.listening {
      border-color: #b8862d;
      box-shadow: 0 0 24px rgba(184, 134, 45, 0.65);
    }
    .voice-mini-pill {
      background: rgba(10, 10, 10, 0.9); color: #ffffff;
      padding: 8px 14px; border-radius: 50px; font-size: 0.78rem; font-weight: 500;
      max-width: 240px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      display: none; box-shadow: 0 6px 18px rgba(0,0,0,0.18);
    }
    .voice-mini-pill.show { display: block; }
  `;
  document.head.appendChild(style);

  const dock = document.createElement('div');
  dock.className = 'voice-dock';
  dock.innerHTML = `
    <button id="voiceOrbBtn" class="voice-orb-btn" aria-label="AI Voice Assistant" title="Talk to BoothLoom AI">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" fill="currentColor" stroke="none"/>
        <path d="M4 17v2M8 15v6M16 15v6M20 17v2" stroke="currentColor" stroke-width="2"/>
      </svg>
    </button>
    <div id="voiceMiniPill" class="voice-mini-pill show">Ask BoothLoom AI</div>
  `;
  document.body.appendChild(dock);

  const orbBtn = document.getElementById('voiceOrbBtn');
  const miniPill = document.getElementById('voiceMiniPill');

  let audioCtx = null;
  let analyser = null;
  let micStream = null;
  let rafId = null;

  function stopMicVisualizer() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (micStream) {
      micStream.getTracks().forEach(t => t.stop());
      micStream = null;
    }
    orbBtn.style.transform = 'scale(1)';
    orbBtn.classList.remove('listening');
  }

  async function startMicVisualizer() {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const src = audioCtx.createMediaStreamSource(micStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      orbBtn.classList.add('listening');

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length / 255;
        const scale = 1 + Math.min(avg * 0.45, 0.35);
        orbBtn.style.transform = `scale(${scale.toFixed(3)})`;
        rafId = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      // Mic permission denied or unavailable
    }
  }

  function speakText(text) {
    miniPill.textContent = text;
    miniPill.classList.add('show');
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-IN';
    utter.rate = 1.02;
    orbBtn.classList.add('speaking');

    utter.onboundary = () => {
      orbBtn.style.transform = 'scale(1.16)';
      setTimeout(() => {
        if (orbBtn.classList.contains('speaking')) orbBtn.style.transform = 'scale(1.03)';
      }, 90);
    };
    utter.onend = () => {
      orbBtn.classList.remove('speaking');
      orbBtn.style.transform = 'scale(1)';
      setTimeout(() => miniPill.classList.remove('show'), 3500);
    };
    window.speechSynthesis.speak(utter);
  }

  async function askGemini(promptText) {
    miniPill.textContent = 'Thinking...';
    miniPill.classList.add('show');
    const systemPrompt = isAdminPage
      ? 'You are the BoothLoom Admin Voice Assistant. Be concise.'
      : 'You are the BoothLoom Voice Concierge. Give short, warm answers about custom exhibition stalls, live build tracking, 24/7 camera preview, visitor analytics, and our Christmas 15% off offer.';

    try {
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'gemini', prompt: promptText, systemPrompt })
      });
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      speakText(reply || 'Please add a valid AIza Gemini API key in Google Apps Script.');
    } catch (err) {
      speakText('Unable to connect to voice server.');
    }
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.onstart = () => {
      miniPill.textContent = 'Listening...';
      miniPill.classList.add('show');
      startMicVisualizer();
    };
    recognition.onresult = (e) => {
      stopMicVisualizer();
      const transcript = e.results[0][0].transcript;
      askGemini(transcript);
    };
    recognition.onerror = () => {
      stopMicVisualizer();
      miniPill.classList.remove('show');
    };
    recognition.onend = () => stopMicVisualizer();
  }

  orbBtn.addEventListener('click', () => {
    window.speechSynthesis.cancel();
    if (recognition) {
      try { recognition.start(); } catch (e) {}
    } else {
      speakText('Welcome to BoothLoom! Sir, aap is website par yahan kya lene aaye hain?');
    }
  });
})();
