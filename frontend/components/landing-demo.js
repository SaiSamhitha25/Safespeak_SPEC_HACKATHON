/**
 * SafeSpeak — Landing Page Two-Way Translation Demo
 * landing-demo.js
 *
 * Demonstrates TWO-WAY (bidirectional) translation between User A and User B.
 *
 * User A (Hindi)  ──>  [ Translation ]  ──>  User B (English)
 * User B (English) ──>  [ Translation ]  ──>  User A (Hindi)
 */

(function () {
  'use strict';

  const container = document.getElementById('demo-messages');
  if (!container) return;

  const SCENARIOS = [
    // Turn 1: User A sends in Hindi, translated to English for B
    {
      sender: 'A',
      fromLang: 'Hindi',
      toLang: 'English',
      originalText: 'Mujhe lately padhai par focus karna bahut mushkil lag raha hai.',
      translatedText: "I've been finding it really difficult to focus on studying lately.",
      align: 'left',
    },
    // Turn 2: User B replies in English, translated to Hindi for A
    {
      sender: 'B',
      fromLang: 'English',
      toLang: 'Hindi',
      originalText: 'I understand. Have you been getting enough rest?',
      translatedText: 'Main samajh sakta hoon. Kya tumhe paryapt aaram mil raha hai?',
      align: 'right',
    },
    // Turn 3: User A replies in Hindi again
    {
      sender: 'A',
      fromLang: 'Hindi',
      toLang: 'English',
      originalText: 'Nahi, raat bhar akele baith kar tension hoti rehti hai.',
      translatedText: "No, I just lie awake all night worrying by myself.",
      align: 'left',
    },
    // Turn 4: User B responds with empathy
    {
      sender: 'B',
      fromLang: 'English',
      toLang: 'Hindi',
      originalText: "You don't have to go through it alone. Let's break down one thing at a time.",
      translatedText: 'Tumhein isse akele nahi sehna hai. Chalo ek ek karke baat karte hain.',
      align: 'right',
    }
  ];

  let currentStep = 0;

  function createMessageElement(item) {
    const row = document.createElement('div');
    row.className = `demo-msg-row demo-msg-row--${item.align}`;

    const bubble = document.createElement('div');
    bubble.className = 'demo-bubble';

    // Sender & Language tag
    const langTag = document.createElement('div');
    langTag.className = 'demo-bubble-lang';
    langTag.textContent = `Anonymous ${item.sender} · ${item.fromLang}`;

    // Text shown (The translated version that receiver reads)
    const textEl = document.createElement('div');
    textEl.style.fontWeight = '500';
    textEl.textContent = item.translatedText;

    // Original text note below
    const origNote = document.createElement('div');
    origNote.className = 'demo-bubble-sub';
    origNote.textContent = `Original (${item.fromLang}): "${item.originalText}"`;

    bubble.appendChild(langTag);
    bubble.appendChild(textEl);
    bubble.appendChild(origNote);
    row.appendChild(bubble);

    return row;
  }

  function createTranslationIndicator(fromLang, toLang) {
    const indicator = document.createElement('div');
    indicator.className = 'demo-translation-indicator';
    indicator.innerHTML = `<span class="demo-translation-indicator__icon" aria-hidden="true">⟳</span> Translating ${fromLang} → ${toLang}…`;
    return indicator;
  }

  function scrollToBottom() {
    container.scrollTop = container.scrollHeight;
  }

  function playNextTurn() {
    if (currentStep >= SCENARIOS.length) {
      // Pause then restart loop
      setTimeout(() => {
        container.innerHTML = '';
        currentStep = 0;
        playNextTurn();
      }, 4500);
      return;
    }

    const item = SCENARIOS[currentStep];
    currentStep++;

    // Step A: Show translation indicator
    const indicator = createTranslationIndicator(item.fromLang, item.toLang);
    container.appendChild(indicator);
    scrollToBottom();

    // Step B: Replace indicator with translated message after delay
    setTimeout(() => {
      if (indicator.parentNode) {
        indicator.remove();
      }
      const msgRow = createMessageElement(item);
      container.appendChild(msgRow);
      scrollToBottom();

      // Schedule next message
      setTimeout(playNextTurn, 2400);
    }, 1100);
  }

  // IntersectionObserver trigger
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          playNextTurn();
          obs.disconnect();
        }
      });
    }, { threshold: 0.2 });
    obs.observe(container);
  } else {
    setTimeout(playNextTurn, 800);
  }
})();
