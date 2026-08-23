/**
 * SafeSpeak — Backend Moderation Service (Gemini API + Local Fallback)
 * moderationService.js
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const BULLY_PATTERNS = [
  /\b(you're ugly|you're fat|you're stupid|go kill yourself|kill yourself|nobody likes you|loser|worthless|piece of shit|idiot|moron)\b/i,
];

const DANGEROUS_ADVICE_PATTERNS = [
  /\b(take (more|extra|double) (pills?|tablets?|medication|dose))\b/i,
  /\b(overdose|od on|mixing (drugs|medication|pills))\b/i,
  /\b(stop (taking|your) (medication|meds|antidepressants|insulin) (without|abruptly))\b/i,
];

async function moderateContent(text) {
  if (!text) return { isHarmful: false, block: false };

  if (GEMINI_API_KEY) {
    const prompt = `Analyze this user chat message for:
1. Severe bullying, abuse, harassment, or threats.
2. Clearly dangerous health or medical advice (e.g. telling someone to overdose or stop prescribed medication).

Message: "${text}"

Respond in VALID JSON ONLY with format:
{
  "isHarmful": boolean,
  "block": boolean,
  "category": "bully" | "dangerous_advice" | "none",
  "title": "short notice title or null",
  "message": "explanation for user or null"
}`;

    try {
      const fetchFunc = typeof fetch !== 'undefined' ? fetch : globalThis.fetch;
      const response = await fetchFunc(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const jsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          if (parsed.isHarmful) {
            return {
              isHarmful: true,
              block: parsed.block ?? true,
              category: parsed.category || 'bully',
              title: parsed.title || 'Message violates safety guidelines.',
              message: parsed.message || 'SafeSpeak is a supportive space. Hurtful messages cannot be sent.'
            };
          }
          return { isHarmful: false, block: false };
        }
      }
    } catch (err) {
      console.warn('[ModerationService] Gemini moderation failed, using local rule check:', err.message);
    }
  }

  const isBully = BULLY_PATTERNS.some(pat => pat.test(text));
  if (isBully) {
    return {
      isHarmful: true,
      block: true,
      category: 'bully',
      title: 'This message may be hurtful.',
      message: 'SafeSpeak is a supportive space. Bullying or harassing messages are not allowed.'
    };
  }

  const isDangerous = DANGEROUS_ADVICE_PATTERNS.some(pat => pat.test(text));
  if (isDangerous) {
    return {
      isHarmful: true,
      block: true,
      category: 'dangerous_advice',
      title: 'SafeSpeak is not a medical service.',
      message: 'Please do not share or follow unverified medical advice regarding medication in chat.'
    };
  }

  return { isHarmful: false, block: false };
}

module.exports = { moderateContent };
