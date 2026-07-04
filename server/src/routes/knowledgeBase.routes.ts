import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { tenantContext } from '../middleware/tenantContext';
import { documentUploadRateLimiter } from '../middleware/rateLimiter';
import * as kbService from '../services/knowledgeBase.service';
import { documentProcessingQueue } from '../jobs/queue';
import { UPLOAD_LIMITS } from '../../../packages/shared/constants';

const router = Router();
router.use(authenticate, tenantContext);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (UPLOAD_LIMITS.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

const urlSchema = z.object({
  url: z.string().url(),
  title: z.string().min(1).max(200).optional(),
});

const textSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(50),
});

// Upload PDF
router.post('/:id/documents/upload', documentUploadRateLimiter, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded', code: 'MISSING_FILE' });
      return;
    }

    const doc = await kbService.createDocument(req.params.id, {
      title: req.file.originalname.replace(/\.pdf$/i, ''),
      sourceType: 'PDF',
    });

    // Enqueue processing job with the file buffer as base64
    await documentProcessingQueue.add('process-document', {
      documentId: doc.id,
      sourceType: 'PDF',
      fileBuffer: req.file.buffer.toString('base64'),
    });

    res.status(201).json({ data: doc });
  } catch (err) { next(err); }
});

// Add URL source
router.post('/:id/documents/url', documentUploadRateLimiter, validate(urlSchema), async (req, res, next) => {
  try {
    const doc = await kbService.createDocument(req.params.id, {
      title: req.body.title || req.body.url,
      sourceType: 'URL',
      sourceUrl: req.body.url,
    });

    await documentProcessingQueue.add('process-document', {
      documentId: doc.id,
      sourceType: 'URL',
      sourceUrl: req.body.url,
    });

    res.status(201).json({ data: doc });
  } catch (err) { next(err); }
});

// Add plain text
router.post('/:id/documents/text', validate(textSchema), async (req, res, next) => {
  try {
    const doc = await kbService.createDocument(req.params.id, {
      title: req.body.title,
      sourceType: 'TEXT',
      rawText: req.body.content,
    });

    await documentProcessingQueue.add('process-document', {
      documentId: doc.id,
      sourceType: 'TEXT',
      rawText: req.body.content,
    });

    res.status(201).json({ data: doc });
  } catch (err) { next(err); }
});

// List documents
router.get('/:id/documents', async (req, res, next) => {
  try {
    const docs = await kbService.getDocuments(req.params.id);
    res.json({ data: docs });
  } catch (err) { next(err); }
});

// Get single document
router.get('/:id/documents/:docId', async (req, res, next) => {
  try {
    const doc = await kbService.getDocumentById(req.params.id, req.params.docId);
    res.json({ data: doc });
  } catch (err) { next(err); }
});

// Delete document
router.delete('/:id/documents/:docId', async (req, res, next) => {
  try {
    await kbService.deleteDocument(req.params.id, req.params.docId);
    res.status(204).send();
  } catch (err) { next(err); }
});

// Reprocess document
router.post('/:id/documents/:docId/reprocess', async (req, res, next) => {
  try {
    const doc = await kbService.getDocumentById(req.params.id, req.params.docId);
    await kbService.updateDocumentStatus(doc.id, 'PENDING');

    await documentProcessingQueue.add('process-document', {
      documentId: doc.id,
      sourceType: doc.sourceType,
      sourceUrl: doc.sourceUrl || undefined,
      rawText: doc.rawText || undefined,
    });

    res.json({ data: doc });
  } catch (err) { next(err); }
});

export default router;
