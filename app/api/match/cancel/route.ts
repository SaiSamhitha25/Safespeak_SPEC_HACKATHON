import { NextRequest, NextResponse } from 'next/server';
import { matchingService } from '@/lib/services/matchingService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (body.uid) {
      matchingService.removeFromQueue(body.uid);
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}
