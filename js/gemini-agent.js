(function () {
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec';
  const isAdminPage = window.location.pathname.includes('admin.html');

  const style = document.createElement('style');
  style.textContent = `
    @keyframes orbPulse {
      0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(184, 134, 45, 0.55), 0 0 30px rgba(184, 134, 45, 0.35); }
      50% { transform: scale(1.08); box-shadow: 0 0 0 18px rgba(184, 134, 45, 0), 0 0 50px rgba(184, 134, 45, 0.65); }
    }
    @keyframes orbSpeak {
      0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.6), 0 0 35px rgba(16, 185, 129, 0.4); }
      50% { transform: scale(1.12); box-shadow: 0 0 0 24px rgba(16, 185, 129, 0), 0 0 60px rgba(16, 185, 129, 0.75); }
    }
    .voice-orb-fab {
      position: fixed; bottom: 24px; left: 24px; z-index: 1001;
      width: 58px; height: 58px; border-radius: 50%; border: 2px solid #b8862d;
      background: radial-gradient(circle at 30% 30%, #1e293b, #0a0a0a);
      color: #ffffff; cursor: pointer; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.28); transition: all 0.3s ease;
    }
    .voice-orb-fab:hover { transform: scale(1.08); }
    .voice-live-overlay {
      position: fixed; inset: 0; z-index: 2500;
      background: rgba(10, 10, 10, 0.88); backdrop-filter: blur(16px);
      display: none; flex-direction: column; align-items: center; justify-content: center;
      padding: 24px; color: #ffffff; font-family: 'DM Sans', sans-serif; text-align: center;
    }
    .voice-live-overlay.open { display: flex; }
    .voice-orb-circle {
      width: 150px; height: 150px; border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #f5efe2, #b8862d 55%, #0a0a0a 100%);
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 32px; transition: all 0.3s ease;
      box-shadow: 0 0 40px rgba(184, 134, 45, 0.35);
    }
    .voice-orb-circle.listening { animation: orbPulse 1.3s infinite ease-in-out; }
    .voice-orb-circle.speaking { animation: orbSpeak 0.9s infinite ease-in-out; }
    .voice-status { font-size: 0.82rem; letter-spacing: 0.16em; text-transform: uppercase; color: #b8862d; font-weight: 700; margin-bottom: 10px; }
    .voice-transcript { font-size: 1.15rem; max-width: 460px; color: #e4e4e7; min-height: 54px; margin-bottom: 28px; line-height: 1.5; }
    .voice-controls { display: flex; gap: 16px; }
    .voice-ctrl-btn {
      padding: 12px 24px; border-radius: 50px; border: 1px solid rgba(255,255,255,0.25);
      background: rgba(255,255,255,0.08); color: #ffffff; font-weight: 600; cursor: pointer; font-size: 0.9rem;
    }
    .voice-ctrl-btn.primary { background: #b8862d; border-color: #b8862d; color: #0a0a0a; }
    @media (max-width: 768px) {
      .voice-orb-fab { bottom: 16px; left: 16px; width: 50px; height: 50px; }
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.className = 'voice-orb-fab';
  fab.setAttribute('aria-label', 'Open Voice Assistant');
  fab.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`;

  const overlay = document.createElement('div');
  overlay.className = 'voice-live-overlay';
  overlay.innerHTML = `
    <div id="orbCircle" class="voice-orb-circle">
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
    </div>
    <div id="voiceStatus" class="voice-status">${isAdminPage ? 'BoothLoom Admin Voice' : 'BoothLoom Live Voice'}</div>
    <div id="voiceTranscript" class="voice-transcript">Tap "Speak" and ask anything about our exhibition stalls, live tracking, or inquiries.</div>
    <div class="voice-controls">
      <button id="voiceSpeakBtn" class="voice-ctrl-btn primary">Speak</button>
      <button id="voiceCloseBtn" class="voice-ctrl-btn">Close</button>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(overlay);

  const orbCircle = document.getElementById('orbCircle');
  const voiceStatus = document.getElementById('voiceStatus');
  const voiceTranscript = document.getElementById('voiceTranscript');
  const voiceSpeakBtn = document.getElementById('voiceSpeakBtn');
  const voiceCloseBtn = document.getElementById('voiceCloseBtn');

  function speakText(text, onDone) {
    voiceTranscript.textContent = text;
    if (!('speechSynthesis' in window)) {
      if (onDone) onDone();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-IN';
    utter.rate = 1.02;
    orbCircle.classList.remove('listening');
    orbCircle.classList.add('speaking');
    voiceStatus.textContent = 'Speaking...';
    utter.onend = () => {
      orbCircle.classList.remove('speaking');
      voiceStatus.textContent = 'Tap Speak to Reply';
      if (onDone) onDone();
    };
    window.speechSynthesis.speak(utter);
  }

  async function askGemini(promptText) {
    voiceStatus.textContent = 'Thinking...';
    const systemPrompt = isAdminPage
      ? 'You are the BoothLoom Admin Voice Assistant. Be concise and helpful.'
      : 'You are the BoothLoom Voice Concierge. Give short, warm answers about custom exhibition stalls, live build tracking, 24/7 camera preview, visitor analytics, and our Christmas 15% off offer.';

    try {
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'gemini', prompt: promptText, systemPrompt })
      });
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) {
        speakText(reply);
      } else {
        speakText('Please add a valid AIza Gemini API key in Google Apps Script to enable live AI replies.');
      }
    } catch (err) {
      speakText('Unable to connect to the voice server right now.');
    }
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.onstart = () => {
      orbCircle.classList.remove('speaking');
      orbCircle.classList.add('listening');
      voiceStatus.textContent = 'Listening...';
    };
    recognition.onresult = (e) => {
      orbCircle.classList.remove('listening');
      const transcript = e.results[0][0].transcript;
      voiceTranscript.textContent = `"${transcript}"`;
      askGemini(transcript);
    };
    recognition.onerror = () => {
      orbCircle.classList.remove('listening');
      voiceStatus.textContent = 'Tap Speak to Try Again';
    };
  }

  fab.addEventListener('click', () => {
    overlay.classList.add('open');
    speakText('Welcome to BoothLoom! Sir, aap is website par yahan kya lene aaye hain?');
  });

  voiceSpeakBtn.addEventListener('click', () => {
    if (recognition) {
      window.speechSynthesis.cancel();
      recognition.start();
    } else {
      voiceTranscript.textContent = 'Voice recognition is not supported in this browser.';
    }
  });

  voiceCloseBtn.addEventListener('click', () => {
    window.speechSynthesis.cancel();
    if (recognition) try { recognition.stop(); } catch (e) {}
    orbCircle.classList.remove('listening', 'speaking');
    overlay.classList.remove('open');
  });
})();
