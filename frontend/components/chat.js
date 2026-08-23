/**
 * SafeSpeak — Chat Engine (Real User Messaging + Demo Companion Fallback)
 * chat.js
 *
 * Real user-to-user chat primary. SafeSpeak Demo Companion fallback when testing.
 * Gemini API for Demo Companion replies, translation, safety, & moderation.
 */

window.SafeSpeak = window.SafeSpeak || {};

window.SafeSpeak.chat = (function () {
  'use strict';

  const ss = window.SafeSpeak;

  // Compute API base URL (handles file:// protocol gracefully)
  const API_BASE = (window.location.protocol === 'file:') ? 'http://localhost:3000' : '';

  let messagesEl = null;
  let inputEl = null;
  let sendBtnEl = null;
  let chatEventSource = null;
  let typingIndicatorEl = null;

  function formatTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function scrollToBottom() {
    if (messagesEl) {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }

  function addSystemMsg(text) {
    const el = document.createElement('div');
    el.className = 'chat-system-msg';
    el.textContent = text;
    el.setAttribute('role', 'status');
    messagesEl.appendChild(el);
    scrollToBottom();
    return el;
  }

  function showTypingIndicator() {
    if (typingIndicatorEl) return;
    typingIndicatorEl = document.createElement('div');
    typingIndicatorEl.className = 'chat-message chat-message--peer';
    typingIndicatorEl.innerHTML = `
      <div class="chat-message__bubble" style="padding: 12px 18px;">
        <div class="chat-typing" aria-label="Peer is typing">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;
    messagesEl.appendChild(typingIndicatorEl);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    if (typingIndicatorEl) {
      typingIndicatorEl.remove();
      typingIndicatorEl = null;
    }
  }

  /**
   * Local Demo Companion fallback response dictionary.
   */
  function getLocalDemoReply(need, language) {
    const isHindi = language === 'hi' || language === 'te' || language === 'ta';
    if (need === 'advice') {
      return isHindi 
        ? "Yeh situation thodi heavy ho sakti hai. Ek choti si pause lein aur ek step karke focus karein."
        : "That sounds like a lot to carry. Taking a brief pause or breaking things into small steps can bring clarity.";
    }
    if (need === 'talk') {
      return isHindi
        ? "Aapke dimaag mein jo bhi chal raha hai, keh sakte hain. Main sunne ke liye yahaan hoon."
        : "Feel free to talk about whatever is on your mind. I'm right here for a calm conversation.";
    }
    // Default 'listen'
    return isHindi
      ? "Main aapki baat dhyan se sun raha hoon. Aap kaisa feel kar rahe hain abhi?"
      : "I hear you and I'm listening. Would you like to share a bit more about how that feels?";
  }

  /**
   * Render message bubble.
   */
  function renderMessage(msg) {
    const wrap = document.createElement('div');
    wrap.className = `chat-message chat-message--${msg.isSelf ? 'self' : 'peer'}`;

    const bubble = document.createElement('div');
    bubble.className = 'chat-message__bubble';

    const textEl = document.createElement('p');
    textEl.textContent = msg.text;
    bubble.appendChild(textEl);

    if (msg.wasTranslated && msg.original && msg.original !== msg.text) {
      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'chat-message__original-toggle';
      toggleBtn.textContent = 'See original';
      toggleBtn.setAttribute('aria-expanded', 'false');

      const origEl = document.createElement('div');
      origEl.className = 'chat-message__original-text hidden';
      origEl.textContent = msg.original;
      origEl.setAttribute('aria-live', 'polite');

      toggleBtn.addEventListener('click', () => {
        const isHidden = origEl.classList.contains('hidden');
        origEl.classList.toggle('hidden', !isHidden);
        toggleBtn.textContent = isHidden ? 'Hide original' : 'See original';
        toggleBtn.setAttribute('aria-expanded', String(isHidden));
      });

      bubble.appendChild(toggleBtn);
      bubble.appendChild(origEl);
    }

    const metaRow = document.createElement('div');
    metaRow.className = 'chat-message__meta';

    const timeEl = document.createElement('span');
    timeEl.className = 'chat-message__time';
    timeEl.textContent = formatTime(msg.time || new Date());
    metaRow.appendChild(timeEl);

    if (msg.wasTranslated) {
      const transNote = document.createElement('span');
      transNote.className = 'chat-message__time';
      transNote.textContent = ' · Translated';
      transNote.style.fontStyle = 'italic';
      metaRow.appendChild(transNote);
    }

    wrap.appendChild(bubble);
    wrap.appendChild(metaRow);

    messagesEl.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  /**
   * Initialize active chat room.
   */
  async function initChat() {
    messagesEl = document.getElementById('chat-messages');
    inputEl = document.getElementById('chat-input');
    sendBtnEl = document.getElementById('send-btn');

    if (!messagesEl || !inputEl || !sendBtnEl) return;

    const state = ss.state;

    // Header updates
    const peerNameEl = document.getElementById('peer-name');
    const peerAvatarEl = document.getElementById('peer-avatar');
    const myLangBadge = document.getElementById('my-lang-badge');
    const peerStatusEl = document.getElementById('peer-status');

    if (state.isDemo) {
      if (peerNameEl) peerNameEl.textContent = 'SafeSpeak Demo Companion';
      if (peerAvatarEl) peerAvatarEl.textContent = '🤖';
      if (peerStatusEl) peerStatusEl.textContent = 'Demo Mode';
    } else {
      if (peerNameEl) peerNameEl.textContent = state.peerName || 'Anonymous Peer';
      if (peerAvatarEl) peerAvatarEl.textContent = (state.peerName || 'A').split('#')[0].trim()[0];
      if (peerStatusEl) peerStatusEl.textContent = 'Connected';
    }

    if (myLangBadge) myLangBadge.textContent = ss.LANG_CODES[state.language] || 'EN';

    // Flash notification
    const connectedFlash = document.createElement('div');
    connectedFlash.className = 'connected-flash';
    connectedFlash.innerHTML = state.isDemo
      ? '<span aria-hidden="true">🤖</span> Connected to SafeSpeak Demo Companion'
      : '<span aria-hidden="true">✓</span> Connected to a supportive peer';
    connectedFlash.setAttribute('role', 'status');
    messagesEl.appendChild(connectedFlash);
    scrollToBottom();

    // Opening system note
    addSystemMsg(state.isDemo
      ? `Connected to SafeSpeak Demo Companion · Language: ${ss.LANG_NAMES[state.language] || 'English'}`
      : `Connected to ${state.peerName || 'Anonymous'} · Language: ${ss.LANG_NAMES[state.language] || 'English'}`
    );

    // Initial greeting in Demo Mode
    if (state.isDemo) {
      setTimeout(() => {
        showTypingIndicator();
        setTimeout(() => {
          removeTypingIndicator();
          const isHindi = state.language === 'hi';
          renderMessage({
            text: isHindi
              ? "Namaste! Main SafeSpeak Demo Companion hoon. Main yahaan sunne aur baatchit ke liye hoon. Aap aaj kya share karna chahenge?"
              : "Hello! I am the SafeSpeak Demo Companion. I'm here to listen and converse with you. What would you like to talk about today?",
            original: null,
            isSelf: false,
            time: new Date(),
            wasTranslated: false,
          });
        }, 1000);
      }, 500);
    }

    // Input Listeners
    inputEl.addEventListener('input', () => {
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
      sendBtnEl.disabled = !inputEl.value.trim();
    });

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!sendBtnEl.disabled) sendMessage();
      }
    });

    sendBtnEl.addEventListener('click', () => {
      if (!sendBtnEl.disabled) sendMessage();
    });

    const safetyClose = document.getElementById('safety-close');
    if (safetyClose) {
      safetyClose.addEventListener('click', () => ss.safety.hideBanner());
    }

    // Connect to real-time chat room if real user match
    if (!state.isDemo) {
      connectToRoomStream(state.roomId, state.anonUid, state.language);
    }
  }

  /**
   * Connect to real user room SSE stream.
   */
  function connectToRoomStream(roomId, uid, myLang) {
    if (!roomId || !uid) return;

    if (chatEventSource) {
      chatEventSource.close();
    }

    chatEventSource = new EventSource(`${API_BASE}/api/chat/stream?roomId=${roomId}&uid=${uid}`);

    chatEventSource.addEventListener('message', async (e) => {
      try {
        const data = JSON.parse(e.data);
        const peerText = data.text;
        const peerLang = data.lang || 'en';

        // Safety evaluation
        const safetyResult = await ss.safety.analyzeAsync(peerText);
        if (safetyResult.level === ss.safety.LEVEL.CRISIS) {
          ss.safety.showBanner(safetyResult);
        }

        // Translation
        let displayText = peerText;
        let wasTranslated = false;

        if (peerLang !== myLang) {
          try {
            const transRes = await ss.translator.translate(peerText, peerLang, myLang);
            displayText = transRes.translated;
            wasTranslated = transRes.wasTranslated;
          } catch (err) {
            console.warn('[Chat] Translation notice:', err);
          }
        }

        renderMessage({
          text: displayText,
          original: displayText !== peerText ? peerText : null,
          isSelf: false,
          time: new Date(data.timestamp || Date.now()),
          wasTranslated,
        });
      } catch (err) {
        console.error('[Chat] Error parsing real user message:', err);
      }
    });
  }

  /**
   * Handle user sending message.
   */
  async function sendMessage() {
    if (!inputEl) return;

    const rawText = inputEl.value.trim();
    if (!rawText) return;

    // Safety check before sending
    const safetyResult = await ss.safety.analyzeAsync(rawText);

    if (safetyResult.block) {
      ss.safety.showBanner(safetyResult);
      return;
    }

    if (safetyResult.level === ss.safety.LEVEL.CRISIS) {
      ss.safety.showBanner(safetyResult);
    }

    // Reset input
    inputEl.value = '';
    inputEl.style.height = 'auto';
    sendBtnEl.disabled = true;

    const state = ss.state;

    // Render my message immediately on the RIGHT
    renderMessage({
      text: rawText,
      original: null,
      isSelf: true,
      time: new Date(),
      wasTranslated: false,
    });

    if (state.isDemo) {
      // Send to SafeSpeak Demo Companion Service
      showTypingIndicator();
      let replyText = null;

      try {
        const response = await fetch(`${API_BASE}/api/demo/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: rawText,
            concern: state.concern || 'other',
            language: state.language || 'en',
            need: state.need || 'listen'
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.reply) {
            replyText = data.reply;
          }
        }
      } catch (err) {
        console.warn('[Chat] Demo Companion API network notice, using local fallback:', err);
      }

      // Fallback if network/server is unavailable
      if (!replyText) {
        replyText = getLocalDemoReply(state.need || 'listen', state.language || 'en');
      }

      setTimeout(() => {
        removeTypingIndicator();
        renderMessage({
          text: replyText,
          original: null,
          isSelf: false,
          time: new Date(),
          wasTranslated: false,
        });
      }, 600);

    } else {
      // Send to Real User Chat Room
      try {
        await fetch(`${API_BASE}/api/chat/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomId: state.roomId,
            senderUid: state.anonUid,
            text: rawText,
            lang: state.language || 'en',
          }),
        });
      } catch (err) {
        console.error('[Chat] Failed to send message to real room:', err);
      }
    }
  }

  return { initChat, addSystemMsg };
})();
