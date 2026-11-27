import crypto from 'crypto';

const VK_API_BASE = 'https://api.vk.com/method';
const VK_API_VERSION = '5.199';

export interface VkLongPollServer {
  server: string;
  key: string;
  ts: string;
}

export interface VkMessageNewUpdate {
  type: 'message_new';
  object: {
    message: {
      id: number;
      date: number;
      peer_id: number;
      from_id: number;
      text: string;
    };
  };
}

export interface VkLongPollResponse {
  ts?: string;
  updates?: Array<{ type: string; object?: unknown }>;
  failed?: number;
}

export function getVkConfig() {
  const token = (process.env.VK_BOT_TOKEN || '').trim();
  const groupId = (process.env.VK_GROUP_ID || '').trim();
  const notifyPeerId = (process.env.VK_NOTIFY_PEER_ID || '').trim();
  return { token, groupId, notifyPeerId };
}

async function callVkMethod<T>(
  method: string,
  params: Record<string, string | number>,
  token: string
): Promise<T> {
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    body.set(k, String(v));
  }
  body.set('access_token', token);
  body.set('v', VK_API_VERSION);

  const res = await fetch(`${VK_API_BASE}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  const data = (await res.json()) as { response?: T; error?: { error_msg?: string; error_code?: number } };
  if (data.error) {
    throw new Error(
      `VK API error (${data.error.error_code ?? 'unknown'}): ${data.error.error_msg ?? 'Unknown error'}`
    );
  }
  if (data.response === undefined) {
    throw new Error(`VK API ${method}: пустой ответ`);
  }
  return data.response;
}

export async function getLongPollServer(
  groupId: string,
  token: string
): Promise<VkLongPollServer> {
  return callVkMethod<VkLongPollServer>(
    'groups.getLongPollServer',
    { group_id: groupId },
    token
  );
}

export async function pollLongPollServer(
  serverInfo: VkLongPollServer
): Promise<VkLongPollResponse> {
  const url = `${serverInfo.server}?act=a_check&key=${encodeURIComponent(serverInfo.key)}&ts=${encodeURIComponent(serverInfo.ts)}&wait=25`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`VK Long Poll HTTP ${res.status}`);
  }
  return (await res.json()) as VkLongPollResponse;
}

export async function sendVkMessage(
  peerId: number | string,
  message: string,
  token: string
): Promise<number> {
  const randomId = crypto.randomInt(1, 2_147_483_647);
  return callVkMethod<number>(
    'messages.send',
    {
      peer_id: String(peerId),
      random_id: randomId,
      message,
    },
    token
  );
}
