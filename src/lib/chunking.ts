export const DEFAULT_CHUNK_CHAR_LIMIT = 4500;

export function splitTextIntoChunks(
  text: string,
  maxChars: number = DEFAULT_CHUNK_CHAR_LIMIT
): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return [trimmed];

  const paragraphs = trimmed.split(/\n\s*\n/);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    if (current.length + para.length + 2 <= maxChars) {
      current = current ? `${current}\n\n${para}` : para;
    } else {
      if (current) chunks.push(current);
      if (para.length <= maxChars) {
        current = para;
      } else {
        const sentences = para.match(/[^.!?]+[.!?]+(\s|$)/g) || [para];
        let sentenceChunk = '';
        for (const sentence of sentences) {
          if (sentenceChunk.length + sentence.length <= maxChars) {
            sentenceChunk += sentence;
          } else {
            if (sentenceChunk) chunks.push(sentenceChunk.trim());
            sentenceChunk = sentence;
          }
        }
        current = sentenceChunk.trim();
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}
