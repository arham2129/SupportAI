import { startDocumentProcessingWorker } from './workers/documentProcessor.worker';
import { logger } from '../utils/logger';

logger.info('Starting BullMQ workers...');

const documentWorker = startDocumentProcessingWorker();

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('Shutting down workers...');
  await documentWorker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('Shutting down workers...');
  await documentWorker.close();
  process.exit(0);
});

logger.info('All workers started');
