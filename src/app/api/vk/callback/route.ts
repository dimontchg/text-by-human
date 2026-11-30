import { NextResponse } from 'next/server';
import { getVkConfig, sendVkMessage } from '@/lib/vk/api';
import { handleVkIncomingText } from '@/lib/vk/bot';

interface VkMessageShape {
  peer_id?: number;
  from_id?: number;
  text?: string;
}

interface VkCallbackPayload {
  type?: string;
  group_id?: number;
  secret?: string;
  object?: VkMessageShape & {
    message?: VkMessageShape;
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as VkCallbackPayload;
    const expectedSecret = (process.env.VK_CALLBACK_SECRET || '').trim();

    if (expectedSecret && body.secret !== expectedSecret) {
      console.warn('VK Callback: secret mismatch');
      return new NextResponse('forbidden', { status: 403 });
    }

    if (body.type === 'confirmation') {
      const confirmation = (process.env.VK_CALLBACK_CONFIRMATION || '').trim();
      if (!confirmation) {
        return new NextResponse('VK_CALLBACK_CONFIRMATION not configured', { status: 500 });
      }
      return new NextResponse(confirmation, {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    if (body.type === 'message_new') {
      // Поддержка как новых версий VK API (>= 5.103: object.message), так и старых (< 5.103: object)
      const message = body.object?.message ?? body.object;
      const peerId = message?.peer_id ?? message?.from_id;
      const text = message?.text ?? '';
      const { token } = getVkConfig();

      if (!token) {
        console.error('VK Callback: VK_BOT_TOKEN is missing');
      } else if (peerId) {
        const reply = await handleVkIncomingText(text, peerId);
        await sendVkMessage(peerId, reply, token).catch((err) => {
          console.error('VK Callback sendVkMessage error:', err instanceof Error ? err.message : err);
        });
      }
    }

    return new NextResponse('ok', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (err) {
    console.error('VK Callback handler error:', err instanceof Error ? err.message : err);
    return new NextResponse('ok', { status: 200 });
  }
}
