import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { stripHtml } from '@/lib/utils';
import type { GlossaryItem } from '@/types';

export async function buildDocxBuffer(params: {
  title: string;
  simplifiedHtml: string;
  glossary: GlossaryItem[];
}): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      text: params.title,
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 240 },
    }),
  ];

  // Разбиваем HTML на блоки (h2, h3, p, li)
  const blockMatches = params.simplifiedHtml.match(/<(h2|h3|p|li)[^>]*>[\s\S]*?<\/\1>/gi) || [];

  if (blockMatches.length > 0) {
    for (const block of blockMatches) {
      const tagMatch = block.match(/^<(h2|h3|p|li)/i);
      const tag = tagMatch?.[1]?.toLowerCase() || 'p';
      const text = stripHtml(block);
      if (!text) continue;

      if (tag === 'h2') {
        children.push(
          new Paragraph({
            text,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 },
          })
        );
      } else if (tag === 'h3') {
        children.push(
          new Paragraph({
            text,
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 180, after: 80 },
          })
        );
      } else if (tag === 'li') {
        children.push(
          new Paragraph({
            text: `• ${text}`,
            spacing: { after: 80 },
          })
        );
      } else {
        children.push(
          new Paragraph({
            text,
            spacing: { after: 140 },
          })
        );
      }
    }
  } else {
    for (const line of stripHtml(params.simplifiedHtml).split(/\n+/)) {
      if (line.trim()) {
        children.push(new Paragraph({ text: line.trim(), spacing: { after: 140 } }));
      }
    }
  }

  if (params.glossary && params.glossary.length > 0) {
    children.push(
      new Paragraph({
        text: 'Глоссарий терминов',
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 320, after: 120 },
      })
    );

    for (const item of params.glossary) {
      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({ text: `${item.term}: `, bold: true }),
            new TextRun({ text: item.definition }),
          ],
        })
      );
    }
  }

  children.push(
    new Paragraph({
      spacing: { before: 320 },
      children: [
        new TextRun({
          text: 'Это ИИ-пересказ, не юридическая/медицинская консультация. Проверяйте важные данные по оригиналу.',
          italics: true,
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [{ children }],
  });

  return Packer.toBuffer(doc);
}
