import React from 'react';

interface StepMatchingProps {
  showDemoFallback: boolean;
  onContinueDemo: () => void;
}

export function StepMatching({ showDemoFallback, onContinueDemo }: StepMatchingProps) {
  return (
    <div
      className="step-card"
      id="screen-matching"
      aria-labelledby="match-title"
      aria-live="polite"
    >
      <div className="matching-screen">
        <div className="matching-anim" role="img" aria-label="Searching for a match">
          <div className="matching-anim__ring"></div>
          <div className="matching-anim__ring"></div>
          <div className="matching-anim__ring"></div>
          <div className="matching-anim__core" id="match-anim-icon" aria-hidden="true">
            {showDemoFallback ? '🤖' : '🕊️'}
          </div>
        </div>

        <h1 className="matching-screen__title" id="match-title">
          {showDemoFallback ? 'No peer is available right now.' : 'Finding someone...'}
        </h1>

        <p className="matching-screen__sub" id="match-sub">
          {showDemoFallback
            ? "We'll connect you with a SafeSpeak Demo Companion so you can explore the experience."
            : 'Connecting you with a peer who shares a similar concern and conversation goal.'}
        </p>

        {!showDemoFallback && (
          <div className="matching-dots" id="match-dots" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}

        {/* Demo Fallback Container */}
        {showDemoFallback && (
          <div
            className="demo-fallback-box"
            id="demo-fallback-box"
            style={{ marginTop: '24px', textAlign: 'center' }}
          >
            <button
              className="btn btn--primary"
              id="btn-demo-continue"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={onContinueDemo}
            >
              Continue with Demo →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
