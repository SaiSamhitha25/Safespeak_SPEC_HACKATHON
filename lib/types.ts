export type LanguageCode = 'en' | 'hi' | 'te' | 'ta';

export type ConcernType =
  | 'exam-stress'
  | 'anxiety'
  | 'loneliness'
  | 'addiction'
  | 'body-image'
  | 'other';

export type NeedType = 'listen' | 'advice' | 'talk';

export type ScreenType = 'entry' | 'language' | 'concern' | 'need' | 'matching' | 'chat';

export interface ChatMessage {
  id: string;
  text: string;
  original: string | null;
  senderUid: string;
  isSelf: boolean;
  timestamp: number;
  wasTranslated: boolean;
  notice?: string;
}

export interface Participant {
  uid: string;
  language: LanguageCode;
  concern: ConcernType;
  need: NeedType;
}

export interface RoomSession {
  roomId: string;
  concern: ConcernType;
  users: Record<string, { uid: string; lang: LanguageCode; need: NeedType }>;
  messages: ChatMessage[];
  createdAt: number;
}

export interface SafetyAnalysisResult {
  level: 'crisis' | 'bully' | 'danger' | 'safe';
  isCrisis?: boolean;
  isHarmful?: boolean;
  title: string;
  message: string;
  resources: string;
  block: boolean;
}

export interface TranslationResult {
  translated: string;
  original: string;
  wasTranslated: boolean;
  isFallback?: boolean;
  notice?: string;
}

export interface DemoReplyResult {
  reply: string;
  isDemo: boolean;
  isFallback?: boolean;
}
