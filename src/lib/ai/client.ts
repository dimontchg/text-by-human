import OpenAI from 'openai';
import { recordAiUsage, type AiAuditContext } from './usage-log';

const MAX_RETRIES = 2;
const BASE_DELAY_MS = 800;
const TIMEOUT_MS = 90000;

export const DEFAULT_OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
export const DEFAULT_OPENROUTER_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b:free';

let cachedClient: OpenAI | null = null;
let cachedKey: string | null = null;

export function getAiConfig() {
  const apiKey = (process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || '').trim();
  const baseURL = (process.env.OPENROUTER_BASE_URL || DEFAULT_OPENROUTER_BASE_URL).trim();
  const model = (process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL).trim();
  const siteUrl = (process.env.NEXTAUTH_URL || 'http://localhost:3000').trim();

  return { apiKey, baseURL, model, siteUrl };
}

export function getOpenAIClient(): OpenAI {
  const { apiKey, baseURL, siteUrl } = getAiConfig();
  if (!apiKey) {
    throw new Error(
      'Сервис ИИ не настроен: добавьте OPENROUTER_API_KEY в файл .env.local'
    );
  }

  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new OpenAI({
      baseURL,
      apiKey,
      timeout: TIMEOUT_MS,
      defaultHeaders: {
        'HTTP-Referer': siteUrl,
        'X-OpenRouter-Title': 'Text By Human',
      },
    });
    cachedKey = apiKey;
  }

  return cachedClient;
}

function stripReasoningTags(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

export async function runChatCompletion(params: {
  systemPrompt: string;
  userMessage: string;
  temperature?: number;
  signal?: AbortSignal;
  audit?: AiAuditContext;
}): Promise<string> {
  const client = getOpenAIClient();
  const { model } = getAiConfig();
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (params.signal?.aborted) {
      throw new Error('Операция отменена пользователем');
    }

    try {
      const response = await client.chat.completions.create(
        {
          model,
          temperature: params.temperature ?? 0.2,
          messages: [
            { role: 'system', content: params.systemPrompt },
            { role: 'user', content: params.userMessage },
          ],
        },
        { signal: params.signal }
      );

      const rawContent = response.choices[0]?.message?.content;
      const content = rawContent ? stripReasoningTags(rawContent) : '';
      if (!content) {
        throw new Error('Модель вернула пустой ответ');
      }

      if (params.audit) {
        await recordAiUsage({
          audit: params.audit,
          model: response.model || model,
          promptTokens: response.usage?.prompt_tokens ?? 0,
          completionTokens: response.usage?.completion_tokens ?? 0,
          totalTokens: response.usage?.total_tokens ?? 0,
        });
      }

      return content;
    } catch (error) {
      lastError = error;
      if (params.signal?.aborted) {
        throw new Error('Операция отменена пользователем');
      }
      if (attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  if (lastError instanceof Error) {
    throw new Error(`Ошибка ИИ-сервиса: ${lastError.message}`);
  }
  throw new Error('Сервер перегружен, попробуйте через минуту');
}

export function extractJsonFromResponse<T>(raw: string): T {
  const withoutThink = stripReasoningTags(raw);
  const cleaned = withoutThink
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBracket = cleaned.indexOf('[');
    const firstBrace = cleaned.indexOf('{');
    const start =
      firstBracket === -1
        ? firstBrace
        : firstBrace === -1
          ? firstBracket
          : Math.min(firstBracket, firstBrace);
    const lastBracket = cleaned.lastIndexOf(']');
    const lastBrace = cleaned.lastIndexOf('}');
    const end = Math.max(lastBracket, lastBrace);

    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error('Не удалось разобрать JSON из ответа модели');
  }
}
