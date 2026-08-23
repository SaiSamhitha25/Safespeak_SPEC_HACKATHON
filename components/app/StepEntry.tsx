import React from 'react';

interface StepEntryProps {
  onContinue: () => void;
}

export function StepEntry({ onContinue }: StepEntryProps) {
  return (
    <div className="step-card" id="screen-entry" aria-labelledby="entry-title">
      <span className="step-card__header-tag">Anonymous Access</span>
      <h1 className="step-card__title" id="entry-title">
        You&apos;re <em>anonymous</em> here.
      </h1>
      <p className="step-card__sub">
        No name or profile is needed to start. Step into a quiet, judgment-free space to express yourself freely.
      </p>
      <div className="step-card__footer">
        <button
          className="btn btn--primary"
          id="btn-entry-continue"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={onContinue}
        >
          Continue Anonymously →
        </button>
      </div>
    </div>
  );
}
