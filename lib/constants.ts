import { LanguageCode, ConcernType, NeedType } from './types';

export const LANG_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'Hindi',
  te: 'Telugu',
  ta: 'Tamil',
};

export const LANG_NATIVE_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'Hindi (हिंदी)',
  te: 'Telugu (తెలుగు)',
  ta: 'Tamil (தமிழ்)',
};

export const LANG_CODES: Record<LanguageCode, string> = {
  en: 'EN',
  hi: 'HI',
  te: 'TE',
  ta: 'TA',
};

export const NEED_NAMES: Record<NeedType, string> = {
  listen: 'Someone to listen',
  advice: 'Advice & suggestions',
  talk: 'Just talk',
};

export const NEED_SUBTEXTS: Record<NeedType, string> = {
  listen: 'I just want someone to hear me out.',
  advice: "I'd like another perspective or some ideas.",
  talk: "I don't know what I need — I just want to talk.",
};

export const CONCERNS: { id: ConcernType; label: string; icon: string }[] = [
  { id: 'exam-stress', label: 'Exam Stress', icon: '📚' },
  { id: 'anxiety', label: 'Anxiety', icon: '🌿' },
  { id: 'loneliness', label: 'Loneliness', icon: '🤝' },
  { id: 'addiction', label: 'Addiction', icon: '🫶' },
  { id: 'body-image', label: 'Body Image', icon: '🪞' },
  { id: 'other', label: 'Something Else', icon: '💬' },
];

export const CRISIS_PATTERNS = [
  /\b(suicide|suicidal|kill myself|end my life|want to die|don't want to live|harm myself|self.?harm|cut myself|hurt myself)\b/i,
  /\b(khatam kar lun|marna chahta|marna chahti|jeena nahi chahta|jeena nahi chahti|jaan de dun|jaan de deta)\b/i,
];

export const BULLY_PATTERNS = [
  /\b(you'?re|you are|ur|u r)?\s*(ugly|fat|stupid|worthless|loser|idiot|moron|piece of shit)\b/i,
  /\b(go kill yourself|kill yourself|nobody likes you|die alone)\b/i,
];

export const DANGEROUS_ADVICE_PATTERNS = [
  /\b(take (more|extra|double) (pills?|tablets?|medication|dose))\b/i,
  /\b(overdose|od on|mixing (drugs|medication|pills))\b/i,
  /\b(stop (taking|your) (medication|meds|antidepressants|insulin) (without|abruptly))\b/i,
];

export const CRISIS_HELPLINES =
  '📞 iCall India: 9152987821 · Vandrevala Foundation: 1860-2662-345 · Tele-MANAS: 14416';

export const OFFLINE_TRANSLATION_PAIRS: Record<
  string,
  Record<string, [string, string][]>
> = {
  hi: {
    en: [
      ['Mujhe exam ke wajah se bahut stress ho raha hai.', "I'm feeling really stressed out because of my exams."],
      ['Main bahut akela feel kar raha hoon.', "I've been feeling really lonely lately."],
      ['Kuch achha nahi lag raha.', "Nothing feels right to me right now."],
      ['Mujhe nahi pata main kya karoon.', "I honestly don't know what to do."],
      ['Aaj bahut bura din tha.', "Today was a really rough day."],
      ['Main bahut thak gaya hoon.', "I'm completely exhausted."],
      ['Thoda acha feel ho raha hai baat karke.', "Talking about it is making me feel a little better."],
      ['Shukriya sun ne ke liye.', "Thank you for listening."],
      ['Mujhe lately padhai par focus karna bahut mushkil lag raha hai.', "I've been finding it really difficult to focus on studying lately."],
      ['Nahi, raat bhar akele baith kar tension hoti rehti hai.', "No, I just lie awake all night worrying by myself."],
    ],
  },
  en: {
    hi: [
      ["I'm feeling really stressed out because of my exams.", 'Mujhe exam ke wajah se bahut stress ho raha hai.'],
      ["I've been feeling really lonely lately.", 'Main bahut akela feel kar raha hoon.'],
      ["Nothing feels right to me right now.", 'Kuch achha nahi lag raha.'],
      ["I honestly don't know what to do.", 'Mujhe nahi pata main kya karoon.'],
      ["Today was a really rough day.", 'Aaj bahut bura din tha.'],
      ["I'm completely exhausted.", 'Main bahut thak gaya hoon.'],
      ["Talking about it is making me feel a little better.", 'Thoda acha feel ho raha hai baat karke.'],
      ["Thank you for listening.", 'Shukriya sun ne ke liye.'],
      ["I understand. Have you been getting enough rest?", 'Main samajh sakta hoon. Kya tumhe paryapt aaram mil raha hai?'],
      ["You don't have to go through it alone. Let's break down one thing at a time.", 'Tumhein isse akele nahi sehna hai. Chalo ek ek karke baat karte hain.'],
    ],
  },
};
