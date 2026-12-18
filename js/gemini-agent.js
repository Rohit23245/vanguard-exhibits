(function () {
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzUnh43_7TUhBOWaE28s6KgVKj1XhXu3ez1MM6qcIzL1k4dpNzBiahaun3qvGSDOU2s/exec';
  const isAdminPage = window.location.pathname.includes('admin.html');

  // Inject minimal luxury styles for the AI Agent widget
  const style = document.createElement('style');
  style.textContent = `
    .ai-fab {
      position: fixed; bottom: 24px; left: 24px; z-index: 1001;
      display: flex; align-items: center; gap: 10px;
      background: #0a0a0a; color: #ffffff; border: 1px solid rgba(184,134,45,0.5);
      padding: 12px 20px; border-radius: 50px; cursor: pointer;
      font-family: 'DM Sans', sans-serif; font-weight: 600; font-size: 0.88rem;
      box-shadow: 0 12px 30px rgba(0,0,0,0.22); transition: all 0.3s ease;
    }
    .ai-fab:hover { background: #b8862d; transform: translateY(-2px); }
    .ai-panel {
      position: fixed; bottom: 86px; left: 24px; width: 370px; max-width: calc(100vw - 32px);
      height: 500px; max-height: calc(100vh - 120px); background: #ffffff;
      border: 1px solid #e4e4e7; border-radius: 18px; z-index: 1002;
      box-shadow: 0 25px 60px rgba(0,0,0,0.18); display: none; flex-direction: column; overflow: hidden;
      font-family: 'DM Sans', sans-serif;
    }
    .ai-panel.open { display: flex; }
    .ai-header {
      background: #0a0a0a; color: #ffffff; padding: 16px 18px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .ai-header strong { font-size: 0.95rem; display: block; }
    .ai-header small { font-size: 0.72rem; color: #b8862d; letter-spacing: 0.08em; text-transform: uppercase; }
    .ai-messages {
      flex: 1; padding: 16px; overflow-y: auto; background: #fafaf9;
      display: flex; flex-direction: column; gap: 10px;
    }
    .ai-msg {
      max-width: 85%; padding: 10px 14px; border-radius: 12px; font-size: 0.88rem; line-height: 1.5;
    }
    .ai-msg.bot { background: #ffffff; border: 1px solid #e4e4e7; align-self: flex-start; color: #0a0a0a; }
    .ai-msg.user { background: #0a0a0a; color: #ffffff; align-self: flex-end; }
    .ai-input-bar {
      display: flex; gap: 8px; padding: 12px; border-top: 1px solid #e4e4e7; background: #ffffff; align-items: center;
    }
    .ai-input-bar input {
      flex: 1; padding: 10px 14px; border: 1px solid #e4e4e7; border-radius: 50px;
      font-size: 0.88rem; outline: none;
    }
    .ai-icon-btn {
      width: 38px; height: 38px; border-radius: 50%; border: 1px solid #e4e4e7;
      background: #fafaf9; color: #0a0a0a; cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .ai-icon-btn.listening { background: #dc2626; color: #ffffff; border-color: #dc2626; }
    .ai-icon-btn.send { background: #0a0a0a; color: #ffffff; border-color: #0a0a0a; }
    @media (max-width: 768px) {
      .ai-fab { bottom: 16px; left: 16px; padding: 10px 16px; font-size: 0.82rem; }
      .ai-panel { left: 16px; bottom: 72px; }
    }
  `;
  document.head.appendChild(style);

  // Create FAB & Panel
  const fab = document.createElement('button');
  fab.className = 'ai-fab';
  fab.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg><span>${isAdminPage ? 'Admin AI' : 'Voice Sales AI'}</span>`;

  const panel = document.createElement('div');
  panel.className = 'ai-panel';
  panel.innerHTML = `
    <div class="ai-header">
      <div>
        <strong>${isAdminPage ? 'Vanguard Admin Assistant' : 'Vanguard Sales Concierge'}</strong>
        <small>${isAdminPage ? 'Voice + Lead Management' : 'Voice-to-Voice AI'}</small>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button id="aiKeyBtn" title="Set Gemini API Key" style="background:none;border:none;color:#b8862d;cursor:pointer;font-size:0.75rem;font-weight:700;">API Key</button>
        <button id="aiCloseBtn" style="background:none;border:none;color:#fff;cursor:pointer;font-size:1.3rem;">&times;</button>
      </div>
    </div>
    <div class="ai-messages" id="aiMessages">
      <div class="ai-msg bot">${isAdminPage ? 'Hello Admin! I can add, search, or delete inquiries for you. Tap the mic or type a command.' : 'Hello! I am Vanguard AI. Ask me about exhibition stalls, navigate pages, or tell me your event details to save an inquiry.'}</div>
    </div>
    <div class="ai-input-bar">
      <button id="aiMicBtn" class="ai-icon-btn" title="Voice Input">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
      </button>
      <input type="text" id="aiInput" placeholder="Speak or type here..." />
      <button id="aiSendBtn" class="ai-icon-btn send" title="Send">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
      </button>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const msgsEl = document.getElementById('aiMessages');
  const inputEl = document.getElementById('aiInput');
  const sendBtn = document.getElementById('aiSendBtn');
  const micBtn = document.getElementById('aiMicBtn');
  const closeBtn = document.getElementById('aiCloseBtn');
  const keyBtn = document.getElementById('aiKeyBtn');

  fab.addEventListener('click', () => panel.classList.toggle('open'));
  closeBtn.addEventListener('click', () => panel.classList.remove('open'));
  keyBtn.addEventListener('click', () => {
    const k = prompt('Enter your Gemini API Key (saved locally in your browser):', localStorage.getItem('gemini_api_key') || '');
    if (k !== null) localStorage.setItem('gemini_api_key', k.trim());
  });

  function addMsg(text, sender) {
    const div = document.createElement('div');
    div.className = `ai-msg ${sender}`;
    div.textContent = text;
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    if (sender === 'bot' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    }
  }

  // Tool definitions
  const userTools = [{
    functionDeclarations: [
      {
        name: 'navigate_to',
        description: 'Navigate the user to a specific page on the website.',
        parameters: { type: 'OBJECT', properties: { page: { type: 'STRING', enum: ['index.html', 'services.html', 'portfolio.html', 'about.html', 'contact.html'] } }, required: ['page'] }
      },
      {
        name: 'save_inquiry',
        description: 'Save a user inquiry to Google Sheets after collecting their name, email, event/city, and optional booth size & notes.',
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

  const adminTools = [{
    functionDeclarations: [
      {
        name: 'add_inquiry',
        description: 'Add a new lead/inquiry to Google Sheets.',
        parameters: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' }, email: { type: 'STRING' },
            event: { type: 'STRING' }, size: { type: 'STRING' }, notes: { type: 'STRING' }
          },
          required: ['name', 'email', 'event']
        }
      },
      {
        name: 'delete_inquiry',
        description: 'Delete an inquiry from Google Sheets by email.',
        parameters: { type: 'OBJECT', properties: { email: { type: 'STRING' } }, required: ['email'] }
      },
      {
        name: 'search_inquiries',
        description: 'Filter inquiries in the Admin Panel by keyword.',
        parameters: { type: 'OBJECT', properties: { query: { type: 'STRING' } }, required: ['query'] }
      }
    ]
  }];

  async function executeTool(call) {
    const { name, args } = call;
    if (name === 'navigate_to') {
      setTimeout(() => { window.location.href = args.page; }, 1200);
      return `Navigating you to ${args.page}...`;
    }
    if (name === 'save_inquiry' || name === 'add_inquiry') {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: args.name, email: args.email, event: args.event, size: args.size || '36-100', notes: args.notes || 'Via AI Agent' })
      });
      return `Inquiry for ${args.name} (${args.event}) has been saved to Google Sheets!`;
    }
    if (name === 'delete_inquiry' && isAdminPage) {
      const searchEl = document.getElementById('searchInput');
      if (searchEl) { searchEl.value = args.email; searchEl.dispatchEvent(new Event('input')); }
      return `Filtered inquiries for ${args.email}. Click Delete on the matching card to confirm removal.`;
    }
    if (name === 'search_inquiries' && isAdminPage) {
      const searchEl = document.getElementById('searchInput');
      if (searchEl) { searchEl.value = args.query; searchEl.dispatchEvent(new Event('input')); }
      return `Showing inquiries matching "${args.query}".`;
    }
    return 'Action completed.';
  }

  async function handleQuery(text) {
    if (!text.trim()) return;
    addMsg(text, 'user');
    inputEl.value = '';

    const apiKey = localStorage.getItem('gemini_api_key');
    if (!apiKey) {
      addMsg('Please click "API Key" in the top-right of this chat to enter your Gemini API key.', 'bot');
      return;
    }

    const systemPrompt = isAdminPage
      ? 'You are the Vanguard Exhibits Admin AI Assistant. Help the admin add, search, or delete inquiries using your tools. Be concise.'
      : 'You are the Vanguard Exhibits Sales Concierge. Answer questions about custom exhibition stalls, modular booths, live tracking & camera preview, and help users navigate pages or save their inquiry using your tools. Be concise and helpful.';

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text }] }],
          tools: isAdminPage ? adminTools : userTools
        })
      });
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      for (const p of parts) {
        if (p.functionCall) {
          const resultText = await executeTool(p.functionCall);
          addMsg(resultText, 'bot');
        } else if (p.text) {
          addMsg(p.text, 'bot');
        }
      }
    } catch (err) {
      addMsg('Could not reach Gemini API. Please check your API key.', 'bot');
    }
  }

  sendBtn.addEventListener('click', () => handleQuery(inputEl.value));
  inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleQuery(inputEl.value); });

  // Voice-to-Voice (Web Speech API)
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    micBtn.addEventListener('click', () => {
      micBtn.classList.add('listening');
      recognition.start();
    });
    recognition.onresult = (e) => {
      micBtn.classList.remove('listening');
      const transcript = e.results[0][0].transcript;
      handleQuery(transcript);
    };
    recognition.onerror = () => micBtn.classList.remove('listening');
    recognition.onend = () => micBtn.classList.remove('listening');
  } else {
    micBtn.style.display = 'none';
  }
})();
