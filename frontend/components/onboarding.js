/**
 * SafeSpeak — Real User Onboarding with Temporary Demo Companion Fallback
 * onboarding.js
 *
 * Real user matching primary. If no real peer joins in ~7s, displays
 * smooth demo fallback to SafeSpeak Demo Companion.
 */

window.SafeSpeak = window.SafeSpeak || {};

window.SafeSpeak.onboarding = (function () {
  'use strict';

  const ss = window.SafeSpeak;

  const SCREENS = ['entry', 'language', 'concern', 'need', 'matching'];
  let currentScreenIndex = 0;
  let matchEventSource = null;
  let demoFallbackTimer = null;

  const screens = {
    entry:    () => document.getElementById('screen-entry'),
    language: () => document.getElementById('screen-language'),
    concern:  () => document.getElementById('screen-concern'),
    need:     () => document.getElementById('screen-need'),
    matching: () => document.getElementById('screen-matching'),
  };

  const dots = [
    () => document.getElementById('dot-0'),
    () => document.getElementById('dot-1'),
    () => document.getElementById('dot-2'),
    () => document.getElementById('dot-3'),
  ];

  function getStepIndicator() {
    return document.getElementById('step-indicator');
  }

  function showScreen(name) {
    SCREENS.forEach(s => {
      const el = screens[s]?.();
      if (el) {
        if (s === name) {
          el.classList.remove('hidden');
          el.style.animation = 'fade-up 350ms cubic-bezier(0.22,1,0.36,1) both';
        } else {
          el.classList.add('hidden');
        }
      }
    });

    currentScreenIndex = SCREENS.indexOf(name);
    updateProgress();
  }

  function updateProgress() {
    const stepEl = getStepIndicator();
    const idx = currentScreenIndex;

    if (stepEl && idx < 4) {
      stepEl.textContent = `Step ${idx + 1} of 4`;
    } else if (stepEl) {
      stepEl.textContent = '';
    }

    dots.forEach((getDot, i) => {
      const dot = getDot();
      if (!dot) return;
      dot.classList.remove('active', 'done');
      if (i < idx) dot.classList.add('done');
      else if (i === idx) dot.classList.add('active');
    });
  }

  function setupOptionList(containerId, onSelect) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let selectedValue = null;

    container.querySelectorAll('.option-item').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.option-item').forEach(b => {
          b.classList.remove('selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('selected');
        btn.setAttribute('aria-pressed', 'true');
        selectedValue = btn.dataset.value;
        onSelect(selectedValue);
      });
    });

    return () => selectedValue;
  }

  function init() {
    showScreen('entry');

    // SCREEN 0: Entry
    const btnEntry = document.getElementById('btn-entry-continue');
    if (btnEntry) {
      btnEntry.addEventListener('click', () => {
        if (!ss.state.anonUid) {
          ss.state.anonUid = 'usr_' + Math.random().toString(36).slice(2, 10);
        }
        ss.state.anonId = ss.generateAnonId();
        showScreen('language');
      });
    }

    // SCREEN 1: Language
    let selectedLang = null;
    const btnLang = document.getElementById('btn-lang-continue');

    setupOptionList('language-options', (val) => {
      selectedLang = val;
      if (btnLang) btnLang.disabled = false;
    });

    if (btnLang) {
      btnLang.addEventListener('click', () => {
        if (!selectedLang) return;
        ss.state.language = selectedLang;
        showScreen('concern');
      });
    }

    // SCREEN 2: Concern
    let selectedConcern = null;
    const btnConcern = document.getElementById('btn-concern-continue');

    setupOptionList('concern-options', (val) => {
      selectedConcern = val;
      if (btnConcern) btnConcern.disabled = false;
    });

    if (btnConcern) {
      btnConcern.addEventListener('click', () => {
        if (!selectedConcern) return;
        ss.state.concern = selectedConcern;
        showScreen('need');
      });
    }

    // SCREEN 3: Need
    let selectedNeed = null;
    const btnNeed = document.getElementById('btn-need-continue');

    setupOptionList('need-options', (val) => {
      selectedNeed = val;
      if (btnNeed) btnNeed.disabled = false;
    });

    if (btnNeed) {
      btnNeed.addEventListener('click', () => {
        if (!selectedNeed) return;
        ss.state.need = selectedNeed;
        showScreen('matching');
        startRealMatching();
      });
    }

    // Demo Companion Button Listener
    const btnDemo = document.getElementById('btn-demo-continue');
    if (btnDemo) {
      btnDemo.addEventListener('click', () => {
        if (matchEventSource) {
          matchEventSource.close();
          matchEventSource = null;
        }
        if (demoFallbackTimer) {
          clearTimeout(demoFallbackTimer);
        }

        // Set state for Demo Companion
        ss.state.isDemo = true;
        ss.state.roomId = 'demo_room_' + Math.random().toString(36).slice(2, 8);
        ss.state.peerUid = 'demo_bot';
        ss.state.peerLang = ss.state.language || 'en';
        ss.state.peerNeed = ss.state.need || 'listen';
        ss.state.peerName = 'SafeSpeak Demo Companion';
        ss.state.peerConnected = true;

        transitionToChat();
      });
    }
  }

  /**
   * Start real user matching queue first.
   * If no real peer joins in 7 seconds, display Demo Companion fallback option.
   */
  function startRealMatching() {
    const dotsEl = document.getElementById('progress-dots');
    if (dotsEl) dotsEl.classList.add('hidden');

    const matchTitle = document.getElementById('match-title');
    const matchSub = document.getElementById('match-sub');
    const matchDots = document.getElementById('match-dots');
    const demoBox = document.getElementById('demo-fallback-box');
    const animCore = document.getElementById('match-anim-icon');

    // Reset UI to Searching state
    if (matchTitle) matchTitle.textContent = 'Finding someone...';
    if (matchSub) matchSub.textContent = 'Connecting you with a peer who shares a similar concern and conversation goal.';
    if (matchDots) matchDots.classList.remove('hidden');
    if (demoBox) demoBox.classList.add('hidden');
    if (animCore) animCore.textContent = '🕊️';

    const uid = ss.state.anonUid || ('usr_' + Math.random().toString(36).slice(2, 10));
    ss.state.anonUid = uid;

    const query = new URLSearchParams({
      uid: ss.state.anonUid,
      concern: ss.state.concern,
      language: ss.state.language,
      need: ss.state.need
    }).toString();

    if (matchEventSource) {
      matchEventSource.close();
    }

    console.log('[Onboarding] Joining real user matching queue...', query);

    const API_BASE = (window.location.protocol === 'file:') ? 'http://localhost:3000' : '';

    // Open Real-Time SSE Event Source
    matchEventSource = new EventSource(`${API_BASE}/api/match/events?${query}`);

    // Set 7-second fallback timer
    if (demoFallbackTimer) clearTimeout(demoFallbackTimer);
    demoFallbackTimer = setTimeout(() => {
      console.log('[Onboarding] No real peer matched after 7s. Presenting Demo Companion option.');
      showDemoFallbackUI();
    }, 7000);

    matchEventSource.addEventListener('matched', (e) => {
      try {
        const data = JSON.parse(e.data);
        console.log('[Onboarding] ✨ REAL USER MATCH FOUND!', data);

        if (demoFallbackTimer) clearTimeout(demoFallbackTimer);

        // Store session & peer info (Real User)
        ss.state.isDemo = false;
        ss.state.roomId = data.roomId;
        ss.state.peerUid = data.peerUid;
        ss.state.peerLang = data.peerLang || 'en';
        ss.state.peerNeed = data.peerNeed || 'listen';
        ss.state.peerName = `Anonymous #${data.peerUid.slice(-4)}`;
        ss.state.peerConnected = true;

        if (matchEventSource) {
          matchEventSource.close();
          matchEventSource = null;
        }

        transitionToChat();
      } catch (err) {
        console.error('[Onboarding] Error processing match data:', err);
      }
    });

    matchEventSource.onerror = (err) => {
      console.warn('[Onboarding] Matching connection notice:', err);
    };
  }

  function showDemoFallbackUI() {
    const matchTitle = document.getElementById('match-title');
    const matchSub = document.getElementById('match-sub');
    const matchDots = document.getElementById('match-dots');
    const demoBox = document.getElementById('demo-fallback-box');
    const animCore = document.getElementById('match-anim-icon');

    if (matchTitle) matchTitle.textContent = 'No peer is available right now.';
    if (matchSub) matchSub.textContent = "We'll connect you with a SafeSpeak Demo Companion so you can explore the experience.";
    if (matchDots) matchDots.classList.add('hidden');
    if (animCore) animCore.textContent = '🤖';
    if (demoBox) {
      demoBox.classList.remove('hidden');
      demoBox.style.animation = 'fade-up 350ms cubic-bezier(0.22,1,0.36,1) both';
    }
  }

  function transitionToChat() {
    const appShell = document.getElementById('app-shell');
    const chatScreen = document.getElementById('chat-screen');

    if (appShell) {
      appShell.style.transition = 'opacity 400ms ease';
      appShell.style.opacity = '0';
      setTimeout(() => {
        appShell.classList.add('hidden');
        appShell.style.opacity = '';
      }, 400);
    }

    if (chatScreen) {
      setTimeout(() => {
        chatScreen.classList.remove('hidden');
        chatScreen.style.animation = 'fade-up 400ms cubic-bezier(0.22,1,0.36,1) both';
        ss.chat.initChat();
      }, 450);
    }

    const stepEl = document.getElementById('step-indicator');
    if (stepEl) stepEl.textContent = '';
  }

  return { init };
})();
