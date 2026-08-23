/**
 * SafeSpeak — Demo Companion Service (Gemini API)
 * demoCompanionService.js
 *
 * Temporary development & demo fallback service.
 * Responds as "SafeSpeak Demo Companion" (clearly non-human).
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const NEED_INSTRUCTIONS = {
  listen: "Listen attentively, validate their emotions gently, and ask open-ended supportive questions. Do NOT list bullet points or give unsolicited advice.",
  advice: "Acknowledge their thoughts gently and offer 1-2 brief, non-medical perspectives or general suggestions.",
  talk: "Keep the conversation natural, casual, and supportive without forcing advice."
};

const FALLBACK_RESPONSES = {
  hi: {
    listen: "Main aapki baat dhyan se sun raha hoon. Kya aap iske baare mein aur batana chahenge?",
    advice: "Ye situation challenging ho sakti hai. Thoda pause lena aur ek-ek step karke aage badhna madad kar sakta hai.",
    talk: "Aapke dimaag mein jo bhi chal raha hai, keh sakte hain. Main yahaan baatchit ke liye hoon."
  },
  en: {
    listen: "I hear you and I'm listening. Would you like to share a bit more about how that feels?",
    advice: "That sounds like a lot to carry. Taking a brief pause or breaking things into smaller steps might bring some clarity.",
    talk: "Feel free to talk about whatever is on your mind today. I'm here for a gentle conversation."
  }
};

/**
 * Generate a Demo Companion response using Gemini API.
 * @param {string} userText
 * @param {string} concern   - e.g., 'exam-stress'
 * @param {string} language  - e.g., 'hi', 'en', 'te', 'ta'
 * @param {string} need      - 'listen' | 'advice' | 'talk'
 * @param {Array} history    - previous conversation turns
 */
async function generateDemoReply(userText, concern, language = 'en', need = 'listen', history = []) {
  if (!userText) {
    return { reply: '' };
  }

  if (GEMINI_API_KEY) {
    const needGuide = NEED_INSTRUCTIONS[need] || NEED_INSTRUCTIONS.listen;

    const systemPrompt = `You are the SafeSpeak Demo Companion, a supportive demo assistant for SafeSpeak (an anonymous peer-support platform).

CRITICAL CONSTRAINTS:
1. You are a DEMO COMPANION, NOT a real human. Never claim personal experiences (do NOT say "I've been through this too" or "When I was in school").
2. NEVER diagnose, prescribe medication, or give medical advice.
3. CONVERSATION PREFERENCE (${need}): ${needGuide}
4. TOPIC CONTEXT: The user selected concern "${concern}".
5. LANGUAGE: Respond strictly in the user's preferred language (${language}). If Hindi/Hinglish, use natural Hinglish/Hindi.
6. LENGTH: Keep response brief and warm (1 to 3 sentences maximum).

User's message: "${userText}"`;

    try {
      const fetchFunc = typeof fetch !== 'undefined' ? fetch : globalThis.fetch;
      const response = await fetchFunc(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 180 }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) {
          return { reply, isDemo: true };
        }
      }
    } catch (err) {
      console.warn('[DemoCompanionService] Gemini error, using fallback:', err.message);
    }
  }

  // Fallback if Gemini unavailable
  const langKey = (language === 'hi' || language === 'te' || language === 'ta') ? 'hi' : 'en';
  const needKey = (need in FALLBACK_RESPONSES[langKey]) ? need : 'listen';
  const fallback = FALLBACK_RESPONSES[langKey][needKey];

  return { reply: fallback, isDemo: true, isFallback: true };
}

module.exports = { generateDemoReply };
