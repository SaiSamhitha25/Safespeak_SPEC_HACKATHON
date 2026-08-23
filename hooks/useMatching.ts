'use client';

import { useState, useEffect, useRef } from 'react';
import { ConcernType, LanguageCode, NeedType } from '@/lib/types';

interface UseMatchingProps {
  uid: string;
  concern: ConcernType | null;
  language: LanguageCode | null;
  need: NeedType | null;
  isActive: boolean;
  onMatched: (data: {
    roomId: string;
    peerUid: string;
    peerLang: LanguageCode;
    peerNeed: NeedType;
  }) => void;
}

export function useMatching({
  uid,
  concern,
  language,
  need,
  isActive,
  onMatched,
}: UseMatchingProps) {
  const [showDemoFallback, setShowDemoFallback] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const fallbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isActive || !uid || !concern) {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      setShowDemoFallback(false);
      setIsConnecting(false);
      return;
    }

    setIsConnecting(true);
    setShowDemoFallback(false);

    const query = new URLSearchParams({
      uid,
      concern,
      language: language || 'en',
      need: need || 'listen',
    }).toString();

    console.log('[useMatching] Connecting to SSE queue:', query);
    const es = new EventSource(`/api/match/events?${query}`);
    eventSourceRef.current = es;

    // 7-second fallback timer
    fallbackTimerRef.current = setTimeout(() => {
      console.log('[useMatching] No real peer matched after 7s. Showing demo option.');
      setShowDemoFallback(true);
    }, 7000);

    es.addEventListener('matched', (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('[useMatching] ✨ Real user match received:', data);

        if (fallbackTimerRef.current) {
          clearTimeout(fallbackTimerRef.current);
        }

        es.close();
        eventSourceRef.current = null;

        onMatched({
          roomId: data.roomId,
          peerUid: data.peerUid,
          peerLang: data.peerLang || 'en',
          peerNeed: data.peerNeed || 'listen',
        });
      } catch (err) {
        console.error('[useMatching] Error parsing match data:', err);
      }
    });

    es.onerror = (err) => {
      console.warn('[useMatching] SSE connection note:', err);
    };

    return () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      // Cancel queue entry on server
      fetch('/api/match/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid }),
      }).catch(() => {});
    };
  }, [isActive, uid, concern, language, need, onMatched]);

  return {
    showDemoFallback,
    isConnecting,
  };
}
