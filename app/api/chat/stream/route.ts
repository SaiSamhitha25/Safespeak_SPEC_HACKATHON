import { NextRequest } from 'next/server';
import { matchingService } from '@/lib/services/matchingService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get('roomId');
  const uid = searchParams.get('uid');

  if (!roomId || !uid) {
    return new Response(JSON.stringify({ error: 'roomId and uid required' }), {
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

      // Initial connection ping
      sendSSE('connected', { roomId, uid });

      // Register room listener
      matchingService.registerRoomListener(roomId, uid, sendSSE);

      // Keepalive ping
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
      matchingService.unregisterRoomListener(roomId, uid);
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
