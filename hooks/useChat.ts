'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChatMessage,
  ConcernType,
  LanguageCode,
  NeedType,
  SafetyAnalysisResult,
} from '@/lib/types';
import { LANG_NAMES } from '@/lib/constants';

interface UseChatProps {
  roomId: string | null;
  anonUid: string;
  myLang: LanguageCode;
  peerLang: LanguageCode;
  peerName: string;
  isDemo: boolean;
  concern: ConcernType;
  need: NeedType;
  isActive: boolean;
}

export function useChat({
  roomId,
  anonUid,
  myLang,
  peerLang,
  peerName,
  isDemo,
  concern,
  need,
  isActive,
}: UseChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isPeerTyping, setIsPeerTyping] = useState(false);
  const [safetyAlert, setSafetyAlert] = useState<SafetyAnalysisResult | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Initialize chat session once active
  useEffect(() => {
    if (!isActive || hasInitialized) return;

    setHasInitialized(true);

    if (isDemo) {
      // Demo Mode Greeting after slight delay
      const greetingTimer = setTimeout(() => {
        setIsPeerTyping(true);
        setTimeout(() => {
          setIsPeerTyping(false);
          const isHindi = myLang === 'hi';
          const greetingText = isHindi
            ? 'Namaste! Main SafeSpeak Demo Companion hoon. Main yahaan sunne aur baatchit ke liye hoon. Aap aaj kya share karna chahenge?'
            : "Hello! I am the SafeSpeak Demo Companion. I'm here to listen and converse with you. What would you like to talk about today?";

          setMessages((prev) => [
            ...prev,
            {
              id: 'msg_greet_' + Date.now(),
              text: greetingText,
              original: null,
              senderUid: 'demo_bot',
              isSelf: false,
              timestamp: Date.now(),
              wasTranslated: false,
            },
          ]);
        }, 1000);
      }, 500);

      return () => clearTimeout(greetingTimer);
    } else if (roomId && anonUid) {
      // Real Room SSE Stream Connection
      console.log('[useChat] Connecting to room stream:', roomId, anonUid);
      const es = new EventSource(`/api/chat/stream?roomId=${roomId}&uid=${anonUid}`);
      eventSourceRef.current = es;

      es.addEventListener('message', async (e) => {
        try {
          const data = JSON.parse(e.data);
          const peerText = data.text;
          const peerIncomingLang = data.lang || 'en';

          // Safety check on incoming peer message
          try {
            const safeRes = await fetch('/api/safety', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: peerText }),
            });
            if (safeRes.ok) {
              const safeData = await safeRes.json();
              if (safeData.isCrisis) {
                setSafetyAlert(safeData);
              }
            }
          } catch {}

          // Translation if languages differ
          let displayText = peerText;
          let wasTranslated = false;

          if (peerIncomingLang !== myLang) {
            try {
              const transRes = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  text: peerText,
                  from: peerIncomingLang,
                  to: myLang,
                }),
              });
              if (transRes.ok) {
                const transData = await transRes.json();
                if (transData.translated) {
                  displayText = transData.translated;
                  wasTranslated = transData.wasTranslated;
                }
              }
            } catch (err) {
              console.warn('[useChat] Translation fetch note:', err);
            }
          }

          setMessages((prev) => [
            ...prev,
            {
              id: data.id || 'msg_' + Date.now(),
              text: displayText,
              original: displayText !== peerText ? peerText : null,
              senderUid: data.senderUid || 'peer',
              isSelf: false,
              timestamp: data.timestamp || Date.now(),
              wasTranslated,
            },
          ]);
        } catch (err) {
          console.error('[useChat] Error processing real peer message:', err);
        }
      });

      return () => {
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
          eventSourceRef.current = null;
        }
      };
    }
  }, [isActive, isDemo, roomId, anonUid, myLang, hasInitialized]);

  // Send message function
  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return false;

      // 1. Safety & Moderation Analysis
      try {
        const modRes = await fetch('/api/moderate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });

        if (modRes.ok) {
          const modData: SafetyAnalysisResult = await modRes.json();
          if (modData.block || modData.isHarmful) {
            setSafetyAlert(modData);
            return false; // Blocked
          }
        }

        const safeRes = await fetch('/api/safety', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });

        if (safeRes.ok) {
          const safeData: SafetyAnalysisResult = await safeRes.json();
          if (safeData.isCrisis) {
            setSafetyAlert(safeData);
          }
        }
      } catch (err) {
        console.warn('[useChat] Safety pre-check notice:', err);
      }

      // 2. Render self message immediately
      const myMessage: ChatMessage = {
        id: 'msg_self_' + Date.now(),
        text,
        original: null,
        senderUid: anonUid,
        isSelf: true,
        timestamp: Date.now(),
        wasTranslated: false,
      };

      setMessages((prev) => [...prev, myMessage]);

      // 3. Deliver message
      if (isDemo) {
        setIsPeerTyping(true);
        try {
          const demoRes = await fetch('/api/demo/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text,
              concern,
              language: myLang,
              need,
            }),
          });

          let replyText = '';
          if (demoRes.ok) {
            const data = await demoRes.json();
            replyText = data.reply;
          }

          if (!replyText) {
            replyText =
              myLang === 'hi'
                ? 'Main aapki baat sun raha hoon. Aap kaisa feel kar rahe hain abhi?'
                : "I hear you and I'm listening. How are you feeling right now?";
          }

          setTimeout(() => {
            setIsPeerTyping(false);
            setMessages((prev) => [
              ...prev,
              {
                id: 'msg_bot_' + Date.now(),
                text: replyText,
                original: null,
                senderUid: 'demo_bot',
                isSelf: false,
                timestamp: Date.now(),
                wasTranslated: false,
              },
            ]);
          }, 700);
        } catch {
          setIsPeerTyping(false);
        }
      } else if (roomId) {
        try {
          await fetch('/api/chat/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              roomId,
              senderUid: anonUid,
              text,
              lang: myLang,
            }),
          });
        } catch (err) {
          console.error('[useChat] Failed to send real message:', err);
        }
      }

      return true;
    },
    [anonUid, isDemo, roomId, myLang, concern, need]
  );

  const dismissSafetyAlert = useCallback(() => {
    setSafetyAlert(null);
  }, []);

  return {
    messages,
    isPeerTyping,
    safetyAlert,
    sendMessage,
    dismissSafetyAlert,
  };
}
