import { NextRequest } from 'next/server';
import { matchingService } from '@/lib/services/matchingService';
import { ConcernType, LanguageCode, NeedType } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const uid = searchParams.get('uid');
  const concern = searchParams.get('concern') as ConcernType | null;
  const language = (searchParams.get('language') || 'en') as LanguageCode;
  const need = (searchParams.get('need') || 'listen') as NeedType;

  if (!uid || !concern) {
    return new Response(JSON.stringify({ error: 'uid and concern are required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const encoder = new TextEncoder();
  let intervalId: NodeJS.Timeout | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const sendSSE = (event: string, data: any) => {
        try {
          const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(encoder.encode(payload));
        } catch {
          // Controller might be closed
        }
      };

      // Initial ping
      sendSSE('ping', { time: Date.now() });

      // Join matching queue
      matchingService.joinQueue(
        { uid, concern, language, need },
        sendSSE
      );

      // Keep connection alive with periodic pings
      intervalId = setInterval(() => {
        try {
          sendSSE('ping', { time: Date.now() });
        } catch {
          if (intervalId) clearInterval(intervalId);
        }
      }, 15000);
    },
    cancel() {
      if (intervalId) clearInterval(intervalId);
      matchingService.removeFromQueue(uid);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
