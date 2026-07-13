/* KOPI — kilden er coreflow/widget/chatbot.js. Ret aldrig denne fil direkte; hent en ny kopi ved opdatering. */
/* CoreFlow Chatbot Widget — self-contained, no dependencies */
(function () {
  'use strict';

  const cfg = window.CoreFlowConfig || {};
  const endpoint = cfg.endpoint || '';

  /* ── Session ─────────────────────────────────────────────────────────────── */
  let sessionId = sessionStorage.getItem('cf_session');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('cf_session', sessionId);
  }

  /* ── Styles ──────────────────────────────────────────────────────────────── */
  const css = `
    .cf-bubble {
      position: fixed;
      bottom: 24px; right: 24px;
      z-index: 10001;
      width: 60px; height: 60px;
      border-radius: 50%;
      background: #4DFFB4;
      box-shadow: 0 4px 24px rgba(77,255,180,0.35);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
      border: none;
      transition: transform 0.25s cubic-bezier(0.16,1,0.3,1),
                  box-shadow 0.25s cubic-bezier(0.16,1,0.3,1);
    }
    .cf-bubble:hover {
      transform: scale(1.08);
      box-shadow: 0 8px 40px rgba(77,255,180,0.5);
    }
    .cf-bubble:active { transform: scale(0.95); }
    .cf-bubble svg { width: 26px; height: 26px; transition: opacity 0.2s; }
    .cf-bubble--open .cf-icon-chat { display: none; }
    .cf-bubble:not(.cf-bubble--open) .cf-icon-close { display: none; }

    .cf-pulse {
      position: fixed;
      bottom: 24px; right: 24px;
      z-index: 10000;
      width: 60px; height: 60px;
      border-radius: 50%;
      background: rgba(77,255,180,0.3);
      animation: cf-pulse 2.5s ease-out infinite;
      pointer-events: none;
    }
    @keyframes cf-pulse {
      0%   { transform: scale(1);   opacity: 0.7; }
      80%  { transform: scale(1.9); opacity: 0;   }
      100% { transform: scale(1.9); opacity: 0;   }
    }

    .cf-panel {
      position: fixed;
      bottom: 96px; right: 24px;
      z-index: 10001;
      width: 380px;
      max-height: 580px;
      background: #111320;
      border: 1px solid rgba(77,255,180,0.2);
      border-radius: 18px;
      display: flex; flex-direction: column;
      box-shadow: 0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04);
      overflow: hidden;
      transform-origin: bottom right;
      transition: transform 0.35s cubic-bezier(0.16,1,0.3,1),
                  opacity  0.3s  cubic-bezier(0.16,1,0.3,1);
    }
    .cf-panel--hidden {
      transform: scale(0.82) translateY(16px);
      opacity: 0;
      pointer-events: none;
    }

    .cf-header {
      display: flex; align-items: center; gap: 12px;
      padding: 16px 20px;
      background: linear-gradient(135deg, #14162A 0%, #0E1020 100%);
      border-bottom: 1px solid rgba(255,255,255,0.06);
      flex-shrink: 0;
    }
    .cf-avatar {
      width: 36px; height: 36px; border-radius: 50%;
      background: #4DFFB4;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .cf-avatar svg { width: 18px; height: 18px; }
    .cf-header-info { flex: 1; }
    .cf-header-name {
      font-family: 'Unbounded', 'DM Sans', sans-serif;
      font-size: 13px; font-weight: 700;
      color: #ECEAE4; letter-spacing: -0.01em;
    }
    .cf-header-status {
      display: flex; align-items: center; gap: 5px;
      font-size: 11px; color: #7A7A88; margin-top: 1px;
    }
    .cf-status-dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: #4DFFB4;
      box-shadow: 0 0 6px rgba(77,255,180,0.7);
    }
    .cf-close {
      background: none; border: none; cursor: pointer;
      width: 32px; height: 32px; border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      color: #7A7A88;
      transition: background 0.2s, color 0.2s;
    }
    .cf-close:hover { background: rgba(255,255,255,0.07); color: #ECEAE4; }

    .cf-messages {
      flex: 1; overflow-y: auto;
      padding: 20px 16px;
      display: flex; flex-direction: column; gap: 12px;
      scroll-behavior: smooth;
    }
    .cf-messages::-webkit-scrollbar { width: 4px; }
    .cf-messages::-webkit-scrollbar-track { background: transparent; }
    .cf-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }

    .cf-msg {
      display: flex; flex-direction: column;
      max-width: 85%;
      animation: cf-msg-in 0.3s cubic-bezier(0.16,1,0.3,1);
    }
    @keyframes cf-msg-in {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .cf-msg--bot { align-self: flex-start; }
    .cf-msg--user { align-self: flex-end; }

    .cf-msg__bubble {
      padding: 12px 16px;
      border-radius: 14px;
      font-size: 14px; line-height: 1.6;
      word-break: break-word;
    }
    .cf-msg--bot .cf-msg__bubble {
      background: #1A1C2E;
      border: 1px solid rgba(255,255,255,0.07);
      color: #ECEAE4;
      border-bottom-left-radius: 4px;
    }
    .cf-msg--user .cf-msg__bubble {
      background: #4DFFB4;
      color: #09090E;
      border-bottom-right-radius: 4px;
      font-weight: 500;
    }

    .cf-typing {
      display: flex; align-items: center; gap: 4px;
      padding: 12px 16px;
      background: #1A1C2E;
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: 14px;
      border-bottom-left-radius: 4px;
      width: fit-content;
    }
    .cf-typing span {
      width: 7px; height: 7px; border-radius: 50%;
      background: #7A7A88;
      display: block;
      animation: cf-bounce 1.3s ease-in-out infinite;
    }
    .cf-typing span:nth-child(2) { animation-delay: 0.15s; }
    .cf-typing span:nth-child(3) { animation-delay: 0.3s; }
    @keyframes cf-bounce {
      0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
      30%            { transform: translateY(-7px); opacity: 1; }
    }

    .cf-input-area {
      display: flex; align-items: flex-end; gap: 10px;
      padding: 14px 16px;
      border-top: 1px solid rgba(255,255,255,0.06);
      flex-shrink: 0;
    }
    .cf-input {
      flex: 1;
      background: #1A1C2E;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 12px;
      padding: 10px 14px;
      color: #ECEAE4;
      font-size: 14px;
      font-family: 'DM Sans', sans-serif;
      resize: none;
      min-height: 44px; max-height: 120px;
      line-height: 1.5;
      transition: border-color 0.2s;
      outline: none;
      overflow-y: auto;
    }
    .cf-input::placeholder { color: #4A4A5A; }
    .cf-input:focus { border-color: rgba(77,255,180,0.35); }

    .cf-send {
      width: 44px; height: 44px; border-radius: 12px;
      background: #4DFFB4; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      transition: transform 0.2s cubic-bezier(0.16,1,0.3,1),
                  box-shadow 0.2s;
    }
    .cf-send:hover {
      transform: scale(1.08);
      box-shadow: 0 4px 16px rgba(77,255,180,0.4);
    }
    .cf-send:active { transform: scale(0.94); }
    .cf-send svg { width: 18px; height: 18px; }
    .cf-send:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

    .cf-error {
      font-size: 13px; color: #FF6B45;
      padding: 8px 12px;
      background: rgba(255,107,69,0.1);
      border: 1px solid rgba(255,107,69,0.2);
      border-radius: 8px;
      margin: 0;
    }

    @media (max-width: 440px) {
      .cf-panel { width: calc(100vw - 32px); right: 16px; }
      .cf-bubble, .cf-pulse { right: 16px; }
    }
  `;

  /* ── SVGs ────────────────────────────────────────────────────────────────── */
  const SVG_CHAT = `<svg class="cf-icon-chat" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z" stroke="#09090E" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="8" cy="12" r="1.2" fill="#09090E"/>
    <circle cx="12" cy="12" r="1.2" fill="#09090E"/>
    <circle cx="16" cy="12" r="1.2" fill="#09090E"/>
  </svg>`;

  const SVG_CLOSE = `<svg class="cf-icon-close" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 6L6 18M6 6L18 18" stroke="#09090E" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;

  const SVG_BOT = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="8" width="18" height="12" rx="3" stroke="#09090E" stroke-width="2"/>
    <circle cx="8.5" cy="14" r="1.5" fill="#09090E"/>
    <circle cx="15.5" cy="14" r="1.5" fill="#09090E"/>
    <path d="M12 3V8M9.5 3H14.5" stroke="#09090E" stroke-width="2" stroke-linecap="round"/>
  </svg>`;

  const SVG_SEND = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="#09090E" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>`;

  /* ── Build DOM ───────────────────────────────────────────────────────────── */
  function init() {
    /* Styles */
    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    /* Pulse ring */
    const pulse = document.createElement('div');
    pulse.className = 'cf-pulse';
    document.body.appendChild(pulse);

    /* Bubble */
    const bubble = document.createElement('button');
    bubble.className = 'cf-bubble';
    bubble.setAttribute('aria-label', 'Åbn chat');
    bubble.innerHTML = SVG_CHAT + SVG_CLOSE;
    document.body.appendChild(bubble);

    /* Panel */
    const panel = document.createElement('div');
    panel.className = 'cf-panel cf-panel--hidden';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Chat med UniSoft AI');
    panel.innerHTML = `
      <div class="cf-header">
        <div class="cf-avatar">${SVG_BOT}</div>
        <div class="cf-header-info">
          <div class="cf-header-name">UniSoft AI</div>
          <div class="cf-header-status">
            <span class="cf-status-dot"></span>
            <span>Online — klar til at hjælpe</span>
          </div>
        </div>
        <button class="cf-close" aria-label="Luk chat">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      <div class="cf-messages" id="cf-msgs"></div>
      <div class="cf-input-area">
        <textarea class="cf-input" id="cf-input" placeholder="Skriv en besked…" rows="1" aria-label="Din besked"></textarea>
        <button class="cf-send" id="cf-send" aria-label="Send">${SVG_SEND}</button>
      </div>
    `;
    document.body.appendChild(panel);

    /* State */
    let isOpen = false;
    let isStreaming = false;
    let welcomeShown = false;

    const msgsEl = panel.querySelector('#cf-msgs');
    const inputEl = panel.querySelector('#cf-input');
    const sendEl  = panel.querySelector('#cf-send');

    /* ── Helpers ───────────────────────────────────────────────────────────── */
    function openPanel() {
      isOpen = true;
      panel.classList.remove('cf-panel--hidden');
      bubble.classList.add('cf-bubble--open');
      pulse.style.display = 'none';
      if (!welcomeShown) {
        welcomeShown = true;
        appendBotMsg('Hej! 👋 Jeg er CoreFlow-assistenten fra UniSoft AI. Hvordan kan jeg hjælpe dig i dag?');
      }
      setTimeout(() => inputEl.focus(), 300);
    }

    function closePanel() {
      isOpen = false;
      panel.classList.add('cf-panel--hidden');
      bubble.classList.remove('cf-bubble--open');
    }

    function appendBotMsg(text) {
      const msg = document.createElement('div');
      msg.className = 'cf-msg cf-msg--bot';
      const bub = document.createElement('div');
      bub.className = 'cf-msg__bubble';
      bub.textContent = text;
      msg.appendChild(bub);
      msgsEl.appendChild(msg);
      scrollBottom();
      return bub;
    }

    function appendUserMsg(text) {
      const msg = document.createElement('div');
      msg.className = 'cf-msg cf-msg--user';
      const bub = document.createElement('div');
      bub.className = 'cf-msg__bubble';
      bub.textContent = text;
      msg.appendChild(bub);
      msgsEl.appendChild(msg);
      scrollBottom();
    }

    function showTyping() {
      const el = document.createElement('div');
      el.className = 'cf-msg cf-msg--bot';
      el.id = 'cf-typing-indicator';
      el.innerHTML = '<div class="cf-typing"><span></span><span></span><span></span></div>';
      msgsEl.appendChild(el);
      scrollBottom();
      return el;
    }

    function removeTyping() {
      const el = document.getElementById('cf-typing-indicator');
      if (el) el.remove();
    }

    function scrollBottom() {
      requestAnimationFrame(() => { msgsEl.scrollTop = msgsEl.scrollHeight; });
    }

    function setStreaming(val) {
      isStreaming = val;
      sendEl.disabled = val;
      inputEl.disabled = val;
    }

    /* ── Auto-resize textarea ──────────────────────────────────────────────── */
    inputEl.addEventListener('input', () => {
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
    });

    /* ── Send ──────────────────────────────────────────────────────────────── */
    async function sendMessage() {
      const text = inputEl.value.trim();
      if (!text || isStreaming) return;

      appendUserMsg(text);
      inputEl.value = '';
      inputEl.style.height = 'auto';

      const typing = showTyping();
      setStreaming(true);

      let botBubble = null;

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'text/event-stream',
          },
          body: JSON.stringify({ sessionId, from: 'visitor', body: text }),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        removeTyping();
        botBubble = appendBotMsg('');

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop(); /* keep incomplete line */

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') { reader.cancel(); return; }
            if (data === '') continue;
            try {
              const parsed = JSON.parse(data);
              botBubble.textContent += parsed.token ?? parsed.text ?? parsed.content ?? data;
            } catch {
              botBubble.textContent += data;
            }
            scrollBottom();
          }
        }

      } catch (err) {
        removeTyping();
        if (!botBubble) botBubble = appendBotMsg('');
        if (botBubble.textContent === '') {
          botBubble.className = 'cf-error';
          botBubble.textContent = 'Beklager — kunne ikke oprette forbindelse til assistenten. Prøv igen om lidt.';
        }
      } finally {
        setStreaming(false);
        inputEl.focus();
      }
    }

    /* ── Events ────────────────────────────────────────────────────────────── */
    bubble.addEventListener('click', () => isOpen ? closePanel() : openPanel());
    panel.querySelector('.cf-close').addEventListener('click', closePanel);
    sendEl.addEventListener('click', sendMessage);
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });

    /* Stop pulse after 8 seconds */
    setTimeout(() => { pulse.style.animation = 'none'; pulse.style.opacity = '0'; }, 8000);
  }

  /* ── Boot ────────────────────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
