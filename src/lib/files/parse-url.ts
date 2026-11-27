import { Readability } from '@mozilla/readability';
import * as cheerio from 'cheerio';
import { JSDOM } from 'jsdom';

const MAX_URL_CHARS = 40000;
const FETCH_TIMEOUT_MS = 15000;

export interface ParsedUrlResult {
  title: string;
  text: string;
  url: string;
}

export async function parseArticleUrl(url: string): Promise<ParsedUrlResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; TextByHumanBot/1.0; +https://text-by-human.local)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });

    if (!response.ok) {
      throw new Error(`Не удалось загрузить страницу (код ${response.status})`);
    }

    const html = await response.text();
    const dom = new JSDOM(html, { url });
    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    let title = article?.title?.trim() || '';
    let text = article?.textContent?.replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() || '';

    if (!text || text.length < 50) {
      // Резервный парсинг через cheerio
      const $ = cheerio.load(html);
      $('script, style, nav, footer, header, aside').remove();
      title = title || $('title').text().trim() || $('h1').first().text().trim();
      text = $('article, main, body')
        .first()
        .text()
        .replace(/\s+/g, ' ')
        .trim();
    }

    if (!text || text.length < 20) {
      throw new Error('Не удалось извлечь основной текст статьи по этой ссылке');
    }

    if (text.length > MAX_URL_CHARS) {
      text = text.slice(0, MAX_URL_CHARS);
    }

    return {
      title: title || 'Статья по ссылке',
      text,
      url,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Превышено время ожидания при загрузке ссылки');
    }
    if (error instanceof Error && error.message.includes('Не удалось')) {
      throw error;
    }
    throw new Error('Не удалось загрузить статью по указанной ссылке');
  } finally {
    clearTimeout(timer);
  }
}
