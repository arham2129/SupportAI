import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { SOCKET_EVENTS } from '../../../../packages/shared/constants';
import * as convService from '../../services/conversation.service';

export function registerDashboardHandlers(io: Server) {
  const dashboardNs = io.of('/dashboard');

  // Auth middleware for dashboard namespace
  dashboardNs.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const payload = jwt.verify(token, env.JWT_SECRET);
      (socket as Socket & { user?: unknown }).user = payload;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  dashboardNs.on('connection', (socket: Socket) => {
    logger.debug({ socketId: socket.id }, 'Dashboard connected');

    socket.on(SOCKET_EVENTS.DASHBOARD_JOIN_WORKSPACE, ({ workspaceId }: { workspaceId: string }) => {
      socket.join(`workspace:${workspaceId}`);
    });

    socket.on(
      SOCKET_EVENTS.DASHBOARD_AGENT_REPLY,
      async ({ conversationId, content, workspaceId }: { conversationId: string; content: string; workspaceId: string }) => {
        try {
          const message = await convService.addAgentMessage(workspaceId, conversationId, content);
          // Emit to widget
          io.of('/widget').to(`conversation:${conversationId}`).emit(SOCKET_EVENTS.WIDGET_AGENT_MESSAGE, { message });
          // Echo back to all dashboard clients in workspace
          dashboardNs.to(`workspace:${workspaceId}`).emit(SOCKET_EVENTS.DASHBOARD_MESSAGE_NEW, { conversationId, message });
        } catch (err) {
          logger.error({ err, conversationId }, 'Failed to send agent reply');
        }
      }
    );

    socket.on('disconnect', () => {
      logger.debug({ socketId: socket.id }, 'Dashboard disconnected');
    });
  });

  return dashboardNs;
}

export function emitToWorkspace(io: Server, workspaceId: string, event: string, data: unknown) {
  io.of('/dashboard').to(`workspace:${workspaceId}`).emit(event, data);
}
