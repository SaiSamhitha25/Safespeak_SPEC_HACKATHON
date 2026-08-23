import React from 'react';
import Link from 'next/link';
import { ScreenType } from '@/lib/types';

interface AppHeaderProps {
  currentScreen: ScreenType;
}

const STEP_LABELS: Record<ScreenType, string> = {
  entry: 'Step 1 of 4',
  language: 'Step 2 of 4',
  concern: 'Step 3 of 4',
  need: 'Step 4 of 4',
  matching: '',
  chat: '',
};

export function AppHeader({ currentScreen }: AppHeaderProps) {
  const stepText = STEP_LABELS[currentScreen] || '';

  return (
    <header className="app-logo-bar" id="app-header">
      <Link href="/" className="app-logo-bar__logo" aria-label="Go back to SafeSpeak home">
        <div className="app-logo-bar__icon" aria-hidden="true">
          🕊️
        </div>
        <span>SafeSpeak</span>
      </Link>
      {stepText && (
        <span className="app-logo-bar__step" id="step-indicator" aria-live="polite">
          {stepText}
        </span>
      )}
    </header>
  );
}
