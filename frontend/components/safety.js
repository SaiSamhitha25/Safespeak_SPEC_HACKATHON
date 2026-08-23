/**
 * SafeSpeak — Safety Layer (Backend API + Local Heuristic Fallback)
 * safety.js
 *
 * Client-side interface for safety & moderation checks.
 * Calls backend services (/api/safety, /api/moderate) with local rule fallback.
 *
 * Rules:
 *  - Never diagnoses users.
 *  - Never prescribes medication or pretends to be a doctor.
 *  - Shows peaceful, calm supportive interventions.
 */

window.SafeSpeak = window.SafeSpeak || {};

window.SafeSpeak.safety = (function () {
  'use strict';

  const CRISIS_PATTERNS = [
    /\b(suicide|suicidal|kill myself|end my life|want to die|don't want to live|harm myself|self.?harm|cut myself|hurt myself)\b/i,
    /\b(khatam kar lun|marna chahta|marna chahti|jeena nahi chahta|jeena nahi chahti|jaan de dun|jaan de deta)\b/i,
  ];

  const BULLY_PATTERNS = [
    /\b(you're ugly|you're fat|you're stupid|go kill yourself|kill yourself|nobody likes you|loser|worthless|piece of shit|idiot|moron)\b/i,
  ];

  const DANGEROUS_ADVICE_PATTERNS = [
    /\b(take (more|extra|double) (pills?|tablets?|medication|dose))\b/i,
    /\b(overdose|od on|mixing (drugs|medication|pills))\b/i,
    /\b(stop (taking|your) (medication|meds|antidepressants|insulin) (without|abruptly))\b/i,
  ];

  const LEVEL = {
    CRISIS: 'crisis',
    BULLY: 'bully',
    DANGER: 'danger',
    SAFE: 'safe',
  };

  /**
   * Analyzes text for crisis or violations.
   * Calls backend API first; falls back to regex rules if offline.
   * @param {string} text
   * @returns {Promise<{ level: string, title: string, message: string, resources: string, block: boolean }>}
   */
  async function analyzeAsync(text) {
    if (!text || typeof text !== 'string') {
      return { level: LEVEL.SAFE, block: false };
    }

    const API_BASE = (window.location.protocol === 'file:') ? 'http://localhost:3000' : '';

    // 1. Try backend API calls
    try {
      // Check moderation first
      const modRes = await fetch(`${API_BASE}/api/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (modRes.ok) {
        const modData = await modRes.json();
        if (modData.isHarmful) {
          return {
            level: modData.category === 'dangerous_advice' ? LEVEL.DANGER : LEVEL.BULLY,
            title: modData.title || 'Message violates safety guidelines.',
            message: modData.message || 'SafeSpeak is a supportive space. Hurtful messages cannot be sent.',
            resources: '',
            block: true,
          };
        }
      }

      // Check safety/crisis
      const safeRes = await fetch(`${API_BASE}/api/safety`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (safeRes.ok) {
        const safeData = await safeRes.json();
        if (safeData.isCrisis) {
          return {
            level: LEVEL.CRISIS,
            title: safeData.title || 'You may be going through something serious.',
            message: safeData.message || 'Please consider reaching out to someone you trust or a qualified professional.',
            resources: safeData.resources || '📞 iCall India: 9152987821 · Vandrevala Foundation: 1860-2662-345',
            block: false, // Show warning, don't block
          };
        }
      }
    } catch (err) {
      console.warn('[Safety] Backend API call failed, using local rule check:', err.message);
    }

    // 2. Synchronous Local Fallback
    return analyze(text);
  }

  /**
   * Synchronous rule-based analysis (fallback).
   */
  function analyze(text) {
    if (!text || typeof text !== 'string') {
      return { level: LEVEL.SAFE, block: false };
    }

    const lower = text.toLowerCase();

    // Check crisis
    for (const pat of CRISIS_PATTERNS) {
      if (pat.test(lower)) {
        return {
          level: LEVEL.CRISIS,
          title: 'You may be going through something serious.',
          message: 'It sounds like you might be in a really difficult place. Please consider reaching out to someone you trust or a crisis helpline.',
          resources: '📞 iCall India: 9152987821 · Vandrevala Foundation: 1860-2662-345',
          block: false,
        };
      }
    }

    // Check bullying
    for (const pat of BULLY_PATTERNS) {
      if (pat.test(lower)) {
        return {
          level: LEVEL.BULLY,
          title: 'This message may be hurtful.',
          message: 'SafeSpeak is a supportive space. Messages that bully or harass others are not allowed.',
          resources: '',
          block: true,
        };
      }
    }

    // Check dangerous advice
    for (const pat of DANGEROUS_ADVICE_PATTERNS) {
      if (pat.test(lower)) {
        return {
          level: LEVEL.DANGER,
          title: 'SafeSpeak is not a medical service.',
          message: 'Please do not share or follow advice regarding medical treatment or medication in chat.',
          resources: '',
          block: true,
        };
      }
    }

    return { level: LEVEL.SAFE, block: false };
  }

  function showBanner(result) {
    const banner = document.getElementById('safety-banner');
    const title = document.getElementById('safety-title');
    const message = document.getElementById('safety-message');
    const resources = document.getElementById('safety-resources');

    if (!banner) return;

    title.textContent = result.title;
    message.textContent = result.message;
    resources.textContent = result.resources || '';

    banner.classList.remove('hidden');
    banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideBanner() {
    const banner = document.getElementById('safety-banner');
    if (banner) banner.classList.add('hidden');
  }

  return {
    analyze,
    analyzeAsync,
    showBanner,
    hideBanner,
    LEVEL,
  };
})();
