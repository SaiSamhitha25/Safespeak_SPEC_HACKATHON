/**
 * SafeSpeak — Backend API Routes (Real Matching, Chat, Translation & Safety)
 * translate.api.js
 *
 * Real user-to-user matching & real-time messaging endpoints.
 * Gemini API for translation, safety & moderation.
 */

const express = require('express');
const { translateMessage } = require('../services/translationService');
const { evaluateSafety } = require('../services/safetyService');
const { moderateContent } = require('../services/moderationService');
const matchingService = require('../services/matching.service');

const router = express.Router();

/**
 * GET /api/match/events
 * Real-time SSE endpoint for matching queue.
 * Users stay in "Finding someone..." until another REAL user joins!
 */
router.get('/match/events', (req, res) => {
  const { uid, concern, language, need } = req.query;

  if (!uid || !concern) {
    return res.status(400).json({ error: 'uid and concern required' });
  }

  // Setup SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  // Send initial ping
  res.write(`event: ping\ndata: ${JSON.stringify({ time: Date.now() })}\n\n`);

  // Register in queue
  matchingService.joinQueue({ uid, concern, language, need }, res);

  req.on('close', () => {
    matchingService.removeFromQueue(uid);
  });
});

/**
 * POST /api/match/cancel
 * Leave queue if user cancels
 */
router.post('/match/cancel', (req, res) => {
  const { uid } = req.body || {};
  if (uid) matchingService.removeFromQueue(uid);
  res.json({ success: true });
});

/**
 * GET /api/chat/stream
 * Real-time SSE stream for messages in a private chat room.
 */
router.get('/chat/stream', (req, res) => {
  const { roomId, uid } = req.query;
  if (!roomId || !uid) {
    return res.status(400).json({ error: 'roomId and uid required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ roomId, uid })}\n\n`);

  matchingService.registerRoomListener(roomId, uid, res);

  req.on('close', () => {
    matchingService.unregisterRoomListener(roomId, uid);
  });
});

/**
 * POST /api/chat/send
 * User A sends message to User B in real-time
 */
router.post('/chat/send', (req, res) => {
  const { roomId, senderUid, text, lang } = req.body || {};
  if (!roomId || !senderUid || !text) {
    return res.status(400).json({ error: 'roomId, senderUid, and text required' });
  }

  const success = matchingService.sendMessageToRoom(roomId, senderUid, text, lang || 'en');
  res.json({ success });
});

/**
 * POST /api/translate
 * Gemini API emotion-preserving translation
 */
router.post('/translate', async (req, res) => {
  try {
    const { text, from, to } = req.body || {};
    if (!text) return res.status(400).json({ error: 'text is required' });

    const result = await translateMessage(text, from || 'en', to || 'en');
    res.json(result);
  } catch (err) {
    console.error('[API/Translate] Error:', err.message);
    res.json({
      translated: req.body?.text || '',
      original: req.body?.text || '',
      isFallback: true,
      notice: 'Translation temporarily unavailable'
    });
  }
});

/**
 * POST /api/safety
 * Gemini crisis check
 */
router.post('/safety', async (req, res) => {
  try {
    const { text } = req.body || {};
    const result = await evaluateSafety(text);
    res.json(result);
  } catch (err) {
    console.error('[API/Safety] Error:', err.message);
    res.json({ isCrisis: false });
  }
});

/**
 * POST /api/moderate
 * Gemini bullying & medical advice check
 */
router.post('/moderate', async (req, res) => {
  try {
    const { text } = req.body || {};
    const result = await moderateContent(text);
    res.json(result);
  } catch (err) {
    console.error('[API/Moderate] Error:', err.message);
    res.json({ isHarmful: false, block: false });
  }
});

module.exports = router;
