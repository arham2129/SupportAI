import { Worker, Job } from 'bullmq';
import getRedisClient from '../../config/redis';
import { parsePdf } from '../../utils/pdfParser';
import { scrapeUrl } from '../../utils/urlScraper';
import { processDocumentEmbeddings } from '../../services/embedding.service';
import { updateDocumentStatus } from '../../services/knowledgeBase.service';
import prisma from '../../config/database';
import { logger } from '../../utils/logger';

interface DocumentJobData {
  documentId: string;
  sourceType: 'PDF' | 'URL' | 'TEXT';
  fileBuffer?: string; // base64 for PDF
  sourceUrl?: string;
  rawText?: string;
}

async function processDocumentJob(job: Job<DocumentJobData>): Promise<void> {
  const { documentId, sourceType, fileBuffer, sourceUrl, rawText } = job.data;

  logger.info({ documentId, sourceType }, 'Processing document job');

  // Mark as processing
  await updateDocumentStatus(documentId, 'PROCESSING');

  let text = '';

  try {
    // Step 1: Extract text
    switch (sourceType) {
      case 'PDF': {
        if (!fileBuffer) throw new Error('No file buffer provided for PDF');
        const buffer = Buffer.from(fileBuffer, 'base64');
        text = await parsePdf(buffer);
        break;
      }
      case 'URL': {
        if (!sourceUrl) throw new Error('No URL provided');
        const scraped = await scrapeUrl(sourceUrl);
        text = scraped.text;
        // Update title if better one found
        await prisma.document.update({
          where: { id: documentId },
          data: { sourceUrl },
        });
        break;
      }
      case 'TEXT': {
        if (!rawText) throw new Error('No raw text provided');
        text = rawText;
        break;
      }
    }

    if (!text || text.trim().length < 10) {
      throw new Error('Extracted text is too short or empty');
    }

    // Store raw text on the document
    await prisma.document.update({
      where: { id: documentId },
      data: { rawText: text },
    });

    // Step 2: Chunk + embed + store
    const { chunkCount, charCount } = await processDocumentEmbeddings(documentId, text);

    // Step 3: Update status to COMPLETED
    await updateDocumentStatus(documentId, 'COMPLETED', { chunkCount, charCount });

    logger.info({ documentId, chunkCount, charCount }, 'Document processing completed');
  } catch (error) {
    const errorMessage = (error as Error).message;
    logger.error({ documentId, error: errorMessage }, 'Document processing failed');
    await updateDocumentStatus(documentId, 'FAILED', { errorMessage });
    throw error; // re-throw so BullMQ retries
  }
}

export function startDocumentProcessingWorker() {
  const worker = new Worker<DocumentJobData>(
    'document-processing',
    processDocumentJob,
    {
      connection: getRedisClient(),
      concurrency: 2,
    }
  );

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id }, 'Document processing job completed');
  });

  worker.on('failed', (job, err) => {
    logger.error({ jobId: job?.id, error: err.message }, 'Document processing job failed');
  });

  logger.info('Document processing worker started');
  return worker;
}
