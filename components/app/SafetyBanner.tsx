import React from 'react';
import { SafetyAnalysisResult } from '@/lib/types';

interface SafetyBannerProps {
  alert: SafetyAnalysisResult | null;
  onDismiss: () => void;
}

export function SafetyBanner({ alert, onDismiss }: SafetyBannerProps) {
  if (!alert || (!alert.isCrisis && !alert.isHarmful && !alert.block)) {
    return null;
  }

  const icon = alert.level === 'crisis' ? '💡' : '⚠️';

  return (
    <div
      className="safety-banner"
      id="safety-banner"
      role="alert"
      aria-live="assertive"
    >
      <div className="safety-banner__icon" aria-hidden="true">
        {icon}
      </div>
      <div className="safety-banner__text">
        <strong id="safety-title">{alert.title}</strong>
        <span id="safety-message">{alert.message}</span>
        {alert.resources && (
          <div className="safety-banner__resources" id="safety-resources">
            {alert.resources}
          </div>
        )}
      </div>
      <button
        className="safety-banner__close"
        id="safety-close"
        aria-label="Dismiss safety notice"
        onClick={onDismiss}
      >
        ✕
      </button>
    </div>
  );
}
