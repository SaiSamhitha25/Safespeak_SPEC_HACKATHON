'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useMatching } from '@/hooks/useMatching';
import { AppHeader } from '@/components/app/AppHeader';
import { ProgressDots } from '@/components/app/ProgressDots';
import { StepEntry } from '@/components/app/StepEntry';
import { StepLanguage } from '@/components/app/StepLanguage';
import { StepConcern } from '@/components/app/StepConcern';
import { StepNeed } from '@/components/app/StepNeed';
import { StepMatching } from '@/components/app/StepMatching';
import { ChatScreen } from '@/components/app/ChatScreen';
import { LeaveModal } from '@/components/app/LeaveModal';
import { Toast } from '@/components/ui/Toast';

export default function AppPage() {
  const router = useRouter();
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const {
    state,
    setScreen,
    selectLanguage,
    selectConcern,
    selectNeed,
    setMatchedPeer,
    startDemoMode,
    reset,
  } = useOnboarding();

  // Real-time matching queue hook
  const { showDemoFallback } = useMatching({
    uid: state.anonUid,
    concern: state.concern,
    language: state.language,
    need: state.need,
    isActive: state.currentScreen === 'matching',
    onMatched: setMatchedPeer,
  });

  const showToast = (msg: string, duration = 3000) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, duration);
  };

  const handleConfirmLeave = () => {
    setIsLeaveModalOpen(false);
    showToast('You have left the conversation.');
    setTimeout(() => {
      reset();
      router.push('/');
    }, 1200);
  };

  return (
    <>
      <AppHeader currentScreen={state.currentScreen} />

      {state.currentScreen !== 'chat' ? (
        <div className="app-shell" id="app-shell">
          <div className="app-shell__glow" aria-hidden="true" />

          <ProgressDots currentScreen={state.currentScreen} />

          {state.currentScreen === 'entry' && (
            <StepEntry onContinue={() => setScreen('language')} />
          )}

          {state.currentScreen === 'language' && (
            <StepLanguage
              selectedLanguage={state.language}
              onSelect={selectLanguage}
              onContinue={() => setScreen('concern')}
            />
          )}

          {state.currentScreen === 'concern' && (
            <StepConcern
              selectedConcern={state.concern}
              onSelect={selectConcern}
              onContinue={() => setScreen('need')}
            />
          )}

          {state.currentScreen === 'need' && (
            <StepNeed
              selectedNeed={state.need}
              onSelect={selectNeed}
              onFindSomeone={() => setScreen('matching')}
            />
          )}

          {state.currentScreen === 'matching' && (
            <StepMatching
              showDemoFallback={showDemoFallback}
              onContinueDemo={startDemoMode}
            />
          )}
        </div>
      ) : (
        <ChatScreen
          roomId={state.roomId}
          anonUid={state.anonUid}
          myLang={state.language || 'en'}
          peerLang={state.peerLang}
          peerName={state.peerName}
          isDemo={state.isDemo}
          concern={state.concern || 'other'}
          need={state.need || 'listen'}
          onLeave={() => setIsLeaveModalOpen(true)}
        />
      )}

      <LeaveModal
        isOpen={isLeaveModalOpen}
        onConfirmLeave={handleConfirmLeave}
        onCancel={() => setIsLeaveModalOpen(false)}
      />

      <Toast message={toastMessage} />
    </>
  );
}
