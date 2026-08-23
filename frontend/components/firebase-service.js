/**
 * SafeSpeak — Client-Side Firebase Integration Module
 * firebase-service.js
 *
 * Handles Anonymous Authentication and Realtime Database / Firestore connection.
 * If Firebase is configured, uses Firebase Auth & Realtime Database.
 * Otherwise, falls back to server-assisted SSE streaming.
 */

window.SafeSpeak = window.SafeSpeak || {};

window.SafeSpeak.firebaseService = (function () {
  'use strict';

  let firebaseApp = null;
  let firebaseAuth = null;
  let firebaseDb = null;
  let isInitialized = false;

  /**
   * Initialize Firebase Web SDK if firebaseConfig is present.
   */
  function init(config) {
    if (!config || !config.apiKey || config.apiKey === 'YOUR_API_KEY') {
      console.log('[FirebaseService] Firebase config not set yet. Using local server fallback.');
      return false;
    }

    try {
      if (typeof firebase !== 'undefined') {
        if (!firebase.apps.length) {
          firebaseApp = firebase.initializeApp(config);
        } else {
          firebaseApp = firebase.app();
        }
        firebaseAuth = firebase.auth();
        firebaseDb = firebase.database();
        isInitialized = true;
        console.log('🔥 [FirebaseService] Firebase successfully initialized!');
        return true;
      }
    } catch (err) {
      console.warn('[FirebaseService] Initialization warning:', err.message);
    }

    return false;
  }

  /**
   * Sign in anonymously using Firebase Auth.
   */
  async function signInAnonymously() {
    if (isInitialized && firebaseAuth) {
      try {
        const userCredential = await firebaseAuth.signInAnonymously();
        console.log('🔥 [FirebaseAuth] Signed in anonymously with UID:', userCredential.user.uid);
        return userCredential.user.uid;
      } catch (err) {
        console.error('[FirebaseAuth] Anonymous sign in error:', err.message);
      }
    }
    return null;
  }

  /**
   * Listen to Firebase Realtime Database queue matching.
   */
  function listenToQueue(uid, concern, need, callback) {
    if (!isInitialized || !firebaseDb) return false;

    const queueRef = firebaseDb.ref(`queue/${concern}`);
    
    // Add user to queue
    const userRef = firebaseDb.ref(`queue/${concern}/${uid}`);
    userRef.set({
      uid,
      concern,
      need,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });

    // Listen for peer matches
    queueRef.on('value', (snapshot) => {
      const data = snapshot.val();
      if (!data) return;

      const peers = Object.values(data).filter(p => p.uid !== uid);
      if (peers.length > 0) {
        const peer = peers[0];
        const roomId = [uid, peer.uid].sort().join('_room_');
        
        // Remove both from queue
        userRef.remove();
        firebaseDb.ref(`queue/${concern}/${peer.uid}`).remove();

        callback({
          matched: true,
          roomId,
          peerUid: peer.uid,
          peerLang: peer.language || 'en'
        });
      }
    });

    return true;
  }

  /**
   * Send message to Firebase Realtime Database room.
   */
  function sendMessage(roomId, senderUid, text, lang) {
    if (!isInitialized || !firebaseDb) return false;

    const msgRef = firebaseDb.ref(`chats/${roomId}/messages`).push();
    msgRef.set({
      senderUid,
      text,
      lang: lang || 'en',
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    return true;
  }

  /**
   * Listen to incoming messages in Firebase Realtime Database.
   */
  function listenToMessages(roomId, myUid, callback) {
    if (!isInitialized || !firebaseDb) return false;

    const messagesRef = firebaseDb.ref(`chats/${roomId}/messages`);
    messagesRef.on('child_added', (snapshot) => {
      const msg = snapshot.val();
      if (msg && msg.senderUid !== myUid) {
        callback(msg);
      }
    });
    return true;
  }

  return {
    init,
    signInAnonymously,
    listenToQueue,
    sendMessage,
    listenToMessages,
    isReady: () => isInitialized
  };
})();
