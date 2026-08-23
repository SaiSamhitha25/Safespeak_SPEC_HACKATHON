import { NextRequest, NextResponse } from 'next/server';
import { moderateContent } from '@/lib/services/moderationService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await moderateContent(body.text || '');
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({
      level: 'safe',
      isHarmful: false,
      block: false,
      title: '',
      message: '',
      resources: '',
    });
  }
}
