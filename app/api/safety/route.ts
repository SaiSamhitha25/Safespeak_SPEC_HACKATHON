import { NextRequest, NextResponse } from 'next/server';
import { evaluateSafety } from '@/lib/services/safetyService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await evaluateSafety(body.text || '');
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({
      level: 'safe',
      isCrisis: false,
      title: '',
      message: '',
      resources: '',
      block: false,
    });
  }
}
