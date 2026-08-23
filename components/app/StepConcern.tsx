import React from 'react';
import { ConcernType } from '@/lib/types';
import { CONCERNS } from '@/lib/constants';

interface StepConcernProps {
  selectedConcern: ConcernType | null;
  onSelect: (concern: ConcernType) => void;
  onContinue: () => void;
}

export function StepConcern({
  selectedConcern,
  onSelect,
  onContinue,
}: StepConcernProps) {
  return (
    <div className="step-card" id="screen-concern" aria-labelledby="concern-title">
      <span className="step-card__header-tag">Topic Choice</span>
      <h1 className="step-card__title" id="concern-title">
        What would you like to talk about?
      </h1>
      <p className="step-card__sub">
        We will match you with someone with a similar concern so you can share mutual understanding.
      </p>

      <div
        className="option-list"
        id="concern-options"
        role="radiogroup"
        aria-labelledby="concern-title"
      >
        {CONCERNS.map((c) => {
          const isSelected = selectedConcern === c.id;

          return (
            <button
              key={c.id}
              className={`option-item ${isSelected ? 'selected' : ''}`}
              data-value={c.id}
              aria-pressed={isSelected}
              id={`concern-${c.id}`}
              onClick={() => onSelect(c.id)}
            >
              <span style={{ fontSize: '18px' }} aria-hidden="true">
                {c.icon}
              </span>
              <span className="option-item__text">{c.label}</span>
              <span className="option-item__check" aria-hidden="true"></span>
            </button>
          );
        })}
      </div>

      <div className="step-card__footer">
        <button
          className="btn btn--primary"
          id="btn-concern-continue"
          style={{ width: '100%', justifyContent: 'center' }}
          disabled={!selectedConcern}
          onClick={onContinue}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
