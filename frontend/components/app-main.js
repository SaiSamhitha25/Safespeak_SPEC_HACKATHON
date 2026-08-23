/**
 * SafeSpeak — App Main Entry
 * app-main.js
 *
 * Bootstraps the app, initializes Firebase Service, and wires up global UI events.
 */

(function () {
  'use strict';

  const ss = window.SafeSpeak;

  // ── Boot ─────────────────────────────────────────────────────────
  async function boot() {
    // Try initializing client Firebase Service if window.firebaseConfig is present
    if (ss.firebaseService && window.firebaseConfig) {
      ss.firebaseService.init(window.firebaseConfig);
    }

    // Start onboarding flow
    if (ss.onboarding) {
      ss.onboarding.init();
    }

    // ── Report Modal ─────────────────────────────────────────────
    const reportBtn = document.getElementById('report-btn');
    const reportModal = document.getElementById('report-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const btnLeave = document.getElementById('btn-leave');

    if (reportBtn && reportModal) {
      reportBtn.addEventListener('click', () => {
        reportModal.classList.remove('hidden');
        reportModal.setAttribute('aria-hidden', 'false');
        btnCancelModal?.focus();
      });

      btnCancelModal?.addEventListener('click', () => {
        reportModal.classList.add('hidden');
        reportModal.setAttribute('aria-hidden', 'true');
      });

      reportModal.addEventListener('click', (e) => {
        if (e.target === reportModal) {
          reportModal.classList.add('hidden');
          reportModal.setAttribute('aria-hidden', 'true');
        }
      });

      btnLeave?.addEventListener('click', () => {
        showToast('You have left the conversation.');
        reportModal.classList.add('hidden');
        setTimeout(() => {
          window.location.href = '../../index.html';
        }, 1200);
      });
    }

    // ── Toast helper ─────────────────────────────────────────────
    window.showToast = function (message, duration = 3000) {
      const toast = document.getElementById('toast');
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, duration);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
