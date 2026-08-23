'use client';

import React, { useState, useEffect, useRef } from 'react';

interface Scenario {
  sender: 'A' | 'B';
  fromLang: string;
  toLang: string;
  originalText: string;
  translatedText: string;
  align: 'left' | 'right';
}

const SCENARIOS: Scenario[] = [
  {
    sender: 'A',
    fromLang: 'Hindi',
    toLang: 'English',
    originalText: 'Mujhe lately padhai par focus karna bahut mushkil lag raha hai.',
    translatedText: "I've been finding it really difficult to focus on studying lately.",
    align: 'left',
  },
  {
    sender: 'B',
    fromLang: 'English',
    toLang: 'Hindi',
    originalText: 'I understand. Have you been getting enough rest?',
    translatedText: 'Main samajh sakta hoon. Kya tumhe paryapt aaram mil raha hai?',
    align: 'right',
  },
  {
    sender: 'A',
    fromLang: 'Hindi',
    toLang: 'English',
    originalText: 'Nahi, raat bhar akele baith kar tension hoti rehti hai.',
    translatedText: 'No, I just lie awake all night worrying by myself.',
    align: 'left',
  },
  {
    sender: 'B',
    fromLang: 'English',
    toLang: 'Hindi',
    originalText: "You don't have to go through it alone. Let's break down one thing at a time.",
    translatedText: 'Tumhein isse akele nahi sehna hai. Chalo ek ek karke baat karte hain.',
    align: 'right',
  },
];

export function BidirectionalDemo() {
  const [messages, setMessages] = useState<Scenario[]>([]);
  const [translatingScenario, setTranslatingScenario] = useState<Scenario | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isStartedRef = useRef(false);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let step = 0;

    const playNextTurn = () => {
      if (step >= SCENARIOS.length) {
        timeoutId = setTimeout(() => {
          setMessages([]);
          setTranslatingScenario(null);
          step = 0;
          playNextTurn();
        }, 4500);
        return;
      }

      const item = SCENARIOS[step];
      step++;

      // Show translating indicator
      setTranslatingScenario(item);

      timeoutId = setTimeout(() => {
        setTranslatingScenario(null);
        setMessages((prev) => [...prev, item]);

        timeoutId = setTimeout(playNextTurn, 2400);
      }, 1100);
    };

    const target = containerRef.current;
    if (target && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !isStartedRef.current) {
              isStartedRef.current = true;
              playNextTurn();
              observer.disconnect();
            }
          });
        },
        { threshold: 0.2 }
      );
      observer.observe(target);

      return () => {
        observer.disconnect();
        clearTimeout(timeoutId);
      };
    } else {
      playNextTurn();
      return () => clearTimeout(timeoutId);
    }
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, translatingScenario]);

  return (
    <div
      className="demo-stage"
      aria-label="Demonstration of bidirectional multilingual translation chat"
      role="region"
    >
      <div className="demo-card">
        <div className="demo-header">
          <div className="demo-participant">
            <div className="demo-avatar demo-avatar--a" aria-hidden="true">
              A
            </div>
            <div className="demo-participant-info">
              <span className="demo-participant-name">Anonymous A</span>
              <span className="demo-participant-lang">Speaks Hindi</span>
            </div>
          </div>

          <div className="demo-badge">
            <span aria-hidden="true" style={{ color: 'var(--clr-gold)' }}>
              ⟷
            </span>
            <span>Automatic Two-Way Translation</span>
          </div>

          <div className="demo-participant">
            <div className="demo-participant-info" style={{ textAlign: 'right' }}>
              <span className="demo-participant-name">Anonymous B</span>
              <span className="demo-participant-lang">Speaks English</span>
            </div>
            <div className="demo-avatar demo-avatar--b" aria-hidden="true">
              B
            </div>
          </div>
        </div>

        {/* Animated conversation container */}
        <div className="demo-messages" ref={containerRef} id="demo-messages" aria-live="polite">
          {messages.map((item, index) => (
            <div
              key={index}
              className={`demo-msg-row demo-msg-row--${item.align}`}
            >
              <div className="demo-bubble">
                <div className="demo-bubble-lang">
                  Anonymous {item.sender} · {item.fromLang}
                </div>
                <div style={{ fontWeight: 500 }}>{item.translatedText}</div>
                <div className="demo-bubble-sub">
                  Original ({item.fromLang}): &ldquo;{item.originalText}&rdquo;
                </div>
              </div>
            </div>
          ))}

          {translatingScenario && (
            <div className="demo-translation-indicator">
              <span className="demo-translation-indicator__icon" aria-hidden="true">
                ⟳
              </span>
              Translating {translatingScenario.fromLang} → {translatingScenario.toLang}…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
