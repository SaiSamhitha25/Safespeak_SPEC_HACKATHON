import { ConcernType, LanguageCode, NeedType, RoomSession, ChatMessage } from '../types';

export interface QueueUser {
  uid: string;
  concern: ConcernType;
  language: LanguageCode;
  need: NeedType;
  sendSSE: (event: string, data: any) => void;
  timestamp: number;
}

export interface RoomListener {
  uid: string;
  sendSSE: (event: string, data: any) => void;
}

interface MatchingStore {
  waitingQueue: QueueUser[];
  activeRooms: Map<string, RoomSession>;
  roomListeners: Map<string, Map<string, (event: string, data: any) => void>>;
}

const globalStore = globalThis as unknown as { __safespeak_store?: MatchingStore };

if (!globalStore.__safespeak_store) {
  globalStore.__safespeak_store = {
    waitingQueue: [],
    activeRooms: new Map(),
    roomListeners: new Map(),
  };
}

const store = globalStore.__safespeak_store;

export const matchingService = {
  /**
   * Add a real user to the matching queue and attempt pairing.
   */
  joinQueue(
    user: {
      uid: string;
      concern: ConcernType;
      language: LanguageCode;
      need: NeedType;
    },
    sendSSE: (event: string, data: any) => void
  ) {
    const { uid, concern, language, need } = user;

    // 1. Remove any existing entry for this uid
    this.removeFromQueue(uid);

    console.log(`[MatchingService] User ${uid} joined queue (${concern} | ${language} | ${need})`);

    // 2. Look for a compatible peer in the queue
    const matchIndex = store.waitingQueue.findIndex((peer) => {
      if (peer.uid === uid) return false;
      if (peer.concern !== concern) return false;

      // Preference matching logic
      if (need === 'listen' && (peer.need === 'listen' || peer.need === 'talk' || peer.need === 'advice')) return true;
      if (need === 'talk' && (peer.need === 'listen' || peer.need === 'talk')) return true;
      if (need === 'advice' && (peer.need === 'talk' || peer.need === 'advice')) return true;

      return true;
    });

    if (matchIndex !== -1) {
      // Real peer found!
      const peer = store.waitingQueue.splice(matchIndex, 1)[0];
      const roomId = 'room_' + Math.random().toString(36).slice(2, 11);

      const roomObj: RoomSession = {
        roomId,
        concern,
        users: {
          [uid]: { uid, lang: language, need },
          [peer.uid]: { uid: peer.uid, lang: peer.language, need: peer.need },
        },
        messages: [],
        createdAt: Date.now(),
      };

      store.activeRooms.set(roomId, roomObj);
      console.log(`[MatchingService] ✨ MATCHED USERS in room ${roomId} (${uid} ↔ ${peer.uid})`);

      // Notify User A
      sendSSE('matched', {
        roomId,
        peerUid: peer.uid,
        peerLang: peer.language,
        peerNeed: peer.need,
      });

      // Notify User B
      peer.sendSSE('matched', {
        roomId,
        peerUid: uid,
        peerLang: language,
        peerNeed: need,
      });

      return { matched: true, roomId, peerUid: peer.uid, peerLang: peer.language };
    } else {
      // Add to queue
      const queueEntry: QueueUser = {
        uid,
        concern,
        language,
        need,
        sendSSE,
        timestamp: Date.now(),
      };
      store.waitingQueue.push(queueEntry);
      console.log(`[MatchingService] User ${uid} waiting in queue. Queue length: ${store.waitingQueue.length}`);
      return { matched: false };
    }
  },

  /**
   * Remove a user from the waiting queue.
   */
  removeFromQueue(uid: string) {
    const idx = store.waitingQueue.findIndex((u) => u.uid === uid);
    if (idx !== -1) {
      store.waitingQueue.splice(idx, 1);
      console.log(`[MatchingService] Removed user ${uid} from waiting queue`);
      return true;
    }
    return false;
  },

  /**
   * Register a real-time SSE listener for a room.
   */
  registerRoomListener(
    roomId: string,
    uid: string,
    sendSSE: (event: string, data: any) => void
  ) {
    if (!store.roomListeners.has(roomId)) {
      store.roomListeners.set(roomId, new Map());
    }
    store.roomListeners.get(roomId)!.set(uid, sendSSE);
  },

  /**
   * Unregister an SSE listener.
   */
  unregisterRoomListener(roomId: string, uid: string) {
    if (store.roomListeners.has(roomId)) {
      store.roomListeners.get(roomId)!.delete(uid);
    }
  },

  /**
   * Send a message to a room.
   */
  sendMessageToRoom(
    roomId: string,
    senderUid: string,
    text: string,
    lang: LanguageCode | string
  ): boolean {
    const room = store.activeRooms.get(roomId);
    if (!room) {
      console.warn(`[MatchingService] Room ${roomId} not found`);
      return false;
    }

    const msgObj: ChatMessage = {
      id: 'msg_' + Math.random().toString(36).slice(2, 9),
      senderUid,
      text,
      original: null,
      isSelf: false,
      timestamp: Date.now(),
      wasTranslated: false,
    };

    if (!room.messages) room.messages = [];
    room.messages.push(msgObj);

    const listeners = store.roomListeners.get(roomId);
    if (listeners) {
      listeners.forEach((sendSSE, uid) => {
        if (uid !== senderUid) {
          sendSSE('message', {
            ...msgObj,
            lang,
          });
        }
      });
    }

    return true;
  },

  getRoom(roomId: string) {
    return store.activeRooms.get(roomId);
  },
};
