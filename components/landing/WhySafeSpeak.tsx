import React from 'react';
import { ScrollReveal } from '../ui/ScrollReveal';

export function WhySafeSpeak() {
  return (
    <section
      className="section"
      id="why"
      style={{ background: 'var(--clr-surface-2)' }}
      aria-labelledby="why-title"
    >
      <div className="container">
        <ScrollReveal className="section-header">
          <div className="chip chip--primary" style={{ margin: '0 auto var(--space-sm)' }}>
            Designed for Humans
          </div>
          <h2 id="why-title">Why SafeSpeak</h2>
        </ScrollReveal>

        <div className="why-grid">
          <ScrollReveal delay={1} className="why-card">
            <h3 className="why-card__title">Anonymous</h3>
            <p className="why-card__desc">
              No name or profile required. Speak without fear of judgment or recognition.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={2} className="why-card">
            <h3 className="why-card__title">Multilingual</h3>
            <p className="why-card__desc">
              Speak in the language you&apos;re comfortable with. Automatic translation preserves emotional meaning.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={3} className="why-card">
            <h3 className="why-card__title">Safer</h3>
            <p className="why-card__desc">
              Basic safety and moderation help protect conversations while keeping support gentle and constructive.
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
