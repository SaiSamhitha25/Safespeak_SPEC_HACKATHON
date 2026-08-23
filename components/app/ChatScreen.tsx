'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ChatMessage,
  ConcernType,
  LanguageCode,
  NeedType,
} from '@/lib/types';
import { LANG_CODES, LANG_NAMES } from '@/lib/constants';
import { useChat } from '@/hooks/useChat';
import { SafetyBanner } from './SafetyBanner';

interface ChatScreenProps {
  roomId: string | null;
  anonUid: string;
  myLang: LanguageCode;
  peerLang: LanguageCode;
  peerName: string;
  isDemo: boolean;
  concern: ConcernType;
  need: NeedType;
  onLeave: () => void;
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatScreen({
  roomId,
  anonUid,
  myLang,
  peerLang,
  peerName,
  isDemo,
  concern,
  need,
  onLeave,
}: ChatScreenProps) {
  const [inputText, setInputText] = useState('');
  const [openOriginals, setOpenOriginals] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    isPeerTyping,
    safetyAlert,
    sendMessage,
    dismissSafetyAlert,
  } = useChat({
    roomId,
    anonUid,
    myLang,
    peerLang,
    peerName,
    isDemo,
    concern,
    need,
    isActive: true,
  });

  // Scroll to bottom on message or typing change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPeerTyping]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    // Auto-grow textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    await sendMessage(text);
  };

  const toggleOriginal = (msgId: string) => {
    setOpenOriginals((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  const peerAvatarChar = isDemo
    ? '🤖'
    : (peerName || 'A').split('#')[0].trim()[0] || 'A';

  return (
    <div className="chat-screen" id="chat-screen" aria-label="Anonymous chat conversation">
      {/* Header */}
      <div className="chat-screen__header" id="chat-header">
        <div className="chat-header-inner">
          <div className="chat-screen__peer">
            <div className="chat-peer-avatar" aria-hidden="true" id="peer-avatar">
              {peerAvatarChar}
            </div>
            <div className="chat-peer-info">
              <div className="chat-peer-info__name" id="peer-name">
                {isDemo ? 'SafeSpeak Demo Companion' : peerName}
              </div>
              <div className="chat-peer-info__status">
                <div className="chat-peer-info__status-dot" aria-hidden="true"></div>
                <span id="peer-status">{isDemo ? 'Demo Mode' : 'Connected'}</span>
              </div>
            </div>
          </div>

          <div className="chat-header__actions">
            <div
              className="chat-header__lang-badge"
              id="my-lang-badge"
              title="Your language"
            >
              {LANG_CODES[myLang] || 'EN'}
            </div>
            <button
              className="chat-header__report-btn"
              id="report-btn"
              title="Leave or report conversation"
              aria-label="Leave or report conversation"
              onClick={onLeave}
            >
              Leave
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        className="chat-messages"
        id="chat-messages"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {/* Connected Flash */}
        <div className="connected-flash" role="status">
          {isDemo ? (
            <>
              <span aria-hidden="true">🤖</span> Connected to SafeSpeak Demo Companion
            </>
          ) : (
            <>
              <span aria-hidden="true">✓</span> Connected to a supportive peer
            </>
          )}
        </div>

        {/* System Message */}
        <div className="chat-system-msg" role="status">
          {isDemo
            ? `Connected to SafeSpeak Demo Companion · Language: ${LANG_NAMES[myLang] || 'English'}`
            : `Connected to ${peerName} · Language: ${LANG_NAMES[myLang] || 'English'}`}
        </div>

        {/* Message Items */}
        {messages.map((msg) => {
          const isOriginalOpen = Boolean(openOriginals[msg.id]);

          return (
            <div
              key={msg.id}
              className={`chat-message chat-message--${msg.isSelf ? 'self' : 'peer'}`}
            >
              <div className="chat-message__bubble">
                <p>{msg.text}</p>

                {msg.wasTranslated && msg.original && msg.original !== msg.text && (
                  <>
                    <button
                      className="chat-message__original-toggle"
                      aria-expanded={isOriginalOpen}
                      onClick={() => toggleOriginal(msg.id)}
                    >
                      {isOriginalOpen ? 'Hide original' : 'See original'}
                    </button>
                    {isOriginalOpen && (
                      <div
                        className="chat-message__original-text"
                        aria-live="polite"
                      >
                        {msg.original}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="chat-message__meta">
                <span className="chat-message__time">
                  {formatTime(msg.timestamp)}
                </span>
                {msg.wasTranslated && (
                  <span
                    className="chat-message__time"
                    style={{ fontStyle: 'italic' }}
                  >
                    · Translated
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isPeerTyping && (
          <div className="chat-message chat-message--peer">
            <div className="chat-message__bubble" style={{ padding: '12px 18px' }}>
              <div className="chat-typing" aria-label="Peer is typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Safety Banner */}
      <SafetyBanner alert={safetyAlert} onDismiss={dismissSafetyAlert} />

      {/* Input Area */}
      <div className="chat-input-area">
        <div className="chat-input-row">
          <div className="chat-input-box">
            <textarea
              ref={textareaRef}
              id="chat-input"
              placeholder="Type your message…"
              rows={1}
              maxLength={1000}
              aria-label="Type your message"
              value={inputText}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
            />
          </div>
          <button
            className="chat-send-btn"
            id="send-btn"
            disabled={!inputText.trim()}
            aria-label="Send message"
            title="Send message"
            onClick={handleSend}
          >
            ➤
          </button>
        </div>
        <p className="chat-input-hint">
          Messages translate automatically into your chosen language.
        </p>
      </div>
    </div>
  );
}
