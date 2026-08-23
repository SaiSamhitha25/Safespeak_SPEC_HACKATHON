import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container">
        {/* Top Grid: Platform / Connect / Contact */}
        <div className="footer-grid">
          {/* Platform Area */}
          <div className="footer-col footer-col--platform">
            <Link
              href="/"
              className="nav__logo"
              style={{ fontSize: '20px', marginBottom: '12px' }}
            >
              <div className="nav__logo-icon" aria-hidden="true">
                🕊️
              </div>
              <span>SafeSpeak</span>
            </Link>
            <p className="footer-platform-desc">
              A private space for meaningful peer connection — without language barriers.
            </p>
          </div>

          {/* Contact & Inquiries */}
          <div className="footer-col">
            <h4 className="footer-col__title">CONTACT</h4>
            <div className="footer-contact-item">
              <span className="footer-contact-label">INQUIRIES</span>
              <a href="mailto:contact@safespeak.org" className="footer-contact-link">
                contact@safespeak.org
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-col__title">NAVIGATION</h4>
            <ul className="footer-links-list" role="list">
              <li>
                <a href="#privacy" className="footer-link">
                  Privacy
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="footer-link">
                  How it works
                </a>
              </li>
              <li>
                <a href="#why" className="footer-link">
                  Why SafeSpeak
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider"></div>

        {/* Safety Disclaimer Box */}
        <div className="footer-disclaimer-box" role="note" aria-label="Medical Disclaimer">
          <p className="footer-disclaimer-text">
            <strong>Disclaimer:</strong> SafeSpeak is a peer-support platform and does not provide medical advice or diagnosis. If you are in immediate danger or experiencing a crisis, please seek help from a qualified healthcare professional or appropriate emergency/crisis service.
          </p>
        </div>

        {/* Bottom Bar: Copyright & Links */}
        <div className="footer-bottom-bar">
          <div className="footer-links-inline">
            <a href="#privacy" className="footer-inline-link">
              Safety
            </a>
            <span className="footer-dot">•</span>
            <a href="#privacy" className="footer-inline-link">
              Privacy
            </a>
            <span className="footer-dot">•</span>
            <a href="#privacy" className="footer-inline-link">
              Terms
            </a>
          </div>
          <div className="footer-copyright">
            © 2026 SafeSpeak. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
