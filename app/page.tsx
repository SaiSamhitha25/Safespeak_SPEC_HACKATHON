import React from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { WhySafeSpeak } from '@/components/landing/WhySafeSpeak';
import { PrivacySection } from '@/components/landing/PrivacySection';
import { BottomCTA } from '@/components/landing/BottomCTA';
import { Footer } from '@/components/landing/Footer';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <WhySafeSpeak />
        <PrivacySection />
        <BottomCTA />
      </main>
      <Footer />
    </>
  );
}
