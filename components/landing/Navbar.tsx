'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 640);
    };

    handleScroll();
    handleResize();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <nav
      className={`nav ${isScrolled ? 'scrolled' : ''}`}
      id="main-nav"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="container">
        <div className="nav__inner">
          <Link href="/" className="nav__logo" aria-label="SafeSpeak home">
            <div className="nav__logo-icon" aria-hidden="true">🕊️</div>
            <span>SafeSpeak</span>
          </Link>
          <ul className="nav__links" role="list">
            <li>
              <a href="#how-it-works" className="nav__link">
                How it works
              </a>
            </li>
            <li>
              <a href="#why" className="nav__link">
                Why SafeSpeak
              </a>
            </li>
            <li>
              <a href="#privacy" className="nav__link">
                Privacy
              </a>
            </li>
            <li>
              <Link
                href="/app"
                className="btn btn--primary"
                id="nav-cta"
                style={{ padding: '10px 22px', fontSize: '14px' }}
              >
                Get Started →
              </Link>
            </li>
          </ul>
          {/* Mobile CTA */}
          {isMobile && (
            <Link
              href="/app"
              className="btn btn--primary"
              id="mobile-cta"
              style={{ padding: '9px 18px', fontSize: '13.5px', display: 'inline-flex' }}
            >
              Get Started →
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
