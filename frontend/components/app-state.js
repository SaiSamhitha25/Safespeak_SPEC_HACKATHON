/**
 * SafeSpeak — Application State
 * app-state.js
 *
 * Central state store for the onboarding flow and chat session.
 * All state is kept in memory — nothing persisted that identifies the user.
 */

window.SafeSpeak = window.SafeSpeak || {};

window.SafeSpeak.state = {
  // Onboarding
  language: null,      // 'en' | 'hi' | 'te' | 'ta'
  concern: null,       // 'exam-stress' | 'anxiety' | ...
  need: null,          // 'listen' | 'advice' | 'talk'

  // Session
  sessionId: null,     // random anonymous ID
  anonId: null,        // display label like "Anonymous #4821"

  // Chat
  messages: [],        // { id, text, translated, original, sender, time, isSelf }
  peerConnected: false,
  peerLang: null,

  // UI
  currentScreen: 'entry',  // 'entry' | 'language' | 'concern' | 'need' | 'matching' | 'chat'
};

/**
 * Generate a random anonymous session ID.
 */
window.SafeSpeak.generateAnonId = function () {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `Anonymous #${num}`;
};

/**
 * Generate a short random peer label.
 */
window.SafeSpeak.generatePeerId = function () {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `Anonymous #${num}`;
};

/**
 * Language display names.
 */
window.SafeSpeak.LANG_NAMES = {
  en: 'English',
  hi: 'Hindi',
  te: 'Telugu',
  ta: 'Tamil',
};

window.SafeSpeak.LANG_CODES = {
  en: 'EN',
  hi: 'HI',
  te: 'TE',
  ta: 'TA',
};

/**
 * Need display names.
 */
window.SafeSpeak.NEED_NAMES = {
  listen: 'Someone to listen',
  advice: 'Advice & suggestions',
  talk: 'Just talk',
};
