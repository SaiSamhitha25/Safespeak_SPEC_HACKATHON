import React from 'react';
import { ScrollReveal } from '../ui/ScrollReveal';

export function HowItWorks() {
  return (
    <section className="section" id="how-it-works" aria-labelledby="how-title">
      <div className="container">
        <ScrollReveal className="section-header">
          <div className="chip chip--primary" style={{ margin: '0 auto var(--space-sm)' }}>
            Simple &amp; Mindful
          </div>
          <h2 id="how-title">How SafeSpeak works</h2>
          <p>Connect with a supportive peer in three peaceful steps.</p>
        </ScrollReveal>

        <div className="how-grid">
          <ScrollReveal delay={1} className="how-card">
            <div className="how-step-num" aria-hidden="true">01</div>
            <h3 className="how-title">Choose</h3>
            <p className="how-desc">
              Choose your language, concern, and what you need right now. No registration or name required.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={2} className="how-card">
            <div className="how-step-num" aria-hidden="true">02</div>
            <h3 className="how-title">Connect</h3>
            <p className="how-desc">
              Get matched with another real anonymous peer who shares a similar concern.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={3} className="how-card">
            <div className="how-step-num" aria-hidden="true">03</div>
            <h3 className="how-title">Talk</h3>
            <p className="how-desc">
              Chat anonymously with automatic two-way translation in real-time.
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
