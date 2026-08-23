import React, { useState } from 'react';
import { LanguageCode } from '@/lib/types';
import { LANG_NATIVE_NAMES } from '@/lib/constants';

interface StepLanguageProps {
  selectedLanguage: LanguageCode | null;
  onSelect: (lang: LanguageCode) => void;
  onContinue: () => void;
}

const LANGUAGES: { id: LanguageCode; name: string; native: string }[] = [
  { id: 'en', name: 'English', native: '' },
  { id: 'hi', name: 'Hindi', native: '(हिंदी)' },
  { id: 'te', name: 'Telugu', native: '(తెలుగు)' },
  { id: 'ta', name: 'Tamil', native: '(தமிழ்)' },
];

export function StepLanguage({
  selectedLanguage,
  onSelect,
  onContinue,
}: StepLanguageProps) {
  return (
    <div className="step-card" id="screen-language" aria-labelledby="lang-title">
      <span className="step-card__header-tag">Language Preference</span>
      <h1 className="step-card__title" id="lang-title">
        What language would you like to speak?
      </h1>
      <p className="step-card__sub">
        You can write in your preferred language. Messages from your partner will translate automatically.
      </p>

      <div
        className="option-list"
        id="language-options"
        role="radiogroup"
        aria-labelledby="lang-title"
      >
        {LANGUAGES.map((lang) => {
          const isSelected = selectedLanguage === lang.id;

          return (
            <button
              key={lang.id}
              className={`option-item ${isSelected ? 'selected' : ''}`}
              data-value={lang.id}
              aria-pressed={isSelected}
              id={`lang-${lang.id}`}
              onClick={() => onSelect(lang.id)}
            >
              <div className="option-item__text">
                <div>
                  {lang.name}{' '}
                  {lang.native && (
                    <span className="option-item__subtext">{lang.native}</span>
                  )}
                </div>
              </div>
              <span className="option-item__check" aria-hidden="true"></span>
            </button>
          );
        })}
      </div>

      <div className="step-card__footer">
        <button
          className="btn btn--primary"
          id="btn-lang-continue"
          style={{ width: '100%', justifyContent: 'center' }}
          disabled={!selectedLanguage}
          onClick={onContinue}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
