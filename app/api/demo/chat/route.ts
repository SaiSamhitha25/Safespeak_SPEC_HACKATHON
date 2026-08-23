import { NextRequest, NextResponse } from 'next/server';
import { generateDemoReply } from '@/lib/services/demoCompanionService';
import { ConcernType, LanguageCode, NeedType } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, concern, language, need } = body;

    const result = await generateDemoReply(
      text,
      (concern || 'other') as ConcernType,
      (language || 'en') as LanguageCode,
      (need || 'listen') as NeedType
    );

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { reply: "I'm listening. Please feel free to share what's on your mind.", isDemo: true, isFallback: true },
      { status: 200 }
    );
  }
}
