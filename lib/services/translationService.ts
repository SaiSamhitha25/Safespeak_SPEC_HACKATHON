import { LanguageCode, TranslationResult } from '../types';
import { OFFLINE_TRANSLATION_PAIRS } from '../constants';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

/**
 * Translates a user message using Gemini API, preserving emotional nuance,
 * empathy, conversational tone, and mixed-language phrases (Hinglish/Tamlish).
 */
export async function translateMessage(
  text: string,
  fromLang: LanguageCode | string = 'en',
  toLang: LanguageCode | string = 'en'
): Promise<TranslationResult> {
  if (!text || fromLang === toLang) {
    return { translated: text, original: text, wasTranslated: false, isFallback: false };
  }

  if (GEMINI_API_KEY) {
    const prompt = `You are a real-time translation assistant for SafeSpeak, an anonymous peer health-support chat app.
Translate the following user message from ${fromLang} to ${toLang}.

CRITICAL INSTRUCTIONS:
1. Preserve the emotional nuance, intensity, empathy, and conversational tone of the original speaker.
2. Accurately understand mixed-language phrases (e.g., Hinglish, Tamlish, colloquialisms).
3. Do NOT add commentary, explanations, or quotes.
4. Output ONLY the translated text.

User message to translate:
"${text}"`;

    try {
      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 256 },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const translated =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || text;

        return {
          translated,
          original: text,
          wasTranslated: translated.toLowerCase() !== text.toLowerCase(),
          isFallback: false,
        };
      }
    } catch (error: any) {
      console.warn('[TranslationService] Gemini translation error:', error?.message);
    }
  }

  // Local fallback lookup
  const pair = OFFLINE_TRANSLATION_PAIRS[fromLang]?.[toLang]?.find(
    ([orig]) => orig.toLowerCase() === text.toLowerCase()
  );

  if (pair) {
    return {
      translated: pair[1],
      original: text,
      wasTranslated: true,
      isFallback: true,
    };
  }

  return {
    translated: text,
    original: text,
    wasTranslated: false,
    isFallback: true,
    notice: 'Translation temporarily unavailable',
  };
}
