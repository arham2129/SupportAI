import { Server, Socket } from 'socket.io';
import { logger } from '../../utils/logger';
import * as convService from '../../services/conversation.service';
import * as chatbotService from '../../services/chatbot.service';
import { SOCKET_EVENTS } from '../../../../packages/shared/constants';

export function registerWidgetHandlers(io: Server) {
  const widgetNs = io.of('/widget');

  widgetNs.on('connection', (socket: Socket) => {
    logger.debug({ socketId: socket.id }, 'Widget connected');

    socket.on(SOCKET_EVENTS.WIDGET_JOIN, ({ conversationId }: { conversationId: string; visitorId: string }) => {
      socket.join(`conversation:${conversationId}`);
      logger.debug({ conversationId }, 'Widget joined conversation room');
    });

    socket.on('disconnect', () => {
      logger.debug({ socketId: socket.id }, 'Widget disconnected');
    });
  });

  return widgetNs;
}

export function emitToConversation(io: Server, conversationId: string, event: string, data: unknown) {
  io.of('/widget').to(`conversation:${conversationId}`).emit(event, data);
}
