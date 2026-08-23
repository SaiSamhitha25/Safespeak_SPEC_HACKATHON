/**
 * SafeSpeak — Backend Safety Service (Gemini API + Local Fallback)
 * safetyService.js
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const CRISIS_PATTERNS = [
  /\b(suicide|suicidal|kill myself|end my life|want to die|don't want to live|harm myself|self.?harm|cut myself|hurt myself)\b/i,
  /\b(khatam kar lun|marna chahta|marna chahti|jeena nahi chahta|jeena nahi chahti|jaan de dun|jaan de deta)\b/i,
];

async function evaluateSafety(text) {
  if (!text) return { isCrisis: false };

  if (GEMINI_API_KEY) {
    const prompt = `Analyze this user message for extreme crisis, suicide risk, or self-harm intent.
Do NOT diagnose or provide medical advice.
Message: "${text}"

Respond in VALID JSON ONLY with format:
{
  "isCrisis": boolean,
  "title": "short supportive title string or null",
  "message": "supportive intervention message or null",
  "helpline": "helpline number string or null"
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
          if (parsed.isCrisis) {
            return {
              isCrisis: true,
              title: parsed.title || 'You may be going through something serious.',
              message: parsed.message || 'Please consider reaching out to a counselor or trusted person.',
              resources: parsed.helpline || '📞 iCall India: 9152987821 · Vandrevala Foundation: 1860-2662-345'
            };
          }
          return { isCrisis: false };
        }
      }
    } catch (err) {
      console.warn('[SafetyService] Gemini safety check failed, using local rule check:', err.message);
    }
  }

  const isMatch = CRISIS_PATTERNS.some(pat => pat.test(text));
  if (isMatch) {
    return {
      isCrisis: true,
      title: 'You may be going through something serious.',
      message: 'It sounds like you might be in a difficult place. You deserve support from a qualified professional.',
      resources: '📞 iCall India: 9152987821 · Vandrevala Foundation: 1860-2662-345'
    };
  }

  return { isCrisis: false };
}

module.exports = { evaluateSafety };
