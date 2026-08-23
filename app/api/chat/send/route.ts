import { NextRequest, NextResponse } from 'next/server';
import { matchingService } from '@/lib/services/matchingService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, senderUid, text, lang } = body;

    if (!roomId || !senderUid || !text) {
      return NextResponse.json(
        { error: 'roomId, senderUid, and text are required' },
        { status: 400 }
      );
    }

    const success = matchingService.sendMessageToRoom(
      roomId,
      senderUid,
      text,
      lang || 'en'
    );

    return NextResponse.json({ success });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
