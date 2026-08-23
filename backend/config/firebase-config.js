/**
 * SafeSpeak — Firebase Configuration
 * firebase-config.js
 *
 * Configures Firebase credentials from environment variables.
 * Store API keys in .env — never commit real keys to version control.
 */

const firebaseConfig = {
  apiKey:            process.env.FIREBASE_API_KEY            || '',
  authDomain:        process.env.FIREBASE_AUTH_DOMAIN        || '',
  databaseURL:       process.env.FIREBASE_DATABASE_URL       || '',
  projectId:         process.env.FIREBASE_PROJECT_ID         || '',
  storageBucket:     process.env.FIREBASE_STORAGE_BUCKET     || '',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID|| '',
  appId:             process.env.FIREBASE_APP_ID             || '',
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'YOUR_API_KEY' && 
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== 'YOUR_PROJECT_ID'
);

module.exports = { firebaseConfig, isFirebaseConfigured };
