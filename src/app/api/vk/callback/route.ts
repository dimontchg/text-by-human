import { NextResponse } from 'next/server';
import { getVkConfig, sendVkMessage } from '@/lib/vk/api';
import { handleVkIncomingText } from '@/lib/vk/bot';

interface VkCallbackPayload {
  type?: string;
  group_id?: number;
  secret?: string;
  object?: {
    message?: {
      peer_id?: number;
      text?: string;
    };
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as VkCallbackPayload;
    const expectedSecret = (process.env.VK_CALLBACK_SECRET || '').trim();

    if (expectedSecret && body.secret !== expectedSecret) {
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
      const message = body.object?.message;
      const { token } = getVkConfig();
      if (message?.peer_id && token) {
        const reply = await handleVkIncomingText(message.text || '', message.peer_id);
        await sendVkMessage(message.peer_id, reply, token).catch(() => undefined);
      }
    }

    return new NextResponse('ok', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch {
    return new NextResponse('ok', { status: 200 });
  }
}
