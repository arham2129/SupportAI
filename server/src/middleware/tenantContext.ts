import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';

/**
 * Extracts workspace from route params and verifies membership.
 * Must run after the `authenticate` middleware.
 * Attaches req.workspace and req.memberRole.
 */
export async function tenantContext(req: Request, res: Response, next: NextFunction): Promise<void> {
  const workspaceId = req.params.id || req.params.workspaceId;

  if (!workspaceId) {
    next();
    return;
  }

  if (!req.user) {
    res.status(401).json({ error: 'Authentication required', code: 'UNAUTHORIZED' });
    return;
  }

  try {
    const member = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: req.user.userId,
          workspaceId,
        },
      },
      include: {
        workspace: true,
      },
    });

    if (!member) {
      res.status(403).json({ error: 'Access denied to this workspace', code: 'FORBIDDEN' });
      return;
    }

    req.workspace = member.workspace;
    req.memberRole = member.role;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.memberRole || !roles.includes(req.memberRole)) {
      res.status(403).json({ error: 'Insufficient permissions', code: 'FORBIDDEN' });
      return;
    }
    next();
  };
}
