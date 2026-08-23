import React from 'react';
import Link from 'next/link';
import { ScrollReveal } from '../ui/ScrollReveal';

export function BottomCTA() {
  return (
    <section className="section" aria-labelledby="cta-title">
      <div className="container">
        <ScrollReveal className="cta-bottom">
          <h2 id="cta-title">Ready to talk?</h2>
          <p>Step into a safe, judgment-free space created to listen.</p>
          <Link href="/app" className="btn btn--primary btn--lg" id="bottom-cta">
            Get Started →
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}
