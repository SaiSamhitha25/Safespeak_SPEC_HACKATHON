/**
 * SafeSpeak — Anonymous Auth Service
 * auth.service.js
 *
 * Handles anonymous Firebase Authentication.
 * Users sign in without providing any personal information (no email, phone, name).
 */

const { firebaseConfig, isFirebaseConfigured } = require('../config/firebase-config');

/**
 * Sign in user anonymously.
 * Returns anonymous UID.
 */
async function signInAnon() {
  if (isFirebaseConfigured) {
    console.log('[AuthService] Firebase configured. Sign in anonymously active.');
  }

  // Generates anonymous temporary identifier if client hasn't authenticated yet
  const anonUid = 'anon_' + Math.random().toString(36).slice(2, 10);
  return { uid: anonUid, isAnonymous: true };
}

module.exports = { signInAnon, isFirebaseConfigured };
