import { NextRequest, NextResponse } from 'next/server';
import { translateMessage } from '@/lib/services/translationService';
import { LanguageCode } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, from, to } = body;

    if (!text) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 });
    }

    const result = await translateMessage(
      text,
      (from || 'en') as LanguageCode,
      (to || 'en') as LanguageCode
    );

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({
      translated: '',
      original: '',
      wasTranslated: false,
      isFallback: true,
      notice: 'Translation temporarily unavailable',
    });
  }
}
