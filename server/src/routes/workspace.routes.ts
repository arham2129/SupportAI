import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { tenantContext, requireRole } from '../middleware/tenantContext';
import * as workspaceService from '../services/workspace.service';

const router = Router();
router.use(authenticate);

const createSchema = z.object({ name: z.string().min(2).max(100) });
const updateSchema = z.object({ name: z.string().min(2).max(100).optional() });
const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'MEMBER']).default('MEMBER'),
});

router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const workspace = await workspaceService.createWorkspace(req.user!.userId, req.body.name);
    res.status(201).json({ data: workspace });
  } catch (err) { next(err); }
});

router.get('/', async (req, res, next) => {
  try {
    const workspaces = await workspaceService.getUserWorkspaces(req.user!.userId);
    res.json({ data: workspaces });
  } catch (err) { next(err); }
});

router.get('/:id', tenantContext, async (req, res, next) => {
  try {
    const workspace = await workspaceService.getWorkspaceById(req.params.id);
    res.json({ data: workspace });
  } catch (err) { next(err); }
});

router.patch('/:id', tenantContext, requireRole('OWNER', 'ADMIN'), validate(updateSchema), async (req, res, next) => {
  try {
    const workspace = await workspaceService.updateWorkspace(req.params.id, req.body);
    res.json({ data: workspace });
  } catch (err) { next(err); }
});

router.post('/:id/invite', tenantContext, requireRole('OWNER', 'ADMIN'), validate(inviteSchema), async (req, res, next) => {
  try {
    const member = await workspaceService.inviteMember(req.params.id, req.body.email, req.body.role);
    res.status(201).json({ data: member });
  } catch (err) { next(err); }
});

router.delete('/:id/members/:memberId', tenantContext, requireRole('OWNER', 'ADMIN'), async (req, res, next) => {
  try {
    await workspaceService.removeMember(req.params.id, req.params.memberId, req.user!.userId);
    res.status(204).send();
  } catch (err) { next(err); }
});

export default router;
