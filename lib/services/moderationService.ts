import { SafetyAnalysisResult } from '../types';
import { BULLY_PATTERNS, DANGEROUS_ADVICE_PATTERNS } from '../constants';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

/**
 * Analyzes text for severe bullying, harassment, or dangerous medical advice.
 */
export async function moderateContent(text: string): Promise<SafetyAnalysisResult> {
  if (!text) {
    return {
      level: 'safe',
      isHarmful: false,
      title: '',
      message: '',
      resources: '',
      block: false,
    };
  }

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
      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const jsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          if (parsed.isHarmful) {
            return {
              level:
                parsed.category === 'dangerous_advice' ? 'danger' : 'bully',
              isHarmful: true,
              block: parsed.block ?? true,
              title: parsed.title || 'Message violates safety guidelines.',
              message:
                parsed.message ||
                'SafeSpeak is a supportive space. Hurtful messages cannot be sent.',
              resources: '',
            };
          }
          return {
            level: 'safe',
            isHarmful: false,
            title: '',
            message: '',
            resources: '',
            block: false,
          };
        }
      }
    } catch (err: any) {
      console.warn('[ModerationService] Gemini moderation error, using local fallback:', err?.message);
    }
  }

  // Local fallback
  const isBully = BULLY_PATTERNS.some((pat) => pat.test(text));
  if (isBully) {
    return {
      level: 'bully',
      isHarmful: true,
      block: true,
      title: 'This message may be hurtful.',
      message:
        'SafeSpeak is a supportive space. Bullying or harassing messages are not allowed.',
      resources: '',
    };
  }

  const isDangerous = DANGEROUS_ADVICE_PATTERNS.some((pat) => pat.test(text));
  if (isDangerous) {
    return {
      level: 'danger',
      isHarmful: true,
      block: true,
      title: 'SafeSpeak is not a medical service.',
      message:
        'Please do not share or follow unverified medical advice regarding medication in chat.',
      resources: '',
    };
  }

  return {
    level: 'safe',
    isHarmful: false,
    title: '',
    message: '',
    resources: '',
    block: false,
  };
}
