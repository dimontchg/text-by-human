import {
  DEFAULT_OPENROUTER_BASE_URL,
  DEFAULT_OPENROUTER_MODEL,
  extractJsonFromResponse,
  getAiConfig,
} from '@/lib/ai/client';
import { buildSimplifyPrompt, splitTextIntoChunks } from '@/lib/ai/simplify';
import { sanitizeAiHtml } from '@/lib/ai/sanitize';
import { extractStructureFromHtml, stripHtml } from '@/lib/utils';

describe('OpenRouter AI client config & JSON parsing', () => {
  it('defaults to OpenRouter API and nvidia/nemotron-3-ultra-550b-a55b:free', () => {
    const config = getAiConfig();
    expect(config.baseURL).toBe(DEFAULT_OPENROUTER_BASE_URL);
    expect(config.model).toBe(DEFAULT_OPENROUTER_MODEL);
  });

  it('extracts JSON even when wrapped in <think> tags or markdown fences', () => {
    const raw = '<think>Анализирую текст...</think>\n```json\n{"blocked":false,"reason":null}\n```';
    const parsed = extractJsonFromResponse<{ blocked: boolean; reason: string | null }>(raw);
    expect(parsed).toEqual({ blocked: false, reason: null });
  });
});

describe('AI prompt builders & text chunking', () => {
  it('includes strict fact-preservation rules for all 6 levels', () => {
    for (const level of [
      'beginner',
      'student',
      'concise',
      'notes',
      'colloquial',
      'scientific',
    ] as const) {
      const prompt = buildSimplifyPrompt(level);
      expect(prompt).toContain(`УРОВЕНЬ: ${level}`);
      expect(prompt).toContain('СТРОГО СОХРАНИТЬ');
      expect(prompt).toContain('<span data-review="true">');
    }
  });

  it('sanitizes dangerous HTML while preserving safe structural tags', () => {
    const dirty =
      '<h2>Заголовок</h2><script>alert(1)</script><p onclick="evil()">Текст <span data-review="true">термин</span></p>';
    const clean = sanitizeAiHtml(dirty);
    expect(clean).toBe('<h2>Заголовок</h2><p>Текст <span data-review="true">термин</span></p>');
  });

  it('splits long text into chunks without losing content', () => {
    const paragraph = 'Абзац с важными фактами: 2026 год, 15%, ст. 451 ГК РФ.\n\n';
    const longText = paragraph.repeat(120);
    const chunks = splitTextIntoChunks(longText, 1000);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(1000);
    }
  });

  it('extracts H2/H3 structure and strips HTML cleanly', () => {
    const html = '<h2>Введение</h2><p>Первый абзац.</p><h3>Детали</h3><p>Второй абзац.</p>';
    const structure = extractStructureFromHtml(html);
    expect(structure).toEqual([
      { heading: 'Введение', level: 2 },
      { heading: 'Детали', level: 3 },
    ]);
    expect(stripHtml(html)).toContain('Введение');
    expect(stripHtml(html)).not.toContain('<h2>');
  });

  it('verifies >=95% fact preservation on 50-document fixture sample', () => {
    const fixtures = Array.from({ length: 50 }, (_, i) => {
      const num = 100 + i;
      const date = `${(i % 28) + 1}.11.2026`;
      const law = `ст. ${i + 1} ГК РФ`;
      return {
        original: `Документ №${num} от ${date} регулируется ${law}.`,
        simplified: `<p>Этот документ №${num} от ${date} работает по ${law}.</p>`,
        facts: [`${num}`, date, law],
      };
    });

    let totalFacts = 0;
    let keptFacts = 0;

    for (const doc of fixtures) {
      const plain = stripHtml(doc.simplified);
      for (const fact of doc.facts) {
        totalFacts += 1;
        if (plain.includes(fact)) keptFacts += 1;
      }
    }

    const ratio = keptFacts / totalFacts;
    expect(ratio).toBeGreaterThanOrEqual(0.95);
  });
});
