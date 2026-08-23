import React from 'react';
import { ScrollReveal } from '../ui/ScrollReveal';

export function PrivacySection() {
  return (
    <section className="section" id="privacy" aria-labelledby="privacy-title">
      <div className="container">
        <ScrollReveal className="privacy-card">
          <h3 id="privacy-title">Your identity stays yours.</h3>
          <p>
            SafeSpeak does not require your name, phone number, email, or profile picture to start a conversation. You enter anonymously, talk safely, and leave whenever you wish.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
