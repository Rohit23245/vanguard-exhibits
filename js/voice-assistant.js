(function () {
  if (window.__stallVoiceAssistantLoaded) return;
  window.__stallVoiceAssistantLoaded = true;

  const PAGES = {
    home: { url: "index.html", label: "Home page khol rahi hoon" },
    index: { url: "index.html", label: "Home page khol rahi hoon" },
    about: { url: "about.html", label: "About page khol rahi hoon" },
    service: { url: "services.html", label: "Services page khol rahi hoon" },
    services: { url: "services.html", label: "Services page khol rahi hoon" },
    portfolio: { url: "portfolio.html", label: "Portfolio page khol rahi hoon" },
    work: { url: "portfolio.html", label: "Portfolio page khol rahi hoon" },
    exhibition: { url: "exhibitions-2027.html", label: "Exhibitions 2027 page khol rahi hoon" },
    exhibitions: { url: "exhibitions-2027.html", label: "Exhibitions 2027 page khol rahi hoon" },
    contact: { url: "contact.html", label: "Contact page khol rahi hoon" },
    admin: { url: "admin.html", label: "Admin page khol rahi hoon" }
  };

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "hi-IN";
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  }

  function handleCommand(raw) {
    const cmd = (raw || "").toLowerCase().trim();
    statusEl.textContent = "Heard: " + raw;

    for (const key in PAGES) {
      if (cmd.includes(key)) {
        speak(PAGES[key].label);
        setTimeout(() => { window.location.href = PAGES[key].url; }, 700);
        return;
      }
    }

    if (cmd.includes("down") || cmd.includes("neeche") || cmd.includes("niche")) {
      window.scrollBy({ top: 500, behavior: "smooth" });
      speak("Neeche scroll kar diya hai");
      return;
    }
    if (cmd.includes("up") || cmd.includes("upar")) {
      window.scrollBy({ top: -500, behavior: "smooth" });
      speak("Upar scroll kar diya hai");
      return;
    }
    if (cmd.includes("top")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      speak("Sabse upar aa gaye hain");
      return;
    }
    if (cmd.includes("bottom")) {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      speak("Sabse neeche aa gaye hain");
      return;
    }

    speak("Aap Home, About, Services, Portfolio, Exhibitions, ya Contact bol kar navigate kar sakte hain.");
  }

  const wrap = document.createElement("div");
  wrap.style.cssText = "position:fixed;bottom:24px;right:24px;z-index:99999;display:flex;flex-direction:column;align-items:flex-end;gap:8px;font-family:system-ui,-apple-system,sans-serif;";

  const statusEl = document.createElement("div");
  statusEl.style.cssText = "display:none;background:#111827;color:#fff;padding:8px 14px;border-radius:12px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,0.2);max-width:240px;";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.title = "Voice Navigation Assistant";
  btn.innerHTML = '<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15a3 3 0 01-3-3V4.5a3 3 0 016 0v7.5a3 3 0 01-3 3z"/></svg>';
  btn.style.cssText = "width:54px;height:54px;border-radius:9999px;border:none;background:linear-gradient(135deg,#0d9488,#059669);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 25px rgba(13,148,136,0.4);transition:transform .15s;";

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let listening = false;
  let rec = null;

  if (SpeechRecognition) {
    rec = new SpeechRecognition();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onstart = () => {
      listening = true;
      btn.style.background = "linear-gradient(135deg,#e11d48,#f43f5e)";
      statusEl.style.display = "block";
      statusEl.textContent = "Listening... (e.g. 'Open Services', 'Portfolio')";
    };
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      handleCommand(text);
    };
    rec.onerror = () => {
      statusEl.textContent = "Mic error ya permission denied.";
    };
    rec.onend = () => {
      listening = false;
      btn.style.background = "linear-gradient(135deg,#0d9488,#059669)";
      setTimeout(() => { if (!listening) statusEl.style.display = "none"; }, 3000);
    };
  }

  btn.onclick = () => {
    if (!rec) {
      alert("Voice recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }
    if (listening) {
      rec.stop();
    } else {
      rec.start();
    }
  };

  wrap.appendChild(statusEl);
  wrap.appendChild(btn);
  document.body.appendChild(wrap);
})();
