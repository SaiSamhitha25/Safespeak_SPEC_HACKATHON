import React from 'react';
import { ScreenType } from '@/lib/types';

interface ProgressDotsProps {
  currentScreen: ScreenType;
}

const SCREEN_INDEX: Record<string, number> = {
  entry: 0,
  language: 1,
  concern: 2,
  need: 3,
};

export function ProgressDots({ currentScreen }: ProgressDotsProps) {
  if (currentScreen === 'matching' || currentScreen === 'chat') {
    return null;
  }

  const activeIndex = SCREEN_INDEX[currentScreen] ?? 0;

  return (
    <div
      className="progress-dots"
      id="progress-dots"
      role="progressbar"
      aria-label="Onboarding progress"
    >
      {[0, 1, 2, 3].map((idx) => {
        let dotClass = 'progress-dot';
        if (idx === activeIndex) dotClass += ' active';
        else if (idx < activeIndex) dotClass += ' done';

        return <div key={idx} className={dotClass} id={`dot-${idx}`} />;
      })}
    </div>
  );
}
