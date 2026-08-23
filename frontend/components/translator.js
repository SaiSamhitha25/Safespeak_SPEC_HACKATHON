/**
 * SafeSpeak — Dynamic Translation Module (Backend API + Graceful Fallback)
 * translator.js
 *
 * Calls backend translation service (Gemini API).
 * If the backend API fails or is offline, falls back gracefully without breaking the UI.
 */

window.SafeSpeak = window.SafeSpeak || {};

window.SafeSpeak.translator = (function () {
  'use strict';

  // ── Curated High-Accuracy Pair Map ────────────────────────────────
  const DEMO_PAIRS = {
    hi: {
      en: [
        ['Mujhe exam ke wajah se bahut stress ho raha hai.', "I'm feeling really stressed out because of my exams."],
        ['Main bahut akela feel kar raha hoon.', "I've been feeling really lonely lately."],
        ['Kuch achha nahi lag raha.', "Nothing feels right to me right now."],
        ['Mujhe nahi pata main kya karoon.', "I honestly don't know what to do."],
        ['Aaj bahut bura din tha.', "Today was a really rough day."],
        ['Main bahut thak gaya hoon.', "I'm completely exhausted."],
        ['Thoda acha feel ho raha hai baat karke.', "Talking about it is making me feel a little better."],
        ['Shukriya sun ne ke liye.', "Thank you for listening."],
        ['Mujhe lately padhai par focus karna bahut mushkil lag raha hai.', "I've been finding it really difficult to focus on studying lately."],
        ['Nahi, raat bhar akele baith kar tension hoti rehti hai.', "No, I just lie awake all night worrying by myself."],
      ],
    },
    en: {
      hi: [
        ["I'm feeling really stressed out because of my exams.", 'Mujhe exam ke wajah se bahut stress ho raha hai.'],
        ["I've been feeling really lonely lately.", 'Main bahut akela feel kar raha hoon.'],
        ["Nothing feels right to me right now.", 'Kuch achha nahi lag raha.'],
        ["I honestly don't know what to do.", 'Mujhe nahi pata main kya karoon.'],
        ["Today was a really rough day.", 'Aaj bahut bura din tha.'],
        ["I'm completely exhausted.", 'Main bahut thak gaya hoon.'],
        ["Talking about it is making me feel a little better.", 'Thoda acha feel ho raha hai baat karke.'],
        ["Thank you for listening.", 'Shukriya sun ne ke liye.'],
        ["I understand. Have you been getting enough rest?", 'Main samajh sakta hoon. Kya tumhe paryapt aaram mil raha hai?'],
        ["You don't have to go through it alone. Let's break down one thing at a time.", 'Tumhein isse akele nahi sehna hai. Chalo ek ek karke baat karte hain.'],
      ],
    },
  };

  /**
   * Main translate function calling backend Gemini API with local fallback.
   * @param {string} text
   * @param {string} fromLang - 'en'|'hi'|'te'|'ta'
   * @param {string} toLang   - 'en'|'hi'|'te'|'ta'
   * @returns {Promise<{ translated: string, original: string, wasTranslated: boolean, notice?: string }>}
   */
  async function translate(text, fromLang, toLang) {
    if (!text || fromLang === toLang) {
      return { translated: text, original: text, wasTranslated: false };
    }

    const API_BASE = (window.location.protocol === 'file:') ? 'http://localhost:3000' : '';

    // 1. Try backend Gemini translation route
    try {
      const response = await fetch(`${API_BASE}/api/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, from: fromLang, to: toLang }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.translated) {
          return {
            translated: data.translated,
            original: text,
            wasTranslated: data.translated !== text,
            notice: data.notice,
          };
        }
      }
    } catch (err) {
      console.warn('[Translator] Backend API fetch failed, using local lookup fallback:', err.message);
    }

    // 2. Local fallback if offline or backend missing
    const pair = DEMO_PAIRS[fromLang]?.[toLang]?.find(([orig]) => orig.toLowerCase() === text.toLowerCase());
    if (pair) {
      await delay(300);
      return { translated: pair[1], original: text, wasTranslated: true };
    }

    // Default graceful return
    return {
      translated: text,
      original: text,
      wasTranslated: false,
      notice: 'Translation temporarily unavailable',
    };
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  return { translate };
})();
