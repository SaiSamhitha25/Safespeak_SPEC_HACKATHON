import React from 'react';
import { NeedType } from '@/lib/types';
import { NEED_NAMES, NEED_SUBTEXTS } from '@/lib/constants';

interface StepNeedProps {
  selectedNeed: NeedType | null;
  onSelect: (need: NeedType) => void;
  onFindSomeone: () => void;
}

const NEEDS: { id: NeedType; icon: string }[] = [
  { id: 'listen', icon: '🫂' },
  { id: 'advice', icon: '💡' },
  { id: 'talk', icon: '💬' },
];

export function StepNeed({ selectedNeed, onSelect, onFindSomeone }: StepNeedProps) {
  return (
    <div className="step-card" id="screen-need" aria-labelledby="need-title">
      <span className="step-card__header-tag">Conversation Preference</span>
      <h1 className="step-card__title" id="need-title">
        What do you need right now?
      </h1>
      <p className="step-card__sub">
        Choose what feels right for you today so we can match you with the right peer.
      </p>

      <div
        className="option-list"
        id="need-options"
        role="radiogroup"
        aria-labelledby="need-title"
      >
        {NEEDS.map((n) => {
          const isSelected = selectedNeed === n.id;

          return (
            <button
              key={n.id}
              className={`option-item ${isSelected ? 'selected' : ''}`}
              data-value={n.id}
              aria-pressed={isSelected}
              id={`need-${n.id}`}
              onClick={() => onSelect(n.id)}
            >
              <span style={{ fontSize: '20px' }} aria-hidden="true">
                {n.icon}
              </span>
              <div className="option-item__text">
                <div>{NEED_NAMES[n.id]}</div>
                <div className="option-item__subtext">{NEED_SUBTEXTS[n.id]}</div>
              </div>
              <span className="option-item__check" aria-hidden="true"></span>
            </button>
          );
        })}
      </div>

      <div className="step-card__footer">
        <button
          className="btn btn--primary"
          id="btn-need-continue"
          style={{ width: '100%', justifyContent: 'center' }}
          disabled={!selectedNeed}
          onClick={onFindSomeone}
        >
          Find Someone →
        </button>
      </div>
    </div>
  );
}
