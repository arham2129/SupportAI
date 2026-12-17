import { RAG_SETTINGS } from '../../../packages/shared/constants';

export interface TextChunk {
  content: string;
  chunkIndex: number;
  tokenCount: number;
}

/**
 * Splits text into overlapping chunks by token count.
 * Uses a character-based approximation (1 token ≈ 4 chars) for splitting,
 * then measures actual tokens after chunking.
 */
export function chunkText(text: string, chunkSizeTokens = RAG_SETTINGS.CHUNK_SIZE_TOKENS, overlapTokens = RAG_SETTINGS.CHUNK_OVERLAP_TOKENS): TextChunk[] {
  if (!Number.isSafeInteger(chunkSizeTokens) || !Number.isSafeInteger(overlapTokens) ||
      overlapTokens < 0 || overlapTokens >= chunkSizeTokens) {
    throw new RangeError('Expected 0 <= overlapTokens < chunkSizeTokens');
  }
  // Approximate chars per token
  const CHARS_PER_TOKEN = 4;
  const chunkSizeChars = chunkSizeTokens * CHARS_PER_TOKEN;
  const overlapChars = overlapTokens * CHARS_PER_TOKEN;

  const chunks: TextChunk[] = [];

  // Split by paragraphs first
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);

  let currentChunk = '';
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    const trimmedParagraph = paragraph.trim();

    if (currentChunk.length + trimmedParagraph.length + 2 <= chunkSizeChars) {
      currentChunk += (currentChunk ? '\n\n' : '') + trimmedParagraph;
    } else {
      // Save current chunk if it has content
      if (currentChunk.trim()) {
        chunks.push({
          content: currentChunk.trim(),
          chunkIndex: chunkIndex++,
          tokenCount: Math.ceil(currentChunk.length / CHARS_PER_TOKEN),
        });

        // Carry over overlap
        const words = currentChunk.split(' ');
        const overlapWordCount = Math.floor(overlapChars / 5); // avg 5 chars per word
        const overlapWords = overlapWordCount ? words.slice(-overlapWordCount).join(' ') : '';
        currentChunk = overlapWords ? overlapWords + '\n\n' + trimmedParagraph : trimmedParagraph;
      } else {
        currentChunk = trimmedParagraph;
      }

      // If paragraph itself is too long, split it by sentences
      if (currentChunk.length > chunkSizeChars) {
        const sentences = currentChunk.split(/(?<=[.!?])\s+/);
        currentChunk = '';

        for (const sentence of sentences) {
          if (currentChunk.length + sentence.length + 1 <= chunkSizeChars) {
            currentChunk += (currentChunk ? ' ' : '') + sentence;
          } else {
            if (currentChunk.trim()) {
              chunks.push({
                content: currentChunk.trim(),
                chunkIndex: chunkIndex++,
                tokenCount: Math.ceil(currentChunk.length / CHARS_PER_TOKEN),
              });
            }
            if (sentence.length <= chunkSizeChars) {
              currentChunk = sentence;
            } else {
              // Single sentence exceeds chunk size — split by chars
              let start = 0;
              while (start < sentence.length) {
                const end = Math.min(start + chunkSizeChars, sentence.length);
                chunks.push({
                  content: sentence.slice(start, end).trim(),
                  chunkIndex: chunkIndex++,
                  tokenCount: Math.ceil((end - start) / CHARS_PER_TOKEN),
                });
                if (end === sentence.length) break;
                start = end - overlapChars;
              }
              currentChunk = '';
            }
          }
        }
      }
    }
  }

  // Don't forget the last chunk
  if (currentChunk.trim()) {
    chunks.push({
      content: currentChunk.trim(),
      chunkIndex: chunkIndex++,
      tokenCount: Math.ceil(currentChunk.length / CHARS_PER_TOKEN),
    });
  }

  return chunks.filter((c) => c.content.length > 0);
}
