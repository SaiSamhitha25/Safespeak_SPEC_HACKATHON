'use client';

import { useState, useCallback } from 'react';
import { ConcernType, LanguageCode, NeedType, ScreenType } from '@/lib/types';
import { generateAnonId, generateAnonUid } from '@/lib/services/authService';

export interface OnboardingState {
  currentScreen: ScreenType;
  language: LanguageCode | null;
  concern: ConcernType | null;
  need: NeedType | null;
  anonUid: string;
  anonId: string;
  isDemo: boolean;
  roomId: string | null;
  peerUid: string | null;
  peerLang: LanguageCode;
  peerNeed: NeedType;
  peerName: string;
}

export function useOnboarding() {
  const [state, setState] = useState<OnboardingState>(() => ({
    currentScreen: 'entry',
    language: null,
    concern: null,
    need: null,
    anonUid: typeof window !== 'undefined' ? generateAnonUid() : '',
    anonId: typeof window !== 'undefined' ? generateAnonId() : '',
    isDemo: false,
    roomId: null,
    peerUid: null,
    peerLang: 'en',
    peerNeed: 'listen',
    peerName: 'Anonymous Peer',
  }));

  const setScreen = useCallback((screen: ScreenType) => {
    setState((prev) => ({ ...prev, currentScreen: screen }));
  }, []);

  const selectLanguage = useCallback((lang: LanguageCode) => {
    setState((prev) => ({ ...prev, language: lang }));
  }, []);

  const selectConcern = useCallback((concern: ConcernType) => {
    setState((prev) => ({ ...prev, concern: concern }));
  }, []);

  const selectNeed = useCallback((need: NeedType) => {
    setState((prev) => ({ ...prev, need: need }));
  }, []);

  const setMatchedPeer = useCallback(
    (params: {
      roomId: string;
      peerUid: string;
      peerLang: LanguageCode;
      peerNeed: NeedType;
    }) => {
      setState((prev) => ({
        ...prev,
        isDemo: false,
        roomId: params.roomId,
        peerUid: params.peerUid,
        peerLang: params.peerLang,
        peerNeed: params.peerNeed,
        peerName: `Anonymous #${params.peerUid.slice(-4)}`,
        currentScreen: 'chat',
      }));
    },
    []
  );

  const startDemoMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isDemo: true,
      roomId: 'demo_room_' + Math.random().toString(36).slice(2, 8),
      peerUid: 'demo_bot',
      peerLang: prev.language || 'en',
      peerNeed: prev.need || 'listen',
      peerName: 'SafeSpeak Demo Companion',
      currentScreen: 'chat',
    }));
  }, []);

  const reset = useCallback(() => {
    setState({
      currentScreen: 'entry',
      language: null,
      concern: null,
      need: null,
      anonUid: generateAnonUid(),
      anonId: generateAnonId(),
      isDemo: false,
      roomId: null,
      peerUid: null,
      peerLang: 'en',
      peerNeed: 'listen',
      peerName: 'Anonymous Peer',
    });
  }, []);

  return {
    state,
    setScreen,
    selectLanguage,
    selectConcern,
    selectNeed,
    setMatchedPeer,
    startDemoMode,
    reset,
  };
}
