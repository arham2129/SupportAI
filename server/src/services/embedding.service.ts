import { openai, isOpenAIConfigured } from '../config/openai';
import prisma from '../config/database';
import { chunkText } from '../utils/chunker';
import { RAG_SETTINGS } from '../../../packages/shared/constants';
import { logger } from '../utils/logger';

const BATCH_SIZE = RAG_SETTINGS.EMBEDDING_BATCH_SIZE;

/**
 * Generates embeddings for multiple text strings.
 * Batches requests and retries on rate limit errors.
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (!isOpenAIConfigured()) {
    // Return zero vectors as fallback
    return texts.map(() => new Array(RAG_SETTINGS.EMBEDDING_DIMENSIONS).fill(0));
  }

  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);

    let retries = 0;
    const maxRetries = 3;

    while (retries < maxRetries) {
      try {
        const response = await openai.embeddings.create({
          model: RAG_SETTINGS.EMBEDDING_MODEL,
          input: batch,
        });

        const embeddings = response.data.map((d) => d.embedding);
        allEmbeddings.push(...embeddings);
        break;
      } catch (error: unknown) {
        const err = error as { status?: number; message?: string };
        if (err.status === 429 && retries < maxRetries - 1) {
          const delay = Math.pow(2, retries) * 1000;
          logger.warn({ retries, delay }, 'OpenAI rate limit hit, retrying...');
          await new Promise((r) => setTimeout(r, delay));
          retries++;
        } else {
          throw error;
        }
      }
    }
  }

  return allEmbeddings;
}

/**
 * Full embedding pipeline for a document:
 * 1. Chunk the raw text
 * 2. Generate embeddings for each chunk
 * 3. Store chunks with embeddings in database
 */
export async function processDocumentEmbeddings(
  documentId: string,
  rawText: string
): Promise<{ chunkCount: number; charCount: number }> {
  // Chunk the text
  const chunks = chunkText(rawText);

  if (chunks.length === 0) {
    throw new Error('No text chunks generated — document may be empty');
  }

  logger.info({ documentId, chunkCount: chunks.length }, 'Generating embeddings for document');

  // Generate embeddings
  const texts = chunks.map((c) => c.content);
  const embeddings = await generateEmbeddings(texts);

  // Delete existing chunks (for reprocessing)
  await prisma.documentChunk.deleteMany({ where: { documentId } });

  // Store chunks — use raw SQL for pgvector
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const embedding = embeddings[i];

    // First create the chunk record
    const createdChunk = await prisma.documentChunk.create({
      data: {
        documentId,
        content: chunk.content,
        chunkIndex: chunk.chunkIndex,
        tokenCount: chunk.tokenCount,
      },
    });

    // Then update with embedding via raw SQL
    if (isOpenAIConfigured() && embedding.some((v) => v !== 0)) {
      const vectorStr = `[${embedding.join(',')}]`;
      await prisma.$executeRawUnsafe(
        `UPDATE "DocumentChunk" SET embedding = $1::vector WHERE id = $2`,
        vectorStr,
        createdChunk.id
      );
    }
  }

  return {
    chunkCount: chunks.length,
    charCount: rawText.length,
  };
}
