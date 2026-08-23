import React from 'react';
import Link from 'next/link';
import { BidirectionalDemo } from './BidirectionalDemo';

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero__content">
          <div className="hero__eyebrow chip chip--primary">
            <span className="hero__eyebrow-dot" aria-hidden="true"></span>
            Anonymous · Multilingual · Safe
          </div>

          <h1 className="hero__title" id="hero-title">
            Talk freely.<br />
            <em>Be heard. Stay anonymous.</em>
          </h1>

          <p className="hero__subtitle">
            A quiet space to talk about what you&apos;re going through — in the language you&apos;re comfortable with.
          </p>

          <div className="hero__actions">
            <Link href="/app" className="btn btn--primary btn--lg" id="hero-cta">
              Get Started →
            </Link>
          </div>

          {/* Interactive Bidirectional Chat Demo Visual */}
          <BidirectionalDemo />
        </div>
      </div>
    </section>
  );
}
