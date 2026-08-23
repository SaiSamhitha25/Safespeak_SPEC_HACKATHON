import { ConcernType, LanguageCode, NeedType, DemoReplyResult } from '../types';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const NEED_INSTRUCTIONS: Record<NeedType, string> = {
  listen:
    'Listen attentively, validate their emotions gently, and ask open-ended supportive questions. Do NOT list bullet points or give unsolicited advice.',
  advice:
    'Acknowledge their thoughts gently and offer 1-2 brief, non-medical perspectives or general suggestions.',
  talk: 'Keep the conversation natural, casual, and supportive without forcing advice.',
};

const FALLBACK_RESPONSES: Record<string, Record<NeedType, string>> = {
  hi: {
    listen: 'Main aapki baat dhyan se sun raha hoon. Kya aap iske baare mein aur batana chahenge?',
    advice:
      'Ye situation challenging ho sakti hai. Thoda pause lena aur ek-ek step karke aage badhna madad kar sakta hai.',
    talk: 'Aapke dimaag mein jo bhi chal raha hai, keh sakte hain. Main yahaan baatchit ke liye hoon.',
  },
  en: {
    listen:
      "I hear you and I'm listening. Would you like to share a bit more about how that feels?",
    advice:
      'That sounds like a lot to carry. Taking a brief pause or breaking things into smaller steps might bring some clarity.',
    talk: "Feel free to talk about whatever is on your mind today. I'm here for a gentle conversation.",
  },
};

/**
 * Generates a SafeSpeak Demo Companion response using Gemini API or graceful fallback.
 */
export async function generateDemoReply(
  userText: string,
  concern: ConcernType = 'other',
  language: LanguageCode = 'en',
  need: NeedType = 'listen'
): Promise<DemoReplyResult> {
  if (!userText) {
    return { reply: '', isDemo: true };
  }

  if (GEMINI_API_KEY) {
    const needGuide = NEED_INSTRUCTIONS[need] || NEED_INSTRUCTIONS.listen;

    const systemPrompt = `You are the SafeSpeak Demo Companion, a supportive demo assistant for SafeSpeak (an anonymous peer-support platform).

CRITICAL CONSTRAINTS:
1. You are a DEMO COMPANION, NOT a real human. Never claim personal experiences (do NOT say "I've been through this too" or "When I was in school").
2. NEVER diagnose, prescribe medication, or give medical advice.
3. CONVERSATION PREFERENCE (${need}): ${needGuide}
4. TOPIC CONTEXT: The user selected concern "${concern}".
5. LANGUAGE: Respond strictly in the user's preferred language (${language}). If Hindi/Hinglish, use natural Hinglish/Hindi. If Telugu/Tamil, respond appropriately in that language or English if needed.
6. LENGTH: Keep response brief and warm (1 to 3 sentences maximum).

User's message: "${userText}"`;

    try {
      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 180 },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) {
          return { reply, isDemo: true, isFallback: false };
        }
      }
    } catch (err: any) {
      console.warn('[DemoCompanionService] Gemini error, using fallback:', err?.message);
    }
  }

  const langKey = language === 'hi' || language === 'te' || language === 'ta' ? 'hi' : 'en';
  const fallback =
    FALLBACK_RESPONSES[langKey]?.[need] || FALLBACK_RESPONSES.en.listen;

  return { reply: fallback, isDemo: true, isFallback: true };
}
