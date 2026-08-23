/**
 * SafeSpeak — Real Anonymous User-to-User Matching Service
 * matching.service.js
 *
 * Real-time matching queue connecting REAL USER A ↔ REAL USER B.
 * Zero AI chatbot simulation or fake users.
 */

// In-memory queue and active room store (for live real-time sync across sessions)
const waitingQueue = []; // array of { uid, concern, language, need, listenerRes, timestamp }
const activeRooms = new Map(); // roomId -> { roomId, users: { uid1: { uid, lang, need }, uid2: { uid, lang, need } }, messages: [] }
const roomListeners = new Map(); // roomId -> Map(uid -> res)

/**
 * Add a real user to the waiting queue and attempt immediate real-time pairing.
 */
function joinQueue(user, sseRes) {
  const { uid, concern, language, need } = user;

  // 1. Remove any stale entry for this uid
  removeFromQueue(uid);

  console.log(`[MatchingService] User ${uid} joined queue (${concern} | ${language} | ${need})`);

  // 2. Look for compatible real user in queue
  const matchIndex = waitingQueue.findIndex(peer => {
    if (peer.uid === uid) return false;
    if (peer.concern !== concern) return false;

    // Preference matching: 'listen' prefers 'listen', 'talk', or 'advice'
    if (need === 'listen' && (peer.need === 'listen' || peer.need === 'talk' || peer.need === 'advice')) return true;
    if (need === 'talk' && (peer.need === 'listen' || peer.need === 'talk')) return true;
    if (need === 'advice' && (peer.need === 'talk' || peer.need === 'advice')) return true;

    // Fallback: match any peer with same concern
    return true;
  });

  if (matchIndex !== -1) {
    // MATCH FOUND! Atomically remove peer from queue
    const peer = waitingQueue.splice(matchIndex, 1)[0];
    const roomId = 'room_' + Math.random().toString(36).slice(2, 11);

    const roomObj = {
      roomId,
      concern,
      users: {
        [uid]: { uid, lang: language, need },
        [peer.uid]: { uid: peer.uid, lang: peer.language, need: peer.need }
      },
      createdAt: Date.now()
    };

    activeRooms.set(roomId, roomObj);
    console.log(`[MatchingService] ✨ MATCHED REAL USERS! Room: ${roomId} (${uid} ↔ ${peer.uid})`);

    // Notify Peer A
    if (sseRes) {
      sendSSE(sseRes, 'matched', { roomId, peerUid: peer.uid, peerLang: peer.language, peerNeed: peer.need });
    }

    // Notify Peer B
    if (peer.sseRes) {
      sendSSE(peer.sseRes, 'matched', { roomId, peerUid: uid, peerLang: language, peerNeed: need });
    }

    return { matched: true, roomId, peerUid: peer.uid, peerLang: peer.language };
  } else {
    // NO MATCH YET: Stay in queue until another real user enters
    const queueEntry = { uid, concern, language, need, sseRes, timestamp: Date.now() };
    waitingQueue.push(queueEntry);
    console.log(`[MatchingService] User ${uid} is waiting in queue. Current queue length: ${waitingQueue.length}`);
    return { matched: false };
  }
}

/**
 * Remove user from waiting queue.
 */
function removeFromQueue(uid) {
  const idx = waitingQueue.findIndex(u => u.uid === uid);
  if (idx !== -1) {
    const entry = waitingQueue.splice(idx, 1)[0];
    console.log(`[MatchingService] Removed user ${uid} from waiting queue`);
    return true;
  }
  return false;
}

/**
 * Register real-time chat listener for a room.
 */
function registerRoomListener(roomId, uid, res) {
  if (!roomListeners.has(roomId)) {
    roomListeners.set(roomId, new Map());
  }
  roomListeners.get(roomId).set(uid, res);
}

/**
 * Unregister real-time chat listener.
 */
function unregisterRoomListener(roomId, uid) {
  if (roomListeners.has(roomId)) {
    roomListeners.get(roomId).delete(uid);
  }
}

/**
 * Send real-time message to peer in room.
 */
function sendMessageToRoom(roomId, senderUid, text, lang) {
  const room = activeRooms.get(roomId);
  if (!room) {
    console.warn(`[MatchingService] Room ${roomId} not found`);
    return false;
  }

  const msgObj = {
    id: 'msg_' + Math.random().toString(36).slice(2, 9),
    senderUid,
    text,
    lang,
    timestamp: Date.now()
  };

  if (!room.messages) room.messages = [];
  room.messages.push(msgObj);

  // Broadcast real-time message to participants
  const listeners = roomListeners.get(roomId);
  if (listeners) {
    listeners.forEach((res, uid) => {
      if (uid !== senderUid) {
        sendSSE(res, 'message', msgObj);
      }
    });
  }

  return true;
}

/**
 * Helper to write SSE formatted data
 */
function sendSSE(res, event, data) {
  try {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  } catch (err) {
    console.warn('[MatchingService] Error sending SSE event:', err.message);
  }
}

module.exports = {
  joinQueue,
  removeFromQueue,
  registerRoomListener,
  unregisterRoomListener,
  sendMessageToRoom,
  activeRooms
};
