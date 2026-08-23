/**
 * SafeSpeak — Backend Translation Service (Gemini API)
 * translationService.js
 *
 * Uses Gemini API to perform contextual, emotion-preserving, bidirectional
 * translation between languages, including mixed-language input (e.g., Hinglish).
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

/**
 * Translates a user message preserving tone, emotional intensity, and context.
 */
async function translateMessage(text, fromLang, toLang) {
  if (!text || fromLang === toLang) {
    return { translated: text, original: text, isFallback: false };
  }

  if (!GEMINI_API_KEY) {
    console.log('[TranslationService] GEMINI_API_KEY missing, using local fallback.');
    return {
      translated: text,
      original: text,
      isFallback: true,
      notice: 'Translation temporarily unavailable'
    };
  }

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
    const fetchFunc = typeof fetch !== 'undefined' ? fetch : globalThis.fetch;
    const response = await fetchFunc(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 256 }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP error ${response.status}`);
    }

    const data = await response.json();
    const translated = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || text;

    return {
      translated,
      original: text,
      isFallback: false
    };
  } catch (error) {
    console.error('[TranslationService] Gemini translation error:', error.message);
    return {
      translated: text,
      original: text,
      isFallback: true,
      notice: 'Translation temporarily unavailable'
    };
  }
}

module.exports = { translateMessage };
