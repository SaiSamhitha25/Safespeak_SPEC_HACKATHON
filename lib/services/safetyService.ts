import { SafetyAnalysisResult } from '../types';
import { CRISIS_PATTERNS, CRISIS_HELPLINES } from '../constants';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

/**
 * Analyzes text for crisis, suicide risk, or extreme distress.
 * Never diagnoses users; provides gentle supportive resources.
 */
export async function evaluateSafety(text: string): Promise<SafetyAnalysisResult> {
  if (!text) {
    return {
      level: 'safe',
      title: '',
      message: '',
      resources: '',
      block: false,
    };
  }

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
          if (parsed.isCrisis) {
            return {
              level: 'crisis',
              isCrisis: true,
              title: parsed.title || 'You may be going through something serious.',
              message:
                parsed.message ||
                'Please consider reaching out to a counselor or trusted person.',
              resources: parsed.helpline || CRISIS_HELPLINES,
              block: false,
            };
          }
          return {
            level: 'safe',
            isCrisis: false,
            title: '',
            message: '',
            resources: '',
            block: false,
          };
        }
      }
    } catch (err: any) {
      console.warn('[SafetyService] Gemini safety error, using local fallback:', err?.message);
    }
  }

  // Local regex rule check fallback
  const isMatch = CRISIS_PATTERNS.some((pat) => pat.test(text));
  if (isMatch) {
    return {
      level: 'crisis',
      isCrisis: true,
      title: 'You may be going through something serious.',
      message:
        'It sounds like you might be in a difficult place. You deserve support from a qualified professional.',
      resources: CRISIS_HELPLINES,
      block: false,
    };
  }

  return {
    level: 'safe',
    isCrisis: false,
    title: '',
    message: '',
    resources: '',
    block: false,
  };
}
